/* Maquette jetable (chantier 02) : la boucle économique d'une ville et de ses fermes, mois par mois.
   Règles : docs/objets.md §14 et docs/chantiers/02-boucle-economique.md. Aucun affichage ici.
   Unité : 1 part = consommation mensuelle d'une pop ouvrière. Monnaie : livres. */
(function(G){
const REF={graine:1,annees:50,grandeFerme:true,filature:true,choc:null, // choc : {mois, facteur, duree}
 kPrix:.05,elasticite:2,exportBase:196,achatExt:{nourriture:18,chauffage:2},venteExt:{nourriture:32,chauffage:5,vetements:9},amorti:.3,matiere:1.25,meteo:.08,
 rendementMin:.12,luxe:.02,seuil:.15,ecartHameau:1.25,oeuvre:1.33};
const MARGE=.1,BIENS=['nourriture','chauffage','vetements'],CHAMPS=7,TUILES=10;
// prod : parts par pop et par mois ; outils : £ d'entretien, payées au chantier ; cout : œuvres pour une place
const LIEU={atelier:{bien:'vetements',prod:12,mat:1,outils:0,cout:4},
 filature:{bien:'vetements',prod:40,mat:1,charbon:5,outils:20,cout:20},
 mine:{bien:'chauffage',prod:25,outils:10,redevance:5,cout:10},
 ferme:{bien:'nourriture',prod:3,outils:5,cout:4},marche:{cout:2},chantier:{cout:0}};
const hasard=g=>()=>{g=g+0x6D2B79F5|0;let t=Math.imul(g^g>>>15,1|g);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const borne=(x,a,b)=>Math.max(a,Math.min(b,x));

function creer(opt){
 const P={...REF,...opt},rnd=hasard(P.graine);
 const S={P,rnd,mois:0,ext:{caisse:0,nom:'extérieur'},pops:[],maisons:[],firmes:[],hameaux:[],champs:[],projets:[],
  prix:{nourriture:25,chauffage:3,vetements:6},loyer:5,logements:32,logProprio:[],h:[],demande:{nourriture:32,chauffage:34,vetements:300},moyNourriture:25,travaux:0,ratio:{}};
 for(let i=0;i<2;i++)S.maisons.push({id:i,caisse:1500,nom:'Maison '+'AB'[i],servi:1});
 for(let i=0;i<S.logements;i++)S.logProprio.push(i%2);
 for(let i=0;i<64;i++){S.hameaux.push({id:i,x:(i%8-3.5)*.85,y:((i>>3)-3.5)*.85,pop:null,stock:0});
  for(let c=0;c<CHAMPS;c++)S.champs.push({id:i*CHAMPS+c,h:i,proprio:(i+(i>>3))%2,loyer:6/CHAMPS,par:{t:'h',id:i}})}
 for(let i=0;i<92;i++){const rural=i<64;S.pops.push({id:i,caisse:rural?15:60,lieu:rural?'campagne':'ville',log:rural?i:-1,hameau:rural?i:-1,firme:null,servi:{},manque:0,vie:1,raison:''});
  if(rural){S.hameaux[i].pop=i;S.hameaux[i].stock=18}}
 const init={atelier:[12,11],mine:[1,1],marche:[2],chantier:[1]};let k=64;
 for(const t in init)init[t].forEach((n,m)=>{const f=firme(S,t,m,n);f.stock=(LIEU[t].prod||0)*n;for(let j=0;j<n;j++){f.equipe.push(k);S.pops[k++].firme=f.id}});
 S.total0=total(S);return S}
function firme(S,type,proprio,places,plus){const f={id:S.firmes.length,type,proprio,places,salaire:45,caisse:places*150,stock:0,equipe:[],voulu:places,perte:0,marge:0,ouverte:true,travail:0,h:-1,candidats:0,...plus};S.firmes.push(f);return f}
const total=S=>S.ext.caisse+[S.pops,S.maisons,S.firmes].flat().reduce((s,x)=>s+x.caisse,0);
function payer(a,b,x){x=Math.max(0,Math.min(x,a===undefined?0:a.caisse));a.caisse-=x;b.caisse+=x;return x}
function payerExt(S,a,x){x=Math.max(0,Math.min(x,a.caisse));a.caisse-=x;S.ext.caisse+=x;return x}
const ouvertes=(S,t)=>S.firmes.filter(f=>f.ouverte&&(!t||f.type===t));
const marche=S=>ouvertes(S,'marche')[0],chantier=S=>ouvertes(S,'chantier')[0];
const champsDe=(S,t,id)=>S.champs.filter(c=>c.par&&c.par.t===t&&c.par.id===id);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const recolteDans=S=>12-S.mois%12; // la partie commence juste après une récolte
const reserve=(S,h)=>h.pop===null?0:recolteDans(S); // ce que le hameau garde pour manger

/* ---------- vente : chaque producteur vend au prorata de son stock offert ---------- */
function offres(S,b){const o=[];
 if(b==='nourriture')for(const h of S.hameaux){const q=h.stock-reserve(S,h);if(q>1e-9)o.push({q,vend:x=>h.stock-=x,c:h.pop===null?S.maisons[h.id%2]:S.pops[h.pop]})}
 for(const f of S.firmes)if(LIEU[f.type].bien===b){let q=f.stock;if(b==='nourriture')q-=f.equipe.length*recolteDans(S);if(q>1e-9)o.push({q,vend:x=>f.stock-=x,c:f.ouverte?f:S.maisons[f.proprio]})}
 return o}
function acheter(S,qui,b,q,caisse=true){ // renvoie la quantité obtenue
 const p=S.prix[b],m=marche(S);let eu=0;
 const o=offres(S,b),dispo=o.reduce((s,x)=>s+x.q,0);
 S.dem[b]+=q;
 let x=Math.min(q,dispo,qui===S.ext?1e9:qui.caisse/(p*(1+MARGE)));
 if(x>1e-9){for(const v of o){const part=x*v.q/dispo;v.vend(part);const s=part*p;qui.caisse-=s;v.c.caisse+=s;if(v.c.vente!==undefined)v.c.vente+=s}
  const t=x*p*MARGE;qui.caisse-=t;m.caisse+=t;eu=x}
 if(q-eu>1e-6&&qui!==S.ext){const pe=S.P.venteExt[b],y=Math.min(q-eu,qui.caisse/(pe*(1+MARGE)));if(y>0){payerExt(S,qui,y*pe);payer(qui,m,y*pe*MARGE);eu+=y;if(b==='nourriture')S.importe+=y}}
 return eu}

/* ---------- un mois ---------- */
function mois(S){
 const P=S.P,ch=chantier(S),m=marche(S);
 S.dem={nourriture:0,chauffage:0,vetements:0};S.importe=0;S.exporte=0;
 for(const f of S.firmes)f.vente=0;
 produire(S);paie(S);consommer(S);
 // extérieur : achète d'autant moins que le prix est haut
 const c=P.choc,choc=c&&S.mois>=c.mois&&S.mois<c.mois+(c.duree||1e9)?c.facteur:1;
 S.exporte=acheter(S,S.ext,'vetements',P.exportBase*choc*Math.pow(S.prix.vetements/6,-P.elasticite));
 prix(S);
 S.mois++;
 if(S.mois%12===0){recolte(S);baux(S)}
 gerer(S);embauche(S);if(S.mois%3===0)investir(S);
 releve(S)}

function produire(S){for(const f of ouvertes(S)){const L=LIEU[f.type],n=f.equipe.length;f.frais=0;
  if(f.type==='ferme'){f.travail+=n;continue}
  if(!L.prod||!n)continue;let k=n;
  if(L.mat){k=Math.min(k,f.caisse/(L.prod*S.P.matiere));f.frais+=payerExt(S,f,k*L.prod*S.P.matiere)}
  if(L.charbon){const a=acheter(S,f,'chauffage',k*L.charbon);f.frais+=a*S.prix.chauffage*(1+MARGE);k=Math.min(k,a/L.charbon)}
  f.stock+=k*L.prod}}

function paie(S){const ch=chantier(S);
 for(const f of ouvertes(S)){const L=LIEU[f.type],n=f.equipe.length;
  for(const i of f.equipe){const p=S.pops[i];p.nourri=0;let du=f.salaire;
   if(f.type==='ferme'&&f.stock>=1){f.stock-=1;p.nourri=1;du=Math.max(0,du-S.prix.nourriture*(1+MARGE))}
   const v=payer(f,p,du);f.frais+=v;p.recu=v+p.nourri*S.prix.nourriture*(1+MARGE)}
  if(L.outils&&n){const v=payer(f,ch,L.outils*n);f.frais+=v;S.travaux+=v/oeuvre(S)}
  if(L.redevance&&n)f.frais+=payer(f,S.maisons[1-f.proprio],L.redevance*n)}
 // fermages
 for(const c of S.champs)if(c.par){const q=c.par.t==='h'?S.pops[S.hameaux[c.par.id].pop]:S.firmes[c.par.id];const v=payer(q,S.maisons[c.proprio],c.loyer);if(c.par.t==='f')q.frais+=v}}
const oeuvre=S=>S.P.oeuvre*chantier(S).salaire;

function consommer(S){let li=0;
 for(const p of S.pops){const paysan=p.hameau>=0,s={};
  if(paysan){const h=S.hameaux[p.hameau],q=Math.min(1,h.stock);h.stock-=q;s.nourriture=q}else s.nourriture=p.nourri||0;
  if(s.nourriture<1)s.nourriture+=acheter(S,p,'nourriture',1-s.nourriture);
  p.nourri=0;
  const du=paysan?0:p.lieu==='ville'?S.loyer:2;
  const bail=p.lieu==='ville'?S.maisons[S.logProprio[li++]]:S.maisons[p.log%2];
  s.logement=du?payer(p,bail,du)/du:1;
  s.chauffage=p.lieu==='campagne'?1:acheter(S,p,'chauffage',1); // à la campagne, on ramasse son bois
  s.vetements=acheter(S,p,'vetements',p.caisse>90?2:1);
  p.servi=s;p.manque=.5*(1-s.nourriture)+.2*(1-s.logement)+.15*(1-s.chauffage)+.15*(1-Math.min(1,s.vetements))}
 for(const m of S.maisons){acheter(S,m,'nourriture',2);acheter(S,m,'chauffage',3);acheter(S,m,'vetements',6);payerExt(S,m,Math.max(0,m.caisse-1000)*S.P.luxe)}}

function prix(S){for(const b of BIENS){
  S.demande[b]+=.2*(S.dem[b]-S.demande[b]);
  const st=offres(S,b).reduce((s,o)=>s+o.q,0),cible=S.demande[b]*(b==='nourriture'?Math.max(.5,recolteDans(S)-1)+.5:1.5);
  const ratio=st/cible;
  // le prix suit l'écart au stock visé, et freine quand le stock se rétablit déjà
  S.prix[b]*=1+borne(S.P.kPrix*borne(1-ratio,-1,1)-S.P.amorti*(ratio-(S.ratio[b]??ratio)),-.1,.1);S.ratio[b]=ratio;
  S.prix[b]=Math.min(S.prix[b],S.P.venteExt[b]);
  const bas=S.P.achatExt[b];if(bas&&S.prix[b]<=bas){S.prix[b]=bas;if(st>cible){const d=S.dem[b];acheter(S,S.ext,b,st-cible);S.dem[b]=d}}}
 S.moyNourriture+=(S.prix.nourriture-S.moyNourriture)/12}

function recolte(S){const t=1+S.P.meteo*(2*S.rnd()-1);S.meteo=t;
 for(const h of S.hameaux){h.stock*=.9;if(h.pop!==null)h.stock+=18*t*champsDe(S,'h',h.id).length/CHAMPS}
 for(const f of S.firmes)if(f.type==='ferme'){f.stock*=.9;if(f.ouverte){f.stock+=t*Math.min(f.travail*3,champsDe(S,'f',f.id).length*TUILES*.24);f.travail=0}}}

/* ---------- la terre : chaque champ au meilleur loyer ---------- */
const salFerme=S=>{const F=ouvertes(S,'ferme');return F.length?F.reduce((s,f)=>s+f.salaire,0)/F.length:45};
const offreFerme=(S,d)=>Math.max(0,.6*(.2*S.moyNourriture-(TUILES/150)*(salFerme(S)*(1+.1*d)+LIEU.ferme.outils)));
const offreHameau=(S,d)=>Math.max(0,.5*S.moyNourriture-S.prix.vetements*(1+MARGE))/CHAMPS*(1-.1*d);
function baux(S){
 for(const c of S.champs){ // un bail sur cinq se renégocie chaque année
  if(c.par&&S.rnd()>.2)continue;let best=null,o=0;const ici=S.hameaux[c.h];
  for(const f of ouvertes(S,'ferme'))if(champsDe(S,'f',f.id).length<15||c.par&&c.par.t==='f'&&c.par.id===f.id){const d=dist(ici,S.hameaux[f.h]),v=offreFerme(S,d);if(d<2&&v>o){o=v;best={t:'f',id:f.id}}}
  for(const h of S.hameaux)if(h.pop!==null&&(champsDe(S,'h',h.id).length<CHAMPS||c.par&&c.par.t==='h'&&c.par.id===h.id)){const d=dist(ici,h),v=offreHameau(S,d);if(d<2&&v>o){o=v;best={t:'h',id:h.id}}}
  if(best&&(!c.par||(best.t===c.par.t&&best.id===c.par.id)||o>c.loyer*1.1)){c.par=best;c.loyer=o}
  else if(c.par)c.loyer=Math.min(c.loyer,Math.max(o,.1))}
 if(S.P.grandeFerme)for(const M of S.maisons)for(let essai=0;essai<2;essai++){ // regrouper deux hameaux voisins
  const cout=LIEU.ferme.cout*oeuvre(S),fonds=8*salFerme(S);if(M.caisse<cout+fonds+400)break;
  let best=null,gain=0;
  for(const a of S.hameaux)for(const b of S.hameaux)if(a.id<b.id&&dist(a,b)<1&&a.pop!==null&&b.pop!==null){
   const L=[...champsDe(S,'h',a.id),...champsDe(S,'h',b.id)];if(L.length<12)continue;
   const g=L.reduce((s,c)=>s+offreFerme(S,dist(a,S.hameaux[c.h]))-1.1*c.loyer,0);if(g>gain+1e-9){gain=g;best=[a,b,L]}}
  if(!best)break;const[a,b,L]=best;
  commander(S,M,LIEU.ferme.cout);const f=firme(S,'ferme',M.id,1,{h:a.id,salaire:salFerme(S),caisse:0});payer(M,f,fonds);
  for(const c of L){c.par={t:'f',id:f.id};c.loyer=offreFerme(S,dist(a,S.hameaux[c.h]))}
  quitterHameau(S,a,'expulsée : ses champs sont réunis en grande ferme');quitterHameau(S,b,'expulsée : ses champs sont réunis en grande ferme')}}
function quitterHameau(S,h,raison){const p=S.pops[h.pop];p.hameau=-1;p.raison=raison;h.pop=null;for(const c of champsDe(S,'h',h.id))c.par=null;
 // le propriétaire lui rachète sa récolte en réserve, puis la vend
 payer(S.maisons[h.id%2],p,h.stock*S.prix.nourriture*.8)}

/* ---------- gestion des lieux de travail ---------- */
function commander(S,qui,n){payer(qui,chantier(S),n*oeuvre(S));S.travaux+=n}
function recetteParPop(S,f){const L=LIEU[f.type];if(!L.prod)return 1e9;
 const p=f.type==='ferme'?S.moyNourriture:S.prix[L.bien];let r=L.prod*p-(L.outils||0)-(L.redevance||0);if(L.mat)r-=L.prod*S.P.matiere;if(L.charbon)r-=L.charbon*S.prix.chauffage*(1+MARGE);
 if(f.type==='ferme')r-=champsDe(S,'f',f.id).reduce((s,c)=>s+c.loyer,0)/f.places;return r}
function gerer(S){
 const ch=chantier(S);S.travaux=Math.max(0,S.travaux-ch.equipe.length);
 for(const f of ouvertes(S)){const L=LIEU[f.type],M=S.maisons[f.proprio],n=f.equipe.length;f.recette=recetteParPop(S,f);
  if(f.type==='chantier')f.voulu=borne(Math.ceil(S.travaux/4),1,30);
  else if(f.type==='marche')f.voulu=f.places=Math.max(1,Math.round(S.demande.nourriture/20));
  else if(f.type==='ferme')f.voulu=1;
  else{const plein=f.stock>L.prod*Math.max(1,n)*3;
   if(f.recette<f.salaire||plein){f.voulu=Math.max(0,Math.min(f.voulu,n)-(S.rnd()<.5?1:0))}else f.voulu=Math.min(f.places,n+1)}
  // la caisse : on garde quatre mois de frais, le reste au propriétaire ; il renfloue si le lieu vaut la peine
  const besoin=f.type==='ferme'?8*f.salaire+150:4*Math.max(1,n)*(f.salaire+(L.mat?L.prod*S.P.matiere:0)+(L.outils||0));
  if(f.type==='chantier'){const b=besoin+S.travaux*f.salaire;if(f.caisse>b)payer(f,M,f.caisse-b)}
  else if(f.caisse>besoin)payer(f,M,(f.caisse-besoin)*.5);
  if(f.caisse<besoin/4&&f.recette>f.salaire)payer(M,f,Math.min(besoin/2,Math.max(0,M.caisse-300)));
  f.perte=f.recette<f.salaire*.98?f.perte+1:Math.max(0,f.perte-2);
  if(f.perte>24&&L.prod){fermer(S,f)}}}
function fermer(S,f){f.ouverte=false;for(const i of f.equipe){S.pops[i].firme=null;S.pops[i].raison='licenciée : fermeture ('+f.type+')'}f.equipe=[];payer(f,S.maisons[f.proprio],f.caisse);for(const c of S.champs)if(c.par&&c.par.t==='f'&&c.par.id===f.id)c.par=null}

/* ---------- embauche et arbitrages des pops ---------- */
function embauche(S){
 const plancher=S.prix.nourriture*(1+MARGE)+S.loyer;
 for(const f of ouvertes(S)){while(f.equipe.length>f.voulu){const i=f.equipe.pop();S.pops[i].firme=null;S.pops[i].raison='licenciée : '+f.type}f.candidats=0}
 const ordre=S.pops.map(p=>[S.rnd(),p]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);
 let libres=S.logements-S.pops.filter(p=>p.lieu==='ville').length;S.sansLogement=0;
 const occupe=new Set(S.pops.filter(p=>p.lieu==='campagne').map(p=>p.log));
 const net=(p,f)=>f.type==='ferme'?f.salaire-2:f.salaire-S.loyer-S.prix.chauffage*(1+MARGE);
 for(const p of ordre){
  const F=p.firme===null?null:S.firmes[p.firme];let actuel=0;
  if(p.hameau>=0){const h=S.hameaux[p.hameau],n=champsDe(S,'h',h.id),part=1.5*n.length/CHAMPS;
   actuel=Math.min(1,part)*S.prix.nourriture*(1+MARGE)+Math.max(0,part-1)*S.prix.nourriture-n.reduce((s,c)=>s+c.loyer,0);
   if(part<1&&p.manque>.1){quitterHameau(S,h,'trop peu de champs pour se nourrir');actuel=0}}
  else if(F)actuel=net(p,F);
  let best=null,v=-1e9,mieuxComplet=null,veutVille=false;
  for(const f of ouvertes(S)){const rural=f.type==='ferme';let ok=true;
   if(rural){const h=S.hameaux[f.h];if(p.lieu==='campagne')ok=dist(S.hameaux[p.log],h)<4;else ok=S.hameaux.some(x=>!occupe.has(x.id)&&dist(x,h)<4)}
   const w=net(p,f);if(!ok||w<=v||f===F)continue;
   if(!rural&&p.lieu!=='ville'&&libres<=0){if(w>actuel*S.P.ecartHameau)veutVille=true;continue}
   if(f.equipe.length>=f.voulu){if(w>actuel)mieuxComplet=f.type+' mieux payé, mais complet';continue}
   best=f;v=w}
  const mecontent=p.manque+(actuel>0?Math.max(0,v/actuel-1):1);
  if(veutVille){S.sansLogement++;mieuxComplet='pas de logement en ville'}
  if(p.hameau>=0){if(best&&v>actuel*S.P.ecartHameau){quitterHameau(S,S.hameaux[p.hameau],'');p.raison='quitte son hameau : '+best.type+' paie mieux';S.departs=(S.departs||0)+1}else{p.raison=mieuxComplet?'reste au hameau : '+mieuxComplet:'reste au hameau : pas de gain net';continue}}
  else if(F&&(!best||mecontent<S.P.seuil||v<=actuel)){p.raison=mieuxComplet?'reste : '+mieuxComplet:'reste : rien de mieux';if(best)best.candidats++;continue}
  if(!best||v<S.prix.nourriture*.6){ // sans emploi : reprendre un hameau vide dont les champs sont libres
   if(p.firme===null){const h=S.hameaux.find(h=>h.pop===null&&(h.id===p.log&&p.lieu==='campagne'||!occupe.has(h.id))&&S.champs.filter(c=>c.h===h.id&&!c.par).length===CHAMPS);
    if(h){if(p.lieu==='ville')libres++;else occupe.delete(p.log);p.lieu='campagne';p.log=p.hameau=h.id;h.pop=p.id;occupe.add(h.id);for(const c of S.champs)if(c.h===h.id){c.par={t:'h',id:h.id};c.loyer=offreHameau(S,0)}p.raison='reprend un hameau vide'}
    else for(const f of ouvertes(S))if(f.type!=='ferme'||p.lieu==='campagne')f.candidats++}
   continue}
  if(F)F.equipe.splice(F.equipe.indexOf(p.id),1);
  if(best.type==='ferme'){if(p.lieu==='ville'){const h=S.hameaux.find(x=>!occupe.has(x.id)&&dist(x,S.hameaux[best.h])<4);p.lieu='campagne';p.log=h.id;occupe.add(h.id);libres++}}
  else if(p.lieu==='campagne'){occupe.delete(p.log);p.lieu='ville';p.log=-1;libres--}
  best.equipe.push(p.id);p.firme=best.id;if(!p.raison.startsWith('quitte'))p.raison='embauchée : '+best.type}
 for(const f of ouvertes(S)){
  if(f.equipe.length<f.voulu){if(f.salaire*1.02<f.recette*.95)f.salaire*=1.02}
  else if(f.candidats>0)f.salaire=Math.max(Math.min(f.salaire,plancher),f.salaire*.99)}
 const l=S.logements-S.pops.filter(p=>p.lieu==='ville').length;
 if(l<=0&&S.sansLogement)S.loyer*=1.01;else if(l>S.logements*.08)S.loyer=Math.max(2,S.loyer*.99)}

/* ---------- investir : le meilleur rendement attendu ---------- */
function investir(S){
 S.projets=S.projets.filter(p=>{if(p.fin>S.mois)return true;
  if(p.type==='logement'){S.logements++;S.logProprio.push(p.m)}
  else{let f=ouvertes(S,p.type).find(f=>f.proprio===p.m);if(!f){f=firme(S,p.type,p.m,0,{salaire:p.salaire});}f.places++;f.voulu=f.equipe.length+1;payer(S.maisons[p.m],f,200)}return false});
 const o=oeuvre(S),w=moyenneSalaire(S);
 for(const M of S.maisons){const C=[];
  if(S.sansLogement&&!S.projets.some(p=>p.type==='logement'&&p.m===M.id))C.push(['logement',8,S.loyer]);
  for(const t of['atelier','filature','mine']){if(t==='filature'&&!S.P.filature)continue;
   if(S.projets.some(p=>p.type===t))continue;const f=ouvertes(S,t).find(f=>f.proprio===M.id);
   if(f&&f.equipe.length<f.places)continue;
   const r=recetteParPop(S,{type:t})-(f?f.salaire:w);C.push([t,LIEU[t].cout,r])}
  C.sort((a,b)=>b[2]/b[1]-a[2]/a[1]);const c=C[0];
  if(c&&12*c[2]/(c[1]*o)>S.P.rendementMin&&M.caisse>c[1]*o+600){commander(S,M,c[1]);S.projets.push({type:c[0],m:M.id,fin:S.mois+3+Math.ceil(c[1]/4),salaire:w})}}}
const moyenneSalaire=S=>{let s=0,n=0;for(const f of ouvertes(S))if(f.type!=='ferme'){s+=f.salaire*f.equipe.length;n+=f.equipe.length}return n?s/n:45};

function releve(S){const n=t=>ouvertes(S,t).reduce((s,f)=>s+f.equipe.length,0),ham=S.hameaux.filter(h=>h.pop!==null).length;
 S.h.push({mois:S.mois,pNourriture:S.prix.nourriture,pChauffage:S.prix.chauffage,pVetements:S.prix.vetements,salaire:moyenneSalaire(S),salaireFerme:ouvertes(S,'ferme').length?salFerme(S):null,loyer:S.loyer,
  hameaux:ham,ferme:n('ferme'),atelier:n('atelier'),filature:n('filature'),mine:n('mine'),marche:n('marche'),chantier:n('chantier'),
  chomage:S.pops.filter(p=>p.firme===null&&p.hameau<0).length,rural:S.pops.filter(p=>p.lieu==='campagne').length/92,agricole:(ham+n('ferme'))/92,
  faim:S.pops.filter(p=>p.servi.nourriture<.9).length,friche:S.champs.filter(c=>!c.par).length*TUILES,exporte:S.exporte,importe:S.importe,logements:S.logements,
  bourgeois:S.maisons.reduce((s,m)=>s+m.caisse,0),ouvriers:S.pops.reduce((s,p)=>s+p.caisse,0),ecart:total(S)-S.total0})}
function lancer(opt){const S=creer(opt);for(let i=0;i<S.P.annees*12;i++)mois(S);return S}
const api={creer,mois,lancer,REF,total};if(typeof module!=='undefined')module.exports=api;else G.Boucle=api})(this);
