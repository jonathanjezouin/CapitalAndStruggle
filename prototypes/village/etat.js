/* L'état simulé du village, mois par mois. Aucun dessin ici : le rendu et les fiches le lisent, sans jamais y écrire (D12).
   Règles : docs/objets.md §14, reprises de prototypes/boucle/sim.js et réduites à dix pops.
   - Tout l'argent passe par verser() : rien ne se crée, et chaque somme garde son motif pour les fiches.
   - Chaque décision garde sa raison, en données (pop.choix, lieu.acte, champ.bail) : les phrases « En clair » en viendront.
   - L'état ne contient que des données, hasard compris : on peut le copier, le comparer, le reprendre.
   Unité : 1 part = ce qu'une pop ouvrière consomme en un mois. Monnaie : livres, par pop et par mois. */
const Vie=(()=>{
const REGLES={graine:1,annee:1800,// la partie commence en janvier
 /* les pops */
 conso:{ouvriere:[1,1,1],paysanne:[1,0,1],bourgeoise:[2,3,6]},// nourriture, chauffage, vêtements ; au hameau, on ramasse son bois
 reserve:{ouvriere:90,paysanne:90,bourgeoise:1000},// épargne que la pop garde
 superflu:{ouvriere:.1,paysanne:.1,bourgeoise:.02},// part de l'épargne en trop dépensée chaque mois en produits lointains : thé, sucre, luxe
 loyer:5,pas:.3,// loyer d'un logement ; ce que coûte à une pop chaque tuile de trajet
 seuil:.1,seuilTerre:.25,// gain qui fait changer de travail ; gain qui ferait quitter sa terre à une pop paysanne
 /* le marché : le prix va de « haut » (magasin vide, on fait venir de l'extérieur) à « bas » (magasin plein) */
 marge:.1,prix:{nourriture:27,chauffage:3,vetements:3.8},haut:{nourriture:30,chauffage:3,vetements:9},bas:{nourriture:18,vetements:2},
 plein:{nourriture:8,vetements:4},suit:.5,// mois d'avance d'un magasin plein ; part de l'écart que le prix rattrape chaque mois
 tissu:70,elasticite:2,// vêtements que l'extérieur achète par mois au prix de 6 ; il en prend moins s'ils sont chers
 /* les employeurs */
 hausse:.02,baisse:.01,profit:.3,patience:3,// salaires, par mois ; part de la recette que l'employeur veut garder ; mois de perte avant de fermer une place
 /* la terre */
 moisson:7,meteo:.1,bail:5,partage:.6,loin:.0125};// mois de la récolte (août) ; écart possible ; durée d'un bail en ans ; part du gain offerte au propriétaire ; perte par tuile de distance
const LIEUX={
 filature:{nom:'Filature Holt',proprio:8,places:5,bien:'vetements',prod:40,charbon:5,coton:50,outils:20,avance:3},
 ferme:{nom:'Ferme du Pont',proprio:9,places:2,bien:'nourriture',prod:3,parPop:150,outils:5,avance:8},
 marche:{nom:'Marché',proprio:9,places:1,avance:4},
 hameau:{nom:'Long Croft',proprio:8,places:1,bien:'nourriture',prod:1.5,parPop:70}};// avance : mois de frais gardés en caisse
const LOGIS={habA:{nom:'Rue du Moulin',proprio:8,places:4,loue:true},habB:{nom:'Rue du Puits',proprio:9,places:3,loue:true},hameau:{nom:'Long Croft',proprio:8,places:1},maisons:{nom:'Les Ormes',places:2}};
const DEPART=[['habA','filature'],['habA','filature'],['habA','filature'],['habA','marche'],['habB','filature'],['habB','ferme'],['habB','ferme'],['hameau','hameau'],['maisons',null,'Maison Holt'],['maisons',null,'Maison Crane']];
const SALARIES=['filature','ferme','marche'],FERMES=['ferme','hameau'];
const CHAMPS='Mill Field,Ten Acres,Calf Close,Brook Meadow,Barley Close,Ox Pasture,Great Ley,Stony Piece,Church Field,Pond Close,High Field,Nether Close,Thorn Close,Well Field,Kiln Close,Rye Hill,Pease Croft,Gorse Piece,Lark Hill,Hare Field,Crow Flat,Marl Field,Bean Croft,Broad Oak,Ash Close,Hollow Field,Far Field,Home Close,Hunger Hill,Swallow Field,Badger Bank,Withy Bed,Dove Close,Tithe Piece,Winter Ley,Summer Ley,Nut Croft,Elder Close,Pit Close,Quarry Field,Fox Field,Bramble Piece,Windy Bank,Long Furlong,Clay Field,Sheep Walk,Hay Close,Rook Field,Moss Side,Turf Field'.split(',');
const borne=(x,a,b)=>Math.max(a,Math.min(b,x)),somme=(A,f)=>A.reduce((s,x)=>s+f(x),0);
/* hasard à graine : la position du tirage fait partie de l'état */
const tirer=E=>{E.des=E.des+0x6D2B79F5|0;let t=Math.imul(E.des^E.des>>>15,1|E.des);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- départ : des valeurs proches de l'équilibre ---------- */
const acteur=(x,caisse)=>({...x,caisse,entrees:{},sorties:{}});
function creer(carte,opt){const P={...REGLES,...opt},L=carte.lieux;
 const E={P,des:P.graine,mois:0,prix:{...P.prix},moyen:P.prix.nourriture,demande:{nourriture:11,vetements:200},avance:{},vendu:{},importe:{},exporte:{},exterieur:acteur({nom:'Extérieur'},0),lieux:{},logis:{},pops:[],champs:[],courbe:[]};
 const caisse={filature:1500,ferme:500,marche:200,hameau:0},stock={filature:530,ferme:24,marche:0,hameau:11};
 for(const k in LIEUX)E.lieux[k]=acteur({id:k,...LIEUX[k],equipe:[],voulu:LIEUX[k].places,salaire:50,stock:stock[k],travail:0,vide:0,perte:0,recette:100,candidats:0,acte:{type:'complet'},histoire:[]},caisse[k]);
 for(const k in LOGIS)E.logis[k]={id:k,...LOGIS[k],loyer:LOGIS[k].loue?P.loyer:0,route:Object.fromEntries(SALARIES.map(w=>[w,chemin(L[k],L[w]).length]))};
 for(const k of FERMES)E.lieux[k].travail=LIEUX[k].places*((11-P.moisson)%12);// le travail déjà fait depuis la dernière récolte
 const possede=id=>[...Object.values(LIEUX),...Object.values(LOGIS)].some(x=>x.proprio===id);
 DEPART.forEach(([logis,travail,nom],id)=>{if(travail)E.lieux[travail].equipe.push(id);E.pops.push(acteur({id,nom,logis,travail,possede:possede(id),nature:0,besoins:{},manque:0,choix:{type:'debut'},histoire:[]},possede(id)?1500:60))});
 /* la Maison Holt possède les terres de l'est, la Maison Crane celles de l'ouest */
 E.champs=carte.parcelles.map(({T,f},id)=>{const loin=k=>somme(T,t=>dT(t,L[k]))/T.length;return{id,nom:CHAMPS[id]||'Champ '+(id+1),tuiles:T.length,proprio:somme(T,t=>t.x)>0?8:9,ferme:f<0?null:f?'ferme':'hameau',loin:{ferme:loin('ferme'),hameau:loin('hameau')},loyer:0,bail:null,histoire:[]}});
 for(const c of E.champs){const e=encheres(E,c);if(c.ferme)c.loyer=e.offres[c.ferme];c.bail={type:c.ferme?'loue':'friche',mois:0,offres:e.offres}}
 return E}

/* ---------- ce qu'on lit dans l'état ---------- */
const classe=p=>p.travail==='hameau'?'paysanne':p.possede?'bourgeoise':'ouvriere';// la classe se déduit de ce que la pop possède (D31)
const champsDe=(E,k)=>E.champs.filter(c=>c.ferme===k),tuilesDe=(E,k)=>somme(champsDe(E,k),c=>c.tuiles),fermage=(E,k)=>somme(champsDe(E,k),c=>c.loyer);
const avantMoisson=E=>(E.P.moisson-E.mois%12+12)%12+1;// mois à nourrir avant la prochaine récolte, celui-ci compris
const argent=E=>E.exterieur.caisse+somme([...E.pops,...Object.values(E.lieux)],x=>x.caisse);
const caisseDe=(E,f)=>f.id==='hameau'?E.pops[f.equipe[0]]:f;// au hameau, l'exploitant est la pop elle-même

/* ---------- l'argent et les achats ---------- */
function verser(E,de,a,x,motif,motifA=motif){x=Math.max(0,de===E.exterieur?x:Math.min(x,de.caisse));if(!x)return 0;
 de.caisse-=x;a.caisse+=x;de.sorties[motif]=(de.sorties[motif]||0)+x;a.entrees[motifA]=(a.entrees[motifA]||0)+x;return x}
/* le marché vend pour le compte des producteurs, chacun au prorata de son stock ; une ferme garde d'abord de quoi nourrir les siens */
const aVendre=(E,b)=>Object.values(E.lieux).filter(f=>f.bien===b).map(f=>({f,q:b==='nourriture'?f.stock-f.equipe.length*avantMoisson(E):f.stock})).filter(o=>o.q>1e-9);
function acheter(E,qui,b,q){const p=E.prix[b],m=E.lieux.marche,M=1+E.P.marge,O=aVendre(E,b),dispo=somme(O,o=>o.q),dehors=qui===E.exterieur;
 let eu=Math.min(q,dispo,dehors?1e9:qui.caisse/(p*M));E.vendu[b]=(E.vendu[b]||0)+q;
 if(eu>1e-9){for(const o of O){const part=eu*o.q/dispo;o.f.stock-=part;verser(E,qui,caisseDe(E,o.f),part*p,b,'ventes')}verser(E,qui,m,eu*p*E.P.marge,b,'marge')}else eu=0;
 if(dehors)E.exporte[b]=(E.exporte[b]||0)+eu;
 else if(q-eu>1e-9){const v=E.P.haut[b],r=Math.min(q-eu,qui.caisse/(v*M));// ce qui manque vient de l'extérieur
  if(r>1e-9){verser(E,qui,E.exterieur,r*v,b);verser(E,qui,m,r*v*E.P.marge,b,'marge');eu+=r;E.importe[b]=(E.importe[b]||0)+r}}
 return eu}

/* ---------- un mois ---------- */
function mois(E){for(const x of[E.exterieur,...E.pops,...Object.values(E.lieux)]){x.entrees={};x.sorties={}}E.vendu={};E.importe={};E.exporte={};
 produire(E);payer(E);consommer(E);acheter(E,E.exterieur,'vetements',E.P.tissu*Math.pow(6/E.prix.vetements,E.P.elasticite));
 prix(E);if(E.mois%12===E.P.moisson)moissonner(E);
 patrons(E);choisir(E);relever(E);E.mois++}

function produire(E){const f=E.lieux.filature,m=E.P.haut.chauffage*(1+E.P.marge);let k=Math.min(f.equipe.length,f.caisse/(f.coton+f.charbon*m));
 if(k>0){k=Math.min(k,acheter(E,f,'chauffage',k*f.charbon)/f.charbon);verser(E,f,E.exterieur,k*f.coton,'coton');f.stock+=k*f.prod}
 for(const x of FERMES)E.lieux[x].travail+=E.lieux[x].equipe.length}

function payer(E){
 for(const k of SALARIES){const f=E.lieux[k],n=f.equipe.length,du=n*(f.salaire+(f.outils||0));
  if(f.caisse<du)verser(E,E.pops[f.proprio],f,du-f.caisse,'avance');// le propriétaire renfloue
  const taux=n?Math.min(1,f.caisse/(n*f.salaire)):1;// caisse vide : toute l'équipe perd la même part
  for(const i of f.equipe){const p=E.pops[i];let s=f.salaire*taux;
   if(k==='ferme'&&f.stock>=1){f.stock--;p.nature=1;s=Math.max(0,s-E.prix.nourriture*(1+E.P.marge))}// la ferme paie d'abord en nourriture (D38)
   verser(E,f,p,s,'salaires','salaire')}
  if(f.outils)verser(E,f,E.exterieur,f.outils*n,'outils')}
 for(const c of E.champs)if(c.ferme)verser(E,caisseDe(E,E.lieux[c.ferme]),E.pops[c.proprio],c.loyer,'fermage')}

/* les besoins, dans l'ordre : nourriture, logement, chauffage, vêtements ; puis le superflu */
function consommer(E){for(const p of E.pops){const k=classe(p),[nou,cha,vet]=E.P.conso[k],g=E.logis[p.logis],b={};let eu=p.nature;p.nourri=eu;p.nature=0;
  if(k==='paysanne'){const h=E.lieux.hameau;eu=p.nourri=Math.min(nou,h.stock);h.stock-=eu}
  if(eu<nou)eu+=acheter(E,p,'nourriture',nou-eu);b.nourriture=eu/nou;
  b.logement=g.loyer?verser(E,p,E.pops[g.proprio],g.loyer,'logement','loyers')/g.loyer:1;
  b.chauffage=cha?acheter(E,p,'chauffage',cha)/cha:1;
  b.vetements=acheter(E,p,'vetements',vet)/vet;
  verser(E,p,E.exterieur,(p.caisse-E.P.reserve[k])*E.P.superflu[k],'superflu');
  p.besoins=b;p.manque=.5*(1-b.nourriture)+.2*(1-b.logement)+.15*(1-b.chauffage)+.15*(1-b.vetements)}}

/* plus le magasin est plein, plus le prix est bas */
function prix(E){const P=E.P;for(const b of['nourriture','vetements']){E.demande[b]+=.2*((E.vendu[b]||0)-E.demande[b]);
  E.avance[b]=somme(aVendre(E,b),o=>o.q)/E.demande[b];
  E.prix[b]+=P.suit*(P.haut[b]-(P.haut[b]-P.bas[b])*Math.min(1,E.avance[b]/P.plein[b])-E.prix[b])}
 E.moyen+=(E.prix.nourriture-E.moyen)/12}

/* ---------- la récolte, puis les baux : chaque champ au meilleur loyer (D44) ---------- */
function moissonner(E){const t=1+E.P.meteo*(2*tirer(E)-1);
 for(const k of FERMES){const f=E.lieux[k],q=t*f.prod*Math.min(f.travail,12*tuilesDe(E,k)/f.parPop);f.stock+=q;f.travail=0;f.histoire.push({mois:E.mois,recolte:q,meteo:t})}
 const an=Math.floor(E.mois/12);
 for(const c of E.champs){if(c.ferme&&(an+c.id)%E.P.bail)continue;// un bail sur cinq arrive à terme ; une friche est proposée chaque année
  const e=encheres(E,c),o=e.offres;let k=e.meilleur;if(c.ferme&&o[c.ferme]&&o[k]<=o[c.ferme]*1.1)k=c.ferme;// à peu près égal, le propriétaire garde son fermier
  if(k!==c.ferme)c.histoire.push({mois:E.mois,de:c.ferme,a:k});
  c.ferme=k;c.loyer=k?o[k]:0;c.bail={type:k?'loue':'friche',mois:E.mois,offres:o}}}
/* loyer mensuel qu'une ferme peut offrir : une part de ce que le champ rapporte, une fois les bras et le trajet payés.
   Sans place pour le cultiver, elle n'offre rien (null). */
function encheres(E,c){const offres={};let meilleur=null;
 for(const k of FERMES){const f=E.lieux[k],libre=f.parPop*f.voulu-tuilesDe(E,k)+(c.ferme===k?c.tuiles:0),d=c.loin[k]*E.P.loin;if(libre<c.tuiles){offres[k]=null;continue}
  const gain=k==='ferme'?f.prod*E.moyen-f.salaire*(1+d)-f.outils:(f.prod-1)*E.moyen*(1-d)-E.prix.vetements*(1+E.P.marge);
  offres[k]=Math.max(0,E.P.partage*gain/f.parPop*c.tuiles);if(offres[k]>(meilleur?offres[meilleur]:0))meilleur=k}
 return{offres,meilleur}}

/* ---------- les employeurs : places et salaires ---------- */
/* ce que rapporte la n-ième pop, tout payé sauf son salaire ; à la ferme, il lui faut des champs, loués ou en friche */
function rapport(E,f,n){if(f.id==='filature')return f.prod*E.prix.vetements-f.coton-f.charbon*E.prix.chauffage*(1+E.P.marge)-f.outils;
 if(f.id==='ferme')return borne((tuilesDe(E,'ferme')+tuilesDe(E,null))/f.parPop-n+1,0,1)*f.prod*E.moyen-f.outils;
 return f.recette}
function patrons(E){for(const k of SALARIES){const f=E.lieux[k],n=f.equipe.length,garde=1-E.P.profit;
  if(k==='marche')f.recette+=((f.entrees.marge||0)-f.recette)/6;
  /* places : on en ferme une si la dernière pop coûte plus qu'elle ne rapporte plusieurs mois de suite, on rouvre dès que c'est rentable */
  f.perte=n&&rapport(E,f,n)<f.salaire?f.perte+1:0;
  if(f.perte>=E.P.patience){f.voulu=n-1;f.perte=0}else if(f.voulu<f.places&&rapport(E,f,f.voulu+1)*garde>f.salaire)f.voulu++;
  /* salaire : il monte s'il manque une pop et que c'est rentable ; il baisse si la marge est trop mince ou si d'autres pops attendent la place */
  if(n<f.voulu){const r=rapport(E,f,n+1),ok=f.salaire*(1+E.P.hausse)<=r*garde;f.vide++;if(ok)f.salaire*=1+E.P.hausse;f.acte={type:ok?'hausse':'plafond',depuis:f.vide,rapporte:r}}
  else{const r=n?rapport(E,f,n)-fermage(E,k)/n:0;f.vide=0;f.acte={type:n<f.places?'perte':f.salaire>r*garde?'marge':f.candidats?'candidats':'complet',rapporte:r,candidats:f.candidats};
   if(f.acte.type!=='complet')f.salaire*=1-E.P.baisse}
  const frais=Math.max(1,n)*(f.salaire+(f.outils||0)+(f.coton||0)+(f.charbon||0)*E.prix.chauffage)+fermage(E,k),trop=f.caisse-frais*f.avance;
  if(trop>0)verser(E,f,E.pops[f.proprio],trop*.5,'profit')}}

/* ---------- les pops : rester ou partir ---------- */
/* ce que la pop tirerait de chaque place, trajet compris ; au hameau, sa récolte moins le fermage, et ce qu'il lui faudrait payer au village */
function comparer(E,p){const paysan=p.travail==='hameau',h=E.lieux.hameau,M=1+E.P.marge,vaut=k=>paysan?E.lieux[k].salaire-E.P.loyer-E.prix.chauffage*M:E.lieux[k].salaire-E.P.pas*E.logis[p.logis].route[k];
 const ici=paysan?E.prix.nourriture*M+(h.prod-1)*E.moyen-fermage(E,'hameau'):p.travail?vaut(p.travail):0;let mieux=null,w=ici,libre=null,v=ici;
 for(const k of SALARIES){if(k===p.travail)continue;const f=E.lieux[k],x=vaut(k);if(x>w){w=x;mieux=k}if(x>v&&f.equipe.length<f.voulu){v=x;libre=k}}
 return{mieux,gain:ici>0?w/ici-1:1,libre,gainLibre:ici>0?v/ici-1:1}}
function choisir(E){const S=E.P.seuil,bouge=new Set();
 for(const k of SALARIES){const f=E.lieux[k];f.candidats=0;while(f.equipe.length>f.voulu){const p=E.pops[f.equipe[f.equipe.length-1]];changer(E,p,null,'renvoi');bouge.add(p.id)}}
 /* d'abord les départs, dans un ordre tiré au sort. Une place qui rapporte 12 % de plus décide la pop ce mois-ci 12 fois sur 100.
    La pop paysanne reste : aucun logement n'est libre au village. */
 const ordre=E.pops.filter(p=>!p.possede).map(p=>[tirer(E),p]).sort((a,b)=>a[0]-b[0]||a[1].id-b[1].id).map(x=>x[1]);
 for(const p of ordre){if(p.travail==='hameau')continue;const{libre,gainLibre:g}=comparer(E,p);if(libre&&(!p.travail||g>=S&&tirer(E)<g)){changer(E,p,libre,p.travail?'mieux':'embauche',g);bouge.add(p.id)}}
 /* puis les raisons, une fois que plus personne ne bouge : elles disent vrai au moment où on les lit */
 for(const p of E.pops){if(p.possede){p.choix={type:'biens'};continue}if(bouge.has(p.id))continue;const{mieux,gain,libre,gainLibre}=comparer(E,p);
  if(!p.travail){for(const k of SALARIES)E.lieux[k].candidats++;p.choix={type:'chomage',depuis:(p.choix.depuis||0)+1};continue}
  const terre=p.travail==='hameau',pense=libre&&gainLibre>=S;if(mieux&&gain>=S&&!terre&&!pense)E.lieux[mieux].candidats++;
  p.choix=!mieux?{type:'rien'}:terre?{type:gain<E.P.seuilTerre?'terre':'logement',mieux,gain}:pense?{type:'hesite',mieux:libre,gain:gainLibre}:{type:gain<S?'peu':'complet',mieux,gain}}}
function changer(E,p,a,raison,gain){const de=p.travail,x={mois:E.mois,pop:p.id,de,a,raison,gain};
 if(de){const q=E.lieux[de].equipe;q.splice(q.indexOf(p.id),1);E.lieux[de].histoire.push(x)}
 if(a){E.lieux[a].equipe.push(p.id);E.lieux[a].histoire.push(x)}
 p.travail=a;p.choix={type:a?'arrive':'renvoi',de,a,gain};p.histoire.push(x)}

/* ---------- le relevé, pour les courbes et les contrôles ---------- */
function relever(E){const F=E.lieux;E.courbe.push({mois:E.mois,nourriture:E.prix.nourriture,vetements:E.prix.vetements,
 salaire:Object.fromEntries(SALARIES.map(k=>[k,F[k].salaire])),equipe:Object.fromEntries(SALARIES.map(k=>[k,F[k].equipe.length])),
 chomage:E.pops.filter(p=>!p.possede&&!p.travail).length,faim:E.pops.filter(p=>p.besoins.nourriture<.9).length,friche:tuilesDe(E,null),
 epargne:somme(E.pops.filter(p=>!p.possede),p=>p.caisse)/8,holt:E.pops[8].caisse,crane:E.pops[9].caisse,importe:E.importe.nourriture||0,exporte:E.exporte.vetements||0,argent:argent(E)})}
return{creer,mois,classe,argent,comparer,tuilesDe,fermage,SALARIES}})();
