"""Comptes mensuels de la boucle de base (objets.md §14). Statique, sans simulation : python3 comptes.py
Unité : 1 part = ce qu'une pop journalière consomme en un mois. Monnaie : livres par mois et par pop."""
from math import pi, sqrt
PRIX = dict(nourriture=25, chauffage=3, vetements=6)   # reçu par le producteur
MARGE, LOYER, SALAIRE = 0.10, 5, 45                    # marge du marché, loyer du logement, salaire
OUVRIER = dict(nourriture=1, chauffage=1, vetements=1)
BOURGEOIS = dict(nourriture=2, chauffage=3, vetements=6)
def panier(b, loyer): return loyer + sum(PRIX[k]*q*(1+MARGE) for k, q in b.items())
print(f"Panier ouvrier {panier(OUVRIER, LOYER):.1f} pour un salaire de {SALAIRE} ; bourgeois {panier(BOURGEOIS, 4*LOYER):.1f}")
v = PRIX['vetements']
def lieu(nom, recette, **frais): print(f"{nom:22} recette {recette:6.1f}  frais {frais}  reste {recette-sum(frais.values()):6.1f}")
lieu("Hameau (70 t)", .5*25, fermage=6, vetements=v*(1+MARGE))
lieu("Grande ferme (150 t)", 3*25, salaire=45, fermage=15, outils=5)
lieu("Mine", 25*3, salaire=45, redevance=5, outils=10)
for p in (6, 3.5):
    lieu(f"Atelier, prix {p}", 12*p, salaire=45, matiere=15)
    lieu(f"Filature, prix {p}", 40*p, salaire=45, matiere=50, charbon=15, machines=20)
print("Fermage de 140 tuiles : hameaux", 2*6, "; grande ferme", 140*15/150)
B, O = 2, 28
for nom, surplus, tuiles, bois in (("Hameaux", .5, 70, True), ("Grandes fermes", 2, 150, False)):
    nour = O + 2*B; f = nour/surplus; t = f*tuiles
    vet = (f+O+6*B)/12; mine = (O+3*B+(0 if bois else f))/25; marche = nour/20
    reste = O-vet-mine-marche
    r = sqrt(t/.35*100*100*sqrt(3)/2/pi)/1000
    print(f"{nom}: {f:.0f} pops de campagne, {t:.0f} tuiles cultivées, rayon {r:.1f} km si 35 % cultivé, part rurale {f/(f+O+B):.0%} ; "
          f"emplois locaux vêtements {vet:.1f}, mine {mine:.1f}, marché {marche:.1f} ; sans emploi local {reste:.1f} sur {O}, soit {reste*12:.0f} parts de vêtements à exporter")
