/* node verifier.js : contrôle la carte, puis dix ans de vie du village, sans rien afficher. Environ 2 s. */
const fs=require('fs'),vm=require('vm'),lire=()=>{const c=vm.createContext({});vm.runInContext(['tuiles','carte','etat'].map(f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n')+';this.X={S:carte(),chemin,geo,onRoad,over,inHex,nb,semer,Vie}',c);return c.X};
const X=lire(),{S}=X,L=S.lieux,plat=x=>JSON.stringify(x.S.tiles.map(t=>[t.q,t.r,t.h,t.type,t.sol,t.pops,t.links,t.houses,t.f,t.pc]));let ko=0;
const dit=(ok,m)=>{if(!ok)ko++;console.log((ok?'ok   ':'RATÉ ')+m)};
dit(plat(X)===plat(lire()),'deux calculs donnent la même carte');
dit(S.tiles.length===547,`${S.tiles.length} tuiles`);
dit(S.tiles.reduce((s,t)=>s+t.pops,0)===10,`${S.tiles.reduce((s,t)=>s+t.pops,0)} pops logées`);
for(const[n,k,v]of[['hameau',0,70],['grande ferme',1,300]])dit(S.tiles.filter(t=>t.f===k).length===v,`${v} tuiles de champs pour : ${n}`);
/* chaque logement rejoint chaque lieu de travail par la route, à moins de 40 tuiles (objets.md §14) */
const sur=(a,b)=>{const E=X.chemin(a,b);return E.every(([t,d])=>t.links.some(l=>l.d===d))?E.length:null};
for(const h of['habA','habB','hameau','maisons']){const D=['filature','ferme','marche'].map(w=>sur(L[h],L[w]));dit(D.every(d=>d&&d<=40),`${h} → filature ${D[0]}, ferme ${D[1]}, marché ${D[2]} tuiles par la route`)}
const B=S.tiles.flatMap(t=>t.houses.map(h=>[t,h]));
dit(B.every(([t,h])=>X.inHex(t,h)&&!X.onRoad(t,h,0)),`${B.length} bâtiments dans leur tuile et hors des routes`);
dit(!B.some(([,a],i)=>B.slice(i+1).some(([,b])=>X.over(a,b))),'aucun bâtiment ne se chevauche (tolérance du placement : 20 cm)');
dit(S.tiles.every(t=>t.type!=='champ'||t.sol==='lande'||t.pc>=0),`${S.parcelles.length} parcelles, aucune tuile arable oubliée`);
/* ---------- l'état : dix graines, dix ans chacune ---------- */
const{Vie}=X,ANS=10,avant=plat(X),vivre=(graine,chaque,opt)=>{const E=Vie.creer(S,{...opt,graine});for(let i=0;i<ANS*12;i++){const a=chaque&&JSON.parse(JSON.stringify(E));Vie.mois(E);if(chaque)chaque(E,a)}return E};
const acteurs=E=>[...E.pops,...Object.values(E.lieux)],tot=o=>Object.values(o).reduce((s,x)=>s+x,0),moy=(a,f)=>a.reduce((s,x)=>s+f(x),0)/a.length,pct=x=>(100*x).toFixed(0)+' %';
let debut=0,fuite=0,comptes=0,places=0,raisons=0,lus=0;
const PARTIES=[...Array(10)].map((_,g)=>vivre(g+1,(E,a)=>{if(!a.mois)debut=Vie.argent(a);
 fuite=Math.max(fuite,Math.abs(Vie.argent(E)-debut));
 /* les comptes affichés tombent juste : caisse du mois = caisse d'avant + entrées - sorties */
 acteurs(E).forEach((x,i)=>{comptes=Math.max(comptes,Math.abs(x.caisse-acteurs(a)[i].caisse-tot(x.entrees)+tot(x.sorties)))});
 /* une pop est dans une équipe et une seule, celle de son travail ; aucun lieu ne dépasse ses places */
 for(const p of E.pops)if(Object.values(E.lieux).filter(f=>f.equipe.includes(p.id)).map(f=>f.id).join()!==(p.travail||''))places++;
 for(const f of Object.values(E.lieux))if(f.equipe.length>f.places)places++;
 /* la raison d'une pop dit vrai au moment où on la lit */
 for(const p of E.pops){const c=p.choix,m=c.mieux&&E.lieux[c.mieux],libre=m&&m.equipe.length<m.voulu,net=k=>E.lieux[k].salaire-E.P.pas*E.logis[p.logis].route[k],mieux=()=>net(c.mieux)/net(p.travail)-1;lus++;
  const vrai={rien:()=>p.travail==='hameau'||Vie.SALARIES.every(k=>net(k)<=net(p.travail)+1e-9),peu:()=>c.gain<E.P.seuil&&Math.abs(c.gain-mieux())<1e-9,complet:()=>!libre&&Math.abs(c.gain-mieux())<1e-9,hesite:()=>libre&&c.gain>=E.P.seuil&&Math.abs(c.gain-mieux())<1e-9,
   terre:()=>p.travail==='hameau'&&c.gain<E.P.seuilTerre,logement:()=>p.travail==='hameau'&&c.gain>=E.P.seuilTerre,biens:()=>p.possede,arrive:()=>p.travail===c.a,renvoi:()=>!p.travail,chomage:()=>!p.travail}[c.type];if(!vrai||!vrai())raisons++}}));
dit(fuite<1e-6,`argent conservé (écart le plus grand : ${fuite.toExponential(0)} £)`);
dit(comptes<1e-6,'comptes justes : chaque caisse suit ses entrées et ses sorties');
dit(!places,'chaque pop est à une seule place, aucun lieu ne dépasse ses places');
dit(!raisons,`${lus} raisons de pops relues, toutes vraies`);
dit(JSON.stringify(vivre(1))===JSON.stringify(PARTIES[0])&&JSON.stringify(PARTIES[1])!==JSON.stringify(PARTIES[0]),'même graine, même partie ; autre graine, autre partie');
dit(plat(X)===avant,"la simulation ne modifie pas la carte");
/* équilibre : d'une année à l'autre, aucun prix ni salaire ne s'écarte de plus de 20 % de sa moyenne */
const C=E=>E.courbe,ecart=f=>Math.max(...PARTIES.map(E=>{const m=moy(C(E),f);return Math.max(...[...Array(ANS)].map((_,a)=>Math.abs(moy(C(E).slice(a*12,a*12+12),f)/m-1)))}));
for(const[n,f]of[['prix de la nourriture',x=>x.nourriture],['prix des vêtements',x=>x.vetements],['salaire à la filature',x=>x.salaire.filature],['salaire à la ferme',x=>x.salaire.ferme],['salaire au marché',x=>x.salaire.marche]])dit(ecart(f)<.2,`équilibre, ${n} : ${moy(PARTIES,E=>moy(C(E),f)).toFixed(1)} £ en moyenne, ${pct(ecart(f))} d'écart au plus d'une année à l'autre`);
const T=PARTIES.flatMap(C);dit(moy(T,x=>x.faim)<.05&&moy(T,x=>x.chomage)<.35,`faim : ${moy(T,x=>x.faim).toFixed(2)} pop en moyenne ; chômage : ${moy(T,x=>x.chomage).toFixed(2)} pop sur 7`);
dit(PARTIES.every(E=>C(E).every(x=>x.holt>0&&x.crane>0)),'aucune maison bourgeoise ruinée');
console.log(`     ${moy(PARTIES,E=>E.pops.reduce((s,p)=>s+p.histoire.length,0)).toFixed(0)} changements de travail en dix ans, en moyenne`);
process.exit(ko?1:0);
