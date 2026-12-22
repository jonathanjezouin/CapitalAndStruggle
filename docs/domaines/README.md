# Domaines

> *Document antérieur au modèle actuel. En cas de contradiction, `../objets.md` l'emporte.*

*Les fiches de conception, une par domaine. Elles grossissent au fil des conversations de conception, indépendamment du code.*

Chaque notion d'une fiche a un niveau de maturité :

| Niveau | Sens |
|---|---|
| 💡 idée | Une intention, en une phrase |
| ✏️ esquisse | Le principe est clair, avec des options |
| 📐 spécifiée | Prête à coder : règles, données, critère de test |
| ✅ codée | Dans le moteur, avec un chantier de référence |

Une notion ne passe à « spécifiée » que lorsqu'un chantier en a besoin. Avant, on reste volontairement flou.

Les domaines se parlent uniquement par les grandeurs communes de `../interactions.md`.

| Domaine | Grandeurs dont il est propriétaire | Premier jalon concerné |
|---|---|---|
| [Espace et carte](espace-carte.md) | Sol (G1) | J1 |
| [Bâti](bati.md) | Bâtiments (G2) | J1 |
| [Flux](flux.md) | Réseaux (G3) | J1 (naïf), J4 |
| [Économie](economie.md) | Marchés (G6), Établissements (G7) | J1 |
| [Société et démographie](societe-demographie.md) | Population (G4) | J1 (naïf) |
| [Personnages et idées](personnages-idees.md) | Personnages (G5), Organisations (G12), Opinions (G8) | J2, J5 |
| [Politique et lois](politique-lois.md) | Règles (G9), Territoires (G10) | J2 (naïf) |
| [Conflits et diplomatie](conflits-diplomatie.md) | Relations entre États (G13) | J4 et après |
| [Interface et rendu](interface-rendu.md) | Rien : lit tout | J1 (visionneuse) |
