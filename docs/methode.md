# Méthode de travail

*Comment avancer seul, avec des agents IA, sans se perdre.*

## Le principe : planifier peu, et de près seulement

On ne liste pas tous les chantiers jusqu'au but final. Ils ne sont pas connus, et ils changeront à mesure que le jeu prendra forme. On planifie sur trois horizons, de plus en plus flous :

| Horizon | Où | Niveau de détail |
|---|---|---|
| **Les jalons** | `feuille-de-route.md` | 5 à 8 étapes, avec chacune un critère de réussite. Elles changent rarement. |
| **Les chantiers du jalon en cours** | `feuille-de-route.md` | Une courte liste, revue chaque semaine. Seuls les 1 à 3 prochains sont détaillés. |
| **Le chantier actif** | `chantiers/NN-nom.md` | Une fiche complète. **Un seul à la fois.** |

Tout le reste (idées, envies, découvertes) va dans `frigo.md` et ne demande aucune décision tout de suite.

## Les nouveautés : capturer d'abord, trier ensuite

Il en apparaîtra sans cesse. La règle :

1. **Capturer tout de suite**, en une ligne, dans `frigo.md`, section *À trier*. Cela vaut pour toi comme pour un agent qui découvre quelque chose en cours de chantier. Ne pas réfléchir plus loin, ne pas changer de chantier.
2. **Trier à la revue de la semaine.** Chaque ligne prend l'une de ces cinq destinations :
   - **chantier** : nécessaire au jalon en cours, on l'ajoute à la liste ;
   - **question** : une décision à prendre, elle va dans `questions.md` avec son échéance ;
   - **décision** : c'est déjà tranché, elle va dans `decisions.md` ;
   - **frigo** : bonne idée, mais pas pour ce jalon ;
   - **abandon** : on la raye, sans regret.

La question de tri est toujours la même : **est-ce nécessaire pour atteindre le critère du jalon en cours ?** Si ce n'est pas le cas, l'idée va au frigo.

## La vie d'un chantier

1. **Cadrage** : on copie `chantiers/modele.md`. L'agent rédige la fiche, tu la valides. Le critère de fin doit être vérifiable : un test, ou quelque chose qu'on voit dans le navigateur.
2. **Exécution** : sur une branche dédiée. L'agent note dans la fiche ce qu'il découvre et ce qu'il laisse de côté.
3. **Vérification** : tu regardes le résultat visible. Tu ne relis pas le code ligne à ligne.
4. **Clôture** : on fusionne. Les découvertes partent dans *À trier*, les décisions dans `decisions.md`, et la fiche passe au statut *terminé*.

Un chantier dure de quelques heures à quelques jours. S'il gonfle, on le coupe en deux.

## Qui fait quoi

| Travail | Toi | Agents |
|---|---|---|
| Décider (vision, ressenti, arbitrages) | Toi seul | Ils préparent les options et les compromis |
| Explorer (maquettes jetables, recherche historique, pistes graphiques) | Tu juges | Ils produisent vite ; on peut jeter |
| Construire (moteur, tests, outils) | Tu valides le résultat visible | Ils exécutent la fiche |

Au plus deux agents à la fois : l'un construit, l'autre explore. C'est ta relecture qui limite le rythme, pas leur production.

## La revue de la semaine (30 minutes)

1. Ce qui est fini, et ce qui bloque.
2. Vider la section *À trier* de `frigo.md`.
3. Relire `questions.md` : lesquelles arrivent à échéance ?
4. Mettre à jour la liste des chantiers du jalon et choisir le prochain.
5. Quelques lignes dans `journal.md`.

## Les jalons aussi peuvent changer

Si un chantier révèle que le plan est faux (par exemple, l'émergence économique ne fonctionne pas comme prévu), on le note comme décision et on réécrit le jalon. Le plan est un outil, pas un engagement.
