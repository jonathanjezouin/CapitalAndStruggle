# Questions ouvertes

*Les questions sur les objets du jeu sont dans `objets.md`, §13.*

*Chaque question a une échéance : le jalon ou le chantier avant lequel il faut la trancher. Une question sans urgence n'est pas un problème. Une fois tranchée, elle part dans `decisions.md`.*

## À trancher pour J1

| # | Question | Échéance | Notes |
|---|---|---|---|
| Q01 | Le pas de temps : en partie tranché (D55 : horloge à l'heure, économie au jour). Comment le temps réel s'articule-t-il avec la pause ? | Chantier 01 | Couches jour / mois / année proposées dans `conception.md`. |
| Q02 | L'économie minimale du premier prototype : quels biens, quels marchés, quelle formation des prix ? | Chantier 02 | Piste : grain, textile, charbon, fer (`conception.md`). |
| Q03 | L'échelle du premier scénario : une ville et sa région (environ 50 × 50 km) ? | Chantier 03 | |
| Q10 | ~~Qu'est-ce qu'une « unité » de bâtiment ?~~ Réponse de principe : les capacités se comptent en places de pop par tuile (`objets.md`, §3.4). Valeurs à régler. | — | D24, D28 |
| Q04 | Sauvegarde : graine et journal des actions, ou instantané complet ? | Avant J3 | Le déterminisme (D14) rend le journal possible dès J1. |
| Q13 | Deux règles essayées au chantier 06 et absentes du modèle : le prix suit le niveau du stock, au lieu de bouger un peu chaque mois ; une pop qui a de l'épargne achète du superflu. Les garder ? | Avant de porter l'économie dans le moteur | `chantiers/06-scene-village.md`, « Écarts avec le modèle ». |
| Q14 | Que se passe-t-il quand une pop manque d'un bien ? Insatisfaction, départ, maladie, mortalité : à partir de combien de jours, et pour quel bien ? Demande de l'auteur (2027-01-01). | Avant de porter l'économie dans le moteur | Liens : `objets.md` §8.3 (mort), §14.2 (réserves) ; `prototypes/village/etat.js` calcule déjà un niveau de manque. |
| Q15 | Le cadre de la V0.0.1 : 21 × 15 km, de Rive-de-Gier à Givors (36 000 tuiles) ? Accepté par l'auteur s'il est presque autonome. | Fiche de la V0.0.1 | Mesuré (`prototypes/region`) : 18 000 tuiles labourables, 360 pops nourries selon §14, environ 210 avec des rendements prudents de 1800 ; population estimée, 200 à 280 pops. |
| Q16 | Fleuves et rivières comme les routes, de centre en centre, avec une largeur et un trafic par type ? Proposition de l'auteur, recommandée. Remplacerait les « tuiles d'eau » des grandes rivières (`objets.md` §4.2). | Fiche de la V0.0.1 | Rhône : environ 200 m réels, ramenés à une tuile. |
| Q17 | Ajouter la laine, produite par les prairies, comme matière première des vêtements ? | Fiche de la V0.0.1 | Aucun intrant des vêtements n'existe dans le modèle, sauf le charbon de la filature. |

## Plus tard

| # | Question | Échéance |
|---|---|---|
| Q05 | Combien de personnages simuler individuellement, et quand un groupe de population fait-il émerger un individu ? | J2 |
| Q06 | Droit et institutions (propriété, enclosure, expropriation, vote) : des paramètres par pays, qui évoluent par la politique ? | J2 |
| Q07 | Comment représenter les axes d'idées, et combien en faut-il ? | J5 |
| Q08 | Quelle part d'histoire imposée face à l'émergence pure, notamment dans les scénarios de départ ? | J4 |
| Q12 | Prestige : une notion unique, une réputation par milieu, ou rien de tel ? Comment se transmet-elle quand on change de rôle ? | J2 |
| Q09 | Architecture du cœur : faut-il figer une architecture entité-composant-système ? | Quand le besoin se présente |
