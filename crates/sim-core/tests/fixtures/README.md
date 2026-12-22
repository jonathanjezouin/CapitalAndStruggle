# Fixtures des tests

Valeurs calculées par Node, contre lesquelles on vérifie que le moteur Rust calcule comme V8.

| Fichier | Contenu |
|---|---|
| `rng_7936.txt` | Les trois premiers tirages du générateur mulberry32 pour la graine 1 (7936 = 1 × 7919 + 17). |
| `math_v8.txt` | 800 calculs de `exp`, `log`, `pow` et `hypot` par V8 : opération, x, y, résultat, en bits. |

Pour régénérer `math_v8.txt`, depuis la racine du dépôt :

```
node crates/sim-core/tests/fixtures/generer.js
```

Ces valeurs viennent de Node 22 (V8 12.4). Un Chromium récent calcule `exp`, `log` et `pow` autrement : c'est la raison pour laquelle les pages utilisent le moteur Rust compilé en WebAssembly plutôt que les fonctions du navigateur.
