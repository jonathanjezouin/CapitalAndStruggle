//! Les données de la simulation de Halifax : lieux, routes, biens, recettes, horaires.
//!
//! Les quantités se comptent dans des unités qu'on peut se représenter : un sac de grain nourrit une personne
//! pendant un mois, une pièce de drap se fait avec 16 toisons et donne 12 habits. Les prix sont en livres
//! sterling (1 £ = 20 s = 240 d).

/// Biens. Trois étapes du textile (laine, drap, habits) et le grain.
pub const NG: usize = 4;
pub const GRAIN: usize = 0;
pub const LAINE: usize = 1;
pub const DRAP: usize = 2;
pub const HABITS: usize = 3;
pub const GOOD_NAMES: [&str; NG] = ["grain", "laine", "drap", "habits"];
pub const GOOD_DU: [&str; NG] = ["du grain", "de la laine", "du drap", "des habits"];
pub const GOOD_DE: [&str; NG] = ["de grain", "de laine", "de drap", "d'habits"];
pub const UNIT_ONE: [&str; NG] = ["sac", "toison", "pièce", "habit"];
pub const UNIT_MANY: [&str; NG] = ["sacs", "toisons", "pièces", "habits"];
pub const UNIT_NOTE: [&str; NG] = [
    "un sac nourrit une personne pendant un mois",
    "la laine d'un mouton",
    "une pièce de drap : 16 toisons, donne 12 habits",
    "ce que porte une personne pendant un an",
];

/// Prix de départ, en livres.
pub const PRICE0: [f64; NG] = [0.40, 0.20, 5.0, 0.75];

/// Les recettes, pour un travailleur et une heure de travail.
pub const LAINE_PAR_PIECE: f64 = 16.0;
pub const HABITS_PAR_PIECE: f64 = 12.0;
/// Un drapier (filer, tisser, fouler, à domicile ou à l'atelier) fait 0,3 pièce par semaine.
pub const PIECES_PAR_SEMAINE: f64 = 0.3;
/// Un tailleur fait 2 habits par semaine.
pub const HABITS_PAR_SEMAINE: f64 = 2.0;
/// Une ferme, par poste et par an : 60 sacs de grain à la moisson, 50 toisons à la tonte.
pub const GRAIN_PAR_POSTE: f64 = 60.0;
pub const LAINE_PAR_POSTE: f64 = 50.0;

/// Heures de travail : du lundi au vendredi de 6 h à 18 h, le samedi de 6 h à 12 h. 66 heures par semaine.
pub const HEURES_SEMAINE: f64 = 66.0;
pub fn is_work_hour(weekday: u32, h: u32) -> bool {
    match weekday {
        0..=4 => (6..18).contains(&h),
        5 => (6..12).contains(&h),
        _ => false,
    }
}

/// Le marché du samedi, de 9 h à 13 h.
pub const MARKET_DAY: u32 = 5;
pub const MARKET_OPEN: u32 = 9;
pub const MARKET_CLOSE: u32 = 13;
/// Règle du prix : un cinquième de l'écart entre demande et apport, sans dépasser 10 %.
pub const PRICE_SHARE: f64 = 0.2;
pub const PRICE_CAP: f64 = 0.10;
/// Règle du salaire : un vingtième de l'écart entre postes vacants et chercheurs d'emploi, sans dépasser 1 %.
pub const WAGE_SHARE: f64 = 0.05;
pub const WAGE_CAP: f64 = 0.01;
/// En dessous de 6 s par semaine, on préfère les secours de la paroisse.
pub const WAGE_FLOOR: f64 = 0.3;
/// Marge des boutiques sur le prix payé au marché.
pub const SHOP_MARGIN: f64 = 0.15;
/// On marche au plus 4 km pour aller travailler (45 minutes à 1 heure).
pub const WALK_KM: f64 = 4.0;

/// Transport. Charrette : 4 km/h (3 en hiver). Ce qu'une charrette porte, et ce que coûte une unité par km.
pub const CART_KMH: f64 = 4.0;
pub const CART_LOAD: [f64; NG] = [30.0, 150.0, 10.0, 60.0];
pub const FEE_KM: [f64; NG] = [0.002, 0.0008, 0.005, 0.0005];
/// Au-delà de son trafic normal, le coût d'une route augmente de moitié à chaque trafic normal en plus.
pub const CONGESTION: f64 = 0.5;

/// Le dehors (marchands de Leeds, Bradford, Wakefield) : prix rendus à Halifax et réaction à l'écart.
pub const OUTSIDE_PRICE: [f64; NG] = [0.40, 0.20, 5.2, 0.75];
pub const OUTSIDE_K: f64 = 4.0;

/// Loyer d'un logement par semaine.
pub const RENT_TOWN: f64 = 0.09;
pub const RENT_VILLAGE: f64 = 0.065;
/// Salaire hebdomadaire de départ d'un travailleur à plein temps.
pub const WAGE_TOWN: f64 = 0.50;
pub const WAGE_VILLAGE: f64 = 0.46;

pub struct PlaceDef {
    pub name: &'static str,
    /// position en km (x vers l'est, y vers le nord), Halifax au centre
    pub x: f64,
    pub y: f64,
    /// population au recensement de 1801 (township)
    pub pop: u32,
    pub town: bool,
    /// rayon dans lequel s'éparpillent les bâtiments, en km
    pub spread: f64,
    pub hamlets: &'static [&'static str],
}

/// Halifax et cinq townships voisins de la paroisse. Populations du recensement de 1801.
pub const PLACES: [PlaceDef; 6] = [
    PlaceDef {
        name: "Halifax",
        x: 0.0,
        y: 0.0,
        pop: 8886,
        town: true,
        spread: 0.75,
        hamlets: &[
            "Northgate",
            "Southgate",
            "Crown Street",
            "Woolshops",
            "Cow Green",
            "Bull Green",
            "Gibbet Street",
            "Pellon Lane",
            "Horton Street",
            "Silver Street",
            "Waterhouse Street",
            "Back Lane",
        ],
    },
    PlaceDef {
        name: "Ovenden",
        x: -0.8,
        y: 2.7,
        pop: 4513,
        town: false,
        spread: 1.3,
        hamlets: &["Illingworth", "Mixenden", "Holmfield", "Wheatley", "Bradshaw"],
    },
    PlaceDef {
        name: "Northowram",
        x: 2.7,
        y: 1.6,
        pop: 4887,
        town: false,
        spread: 1.3,
        hamlets: &["Shibden", "Boothtown", "Claremount", "Stump Cross", "Northowram Green"],
    },
    PlaceDef {
        name: "Southowram",
        x: 2.3,
        y: -1.5,
        pop: 3148,
        town: false,
        spread: 1.1,
        hamlets: &["Siddal", "Bank Top", "Beacon Hill", "Woodhouse"],
    },
    PlaceDef {
        name: "Skircoat",
        x: -0.7,
        y: -1.9,
        pop: 2338,
        town: false,
        spread: 0.9,
        hamlets: &["King Cross", "Savile Green", "Salterhebble", "Skircoat Green"],
    },
    PlaceDef {
        name: "Sowerby",
        x: -5.0,
        y: -2.3,
        pop: 4275,
        town: false,
        spread: 1.4,
        hamlets: &["Sowerby Bridge", "Triangle", "Boulderclough", "Steep Lane", "Sowerby Town"],
    },
];

/// Le nœud du dehors : la route de Bradford et Leeds. Dessiné au bord de la carte, mais à 25 km en coût et en durée.
pub const OUTSIDE_NAME: &str = "Vers Bradford et Leeds";
pub const OUTSIDE_XY: (f64, f64) = (6.5, 3.2);
pub const OUTSIDE_KM: f64 = 25.0;

/// Routes entre nœuds (indices de `PLACES`, 6 = le dehors) et trafic normal en charrettes par jour.
pub const ROADS: [(usize, usize, f64); 9] =
    [(0, 1, 25.0), (0, 2, 25.0), (0, 3, 20.0), (0, 4, 20.0), (0, 5, 25.0), (4, 5, 12.0), (1, 2, 8.0), (0, 6, 60.0), (2, 6, 20.0)];

/// Part des travailleurs de chaque lieu qu'emploie chaque type d'établissement : ferme, drapier, tailleur,
/// boutique, voiturier.
pub const JOBS_TOWN: [f64; 5] = [0.02, 0.74, 0.08, 0.08, 0.06];
pub const JOBS_VILLAGE: [f64; 5] = [0.30, 0.63, 0.02, 0.03, 0.0];
/// Taille des établissements (postes, de .. à).
pub const SIZE: [(u32, u32); 5] = [(3, 8), (4, 14), (2, 6), (2, 4), (10, 20)];

pub const SURNAMES: [&str; 48] = [
    "Sutcliffe",
    "Crossley",
    "Greenwood",
    "Holroyd",
    "Priestley",
    "Stansfield",
    "Wadsworth",
    "Firth",
    "Hartley",
    "Ingham",
    "Mitchell",
    "Pollard",
    "Rawson",
    "Walker",
    "Bairstow",
    "Barker",
    "Brear",
    "Haigh",
    "Hanson",
    "Hirst",
    "Horsfall",
    "Kershaw",
    "Lister",
    "Midgley",
    "Oates",
    "Riley",
    "Shackleton",
    "Townend",
    "Whiteley",
    "Wood",
    "Ackroyd",
    "Bentley",
    "Booth",
    "Clay",
    "Dyson",
    "Gledhill",
    "Helliwell",
    "Jagger",
    "Murgatroyd",
    "Naylor",
    "Pickles",
    "Rhodes",
    "Sugden",
    "Thornton",
    "Tillotson",
    "Uttley",
    "Wilkinson",
    "Feather",
];
