# Fixtures des tests

Valeurs produites par la maquette JavaScript (`prototypes/economie/sim.js`) lancée avec Node. Les tests vérifient que le moteur Rust donne exactement les mêmes nombres.

| Fichier | Contenu |
|---|---|
| `rng_7936.txt` | Les trois premiers tirages du générateur mulberry32 pour la graine 1 (7936 = 1 × 7919 + 17). |
| `math_v8.txt` | 800 calculs de `exp`, `log`, `pow` et `hypot` par V8 : opération, x, y, résultat, en bits. |
| `partie_ref_1.txt` | Partie de référence, graine 1, quinze ans. |
| `partie_fermee_3.txt` | Économie fermée, graine 3. |
| `partie_canal_2.txt` | Canal de Rochdale, graine 2. |

Dans les fichiers de partie, une ligne par mois : mois, population, salaire réel moyen, prix du grain à Leeds, prix du drap à Halifax, loyer à Bradford (en bits), puis les modules eau, vapeur et mine. Les lignes commençant par `!` sont le journal des événements.

Pour régénérer, depuis la racine du dépôt :

```
node crates/sim-core/tests/fixtures/generer.js
```

Les nombres dépendent de la version de V8 : ces fixtures viennent de Node 22 (V8 12.4). Un Chromium récent calcule `exp`, `log` et `pow` autrement, et ne donnerait pas les mêmes parties.
