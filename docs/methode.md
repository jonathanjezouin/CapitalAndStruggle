# Méthode de travail

*L'auteur travaille surtout depuis son téléphone et lit peu les docs. Les docs servent de mémoire aux agents ; l'auteur, lui, décide et juge.*

## Deux rails séparés

| Rail | Quoi | Rythme |
|---|---|---|
| **Conception** | Discuter des domaines, trancher, faire des maquettes jetables | Libre, depuis le téléphone, sans limite. Rien ne se construit. |
| **Développement** | Des chantiers qui codent ce dont le jalon a besoin | **Un seul chantier à la fois**, tenu par le jalon |

La conception peut prendre de l'avance sans danger. Le code ne suit que les jalons.

## Trois types de conversations

| Conversation | Rôle | Docs touchées |
|---|---|---|
| **Pilotage** | État global, tri des idées, choix du prochain chantier, évolution des jalons | `feuille-de-route.md`, `frigo.md`, `questions.md`, `journal.md` |
| **Conception d'un domaine** | Faire mûrir des notions (💡 → ✏️ → 📐) | `domaines/*.md`, `decisions.md`, `interactions.md` |
| **Chantier** | Fiche à valider, **puis** code, tests et preuves | `chantiers/NN-*.md`, le code |

On peut ouvrir une conversation de pilotage neuve à tout moment : l'agent repart de la feuille de route.

## Concevoir au bon niveau

- **Global** : seulement `interactions.md`, c'est-à-dire comment les domaines se parlent.
- **Par domaine** : un paragraphe d'intention et des notions au niveau 💡 ou ✏️.
- **Détail (📐)** : seulement quand un chantier en a besoin. L'auteur donne l'intention ; l'agent propose le détail avec des options ; l'auteur tranche.
- **Chiffres et formules fines** : jamais à l'avance. Les essais les fixent.
- Chaque domaine entre d'abord dans le jeu en **version naïve**, pour faire apparaître les collisions tôt.

## Les nouveautés

1. **Noter tout de suite**, en une ligne, dans `frigo.md` → *À trier*. On ne change pas de chantier.
2. **Trier en pilotage**, avec une seule question : *est-ce nécessaire pour le jalon en cours ?* Destinations possibles : un chantier, une question, une décision, une notion de domaine, le frigo, ou l'abandon.

## La vie d'un chantier

1. **Fiche** (copie de `chantiers/modele.md`) : l'agent la rédige, l'auteur la valide. **Pas de code avant.**
2. **Exécution** sur une branche ; l'agent vérifie lui-même avec des tests et des captures.
3. **Preuve** envoyée à l'auteur : une capture, une courbe, un résultat de test résumé.
4. **Clôture** : fusion, découvertes triées, notions passées à ✅, feuille de route à jour.

Les tests de jalon, eux, se font sur l'ordinateur, avec l'application déployée.

## Les risques suivis à part

| Risque | Comment on le traite |
|---|---|
| L'émergence économique ne marche pas | Chantier 02, tôt |
| Les performances | Test de charge du moteur, tôt |
| Le graphisme | Le rendu est généré par le code ; l'auteur fait la direction artistique (juger, donner des références) |
