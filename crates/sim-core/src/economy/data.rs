//! Les constantes du modèle et le scénario « West Riding vers 1800 ».
//!
//! Mêmes valeurs que `prototypes/economie/sim.js`. Les commentaires disent ce que chaque nombre signifie ;
//! `docs/economie-minimale.md` dit pourquoi.

// ---------- biens, en unités humaines ----------
// grain : nourrit une personne un an ; laine, filé : de quoi vêtir une personne un an ;
// drap : les vêtements d'une personne un an ; charbon : chauffe un foyer un an.
pub const NG: usize = 5;
pub const GRAIN: usize = 0;
pub const LAINE: usize = 1;
pub const FILE: usize = 2;
pub const DRAP: usize = 3;
pub const CHARBON: usize = 4;
pub const GOOD_IDS: [&str; NG] = ["grain", "laine", "file", "drap", "charbon"];
pub const GOOD_NAMES: [&str; NG] = ["grain", "laine", "filé", "drap", "charbon"];

/// Poids relatif au transport.
pub const WEIGHT: [f64; NG] = [0.6, 0.35, 0.15, 0.1, 1.0];
/// Stock visé, en mois de demande.
pub const TSTOCK: [f64; NG] = [3.0, 2.0, 2.0, 2.0, 2.0];
/// Mois de consommation locale que les marchands gardent avant de vendre au dehors. Pour le grain, davantage :
/// la coutume et les magistrats s'opposent à ce qu'on emporte le grain d'un marché qui en manque (« économie morale »).
pub const KEEP: [f64; NG] = [2.0, 1.0, 1.0, 1.0, 1.0];
/// Pertes et frais de garde, par mois.
pub const LOSS: [f64; NG] = [0.02, 0.005, 0.005, 0.005, 0.005];
/// Marchés aux limites : quantité mensuelle qui déplace leur prix d'un facteur e.
pub const BQ: [f64; NG] = [60000.0, 50000.0, 20000.0, 150000.0, 15000.0];

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum Mode {
    Route,
    Eau,
}

impl Mode {
    /// Coût d'une unité de poids sur un km, péage compris.
    pub fn cost_per_km(self) -> f64 {
        match self {
            Mode::Route => 0.025 + 0.002,
            Mode::Eau => 0.005 + 0.003,
        }
    }
    pub fn name(self) -> &'static str {
        match self {
            Mode::Route => "route à péage",
            Mode::Eau => "voie d'eau",
        }
    }
}

// ---------- population et production ----------
/// Personnes par foyer.
pub const HH: f64 = 5.0;
/// Productivité agricole : grain = AG·L^0,4·N^0,6 ; laine = AL·(P·N)^0,5 (L, P en hectares).
pub const AG: f64 = 5.0;
pub const AL: f64 = 8.0;
/// Filé et drap par travailleur à domicile et par an (jenny, métier à bras).
pub const SPIN: f64 = 25.0;
pub const WEAVE: f64 = 30.0;
/// Main-d'œuvre de référence du travail à domicile, en part de la main-d'œuvre : [bourg, campagne].
pub const DOMREF_SPIN: [f64; 2] = [0.2, 0.25];
pub const DOMREF_WEAVE: [f64; 2] = [0.3, 0.3];
/// Élasticité de la production à domicile au nombre de travailleurs.
pub const DE: f64 = 0.5;
/// Part du reste du budget des ménages dépensée en services locaux.
pub const SERV: f64 = 0.6;
/// Poids de la variation du stock dans la révision des prix, et lissage de cette variation.
pub const KD: f64 = 0.6;
pub const DSM: f64 = 0.7;
/// Prix « normal » du grain rapporté au salaire, et élasticité des usages du grain au-delà de la ration.
pub const GW0: f64 = 0.25;
pub const GEL: f64 = 0.8;
/// Choix de technique : rendement minimal, sur le capital d'une fabrique, du travail qu'elle économise par rapport au
/// travail à domicile (une fois payés le charbon, le loyer et l'intérêt).
pub const TECH_MIN: f64 = 0.06;
/// Croissance naturelle de base, par an : [bourg, campagne]. Les bourgs, plus insalubres, croissent moins par eux-mêmes ;
/// leur croissance vient surtout des migrations.
pub const NAT: [f64; 2] = [0.01, 0.02];
/// Migrations : part d'une zone qui part par point d'écart d'utilité, au plus vers une même zone, et au plus en tout
/// par an.
pub const MIG_K: f64 = 0.06;
pub const MIG_PAIR: f64 = 0.015;
pub const MIG_OUT: f64 = 0.04;
/// Ration minimale de grain, en part de la ration pleine : quand le grain est cher, on s'y tient (pommes de terre).
pub const RATION_MIN: f64 = 0.85;
/// Lieux centraux : poids de la taille du bourg, portée en km.
pub const CPE: f64 = 1.0;
pub const CPD: f64 = 15.0;
/// Part de la dépense des rentiers et des marchands faite dans la région (le reste part à Londres, à Bath…).
pub const LOCAL: f64 = 0.7;
/// Mois de rodage avant 1800.
pub const WARM: i32 = 60;

/// Secteurs souples, dans l'ordre de la maquette. `MILL` n'existe que dans l'emploi.
pub const F_GRAIN: usize = 0;
pub const F_LAINE: usize = 1;
pub const F_SPIN: usize = 2;
pub const F_WEAVE: usize = 3;
pub const F_SERV: usize = 4;
pub const E_MILL: usize = 5;
pub const SECTOR_IDS: [&str; 6] = ["grain", "laine", "spin", "weave", "serv", "mill"];

// ---------- recettes à modules ----------
#[derive(Debug)]
pub struct Recipe {
    pub id: &'static str,
    pub name: &'static str,
    pub postes: f64,
    pub out: usize,
    pub q: f64,
    pub inp: Option<usize>,
    pub coal: f64,
    pub cap: f64,
    pub build: i32,
    /// 0 : bourg, 1 : campagne.
    pub zone: usize,
    pub rent: f64,
}

pub const WATER: usize = 0;
pub const STEAM: usize = 1;
pub const MINE: usize = 2;
pub const REC: [Recipe; 3] = [
    Recipe {
        id: "water",
        name: "Filature hydraulique",
        postes: 40.0,
        out: FILE,
        q: 1500.0,
        inp: Some(LAINE),
        coal: 0.0,
        cap: 2000.0,
        build: 9,
        zone: 1,
        rent: 40.0,
    },
    Recipe {
        id: "steam",
        name: "Filature à vapeur",
        postes: 40.0,
        out: FILE,
        q: 1700.0,
        inp: Some(LAINE),
        coal: 350.0,
        cap: 3500.0,
        build: 12,
        zone: 0,
        rent: 30.0,
    },
    Recipe {
        id: "mine",
        name: "Houillère",
        postes: 40.0,
        out: CHARBON,
        q: 4000.0,
        inp: None,
        coal: 0.0,
        cap: 1200.0,
        build: 12,
        zone: 1,
        rent: 0.0,
    },
];

// ---------- le scénario ----------
/// Un bourg et sa campagne. Positions approximatives en km (x vers l'est, y vers le nord) ; populations : ordres de
/// grandeur du recensement de 1801 (townships des bourgs, voir docs/economie-minimale.md § 18.2).
pub struct NodeDef {
    pub id: &'static str,
    pub name: &'static str,
    pub x: f64,
    pub y: f64,
    pub pop_town: f64,
    pub pop_country: f64,
    /// Hectares de grain et de pâture.
    pub l: f64,
    pub p: f64,
    /// Sites de moulin (en modules).
    pub sites: i32,
    /// Difficulté du charbon (0 : pas de charbon).
    pub coal: f64,
}

#[allow(clippy::too_many_arguments)]
const fn nd(
    id: &'static str,
    name: &'static str,
    x: f64,
    y: f64,
    pop_town: f64,
    pop_country: f64,
    l: f64,
    p: f64,
    sites: i32,
    coal: f64,
) -> NodeDef {
    NodeDef { id, name, x, y, pop_town, pop_country, l, p, sites, coal }
}

pub const NODES: [NodeDef; 12] = [
    nd("leeds", "Leeds", 33.0, 33.0, 30000.0, 20000.0, 9000.0, 4000.0, 2, 1.0),
    nd("bradford", "Bradford", 20.0, 33.0, 6400.0, 20000.0, 5000.0, 8000.0, 2, 1.1),
    nd("halifax", "Halifax", 12.5, 25.0, 9000.0, 30000.0, 4000.0, 18000.0, 6, 1.5),
    nd("hebden", "Hebden Bridge", 2.6, 26.6, 2000.0, 12000.0, 1000.0, 15000.0, 6, 0.0),
    nd("huddersfield", "Huddersfield", 17.8, 16.1, 7000.0, 20000.0, 4000.0, 12000.0, 6, 1.4),
    nd("holmfirth", "Holmfirth", 17.2, 7.8, 2000.0, 11000.0, 1500.0, 12000.0, 5, 0.0),
    nd("dewsbury", "Dewsbury", 27.7, 21.1, 4600.0, 15000.0, 6000.0, 3000.0, 2, 1.1),
    nd("wakefield", "Wakefield", 36.3, 20.3, 8100.0, 12000.0, 12000.0, 3000.0, 1, 1.0),
    nd("barnsley", "Barnsley", 37.6, 5.6, 3600.0, 8000.0, 8000.0, 3000.0, 1, 0.9),
    nd("pontefract", "Pontefract", 48.8, 21.1, 4000.0, 7000.0, 12000.0, 2000.0, 0, 0.0),
    nd("keighley", "Keighley", 9.2, 40.7, 5700.0, 8000.0, 2000.0, 12000.0, 5, 0.0),
    nd("otley", "Otley", 23.8, 45.0, 3000.0, 6000.0, 5000.0, 6000.0, 2, 0.0),
];

/// Marchés aux limites et leurs prix de référence [grain, laine, filé, drap, charbon].
pub struct BoundaryDef {
    pub id: &'static str,
    pub name: &'static str,
    pub x: f64,
    pub y: f64,
    pub p0: [f64; NG],
}

pub const BOUNDARY: [BoundaryDef; 2] = [
    BoundaryDef { id: "hull", name: "Hull et East Riding", x: 72.0, y: 24.0, p0: [3.9, 1.0, 2.6, 3.6, 1.0] },
    BoundaryDef { id: "lancs", name: "Lancashire", x: -22.0, y: 22.0, p0: [4.3, 1.1, 2.5, 3.7, 0.9] },
];

/// [a, b, mode, longueur forcée en km (sinon distance × sinuosité)]
pub type EdgeDef = (&'static str, &'static str, Mode, Option<f64>);
use Mode::{Eau, Route};
pub const EDGES: [EdgeDef; 33] = [
    ("leeds", "wakefield", Eau, None),
    ("wakefield", "dewsbury", Eau, None),
    ("dewsbury", "halifax", Eau, None),
    ("dewsbury", "huddersfield", Eau, None),
    ("leeds", "bradford", Eau, None),
    ("leeds", "keighley", Eau, None),
    ("wakefield", "barnsley", Eau, None),
    ("leeds", "hull", Eau, Some(80.0)),
    ("wakefield", "hull", Eau, Some(75.0)),
    ("pontefract", "hull", Eau, Some(60.0)),
    ("leeds", "bradford", Route, None),
    ("bradford", "halifax", Route, None),
    ("halifax", "huddersfield", Route, None),
    ("huddersfield", "wakefield", Route, None),
    ("huddersfield", "dewsbury", Route, None),
    ("leeds", "dewsbury", Route, None),
    ("dewsbury", "bradford", Route, None),
    ("bradford", "keighley", Route, None),
    ("keighley", "otley", Route, None),
    ("otley", "leeds", Route, None),
    ("otley", "bradford", Route, None),
    ("halifax", "hebden", Route, None),
    ("huddersfield", "holmfirth", Route, None),
    ("holmfirth", "barnsley", Route, None),
    ("barnsley", "wakefield", Route, None),
    ("wakefield", "pontefract", Route, None),
    ("leeds", "pontefract", Route, None),
    ("leeds", "wakefield", Route, None),
    ("halifax", "keighley", Route, None),
    ("wakefield", "dewsbury", Route, None),
    ("hebden", "lancs", Route, Some(35.0)),
    ("huddersfield", "lancs", Route, Some(40.0)),
    ("keighley", "lancs", Route, Some(35.0)),
];
/// Le canal de Rochdale (ouvert en 1804) : interrupteur pour le critère C8.
pub const ROCHDALE: [EdgeDef; 2] = [("halifax", "hebden", Eau, None), ("hebden", "lancs", Eau, Some(38.0))];

/// Établissements de départ [nœud, recette, modules].
pub const START_ESTS: [(&str, usize, i32); 23] = [
    ("halifax", WATER, 2),
    ("halifax", WATER, 2),
    ("hebden", WATER, 2),
    ("hebden", WATER, 1),
    ("huddersfield", WATER, 2),
    ("huddersfield", WATER, 1),
    ("holmfirth", WATER, 2),
    ("keighley", WATER, 2),
    ("keighley", WATER, 1),
    ("bradford", WATER, 1),
    ("dewsbury", WATER, 1),
    ("leeds", WATER, 1),
    ("otley", WATER, 1),
    ("leeds", STEAM, 2),
    ("leeds", MINE, 2),
    ("leeds", MINE, 2),
    ("bradford", MINE, 3),
    ("wakefield", MINE, 2),
    ("wakefield", MINE, 2),
    ("barnsley", MINE, 3),
    ("dewsbury", MINE, 2),
    ("huddersfield", MINE, 2),
    ("halifax", MINE, 2),
];

pub const SURN: [&str; 40] = [
    "Hirst",
    "Sykes",
    "Crowther",
    "Haigh",
    "Brook",
    "Lockwood",
    "Ackroyd",
    "Firth",
    "Holroyd",
    "Wormald",
    "Pollard",
    "Sugden",
    "Rhodes",
    "Gaunt",
    "Marsden",
    "Armitage",
    "Beaumont",
    "Dyson",
    "Shaw",
    "Walker",
    "Kitson",
    "Hey",
    "Midgley",
    "Greenwood",
    "Sutcliffe",
    "Uttley",
    "Brear",
    "Priestley",
    "Booth",
    "Taylor",
    "Hinchliffe",
    "Moorhouse",
    "Ramsden",
    "Senior",
    "Wilby",
    "Learoyd",
    "Wade",
    "Thackray",
    "Exley",
    "Garside",
];
pub const FORM: [&str; 6] = ["& fils", "frères", "& Cie", "", "& gendre", ""];
