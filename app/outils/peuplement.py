"""Peuple la carte de la V0.0.1 : bourgs, hameaux, fermes, champs, mines, ateliers, routes, en 1800.

Lit donnees/carte.json et outils/lieux-dits.json, écrit donnees/peuplement.json : la situation de départ.
Aucun hasard : deux exécutions donnent le même fichier.

  python3 app/outils/peuplement.py

Ce qui est vrai : la place des bourgs et des hameaux, la population des communes dont le chiffre est connu.
Ce qui est supposé : tout le reste (métiers, propriétaires, tracé des routes, champs).
"""
import base64, heapq, json, math
from array import array
from collections import Counter, defaultdict
from pathlib import Path

ICI = Path(__file__).resolve().parent
C = json.loads((ICI.parent / "donnees" / "carte.json").read_text(encoding="utf-8"))
DITS = json.loads((ICI / "lieux-dits.json").read_text(encoding="utf-8"))

# ---------- réglages ----------
# Habitants en 1800 : Geneawiki, d'après EHESS (Cassini) et INSEE. Longes comprend Trèves, commune séparée en 1849.
RECENSES = {"Rive-de-Gier": 4263, "Givors": 3235, "Échalas": 832, "Saint-Paul-en-Jarez": 1800, "Saint-Martin-la-Plaine": 1622, "Longes": 1274,
            "Cellieu": 846, "Farnay": 374, "Dargoire": 217, "Saint-Romain-en-Jarez": 1116, "Riverie": 379, "Saint-Didier-sous-Riverie": 1120,
            "Chassagny": 442, "Grigny": 928}
REUNIES = {"Trèves": "Longes"}
POP = 100
CHAMPS = {"hameau": 70, "ferme": 150}               # tuiles labourables par pop (D39)
GRANDES = 8                                         # grandes fermes de 3 pops
# bourg : lieux de travail (genre, nom, lieu-dit proche, pops), et maisons bourgeoises
METIERS = {
    "Rive-de-Gier": ([("mine", "Mine d'Égarande", "Égarande", 7), ("mine", "Mine de la Cappe", "La Cappe", 7), ("mine", "Mine de Couzon", "Couzon", 5), ("mine", "Mine des Combes", "Les Combes", 5),
                      ("atelier", "Atelier de Rive-de-Gier", None, 5), ("depot", "Dépôt de Rive-de-Gier", None, 6), ("entrepot", "Entrepôt de Rive-de-Gier", None, 2)], 5),
    "Givors": ([("atelier", "Atelier de Givors", None, 11), ("depot", "Dépôt de Givors", None, 10), ("entrepot", "Entrepôt de Givors", None, 3)], 5),
    "Saint-Paul-en-Jarez": ([("atelier", "Atelier de Saint-Paul", None, 5)], 2),
    "Saint-Martin-la-Plaine": ([("atelier", "Atelier de Saint-Martin", None, 3)], 1),
    "Saint-Genis-Terrenoire": ([("mine", "Mine de la Péronnière", "La Péronnière", 7)], 1),
    "Saint-Didier-sous-Riverie": ([("atelier", "Atelier de Saint-Didier", None, 3)], 1),
}
MARCHE_LOIN, MARCHE_PLEIN = 20, 50                  # D65
TRAJET_MAX = 40                                     # tuiles par la route, une heure de marche
VOIE = {"chemin": 4, "pavee": 10}                   # places de logement selon la meilleure route (objets.md §3.4)
PLACES = [2, 6, 10, 9, 8, 7, 6]                     # et selon le nombre de directions reliées
MODERNE = ("Lotissement", "Place", "Quartier", "Cité", "Les Cités", "La Gare", "Zone", "Square", "Saint-", "Le Canal", "Le Village", "Sous le", "Le Bourg")

# ---------- la grille ----------
NC, NR, RUPTURE = C["colonnes"], C["rangs"], C["rupture"]
N = NC * NR
lire = lambda s, t: array(t, base64.b64decode(s))
alt = [a / 10 for a in lire(C["altitude"], "H")]
sol = list(lire(C["sol"], "B"))
LABOUR, PRAIRIE, BOIS, LANDE, EAU = range(5)
centre = lambda i: (i % NC + .5 + (i // NC & 1) * .5, (i // NC + .5) * .8660254)
dist = lambda i, j: math.dist(centre(i), centre(j))


def voisines(i):
    r, c, o = i // NC, i % NC, i // NC & 1
    return [(r + a) * NC + c + b for a, b in ((0, 1), (1, o), (1, o - 1), (0, -1), (-1, o - 1), (-1, o)) if 0 <= r + a < NR and 0 <= c + b < NC]


V = [voisines(i) for i in range(N)]
lien = lambda a, b: (a, b) if a < b else (b, a)


def alea(a, b=0, c=0):
    h = (a * 374761393 ^ b * 668265263 ^ c * 1274126177) & 0xffffffff
    h = (h ^ h >> 13) * 1274126177 & 0xffffffff
    return (h ^ h >> 16) / 4294967296


eau_lien, eau_tuile = set(), {}
for e in C["eaux"]:
    for a, b in zip(e["tuiles"], e["tuiles"][1:]):
        eau_lien.add(lien(a, b))
    for t in e["tuiles"]:
        eau_tuile.setdefault(t, e["type"])
fleuve = {t for t in range(N) if sol[t] == EAU}
canal = next(e for e in C["eaux"] if e["type"] == "canal")["tuiles"]
bourg = {l["nom"]: l["tuile"] for l in C["lieux"]}


def rive(depart):
    """Les tuiles qu'on atteint à pied sec : la rive gauche du Rhône n'a pas de pont."""
    vu, P = {depart}, [depart]
    while P:
        i = P.pop()
        for j in V[i]:
            if j not in vu and j not in fleuve and abs(alt[i] - alt[j]) <= RUPTURE:
                vu.add(j)
                P.append(j)
    return vu


TERRE = rive(bourg["Rive-de-Gier"])
centre_de = {n: t for n, t in bourg.items() if n not in REUNIES}


def depuis(sources, cout, limite=1e9):
    """Distances depuis plusieurs tuiles à la fois ; rend la distance, le précédent et la source."""
    D, P, S, Q = {}, {}, {}, []
    for n, s in enumerate(sources):
        D[s], S[s] = 0, s
        heapq.heappush(Q, (0, n, s))
    while Q:
        d, _, i = heapq.heappop(Q)
        if d > D[i]:
            continue
        for j in V[i]:
            c = cout(i, j)
            if c is None:
                continue
            e = d + c
            if e <= limite and e < D.get(j, 1e18) - 1e-9:
                D[j], P[j], S[j] = e, i, S[i]
                heapq.heappush(Q, (e, j, j))
    return D, P, S


marche = lambda i, j: 1 + .08 * abs(alt[i] - alt[j]) if j in TERRE and abs(alt[i] - alt[j]) <= RUPTURE else None
_, _, S = depuis(sorted(set(bourg.values())), marche)
nom_de = {t: n for n, t in bourg.items()}
commune = {i: REUNIES.get(nom_de[s], nom_de[s]) for i, s in S.items()}

# ---------- la population de chaque commune ----------
terres = Counter(commune.values())
RURALES = [n for n in RECENSES if n not in ("Rive-de-Gier", "Givors")]
densite = sum(RECENSES[n] for n in RURALES) / sum(terres[n] for n in RURALES)
habitants = {n: RECENSES.get(n) or round(densite * terres[n]) for n in terres}
# Le hameau et la mine de Saint-Genis, commune minière, portent plus de monde que ses champs
pops_de = {n: max(1, round(h / POP)) for n, h in habitants.items()}

# ---------- les routes ----------
routes, relie = {}, defaultdict(set)                # lien -> type, tuile -> voisines reliées
reserve = set()                                     # tuiles qu'une route évite


def cout_route(i, j):
    if j not in TERRE or abs(alt[i] - alt[j]) > RUPTURE or lien(i, j) in eau_lien:
        return None
    if lien(i, j) in routes:
        return .35
    h = abs(alt[i] - alt[j])
    return 1 + .22 * max(0, h - 1) + (5 if j in eau_tuile else 0) + (.4 if sol[j] == BOIS else 0) + (5 if j in reserve else 0) + .3 * alea(j, 5)


def tracer(depart, buts, genre):
    buts = set(buts)
    if depart in buts:
        return [depart]
    D, P, Q = {depart: 0}, {}, [(0, depart)]
    while Q:
        d, i = heapq.heappop(Q)
        if i in buts:
            o = [i]
            while o[-1] != depart:
                o.append(P[o[-1]])
            for a, b in zip(o, o[1:]):
                if routes.get(lien(a, b)) != "pavee":
                    routes[lien(a, b)] = genre
                relie[a].add(b)
                relie[b].add(a)
            return o[::-1]
        if d > D[i]:
            continue
        for j in V[i]:
            c = cout_route(i, j)
            if c is not None and d + c < D.get(j, 1e18):
                D[j], P[j] = d + c, i
                heapq.heappush(Q, (d + c, j))
    raise SystemExit(f"pas de route depuis {depart}")


bord = [i for i in TERRE if i % NC in (0, NC - 1) or i // NC in (0, NR - 1)]
# sorties : Saint-Chamond et Saint-Étienne au sud-ouest par la vallée, Lyon au nord-est par la rive droite du Rhône
gier = next(e for e in C["eaux"] if e["nom"] == "Le Gier")["tuiles"]
rhone = next(e for e in C["eaux"] if e["type"] == "fleuve")["tuiles"]
sortie_ouest = min((i for i in bord if i % NC == 0 and i not in eau_tuile), key=lambda i: abs(alt[i] - alt[gier[0]]) * .05 + dist(i, gier[0]))
sortie_nord = min((i for i in bord if i // NC == 0 and i not in eau_tuile), key=lambda i: dist(i, bourg["Grigny"]))
tracer(bourg["Rive-de-Gier"], [bourg["Givors"]], "pavee")
tracer(sortie_ouest, [bourg["Rive-de-Gier"]], "pavee")
tracer(bourg["Givors"], [bourg["Grigny"]], "pavee")
tracer(bourg["Grigny"], [sortie_nord], "pavee")
# de bourg en bourg : chacun est relié à ses deux plus proches
for n, t in sorted(bourg.items(), key=lambda x: x[1]):
    for _, u in sorted((dist(t, u), u) for u in bourg.values() if u != t)[:2]:
        tracer(t, [u], "chemin")
# les quais : le bassin de Rive-de-Gier, et le bas du canal à Givors
quai = {"Rive-de-Gier": canal[1], "Givors": min(canal[-14:-1], key=lambda t: dist(t, bourg["Givors"]))}
for n, t in quai.items():
    tracer(t, [bourg[n]], "pavee")

# ---------- bâtiments et pops ----------
batiments, pops, pris = [], [], {}


def batir(genre, nom, tuile, com, **plus):
    b = {"id": len(batiments), "genre": genre, "nom": nom, "tuile": tuile, "commune": com, **plus}
    assert tuile not in pris, (nom, tuile)
    pris[tuile] = b["id"]
    reserve.add(tuile)
    batiments.append(b)
    return b


def loger(metier, logement, travail):
    pops.append({"id": len(pops), "metier": metier, "logement": logement["id"], "travail": travail["id"] if travail else None, "commune": logement["commune"]})


libre = lambda t: t in TERRE and t not in pris and t not in fleuve
plat = lambda t: max(abs(alt[t] - alt[j]) for j in V[t])


def place(pres, rayon=12, sur_route=True, groupe=True):
    """La tuile libre la plus commode près d'un point : proche, plate, au bord d'une route, hors de l'eau, contre les autres dans un bourg."""
    def note(t):
        return dist(t, pres) + .25 * plat(t) + (2.5 if t in eau_tuile else 0) + (3 if sur_route and t not in relie else 0) + (2 if sol[t] == BOIS else 0) + .4 * alea(t, 3) - (1.1 * min(3, sum(v in pris for v in V[t])) if groupe else 0)
    L = [t for t in range(N) if libre(t) and dist(t, pres) <= rayon and plat(t) <= 20]
    return min(L, key=note)


def capacite(t):
    n = len(relie[t])
    return min(PLACES[min(n, 6)], max((VOIE[routes[lien(t, u)]] for u in relie[t]), default=2))


dit = {}
for nom, t, h in DITS:
    dit.setdefault(nom, t)
artificiel = lambda nom: nom.startswith(MODERNE)

for n, t in sorted(bourg.items(), key=lambda x: x[1]):
    batir("marche", f"Marché de {n}", t, commune[t])
for n, t in quai.items():
    batir("quai", f"Quai de {n}", t, commune[t])

# 1. lieux de travail des bourgs
emplois = defaultdict(list)
for n, (L, _) in METIERS.items():
    for genre, nom, lieu, k in L:
        pres = dit[lieu] if lieu else quai.get(n, bourg[n]) if genre in ("depot", "entrepot") else bourg[n]
        b = batir(genre, nom, place(pres, 9 if lieu else 14), n, places=k)
        emplois[n].append(b)
        tracer(b["tuile"], [bourg[n]], "chemin" if genre in ("mine", "atelier") else "pavee")

# 2. les logements des bourgs, le long des routes : ouvriers d'abord, puis maisons bourgeoises
METIER = {"mine": "mineur", "atelier": "tisserand", "depot": "voiturier", "entrepot": "magasinier"}


def logement(com, pres, nom):
    """Un logement qui a encore de la place, sinon une nouvelle tuile."""
    for b in batiments:
        if b["genre"] == "logement" and b["commune"] == com and b["quartier"] == pres and b["habitants"] < min(5, capacite(b["tuile"])):
            return b
    t = place(pres, 10)
    tracer(t, [pres], "pavee" if com in quai else "chemin")
    return batir("logement", f"Logements de {nom}", t, com, quartier=pres, habitants=0)


for n, (L, bourgeois) in METIERS.items():
    for e in emplois[n]:
        ecart = dist(e["tuile"], bourg[n]) > 15     # trop loin du bourg : on loge près du puits
        for _ in range(e["places"]):
            b = logement(n, e["tuile"] if ecart else bourg[n], e["nom"][8:] if ecart else n)
            b["habitants"] += 1
            loger(METIER[e["genre"]], b, e)
    for k in range(bourgeois):
        if k % 3 == 0:
            t = place(bourg[n], 10)
            tracer(t, [bourg[n]], "pavee" if n in quai else "chemin")
            m = batir("maitre", f"Maisons de maître de {n}", t, n, habitants=0)
        m["habitants"] += 1
        loger("bourgeois", m, None)

# 3. les paysans : ce qui reste de chaque commune, dans ses vrais hameaux
paysans = {n: max(1, pops_de[n] - sum(e["places"] for e in emplois[n]) - METIERS.get(n, ([], 0))[1]) for n in sorted(pops_de)}
labour_de = Counter(commune[i] for i in TERRE if sol[i] == LABOUR)
# 3a. les grandes fermes : dans les communes qui ont le plus de labours par paysan, sur les terres les plus plates
fermes = []
for _ in range(GRANDES):
    def appetit(n):
        k = sum(1 for f in fermes if f["commune"] == n)
        return (labour_de[n] - k * 450) / (paysans[n] - 3 * k) if paysans[n] - 3 * k >= 5 and k < 2 else 0
    n = max(sorted(paysans), key=appetit)
    def note(t):
        R = [j for i in V[t] for j in V[i]]
        return sum(sol[j] == LABOUR for j in R) - .2 * sum(abs(alt[t] - alt[j]) for j in R) + .25 * min([30] + [dist(t, f["tuile"]) for f in fermes]) - .25 * abs(dist(t, bourg[n]) - 9)
    t = max((i for i in sorted(TERRE) if commune[i] == n and libre(i) and sol[i] == LABOUR and i not in eau_tuile and 6 < dist(i, bourg[n]) < 22), key=note)
    _, lieu = min((dist(t, u), nom) for nom, u, h in DITS if h and not artificiel(nom) and commune.get(u) == n)
    f = batir("ferme", f"Grande ferme, {lieu}", t, n, places=3)
    fermes.append(f)
    tracer(t, [bourg[n]], "chemin")
    l = batir("logement", f"Journaliers de {lieu}", place(t, 5), n, quartier=t, habitants=3)
    tracer(l["tuile"], [t], "chemin")
    for _ in range(3):
        loger("journalier", l, f)
reste = {n: paysans[n] - 3 * sum(1 for f in fermes if f["commune"] == n) for n in paysans}

# 3b. les hameaux : on prend un à un le lieu-dit le plus loin des autres, là où il reste des labours
occupes = [f["tuile"] for f in fermes]
for n in sorted(reste):
    L = [(nom, t) for nom, t, h in DITS if h and not artificiel(nom) and commune.get(t) == n and sol[t] != EAU]
    faits = list(occupes)
    for k in range(reste[n]):
        if k == 0 or not L:                         # un hameau au bourg, et d'autres s'il manque des lieux-dits
            nom, t = f"Paysans de {n}", place(bourg[n], 14)
        else:
            def note(x):
                arable = sum(1 for i in V[x[1]] for j in V[i] if sol[j] == LABOUR)
                return min(8, min((dist(x[1], u) for u in faits), default=8)) + .09 * arable - .04 * dist(x[1], bourg[n])
            nom, t = max(L, key=note)
            L.remove((nom, t))
            t = place(t, 6, sur_route=False, groupe=False)
        b = batir("hameau", nom, t, n, places=1, habitants=1)
        faits.append(t)
        loger("paysan", b, b)
for b in [b for b in batiments if b["genre"] == "hameau"]:
    tracer(b["tuile"], [t for t in relie if relie[t] and t != b["tuile"]], "chemin")

# ---------- les marchés : chaque pop en a un à 20 tuiles de route, de 50 clients au plus ----------


def par_la_route(sources, limite=1e9):
    return depuis(sources, lambda i, j: 1 if lien(i, j) in routes else None, limite)


maison = Counter(p["logement"] for p in pops)
habite = {batiments[b]["tuile"]: k for b, k in maison.items()}
LOIN = {t: par_la_route([t], 2 * MARCHE_LOIN)[0] for t in sorted(habite)}


def ouvrir(portee):
    """Les places à ouvrir en plus des bourgs : à chaque fois, celle qui sert le plus de pops mal servies."""
    M = [b["tuile"] for b in batiments if b["genre"] == "marche"]
    loin, neuves = {t for t in habite if not any(LOIN[t].get(m, 1e9) <= portee for m in M)}, []
    while loin:
        G = Counter()
        for t in sorted(loin):
            for u, d in LOIN[t].items():
                if d <= portee and libre(u):
                    G[u] += habite[t]
        u = max(sorted(G), key=lambda u: (G[u], -plat(u), -len([1 for v in V[u] if v in eau_tuile])))
        neuves.append(u)
        loin = {t for t in loin if LOIN[t].get(u, 1e9) > portee}
    return neuves


essais = {k: len(bourg) + len(ouvrir(k)) for k in (20, 30, 40)}
for t in ouvrir(MARCHE_LOIN):
    v = batiments[pris[min(sorted(habite), key=lambda u: LOIN[u].get(t, 1e9))]]
    batir("marche", f"Marché de {v['nom'].replace('Paysans de ', '').replace('Journaliers de ', '')}", t, commune[t])
M = [b for b in batiments if b["genre"] == "marche"]
D, _, S = par_la_route([b["tuile"] for b in M], MARCHE_LOIN)
clients = Counter()
for p in pops:
    p["marche"] = pris[S[batiments[p["logement"]]["tuile"]]]
    clients[p["marche"]] += 1

# ---------- les champs et les prairies : chaque exploitation prend les plus proches (D44) ----------
exploit = [b for b in batiments if b["genre"] in ("hameau", "ferme")]
ferme_de = {}
quota = {b["id"]: CHAMPS[b["genre"]] * b["places"] for b in exploit}


def repartir(nature, quota, portee):
    """Les exploitations avancent ensemble, tuile par tuile ; chacune s'arrête à son compte."""
    Q = [(0, b["id"], b["tuile"]) for b in exploit]
    vu, pris_par = set(), Counter()
    heapq.heapify(Q)
    while Q:
        d, f, t = heapq.heappop(Q)
        if (f, t) in vu or pris_par[f] >= quota.get(f, 1e9):
            continue
        vu.add((f, t))
        if sol[t] == nature and t not in pris and t not in ferme_de:
            ferme_de[t] = f
            pris_par[f] += 1
        poids = 1 if batiments[f]["genre"] == "hameau" else .6
        for j in V[t]:
            if j in TERRE and (f, j) not in vu and abs(alt[t] - alt[j]) <= RUPTURE and d + poids <= portee:
                heapq.heappush(Q, (d + poids * (1 + .05 * abs(alt[t] - alt[j])) + .3 * alea(j, f), f, j))
    return pris_par


labours = repartir(LABOUR, quota, 26)
pres = repartir(PRAIRIE, {}, 14)
for b in exploit:
    b["labours"], b["prairies"] = labours[b["id"]], pres[b["id"]]

# ---------- les parcelles : 4 à 14 tuiles voisines d'une même exploitation ----------
parcelle, parcelles = {}, 0
for t in sorted(ferme_de, key=lambda t: alea(t, 23)):
    if t in parcelle:
        continue
    P, but = [t], 4 + int(alea(t, 24) * 11)
    parcelle[t] = parcelles
    while len(P) < but:
        B = {u for p in P for u in V[p] if u not in parcelle and ferme_de.get(u) == ferme_de[t] and sol[u] == sol[t] and abs(alt[u] - alt[p]) <= RUPTURE}
        if not B:
            break
        u = max(sorted(B), key=lambda u: 1.2 * sum(v in P for v in V[u]) - .5 * dist(u, t) + .5 * alea(u, 25))
        parcelle[u] = parcelles
        P.append(u)
    parcelles += 1

# ---------- les propriétaires : chaque bien va à la maison bourgeoise la moins dotée des environs ----------
maisons = [p for p in pops if p["metier"] == "bourgeois"]
VALEUR = {"mine": 200, "atelier": 60, "depot": 60, "entrepot": 80, "logement": 15, "ferme": 20, "hameau": 10}
biens = Counter()
for b in sorted((b for b in batiments if b["genre"] in VALEUR), key=lambda b: (-VALEUR[b["genre"]], b["id"])):
    v = VALEUR[b["genre"]] + b.get("labours", 0) * .5 + b.get("prairies", 0) * .2
    m = min(maisons, key=lambda p: biens[p["id"]] + .8 * dist(batiments[p["logement"]]["tuile"], b["tuile"]))
    biens[m["id"]] += v
    b["proprietaire"] = m["id"]
NOMS = ["Bonnard", "Chavanne", "Dugas", "Fleurdelix", "Guérin", "Hervier", "Jullien", "Laval", "Mollard", "Neyret", "Poyet", "Richard", "Sauzet", "Thiollière", "Vachon", "Verney", "Combe"]
for k, p in enumerate(maisons):
    p["nom"] = f"Maison {NOMS[k]}"                  # noms inventés

# ---------- marchés extérieurs : là où les voies sortent du cadre ----------
dehors = [{"nom": "Lyon, par la route", "voie": "pavee", "tuile": sortie_nord}, {"nom": "Lyon, par le Rhône", "voie": "fleuve", "tuile": rhone[0]},
          {"nom": "Le Rhône, vers le sud", "voie": "fleuve", "tuile": rhone[-1]}, {"nom": "Saint-Chamond et Saint-Étienne", "voie": "pavee", "tuile": sortie_ouest}]

# ---------- les voies, en suites de tuiles d'un carrefour à l'autre ----------
carrefour = {t for t in relie if len(relie[t]) != 2 or len({routes[lien(t, u)] for u in relie[t]}) > 1}
voies, faits = [], set()
for t in sorted(carrefour):
    for u in sorted(relie[t]):
        if lien(t, u) in faits:
            continue
        T = [t, u]
        faits.add(lien(t, u))
        while T[-1] not in carrefour:
            T.append(next(v for v in relie[T[-1]] if v != T[-2]))
            faits.add(lien(T[-1], T[-2]))
        voies.append({"type": routes[lien(t, u)], "tuiles": T})
assert faits == set(routes), "une boucle de route sans carrefour"

for b in batiments:
    b.pop("quartier", None)
b64 = lambda d: base64.b64encode(array("H", [d.get(i, -1) + 1 for i in range(N)]).tobytes()).decode()
sortie = {
    "version": 1, "annee": 1800,
    "communes": [{"nom": n, "habitants": habitants[n], "connu": n in RECENSES, "pops": sum(p["commune"] == n for p in pops)} for n in sorted(habitants)],
    "batiments": batiments, "pops": pops, "voies": voies, "dehors": dehors,
    "exploitation": b64(ferme_de), "parcelle": b64(parcelle),       # par tuile : numéro + 1, ou 0
}
f = ICI.parent / "donnees" / "peuplement.json"
f.write_text(json.dumps(sortie, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")

# ---------- bilan ----------
print(f"{len(pops)} pops, {len(batiments)} bâtiments, {len(voies)} voies, {parcelles} parcelles ; {f.stat().st_size // 1024} Ko")
print("métiers :", dict(Counter(p["metier"] for p in pops)))
print("bâtiments :", dict(Counter(b["genre"] for b in batiments)))
print("communes :", ", ".join(f"{n} {habitants[n]}{'' if n in RECENSES else ' (estimé)'}" for n in sorted(habitants)), "; total", sum(habitants.values()))
km = Counter(routes.values())
print("routes :", {k: f"{v / 10:.0f} km" for k, v in km.items()}, "; ponts :", sum(1 for t in relie if t in eau_tuile))
L = [labours[b["id"]] / quota[b["id"]] for b in exploit]
print(f"labours : {sum(labours.values())} sur {sum(quota.values())} voulus ; exploitations à moins de 80 % : {sum(x < .8 for x in L)} sur {len(L)} ; prairies louées {sum(pres.values())}")
print("marchés :", len(M), "; selon la portée :", essais, "; plus de clients :", clients.most_common(3))
ferme_pops = Counter(p["metier"] for p in pops)
r = sum(min(1, labours[b["id"]] / quota[b["id"]]) * (1.5 if b["genre"] == "hameau" else 3) * b["places"] for b in exploit)
print(f"nourriture : {r:.0f} rations par jour pour {len(pops) + ferme_pops['bourgeois']} consommées")
