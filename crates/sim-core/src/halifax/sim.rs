//! La marche du monde, heure par heure.
//!
//! Chaque processus a son rythme (voir `docs/temps-et-circulation.md`, § 2.3) :
//! - à chaque heure de travail, les ateliers et les fermes travaillent ;
//! - chaque soir à 19 h, du lundi au samedi, les foyers font leurs courses à la boutique ;
//! - chaque nuit à minuit, les foyers mangent et usent leurs habits ;
//! - le samedi : les charrettes partent pour le marché, le marché ouvre de 9 h à 13 h, la paie tombe à 18 h,
//!   l'ardoise et le loyer se règlent à 19 h, les secours de la paroisse à 20 h ;
//! - le lundi à 1 h, les établissements décident combien de postes pourvoir, puis on embauche.

use super::data::*;
use super::world::*;
use crate::math::{clamp, exp, hypot};

impl World {
    pub fn day(&self) -> u64 {
        self.hour / 24
    }
    pub fn hod(&self) -> u32 {
        (self.hour % 24) as u32
    }
    /// 0 = lundi. Le 1er janvier 1800 était un mercredi.
    pub fn weekday(&self) -> u32 {
        ((self.day() + 2) % 7) as u32
    }
    /// (année, mois 1–12, jour 1–31)
    pub fn date(&self) -> (u32, u32, u32) {
        date_of(self.day())
    }

    /// Avance d'une heure.
    pub fn step(&mut self) {
        let h = self.hod();
        let wd = self.weekday();
        if h == 0 {
            self.new_day();
        }
        if wd == 0 && h == 1 {
            self.weekly_decisions();
        }
        if wd == MARKET_DAY && h == 0 {
            self.send_to_market();
        }
        if is_work_hour(wd, h) {
            self.work_hour();
        }
        self.deliver();
        if wd == MARKET_DAY && h == MARKET_OPEN {
            self.market_open();
        }
        if wd == MARKET_DAY && h == MARKET_CLOSE {
            self.market_close();
        }
        if wd == 5 && h == 18 {
            self.pay_wages();
        }
        if wd == 5 && h == 19 {
            self.settle();
        }
        if wd < 6 && h == 19 {
            self.shopping();
        }
        if wd == 5 && h == 20 {
            self.relief();
            self.withdrawals();
            self.end_week();
        }
        self.hour += 1;
    }

    pub fn run_hours(&mut self, n: u64) {
        for _ in 0..n {
            self.step();
        }
    }

    pub fn wage_of(&self, b: usize) -> f64 {
        let p = self.buildings[b].place;
        if p < self.places.len() {
            self.places[p].wage
        } else {
            WAGE_TOWN
        }
    }

    fn winter(&self) -> bool {
        let (_, m, _) = self.date();
        m == 12 || m <= 2
    }

    /// Ce qui est riche : une part entre 0 et 1, d'après l'argent du foyer par personne.
    fn richness(hh: &Household) -> f64 {
        clamp((hh.cash - 1.0) / (hh.members as f64 * 1.5), 0.0, 1.0)
    }

    fn shop_price(&self, shop: usize, g: usize) -> f64 {
        let bp = self.buildings[shop].buy_price[g];
        let p = if bp > 0.0 { bp } else { self.market.price[g] };
        p * (1.0 + SHOP_MARGIN)
    }

    // ------------------------------------------------------------------ la journée

    fn new_day(&mut self) {
        for r in self.roads.iter_mut() {
            r.week += r.today;
            r.yesterday = r.today;
            r.today = 0.0;
        }
        for hh in self.households.iter_mut() {
            let rich = Self::richness(hh);
            let need = hh.members as f64 / 30.0 * (1.0 + 0.25 * rich);
            let eat = need.min(hh.food);
            hh.food -= eat;
            if eat < 0.8 * hh.members as f64 / 30.0 {
                hh.hungry_days += 1;
            }
            // un habit par personne et par an, davantage chez les aisés ; on raccommode ce qu'on ne remplace pas
            hh.wear = (hh.wear + hh.members as f64 / 365.0 * (1.0 + rich)).min(hh.members as f64);
        }
        let (y, m, d) = self.date();
        if m == 8 && d == 31 {
            self.harvest_factor = 0.8 + 0.4 * self.rng.next_f64();
        }
        if m == 9 && d == 1 {
            let f = self.harvest_factor;
            let mut total = 0.0;
            for b in self.buildings.iter_mut().filter(|b| b.kind == Kind::Ferme) {
                let full = b.postes as f64 * HEURES_SEMAINE * 52.0;
                let q = b.postes as f64 * GRAIN_PAR_POSTE * (b.hours_grain / full).min(1.2) * f;
                b.stock[GRAIN] += q;
                b.made_week[GRAIN] += q;
                b.hours_grain = 0.0;
                total += q;
            }
            let word = if f < 0.9 {
                "mauvaise"
            } else if f > 1.1 {
                "bonne"
            } else {
                "ordinaire"
            };
            self.log(format!("Moisson {y} : {word} année, {:.0} sacs rentrés dans les fermes.", total));
        }
        if m == 6 && d == 15 {
            let mut total = 0.0;
            for b in self.buildings.iter_mut().filter(|b| b.kind == Kind::Ferme) {
                let full = b.postes as f64 * HEURES_SEMAINE * 52.0;
                let q = b.postes as f64 * LAINE_PAR_POSTE * (b.hours_laine / full).min(1.2);
                b.stock[LAINE] += q;
                b.made_week[LAINE] += q;
                b.hours_laine = 0.0;
                total += q;
            }
            self.log(format!("Tonte {y} : {:.0} toisons dans les fermes.", total));
        }
    }

    fn log(&mut self, s: String) {
        self.log.push((self.hour, s));
        if self.log.len() > 400 {
            self.log.remove(0);
        }
    }

    // ------------------------------------------------------------------ le travail

    fn work_hour(&mut self) {
        for b in self.buildings.iter_mut() {
            let e = b.employed as f64;
            if e == 0.0 {
                continue;
            }
            match b.kind {
                Kind::Ferme => {
                    b.hours_grain += e;
                    b.hours_laine += e;
                    b.hours_week += 1.0;
                }
                Kind::Drapier => {
                    let full = e * PIECES_PAR_SEMAINE / HEURES_SEMAINE;
                    let q = full.min(b.stock[LAINE] / LAINE_PAR_PIECE);
                    b.stock[LAINE] -= q * LAINE_PAR_PIECE;
                    b.stock[DRAP] += q;
                    b.made_week[DRAP] += q;
                    b.hours_week += q / full;
                }
                Kind::Tailleur => {
                    let full = e * HABITS_PAR_SEMAINE / HEURES_SEMAINE;
                    let q = full.min(b.stock[DRAP] * HABITS_PAR_PIECE);
                    b.stock[DRAP] -= q / HABITS_PAR_PIECE;
                    b.stock[HABITS] += q;
                    b.made_week[HABITS] += q;
                    b.hours_week += q / full;
                }
                Kind::Boutique | Kind::Voiturier => b.hours_week += 1.0,
                _ => {}
            }
        }
    }

    fn pay_wages(&mut self) {
        // ce que chaque établissement doit, puis ce qu'il peut payer
        let n = self.buildings.len();
        let mut due = vec![0.0; n];
        for hh in &self.households {
            for &j in hh.jobs.iter().flatten() {
                due[j] += self.wage_of(j) * self.buildings[j].hours_week / HEURES_SEMAINE;
            }
        }
        let mut factor = vec![1.0; n];
        for b in 0..n {
            if due[b] > 0.0 {
                let f = (self.buildings[b].cash / due[b]).clamp(0.0, 1.0);
                factor[b] = f;
                let paid = due[b] * f;
                self.buildings[b].cash -= paid;
                self.buildings[b].acc.wages += paid;
                if f < 0.999 {
                    let name = self.buildings[b].name.clone();
                    self.buildings[b].note = format!("{name} n'a pu payer que {:.0} % des salaires.", f * 100.0);
                }
            }
        }
        for i in 0..self.households.len() {
            let mut earned = 0.0;
            for k in 0..self.households[i].jobs.len() {
                if let Some(j) = self.households[i].jobs[k] {
                    earned += self.wage_of(j) * self.buildings[j].hours_week / HEURES_SEMAINE * factor[j];
                }
            }
            let hh = &mut self.households[i];
            hh.cash += earned;
            hh.earned_last = earned;
        }
    }

    // ------------------------------------------------------------------ les foyers

    fn settle(&mut self) {
        for i in 0..self.households.len() {
            // l'ardoise d'abord
            let shop = self.households[i].shop;
            let pay = self.households[i].tab.min(self.households[i].cash).max(0.0);
            self.households[i].tab -= pay;
            self.households[i].cash -= pay;
            self.buildings[shop].cash += pay;
            // puis le loyer
            let home = self.households[i].home;
            let owner = self.buildings[home].owner;
            if owner == Some(i) {
                continue;
            }
            let due = self.buildings[home].rent + self.households[i].arrears;
            let paid = due.min(self.households[i].cash).max(0.0);
            self.households[i].cash -= paid;
            self.households[i].arrears = due - paid;
            match owner {
                Some(o) => self.households[o].cash += paid,
                None => self.outside_cash += paid,
            }
            self.buildings[home].acc.rents += paid;
        }
    }

    fn shopping(&mut self) {
        let n = self.households.len();
        let saturday = self.weekday() == MARKET_DAY;
        // ceux qui n'ont pas d'ardoise sont servis les premiers
        for pass in 0..2 {
            for i in 0..n {
                let has_tab = self.households[i].tab > 0.005;
                if (pass == 0) == has_tab {
                    continue;
                }
                let shop = self.households[i].shop;
                if shop == usize::MAX {
                    continue;
                }
                let pg = self.shop_price(shop, GRAIN);
                let ph = self.shop_price(shop, HABITS);
                let hh = &self.households[i];
                let m = hh.members as f64;
                let rich = Self::richness(hh);
                let limit = m * 14.0 / 30.0 * pg;
                let mut avail = hh.cash + (limit - hh.tab).max(0.0);
                let want_g = (m * 7.0 / 30.0 * (1.0 + 0.25 * rich) - hh.food).max(0.0);
                let want_h = hh.wear.floor().max(0.0);
                let qg = want_g.min(self.buildings[shop].stock[GRAIN]).min(avail / pg).max(0.0);
                let asked_g = want_g.min(avail / pg).max(0.0);
                avail -= qg * pg;
                // les habits se paient comptant, et seulement s'il reste de quoi payer une semaine de pain
                let spare = hh.cash - qg * pg - m * 7.0 / 30.0 * pg;
                // et pas plus du tiers de ce qui reste : quand les habits sont chers, on les fait durer
                let afford = (spare / 3.0 / ph).floor();
                let qh = want_h.min(self.buildings[shop].stock[HABITS].floor()).min(afford).max(0.0);
                let asked_h = want_h.min(afford).max(0.0);
                // la boutique note ce qu'elle a servi, et le samedi seulement ce qui a manqué :
                // une demande restée sans réponse ne compte pas six fois dans la semaine
                let unmet = if saturday { 1.0 } else { 0.0 };
                self.buildings[shop].asked_week[GRAIN] += qg + unmet * (asked_g - qg).max(0.0);
                self.buildings[shop].asked_week[HABITS] += qh + unmet * (asked_h - qh).max(0.0);
                let _ = avail;
                let cost = qg * pg + qh * ph;
                if cost <= 0.0 {
                    continue;
                }
                let hh = &mut self.households[i];
                let cash_part = cost.min(hh.cash);
                hh.cash -= cash_part;
                hh.tab += cost - cash_part;
                hh.food += qg;
                hh.wear -= qh;
                let b = &mut self.buildings[shop];
                b.cash += cash_part;
                b.stock[GRAIN] -= qg;
                b.stock[HABITS] -= qh;
                b.sold_week[GRAIN] += qg;
                b.sold_week[HABITS] += qh;
                b.acc.sales += cost;
            }
        }
    }

    /// Les secours de la paroisse : si un foyer n'a pas de quoi payer une semaine de pain, les propriétaires du lieu
    /// qui en ont les moyens complètent, chacun selon son argent (au plus 30 % de ce qu'ils ont en plus).
    fn relief(&mut self) {
        for p in 0..self.places.len() {
            let mut needs = Vec::new();
            let mut total = 0.0;
            let mut base = 0.0;
            for i in 0..self.households.len() {
                let hh = &self.households[i];
                if self.buildings[hh.home].place != p {
                    continue;
                }
                let cost = hh.members as f64 * 7.0 / 30.0 * self.shop_price(hh.shop, GRAIN);
                let need = (cost - hh.cash).max(0.0);
                if need > 0.0 {
                    needs.push((i, need));
                    total += need;
                } else if hh.is_owner() {
                    base += hh.cash - cost;
                }
            }
            let collect = total.min(0.3 * base);
            if collect <= 0.0 {
                self.places[p].relief_last = 0.0;
                for &(i, _) in &needs {
                    self.households[i].relief_last = 0.0;
                }
                continue;
            }
            for i in 0..self.households.len() {
                let hh = &self.households[i];
                if hh.is_owner() && self.buildings[hh.home].place == p {
                    let cost = hh.members as f64 * 7.0 / 30.0 * self.shop_price(hh.shop, GRAIN);
                    if hh.cash <= cost {
                        continue;
                    }
                    let share = (hh.cash - cost) / base * collect;
                    self.households[i].cash -= share;
                }
            }
            let f = collect / total;
            for &(i, need) in &needs {
                self.households[i].cash += need * f;
                self.households[i].relief_last = need * f;
            }
            self.places[p].relief_last = collect;
        }
    }

    /// Les propriétaires prennent dans la caisse ce qui dépasse trois semaines de dépenses, et dépensent au dehors
    /// une part de leur fortune (Londres, les biens de luxe, les placements).
    fn withdrawals(&mut self) {
        for b in 0..self.buildings.len() {
            let Some(o) = self.buildings[b].owner else { continue };
            if self.buildings[b].kind == Kind::Maison {
                continue;
            }
            let a = self.buildings[b].acc;
            let turnover = (a.wages + a.purchases + a.transport).max(a.sales);
            let reserve = (4.0 * turnover).max(5.0 + 2.0 * self.buildings[b].postes as f64);
            let cash = self.buildings[b].cash;
            let w = self.wage_of(b);
            let keep = 5.0 + self.households[o].members as f64 * 14.0 / 30.0 * self.market.price[GRAIN] * 1.2;
            if cash < 0.5 * reserve {
                // le propriétaire renfloue la caisse, s'il garde de quoi manger deux semaines
                let put = (0.5 * reserve - cash).min(self.households[o].cash - keep).max(0.0);
                self.households[o].cash -= put;
                self.buildings[b].cash += put;
                self.buildings[b].acc.withdrawn -= put;
            } else {
                // il se paie deux salaires du lieu
                let draw = (2.0 * w).min(cash - 0.5 * reserve);
                self.buildings[b].cash -= draw;
                self.buildings[b].acc.withdrawn += draw;
                self.households[o].cash += draw;
            }
            let cash = self.buildings[b].cash;
            if cash > reserve {
                let take = 0.5 * (cash - reserve);
                self.buildings[b].cash -= take;
                self.buildings[b].acc.withdrawn += take;
                self.households[o].cash += take;
            }
        }
        for hh in self.households.iter_mut() {
            if hh.is_owner() && hh.cash > 40.0 {
                let out = 0.05 * (hh.cash - 40.0);
                hh.cash -= out;
                self.outside_cash += out;
            }
        }
    }

    // ------------------------------------------------------------------ les décisions de la semaine

    /// Chaque lundi, chaque établissement juge sur la moyenne des quatre derniers marchés : s'il perd de
    /// l'argent, si ses invendus s'entassent ou si sa caisse ne couvre plus la paie, il réduit ses postes d'un
    /// dixième ; sinon il les pourvoit, d'un dixième par semaine. Une ferme garde ses gens tant qu'elle peut les
    /// payer.
    fn weekly_decisions(&mut self) {
        let p: [f64; NG] = std::array::from_fn(|g| self.avg_price(g, 4));
        for b in 0..self.buildings.len() {
            let w = self.wage_of(b);
            let bd = &self.buildings[b];
            let (margin, unit) = match bd.kind {
                Kind::Drapier => (p[DRAP] - LAINE_PAR_PIECE * p[LAINE] - w / PIECES_PAR_SEMAINE, "une pièce"),
                Kind::Tailleur => (HABITS_PAR_PIECE * p[HABITS] - p[DRAP] - w * HABITS_PAR_PIECE / HABITS_PAR_SEMAINE, "une pièce taillée"),
                Kind::Ferme => ((GRAIN_PAR_POSTE * p[GRAIN] + LAINE_PAR_POSTE * p[LAINE]) / 52.0 - w, "une semaine aux champs"),
                _ => continue,
            };
            let name = bd.name.clone();
            let e = bd.employed;
            let (out, weekly) = match bd.kind {
                Kind::Drapier => (DRAP, bd.postes as f64 * PIECES_PAR_SEMAINE),
                Kind::Tailleur => (HABITS, bd.postes as f64 * HABITS_PAR_SEMAINE),
                _ => (usize::MAX, 0.0),
            };
            let unsold = if out < NG && weekly > 0.0 { bd.stock[out] / weekly } else { 0.0 };
            let short = bd.cash < 0.5 * e as f64 * w;
            // une ferme garde ses gens tant qu'elle peut les payer
            let losing = margin < 0.0 && bd.kind != Kind::Ferme;
            // un dixième des postes par semaine ; un petit atelier renvoie un ouvrier de temps en temps
            let r = self.rng.next_f64();
            let b = &mut self.buildings[b];
            let step = |n: u32| {
                let x = n as f64 * 0.1;
                x.floor() as u32 + u32::from(r < x - x.floor())
            };
            if losing || unsold > 3.0 || short {
                if short {
                    b.target = e.saturating_sub(((e as f64 * 0.1).ceil() as u32).max(1));
                } else {
                    b.target = e.saturating_sub(step(e));
                }
                if b.target == e {
                    continue;
                }
                b.note = if losing {
                    format!(
                        "{name} réduit ses postes à {} : {unit} rapporte {} de moins qu'elle ne coûte.",
                        b.target,
                        super::export::lsd(-margin)
                    )
                } else if unsold > 3.0 {
                    format!("{name} réduit ses postes à {} : {:.0} {} invendus dans l'atelier.", b.target, b.stock[out], UNIT_MANY[out])
                } else {
                    format!("{name} réduit ses postes à {} : la caisse ne couvre plus la paie.", b.target)
                };
                continue;
            }
            b.target = (b.target.max(e) + step(b.postes)).min(b.postes);
            if b.target > e {
                b.note = format!("{name} embauche : {unit} rapporte {} de plus qu'elle ne coûte.", super::export::lsd(margin));
            }
        }
        self.labour_market(false);
    }

    /// Licenciements, embauches au plus près (à pied, 4 km au plus), puis salaire de chaque lieu.
    pub fn labour_market(&mut self, init: bool) {
        // chaque semaine, un employé sur vingt regarde s'il trouverait mieux payé ailleurs
        if !init {
            let open: Vec<usize> = (0..self.buildings.len()).filter(|&b| self.buildings[b].target > self.buildings[b].employed).collect();
            for i in 0..self.households.len() {
                for k in 0..self.households[i].jobs.len() {
                    let Some(j) = self.households[i].jobs[k] else { continue };
                    if self.rng.next_f64() >= 0.05 {
                        continue;
                    }
                    let home = self.households[i].home;
                    let now = self.job_score(home, j);
                    let (score, oi) = self.best_job(home, &open);
                    if oi != usize::MAX && score > now * 1.05 {
                        let b = open[oi];
                        if self.buildings[b].employed < self.buildings[b].target {
                            self.buildings[j].employed -= 1;
                            self.buildings[b].employed += 1;
                            self.households[i].jobs[k] = Some(b);
                        }
                    }
                }
            }
        }
        // licenciements : les derniers foyers d'abord
        for i in (0..self.households.len()).rev() {
            for k in 0..self.households[i].jobs.len() {
                if let Some(j) = self.households[i].jobs[k] {
                    if self.buildings[j].employed > self.buildings[j].target {
                        self.buildings[j].employed -= 1;
                        self.households[i].jobs[k] = None;
                    }
                }
            }
        }
        // embauches
        let mut open: Vec<usize> = (0..self.buildings.len()).filter(|&b| self.buildings[b].target > self.buildings[b].employed).collect();
        for i in 0..self.households.len() {
            for k in 0..self.households[i].jobs.len() {
                if self.households[i].jobs[k].is_some() || open.is_empty() {
                    continue;
                }
                let best = self.best_job(self.households[i].home, &open);
                if best.1 == usize::MAX {
                    continue;
                }
                let b = open[best.1];
                self.households[i].jobs[k] = Some(b);
                self.buildings[b].employed += 1;
                if self.buildings[b].employed >= self.buildings[b].target {
                    open.swap_remove(best.1);
                }
            }
        }
        // postes vacants et chercheurs d'emploi, par lieu
        for p in self.places.iter_mut() {
            p.vacancies = 0;
            p.seekers = 0;
            p.workers = 0;
        }
        for b in &self.buildings {
            if b.place < self.places.len() && b.target > b.employed {
                self.places[b.place].vacancies += b.target - b.employed;
            }
        }
        for hh in &self.households {
            let p = self.buildings[hh.home].place;
            self.places[p].seekers += hh.jobs.iter().filter(|j| j.is_none()).count() as u32;
            self.places[p].workers += hh.jobs.len() as u32;
        }
        if !init {
            for p in self.places.iter_mut() {
                let (v, s) = (p.vacancies as f64, p.seekers as f64);
                let change = if (v - s).abs() <= 0.02 * p.workers as f64 {
                    0.0
                } else {
                    clamp((v - s) / v.min(s).max(1.0) * WAGE_SHARE, -WAGE_CAP, WAGE_CAP)
                };
                p.wage = (p.wage * (1.0 + change)).max(WAGE_FLOOR);
                p.wage_note = if change > 0.0 {
                    format!("Le salaire monte : {} postes vacants pour {} chercheurs d'emploi.", p.vacancies, p.seekers)
                } else if change < 0.0 {
                    format!("Le salaire baisse : {} chercheurs d'emploi pour {} postes vacants.", p.seekers, p.vacancies)
                } else {
                    "Le salaire ne bouge pas.".to_string()
                };
            }
        }
        // trajets à pied
        let mut pairs: std::collections::BTreeMap<(usize, usize), u32> = Default::default();
        for hh in &self.households {
            for &j in hh.jobs.iter().flatten() {
                *pairs.entry((hh.home, j)).or_insert(0) += 1;
            }
        }
        self.commutes = pairs.into_iter().map(|((a, b), n)| (a, b, n)).collect();
    }

    /// Ce que vaut un poste pour un foyer : le salaire du lieu, moins 5 % par km à pied.
    fn job_score(&self, home: usize, b: usize) -> f64 {
        let h = &self.buildings[home];
        let d = hypot(self.buildings[b].x - h.x, self.buildings[b].y - h.y);
        if d > WALK_KM {
            return 0.0;
        }
        self.wage_of(b) * (1.0 - 0.05 * d)
    }

    /// Le meilleur poste vacant pour un foyer : (valeur, rang dans `open`).
    fn best_job(&self, home: usize, open: &[usize]) -> (f64, usize) {
        let mut best = (0.0, usize::MAX);
        for (oi, &b) in open.iter().enumerate() {
            let s = self.job_score(home, b);
            if s > best.0 {
                best = (s, oi);
            }
        }
        best
    }

    // ------------------------------------------------------------------ le transport

    /// Envoie des marchandises d'un bâtiment à un autre. Le propriétaire paie le voiturier (sauf le dehors, qui a
    /// ses propres charretiers). Rend le coût.
    fn ship(&mut self, owner: usize, from: usize, to: usize, cargo: [f64; NG], purpose: Purpose, depart: u64) -> f64 {
        let loads = (0..NG).map(|g| cargo[g] / CART_LOAD[g]).sum::<f64>();
        let carts = loads.ceil().max(1.0);
        let (path, roads, km) = self.route(from, to);
        let unit: f64 = (0..NG).map(|g| cargo[g] * FEE_KM[g]).sum();
        let season = if self.winter() { 1.3 } else { 1.0 };
        let mut road_km = 0.0;
        let mut fee = 0.0;
        for &r in &roads {
            self.roads[r].today += loads;
            fee += unit * self.roads[r].km * self.roads[r].mult(self.roads[r].today);
            road_km += self.roads[r].km;
        }
        fee += unit * (km - road_km).max(0.0);
        fee *= season;
        let speed = if self.winter() { CART_KMH * 0.75 } else { CART_KMH };
        let hours = (km / speed).ceil().max(1.0) as u64;
        if owner != self.outside {
            self.buildings[owner].cash -= fee;
            self.buildings[owner].acc.transport += fee;
            // le voiturier le plus proche du point de départ
            let fx = self.buildings[from].x;
            let fy = self.buildings[from].y;
            let carrier = (0..self.buildings.len()).filter(|&b| self.buildings[b].kind == Kind::Voiturier).min_by(|&a, &b| {
                let da = hypot(self.buildings[a].x - fx, self.buildings[a].y - fy);
                let db = hypot(self.buildings[b].x - fx, self.buildings[b].y - fy);
                da.partial_cmp(&db).unwrap()
            });
            if let Some(c) = carrier {
                self.buildings[c].cash += fee;
                self.buildings[c].acc.sales += fee;
            } else {
                self.outside_cash += fee;
            }
        }
        self.convoys.push(Convoy { owner, to, path, depart, arrive: depart + hours, cargo, carts: carts as u32, purpose, fee });
        fee
    }

    fn deliver(&mut self) {
        let now = self.hour;
        let mut keep = Vec::with_capacity(self.convoys.len());
        for c in std::mem::take(&mut self.convoys) {
            if c.arrive > now {
                keep.push(c);
                continue;
            }
            match c.purpose {
                Purpose::ToMarket => self.market.lots.push((c.owner, c.cargo)),
                Purpose::Home => {
                    if c.to != self.outside {
                        for g in 0..NG {
                            self.buildings[c.to].stock[g] += c.cargo[g];
                        }
                    }
                }
            }
        }
        self.convoys = keep;
    }

    // ------------------------------------------------------------------ le marché

    fn avg_price(&self, g: usize, n: usize) -> f64 {
        let n = self.weeks.len().min(n);
        if n == 0 {
            return self.market.price[g];
        }
        self.weeks[self.weeks.len() - n..].iter().map(|w| w.price[g]).sum::<f64>() / n as f64
    }

    fn weeks_until(&self, month: u32, day: u32) -> f64 {
        let today = self.day();
        let (y, _, _) = self.date();
        let mut target = day_of(y, month, day);
        if target <= today {
            target = day_of(y + 1, month, day);
        }
        ((target - today) as f64 / 7.0).max(1.0)
    }

    /// Le samedi à minuit, chaque vendeur décide ce qu'il apporte et charge ses charrettes, qui partent à temps
    /// pour l'ouverture.
    fn send_to_market(&mut self) {
        let p = self.market.price;
        let mk = self.market.building;
        let day0 = self.day() * 24;
        let wh = self.weeks_until(9, 1);
        let wl = self.weeks_until(6, 15);
        let fg = clamp(p[GRAIN] / self.avg_price(GRAIN, 8), 0.6, 1.5).powi(2);
        let fl = clamp(p[LAINE] / self.avg_price(LAINE, 8), 0.6, 1.5).powi(2);
        let speed = if self.winter() { CART_KMH * 0.75 } else { CART_KMH };
        for b in 0..self.buildings.len() {
            let bd = &self.buildings[b];
            let mut cargo = [0.0; NG];
            match bd.kind {
                Kind::Ferme => {
                    cargo[GRAIN] = (bd.stock[GRAIN] / wh * fg).min(bd.stock[GRAIN]).floor();
                    cargo[LAINE] = (bd.stock[LAINE] / wl * fl).min(bd.stock[LAINE]).floor();
                }
                // un fabricant apporte ce qu'il a fait ou vendu la semaine passée, plus un quart de son stock
                Kind::Drapier => {
                    cargo[DRAP] = (bd.sold_last[DRAP].max(bd.made_last[DRAP]) + 0.25 * bd.stock[DRAP]).min(bd.stock[DRAP]).floor()
                }
                Kind::Tailleur => {
                    cargo[HABITS] = (bd.sold_last[HABITS].max(bd.made_last[HABITS]) + 0.25 * bd.stock[HABITS]).min(bd.stock[HABITS]).floor()
                }
                Kind::Dehors => {
                    for g in [GRAIN, LAINE] {
                        let gap = (p[g] - OUTSIDE_PRICE[g]) / OUTSIDE_PRICE[g];
                        cargo[g] = (self.ref_import[g] * exp(OUTSIDE_K * gap)).min(3.0 * self.ref_import[g]).floor();
                    }
                }
                _ => continue,
            }
            if cargo.iter().all(|&q| q <= 0.0) {
                continue;
            }
            for g in 0..NG {
                self.buildings[b].stock[g] = (self.buildings[b].stock[g] - cargo[g]).max(0.0);
            }
            let (_, _, km) = self.route(b, mk);
            let hours = (km / speed).ceil() as u64;
            let depart = day0 + (MARKET_OPEN as u64).saturating_sub(hours);
            self.ship(b, b, mk, cargo, Purpose::ToMarket, depart);
        }
    }

    /// Ce que chaque acheteur vient chercher au prix affiché.
    fn demands(&self, g: usize) -> Vec<(usize, f64)> {
        let p = self.market.price[g];
        let mut out = Vec::new();
        for (b, bd) in self.buildings.iter().enumerate() {
            let w = self.wage_of(b);
            let budget = |reserve: f64| (bd.cash - reserve).max(0.0) / p;
            let q = match (bd.kind, g) {
                (Kind::Drapier, LAINE) => {
                    let want = bd.target as f64 * PIECES_PAR_SEMAINE * LAINE_PAR_PIECE * 1.5 - bd.stock[LAINE];
                    want.min(budget(0.5 * bd.employed as f64 * w))
                }
                (Kind::Tailleur, DRAP) => {
                    let want = bd.target as f64 * HABITS_PAR_SEMAINE / HABITS_PAR_PIECE * 1.5 - bd.stock[DRAP];
                    want.min(budget(0.5 * bd.employed as f64 * w))
                }
                (Kind::Boutique, GRAIN) => (1.6 * bd.sales_avg[GRAIN] - bd.stock[GRAIN]).min(budget(0.0)),
                (Kind::Boutique, HABITS) => (1.5 * bd.sales_avg[HABITS] - bd.stock[HABITS]).ceil().min(budget(bd.cash * 0.5).floor()),
                (Kind::Dehors, DRAP) => {
                    let gap = (OUTSIDE_PRICE[DRAP] - p) / OUTSIDE_PRICE[DRAP];
                    (self.ref_export[DRAP] * exp(OUTSIDE_K * gap)).min(3.0 * self.ref_export[DRAP])
                }
                _ => 0.0,
            };
            if q > 0.0 {
                out.push((b, q));
            }
        }
        out
    }

    fn market_open(&mut self) {
        self.market.open = true;
        self.market.prev = std::mem::take(&mut self.market.last);
        let mut results = Vec::with_capacity(NG);
        let mut bought: std::collections::BTreeMap<usize, [f64; NG]> = Default::default();
        for g in 0..NG {
            let p = self.market.price[g];
            let mut sellers: Vec<(usize, f64)> = Vec::new();
            for (s, q) in &self.market.lots {
                if q[g] > 0.0 {
                    match sellers.iter_mut().find(|x| x.0 == *s) {
                        Some(x) => x.1 += q[g],
                        None => sellers.push((*s, q[g])),
                    }
                }
            }
            let buyers = self.demands(g);
            let a: f64 = sellers.iter().map(|x| x.1).sum();
            let d: f64 = buyers.iter().map(|x| x.1).sum();
            let sold = a.min(d);
            // ventes : chacun vend et achète au prorata
            let fs = if a > 0.0 { sold / a } else { 0.0 };
            let fb = if d > 0.0 { sold / d } else { 0.0 };
            for &(s, q) in &sellers {
                let v = q * fs;
                self.buildings[s].sold_week[g] += v;
                self.buildings[s].acc.sales += v * p;
                if s == self.outside {
                    self.outside_cash += v * p;
                    self.imports_week += v * p;
                } else {
                    self.buildings[s].cash += v * p;
                }
            }
            for lot in self.market.lots.iter_mut() {
                lot.1[g] *= 1.0 - fs;
            }
            let mut buyer_rows = Vec::new();
            for &(b, q) in &buyers {
                let v = q * fb;
                buyer_rows.push((b, q, v));
                if v <= 0.0 {
                    continue;
                }
                if b == self.outside {
                    self.outside_cash -= v * p;
                    self.exports_week += v * p;
                } else {
                    self.buildings[b].cash -= v * p;
                    self.buildings[b].acc.purchases += v * p;
                }
                bought.entry(b).or_insert([0.0; NG])[g] += v;
            }
            // le prix du prochain marché
            let var = if a > 0.0 && d > 0.0 {
                clamp((d - a) / a.min(d) * PRICE_SHARE, -PRICE_CAP, PRICE_CAP)
            } else if d > 0.0 {
                PRICE_CAP
            } else if a > 0.0 {
                -PRICE_CAP
            } else {
                0.0
            };
            self.market.price[g] = p * (1.0 + var);
            let mut r = GoodResult { apport: a, demande: d, vendu: sold, prix: p, var, sellers, buyers: buyer_rows, reason: String::new() };
            r.reason = self.reason(g, &r);
            if var.abs() >= 0.08 {
                let dir = if var > 0.0 { "monte" } else { "baisse" };
                self.log(format!("Le prix {} {dir} de {:.0} % au marché. {}", GOOD_DU[g], var.abs() * 100.0, r.reason));
            }
            results.push(r);
        }
        self.market.last = results;
        self.market.bought = bought.into_iter().collect();
    }

    /// La phrase qui explique le mouvement d'un prix : les quantités, puis le vendeur ou l'acheteur qui a le plus
    /// changé depuis le marché précédent, dans le sens du mouvement.
    fn reason(&self, g: usize, r: &GoodResult) -> String {
        let u = UNIT_MANY[g];
        let head = if r.apport <= 0.0 && r.demande <= 0.0 {
            return format!("Ni apport ni demande {} ce samedi.", GOOD_DE[g]);
        } else if r.apport <= 0.0 {
            format!("Personne n'a apporté {} ; {:.0} {u} demandés.", GOOD_DE[g], r.demande)
        } else if r.demande <= 0.0 {
            format!("{:.0} {u} apportés, aucun acheteur.", r.apport)
        } else if r.var > 0.0 {
            format!("Prix en hausse : {:.0} {u} demandés pour {:.0} apportés.", r.demande, r.apport)
        } else if r.var < 0.0 {
            format!("Prix en baisse : {:.0} {u} apportés pour {:.0} demandés.", r.apport, r.demande)
        } else {
            format!("Prix stable : {:.0} {u} apportés, {:.0} demandés.", r.apport, r.demande)
        };
        let Some(prev) = self.market.prev.get(g) else { return head };
        if r.var == 0.0 {
            return head;
        }
        let name = |b: usize| {
            if b == self.outside {
                "Les marchands du dehors".to_string()
            } else {
                self.buildings[b].name.clone()
            }
        };
        let q_of = |rows: &[(usize, f64)], b: usize| rows.iter().find(|x| x.0 == b).map_or(0.0, |x| x.1);
        let prev_buyers: Vec<(usize, f64)> = prev.buyers.iter().map(|x| (x.0, x.1)).collect();
        let cur_buyers: Vec<(usize, f64)> = r.buyers.iter().map(|x| (x.0, x.1)).collect();
        let mut best: (f64, String) = (0.0, String::new());
        let mut consider = |delta: f64, text: String| {
            if delta > best.0 {
                best = (delta, text);
            }
        };
        let mut ids: Vec<usize> = r.sellers.iter().map(|x| x.0).chain(prev.sellers.iter().map(|x| x.0)).collect();
        ids.sort_unstable();
        ids.dedup();
        for b in ids {
            let dq = q_of(&r.sellers, b) - q_of(&prev.sellers, b);
            let push = if r.var > 0.0 { -dq } else { dq };
            let more = if dq > 0.0 { "de plus" } else { "de moins" };
            consider(push, format!("{} a apporté {:.0} {u} {more} que samedi dernier.", name(b), dq.abs()));
        }
        let mut ids: Vec<usize> = cur_buyers.iter().map(|x| x.0).chain(prev_buyers.iter().map(|x| x.0)).collect();
        ids.sort_unstable();
        ids.dedup();
        for b in ids {
            let dq = q_of(&cur_buyers, b) - q_of(&prev_buyers, b);
            let push = if r.var > 0.0 { dq } else { -dq };
            let more = if dq > 0.0 { "de plus" } else { "de moins" };
            consider(push, format!("{} a demandé {:.0} {u} {more} que samedi dernier.", name(b), dq.abs()));
        }
        if best.0 >= 1.0 {
            format!("{head} {}", best.1)
        } else {
            head
        }
    }

    /// À 13 h, les acheteurs emportent leurs achats et les vendeurs remportent ce qui n'est pas vendu.
    fn market_close(&mut self) {
        self.market.open = false;
        let mk = self.market.building;
        let now = self.hour;
        for (b, q) in std::mem::take(&mut self.market.bought) {
            let fee = self.ship(b, mk, b, q, Purpose::Home, now);
            if b != self.outside && self.buildings[b].kind == Kind::Boutique {
                let weight: f64 = (0..NG).map(|g| q[g] * FEE_KM[g]).sum();
                for g in 0..NG {
                    if q[g] > 0.0 && weight > 0.0 {
                        self.buildings[b].buy_price[g] = self.market.last[g].prix + fee * FEE_KM[g] / weight;
                    }
                }
            }
        }
        let mut back: std::collections::BTreeMap<usize, [f64; NG]> = Default::default();
        for (s, q) in std::mem::take(&mut self.market.lots) {
            let e = back.entry(s).or_insert([0.0; NG]);
            for g in 0..NG {
                e[g] += q[g];
            }
        }
        for (s, q) in back {
            if q.iter().any(|&x| x > 1e-9) {
                self.ship(s, mk, s, q, Purpose::Home, now);
            }
        }
    }

    // ------------------------------------------------------------------ la fin de semaine

    fn end_week(&mut self) {
        let mut wk = Week {
            hour: self.hour,
            price: self.market.price,
            wage: self.places.iter().map(|p| p.wage).collect(),
            relief: self.places.iter().map(|p| p.relief_last).sum(),
            exports: self.exports_week,
            imports: self.imports_week,
            ..Default::default()
        };
        for (g, r) in self.market.last.iter().enumerate() {
            wk.apport[g] = r.apport;
            wk.demande[g] = r.demande;
            wk.vendu[g] = r.vendu;
        }
        for hh in self.households.iter_mut() {
            wk.population += hh.members;
            wk.employed += hh.jobs.iter().filter(|j| j.is_some()).count() as u32;
            wk.seekers += hh.jobs.iter().filter(|j| j.is_none()).count() as u32;
            if hh.hungry_days >= 2 {
                wk.hungry += 1;
            }
            hh.hungry_last = hh.hungry_days;
            hh.hungry_days = 0;
            wk.money_local += hh.cash;
        }
        for b in self.buildings.iter_mut() {
            wk.money_local += b.cash;
            b.made_last = b.made_week;
            b.made_week = [0.0; NG];
            for g in 0..NG {
                let basis = if b.kind == Kind::Boutique { b.asked_week[g] } else { b.sold_week[g] };
                b.sales_avg[g] = 0.75 * b.sales_avg[g] + 0.25 * basis;
                b.asked_week[g] = 0.0;
            }
            b.sold_last = b.sold_week;
            b.sold_week = [0.0; NG];
            b.acc_last = b.acc;
            b.acc = Accounts::default();
            b.hours_week = 0.0;
        }
        let first = self.weeks.is_empty();
        for r in self.roads.iter_mut() {
            r.week += r.today;
            if first {
                // le trafic normal d'une route : celui d'une semaine ordinaire, en grande partie le samedi
                r.normal = r.week.max(5.0);
            }
            r.week_last = r.week;
            r.week = -r.today;
        }
        self.exports_week = 0.0;
        self.imports_week = 0.0;
        self.weeks.push(wk);
    }

    /// Tout l'argent : foyers, caisses, dehors. Il ne se crée ni ne se perd.
    pub fn total_money(&self) -> f64 {
        self.households.iter().map(|h| h.cash).sum::<f64>() + self.buildings.iter().map(|b| b.cash).sum::<f64>() + self.outside_cash
    }
}

fn is_leap(y: u32) -> bool {
    (y.is_multiple_of(4) && !y.is_multiple_of(100)) || y.is_multiple_of(400)
}

fn month_len(y: u32, m: u32) -> u32 {
    match m {
        2 => {
            if is_leap(y) {
                29
            } else {
                28
            }
        }
        4 | 6 | 9 | 11 => 30,
        _ => 31,
    }
}

/// Jour n (0 = 1er janvier 1800) → (année, mois, jour).
pub fn date_of(mut n: u64) -> (u32, u32, u32) {
    let mut y = 1800;
    loop {
        let len = if is_leap(y) { 366 } else { 365 };
        if n < len {
            break;
        }
        n -= len;
        y += 1;
    }
    let mut m = 1;
    while n >= month_len(y, m) as u64 {
        n -= month_len(y, m) as u64;
        m += 1;
    }
    (y, m, n as u32 + 1)
}

/// (année, mois, jour) → jour n.
pub fn day_of(y: u32, m: u32, d: u32) -> u64 {
    let mut n = 0u64;
    for yy in 1800..y {
        n += if is_leap(yy) { 366 } else { 365 };
    }
    for mm in 1..m {
        n += month_len(y, mm) as u64;
    }
    n + d as u64 - 1
}
