#!/bin/bash
# Compile le moteur en WebAssembly et l'intègre, encodé en base64, dans prototypes/economie/sim-wasm.js.
# Ainsi les pages marchent ouvertes directement depuis le disque (file://), sans serveur.
set -euo pipefail
cd "$(dirname "$0")/.."
rustup target add wasm32-unknown-unknown >/dev/null 2>&1 || true
cargo build --release --target wasm32-unknown-unknown -p sim-wasm
WASM=target/wasm32-unknown-unknown/release/sim_wasm.wasm
OUT=prototypes/economie/sim-wasm.js
{
  echo "// Fichier produit par scripts/build-wasm.sh : le moteur Rust (crates/sim-core) compilé en WebAssembly. Ne pas modifier."
  printf "var SIM_WASM_B64 = '"
  base64 -w0 "$WASM"
  echo "';"
} > "$OUT"
echo "$OUT : $(wc -c < "$OUT") octets"
