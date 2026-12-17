//! Ligne de commande de la simulation.
//!
//! ```text
//! sim-cli run      [--seed N] [--years N] [--closed] [--rochdale] [--bad-harvest] [--coal X] [--reservoir X] [--settlement X]
//! sim-cli criteria [--seed N] [--years N]
//! ```
//!
//! `run` écrit en JSON l'historique mensuel, les établissements et les événements ; `criteria` écrit les mesures
//! du banc d'essai (docs/economie-minimale.md, § 2).

use std::process::ExitCode;

use serde_json::json;
use sim_core::economy::data::{GOOD_IDS, NODES, REC};
use sim_core::economy::{criteria, Params, World};

fn usage() -> ExitCode {
    eprintln!("usage : sim-cli run|criteria [--seed N] [--years N] [--closed] [--rochdale] [--bad-harvest] [--coal X] [--reservoir X] [--settlement X]");
    ExitCode::from(2)
}

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let Some(cmd) = args.first() else { return usage() };
    let mut par = Params::default();
    let mut i = 1;
    while i < args.len() {
        let val = |i: usize| args.get(i + 1).cloned().unwrap_or_default();
        let num = |i: usize| val(i).parse::<f64>().ok();
        match args[i].as_str() {
            "--closed" => par.open = false,
            "--rochdale" => par.rochdale = true,
            "--bad-harvest" => par.bad_harvest = true,
            flag @ ("--seed" | "--years" | "--coal" | "--reservoir" | "--settlement") => {
                let Some(x) = num(i) else {
                    eprintln!("{flag} attend un nombre");
                    return usage();
                };
                match flag {
                    "--seed" => par.seed = x as u32,
                    "--years" => par.years = x as u32,
                    "--coal" => par.coal_mult = x,
                    "--reservoir" => par.reservoir = x,
                    _ => par.settlement = x,
                }
                i += 1;
            }
            other => {
                eprintln!("option inconnue : {other}");
                return usage();
            }
        }
        i += 1;
    }
    let out = match cmd.as_str() {
        "run" => {
            let w = World::run(par);
            let ests: Vec<_> = w
                .ests
                .iter()
                .map(|e| {
                    json!({ "id": e.id, "owner": w.actors[e.owner].name, "node": w.nodes[e.node].id, "rec": REC[e.rec].id,
                        "modules": e.modules, "start": e.start, "end": e.end, "hist": e.hist })
                })
                .collect();
            json!({
                "goods": GOOD_IDS,
                "nodes": NODES.iter().map(|n| n.id).collect::<Vec<_>>(),
                "hist": w.hist,
                "ests": ests,
                "events": w.events,
            })
        }
        "criteria" => serde_json::to_value(criteria(par.seed, par.years)).expect("sérialisation"),
        _ => return usage(),
    };
    println!("{out}");
    ExitCode::SUCCESS
}
