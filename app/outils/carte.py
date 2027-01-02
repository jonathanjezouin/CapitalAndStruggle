"""Prépare la carte de la V0.0.1 : la vraie vallée du Gier, en tuiles de 100 m.

Écrit donnees/carte.json, lu tel quel par l'application (et plus tard par la simulation).
À relancer seulement pour changer le cadre ou les règles ; l'application ne télécharge rien.

  pip install numpy rasterio shapely pyarrow
  python3 app/outils/carte.py

Sources : relief Copernicus DEM 30 m ; bois ESA WorldCover 2021 ; eaux et noms de lieux
OpenStreetMap, par Overture Maps. Ce sont donc les eaux et les bois d'aujourd'hui.
"""
import base64, heapq, json, math, os
from pathlib import Path
import numpy as np, rasterio, shapely
import pyarrow.compute as pc, pyarrow.dataset as ds, pyarrow.fs as pafs
from rasterio.windows import from_bounds

# ---------- réglages ----------
SUD, NORD, OUEST, EST = 45.48, 45.615, 4.53, 4.80
COTE, RANG = 100.0, 100.0 * math.sqrt(3) / 2        # une tuile : 100 m de large, rangs à 86,6 m
RUPTURE, LABOUR = 25, 15                            # m d'écart entre voisines : falaise (D76), limite du labour
SOLS = ["labour", "prairie", "bois", "lande", "eau"]
LARGEUR = {"fleuve": 94, "riviere": 16, "ruisseau": 5, "canal": 12}   # m, dessinée (D78)
LARGEUR_DE = {"Le Gier": 28}
RIVIERES = ["Le Gier", "Le Mornantet", "Le Bozançon", "Le Couzon", "La Durèze", "Le Garon", "Le Dorlay"]
RUISSEAU_MIN = 2.8                                  # km dans le cadre pour qu'un ruisseau soit dessiné
# Bourgs et villages dont le nom sert de repère. Saint-Joseph, Genilac, Lorette, La Grand-Croix et L'Horme,
# communes plus récentes, n'y sont pas.
LIEUX = {"Rive-de-Gier": 3, "Givors": 3, "Saint-Paul-en-Jarez": 2, "Saint-Martin-la-Plaine": 2, "Longes": 2, "Échalas": 2, "Riverie": 2,
         "Saint-Andéol-le-Château": 2, "Cellieu": 1, "Chagnon": 1, "Farnay": 1, "Châteauneuf": 1, "Tartaras": 1, "Dargoire": 1, "Trèves": 1,
         "Les Haies": 1, "Saint-Romain-en-Jarez": 1, "Saint-Romain-en-Gier": 1, "Saint-Jean-de-Touslas": 1, "Saint-Didier-sous-Riverie": 1,
         "Saint-Maurice-sur-Dargoire": 1, "Sainte-Catherine": 1, "Chassagny": 1, "Grigny-sur-Rhône": 1}
RENOMME = {"Grigny-sur-Rhône": "Grigny"}
OVERTURE = "overturemaps-us-west-2/release/2026-12-16.0/"
DEM = "https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N45_00_E004_00_DEM/Copernicus_DSM_COG_10_N45_00_E004_00_DEM.tif"
BOIS = "https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N45E003_Map.tif"

KY, KX = 111132.0, 111320 * math.cos(math.radians((SUD + NORD) / 2))
NC, NR = int((EST - OUEST) * KX / COTE), int((NORD - SUD) * KY / RANG)
plan = lambda lo, la: ((lo - OUEST) * KX, (NORD - la) * KY)         # x vers l'est, y vers le sud, en mètres
centre = lambda i: ((i % NC + .5 + (i // NC & 1) * .5) * COTE, (i // NC + .5) * RANG)


def tuile(x, y):
    """La tuile dont le centre est le plus proche, ou -1 hors du cadre."""
    r0, best = int(y / RANG), (1e9, -1)
    for r in (r0 - 1, r0, r0 + 1):
        c = round(x / COTE - .5 - (r & 1) * .5)
        d = math.hypot((c + .5 + (r & 1) * .5) * COTE - x, (r + .5) * RANG - y)
        if d < best[0]:
            best = (d, r * NC + c if 0 <= r < NR and 0 <= c < NC else -1)
    return best[1]


def voisines(i):
    r, c, o = i // NC, i % NC, i // NC & 1
    return [(r + a) * NC + c + b for a, b in ((0, 1), (1, o), (1, o - 1), (0, -1), (-1, o - 1), (-1, o)) if 0 <= r + a < NR and 0 <= c + b < NC]


VOIS = [voisines(i) for i in range(NR * NC)]


def raster(url):
    with rasterio.open(url) as s:
        w = from_bounds(OUEST - .01, SUD - .01, EST + .01, NORD + .01, s.transform).round_offsets().round_lengths()
        t = s.window_transform(w)
        return s.read(1, window=w), t


def moyenne(a, t, pas):
    """Moyenne d'une image sur chaque tuile, par points serrés dans un disque de 50 m."""
    pts = [(u, v) for u in np.arange(-45, 46, pas) for v in np.arange(-45, 46, pas) if math.hypot(u, v) <= 50]
    x, y = np.array([centre(i) for i in range(NR * NC)]).T
    lo, la = OUEST + x / KX, NORD - y / KY
    return np.mean([a[((la - v / KY - t.f) / t.e).astype(int), ((lo + u / KX - t.c) / t.a).astype(int)] for u, v in pts], 0)


def overture(chemin, colonnes):
    px = os.environ.get("HTTPS_PROXY") or os.environ.get("https_proxy")
    ca = os.environ.get("SSL_CERT_FILE") or "/etc/ssl/certs/ca-certificates.crt"
    s3 = pafs.S3FileSystem(anonymous=True, region="us-west-2", tls_ca_file_path=ca, **({"proxy_options": px} if px else {}))
    f = (pc.field("bbox", "xmin") < EST) & (pc.field("bbox", "xmax") > OUEST) & (pc.field("bbox", "ymin") < NORD) & (pc.field("bbox", "ymax") > SUD)
    L = ds.dataset(OVERTURE + chemin, filesystem=s3, format="parquet").to_table(columns=colonnes, filter=f).to_pylist()
    return [((o["names"] or {}).get("primary") or "", shapely.from_wkb(o["geometry"]), o) for o in sorted(L, key=lambda o: o["id"])]


def chemin(depart, arrivee, cout):
    D, P, Q = {depart: 0}, {}, [(0, depart)]
    while Q:
        d, i = heapq.heappop(Q)
        if i in arrivee:
            o = [i]
            while o[-1] != depart:
                o.append(P[o[-1]])
            return o[::-1]
        if d > D[i]:
            continue
        for j in VOIS[i]:
            c = cout(i, j)
            if c is not None and d + c < D.get(j, 1e18):
                D[j], P[j] = d + c, i
                heapq.heappush(Q, (d + c, j))


# ---------- relief et bois ----------
dem, tdem = raster(DEM)
wc, twc = raster(BOIS)
alt = moyenne(dem, tdem, 15)
arbres = moyenne((wc == 10).astype(float), twc, 10)
dem_en = lambda x, y: float(dem[int((NORD - y / KY - tdem.f) / tdem.e), int((OUEST + x / KX - tdem.c) / tdem.a)])

# ---------- cours d'eau : de centre en centre ----------
cadre = shapely.box(0, 0, NC * COTE, NR * RANG)
traits = {}
for nom, g, o in overture("theme=base/type=water/", ["id", "geometry", "subtype", "class", "names", "bbox"]):
    if nom and o["subtype"] in ("river", "stream") and g.geom_type == "LineString":
        traits.setdefault(nom, []).append(shapely.transform(g, lambda p: np.column_stack(plan(p[:, 0], p[:, 1]))))


def morceaux(nom):
    """Les parties d'un cours d'eau dans le cadre, chacune de l'amont vers l'aval."""
    m = shapely.line_merge(shapely.union_all(traits.get(nom, [])), directed=True).intersection(cadre)
    return sorted((p for p in getattr(m, "geoms", [m]) if p.geom_type == "LineString" and p.length > 300), key=lambda p: -p.length)


eaux, prises, niveau = [], {}, {}                    # prises : tuile -> cours d'eau


def poser(nom, genre, ligne):
    """Suit la ligne de tuile en tuile, et s'arrête au premier cours d'eau déjà posé."""
    brut = []
    for d in np.arange(0, ligne.length, 10):
        i = tuile(*ligne.interpolate(d).coords[0])
        if i >= 0 and (not brut or brut[-1] != i):
            brut.append(i)
    T = []
    for i in brut:                                   # on coupe les boucles, et les tuiles à peine effleurées
        if i in T:
            del T[T.index(i) + 1:]
            continue
        while len(T) > 1 and i in VOIS[T[-2]]:
            T.pop()
        T.append(i)
    for n, i in enumerate(T):
        if i in prises:
            del T[n + 1:]
            break
    if len(T) < 4 or any(b not in VOIS[a] for a, b in zip(T, T[1:])):
        return False
    z, bas = [], 1e9
    for i in T:                                      # l'eau descend toujours ; son niveau est entre le fond et la tuile
        x, y = centre(i)
        p = ligne.interpolate(ligne.project(shapely.Point(x, y)))
        bas = min(bas, (alt[i] + min(alt[i], dem_en(p.x, p.y))) / 2 if genre != "fleuve" else dem_en(p.x, p.y))
        z.append(bas)
    fin = niveau.get(T[-1])
    for i, h in zip(T, z):
        if i not in niveau:
            niveau[i] = max(h, fin) if fin is not None else h
            prises[i] = nom
    eaux.append({"nom": nom, "type": genre, "largeur": LARGEUR_DE.get(nom, LARGEUR[genre]), "tuiles": T})
    return True


for nom, genre in [("Le Rhône", "fleuve")] + [(n, "riviere") for n in RIVIERES]:
    for p in morceaux(nom):
        poser(nom, genre, p)
ruisseaux = sorted(((sum(p.length for p in morceaux(n)), n) for n in traits if n not in RIVIERES and n != "Le Rhône"), reverse=True)
for l, nom in ruisseaux:
    if l >= RUISSEAU_MIN * 1000:
        for p in morceaux(nom)[:1]:
            poser(nom, "ruisseau", p)
for i, h in niveau.items():
    alt[i] = h
alt = np.round(alt, 1)

# ---------- lieux ----------
lieux = []
for nom, g, o in overture("theme=divisions/type=division/", ["id", "geometry", "subtype", "class", "names", "bbox"]):
    if nom in LIEUX and o["class"] in ("village", "town", "city"):
        lieux.append({"nom": RENOMME.get(nom, nom), "rang": LIEUX[nom], "tuile": tuile(*plan(g.x, g.y))})
lieux = sorted((l for l in lieux if l["tuile"] >= 0), key=lambda l: (-l["rang"], l["nom"]))
ou = {l["nom"]: l["tuile"] for l in lieux}

# ---------- le canal de Givors, du bassin de Rive-de-Gier au Rhône ----------
# La vallée est trop étroite pour lui laisser partout ses propres tuiles : il y monterait et descendrait de 347 m.
# Il peut donc partager une tuile avec la rivière ; l'application les dessine alors côte à côte. Tracé supposé, pas celui de 1780.
fleuve = {t for e in eaux if e["type"] == "fleuve" for t in e["tuiles"]}
gier = next(e for e in eaux if e["nom"] == "Le Gier")["tuiles"]


def voie_de_vallee(depart, arrivee, partage):
    def cout(i, j):
        if abs(alt[i] - alt[j]) > RUPTURE or (j in prises and j not in arrivee and j not in gier):
            return None
        return 1 + .3 * abs(alt[i] - alt[j]) + 3 * max(0, alt[j] - alt[i]) + (partage if j in gier else 0)
    return chemin(depart, arrivee, cout)


proche = lambda T, t: min(T, key=lambda i: math.dist(centre(i), centre(t)))
canal = voie_de_vallee(proche(gier, ou["Rive-de-Gier"]), {t for t in fleuve if math.dist(centre(t), centre(ou["Givors"])) < 2500}, .5)
eaux.append({"nom": "Canal de Givors", "type": "canal", "largeur": LARGEUR["canal"], "tuiles": canal})

# ---------- sols ----------
ecart = np.array([max(abs(alt[i] - alt[j]) for j in VOIS[i]) for i in range(NR * NC)])
sol = np.zeros(NR * NC, np.uint8)
for i in range(NR * NC):
    if i in fleuve:
        sol[i] = 4
    elif ecart[i] <= LABOUR and alt[i] < 850:
        sol[i] = 0
    elif ecart[i] <= RUPTURE and alt[i] < 1000:
        sol[i] = 1
    else:
        sol[i] = 2 if arbres[i] > .3 else 3

b64 = lambda a: base64.b64encode(a.tobytes()).decode()
carte = {
    "version": 1, "nom": "Vallée du Gier", "colonnes": NC, "rangs": NR, "cote": COTE, "rupture": RUPTURE,
    "cadre": {"sud": SUD, "nord": NORD, "ouest": OUEST, "est": EST},
    "sources": "Relief : Copernicus DEM 30 m, © DLR et Airbus, fourni par l'ESA et l'Union européenne. Bois : ESA WorldCover 2021. Eaux et lieux : © les contributeurs d'OpenStreetMap, par Overture Maps.",
    "sols": SOLS, "eaux": eaux, "lieux": lieux,
    "altitude": b64(np.round(alt * 10).astype("<u2")), "sol": b64(sol),
}
sortie = Path(__file__).resolve().parent.parent / "donnees" / "carte.json"
sortie.write_text(json.dumps(carte, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

print(f"{NC} × {NR} = {NC * NR} tuiles ; altitudes {alt.min():.0f} à {alt.max():.0f} m ; {sortie.stat().st_size // 1024} Ko")
print("sols :", {s: int((sol == k).sum()) for k, s in enumerate(SOLS)})
print("passages en falaise : %.1f %%" % (100 * np.mean([abs(alt[i] - alt[j]) > RUPTURE for i in range(NR * NC) for j in VOIS[i]])))
for e in eaux:
    print(f"  {e['type']:9} {e['nom']:32} {len(e['tuiles']):4} tuiles, {alt[e['tuiles'][0]]:.0f} → {alt[e['tuiles'][-1]]:.0f} m")
ecarts = [alt[b] - alt[a] for a, b in zip(canal, canal[1:])]
print(f"canal : {len(canal)} tuiles, dont {len(set(canal) & set(gier))} partagées avec le Gier ; plus grand écart {max(map(abs, ecarts)):.1f} m, remontées {sum(h for h in ecarts if h > 0):.0f} m")
print("lieux :", ", ".join(l["nom"] for l in lieux))
