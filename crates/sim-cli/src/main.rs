//! Ligne de commande de la simulation.
//!
//! ```text
//! sim-cli run      [--seed N] [--years N] [--closed] [--rochdale] [--bad-harvest] [--coal X] [--reservoir X] [--settlement X]
//! sim-cli criteria [--seed N] [--years N]
//! ```
//!
//! `run` écrit en JSON l'historique mensuel, les établissements et les événements ; `criteria` écrit les mesures
//! du banc d'essai (docs/economie-minimale.md, § 2). `--reservoir` : 0,75 pour une main-d'œuvre abondante.

use std::process::ExitCode;

use sim_core::economy::{export, Params, World};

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
        let num = |i: usize| args.get(i + 1).and_then(|v| v.parse::<f64>().ok());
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
        "run" => export::world(&World::run(par)),
        "criteria" => export::criteria_json(par.seed, par.years),
        _ => return usage(),
    };
    println!("{out}");
    ExitCode::SUCCESS
}
