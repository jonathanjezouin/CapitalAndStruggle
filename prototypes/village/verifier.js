/* node verifier.js : contrôle la carte, dix ans de vie du village, puis toutes les fiches, sans rien afficher. Environ 3 s. */
const fs=require('fs'),vm=require('vm'),lire=()=>{const c=vm.createContext({});vm.runInContext(['tuiles','carte','etat','fiches'].map(f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n')+';this.X={S:carte(),chemin,trajet,contour,geo,tuile,onRoad,over,inHex,nb,semer,Vie,Fiches}',c);return c.X};
const X=lire(),{S}=X,L=S.lieux,plat=x=>JSON.stringify(x.S.tiles.map(t=>[t.q,t.r,t.h,t.type,t.sol,t.pops,t.links,t.houses,t.f,t.pc]));let ko=0;
const dit=(ok,m)=>{if(!ok)ko++;console.log((ok?'ok   ':'RATÉ ')+m)};
dit(plat(X)===plat(lire()),'deux calculs donnent la même carte');
dit(S.tiles.length===547,`${S.tiles.length} tuiles`);
dit(S.tiles.reduce((s,t)=>s+t.pops,0)===10,`${S.tiles.reduce((s,t)=>s+t.pops,0)} pops logées`);
for(const[n,k,v]of[['hameau',0,70],['grande ferme',1,300]])dit(S.tiles.filter(t=>t.f===k).length===v,`${v} tuiles de champs pour : ${n}`);
/* chaque logement rejoint chaque lieu de travail par la route, à moins de 40 tuiles (objets.md §14) */
const sur=(a,b)=>{const E=X.chemin(a,b);return E.every(([t,d])=>t.links.some(l=>l.d===d))?E.length:null};
for(const h of['habA','habB','hameau','maisons']){const D=['filature','ferme','marche'].map(w=>sur(L[h],L[w]));dit(D.every(d=>d&&d<=40),`${h} → filature ${D[0]}, ferme ${D[1]}, marché ${D[2]} tuiles par la route`)}
/* un trajet suit l'axe des routes, sans trou ni demi-tour */
const axe=([x,y])=>Math.min(...[X.tuile(x,y),...[0,1,2,3,4,5].map(d=>X.nb(X.tuile(x,y),d))].filter(Boolean).flatMap(t=>X.geo(t).road.flatMap(r=>r.p.slice(1).map((b,i)=>{const a=r.p[i],u=b[0]-a[0],v=b[1]-a[1],k=Math.max(0,Math.min(1,((x-a[0])*u+(y-a[1])*v)/(u*u+v*v||1)));return Math.hypot(x-a[0]-k*u,y-a[1]-k*v)})))),TR=['habA','habB'].flatMap(h=>['filature','ferme','marche'].map(w=>X.trajet(L[h],L[w])));
dit(TR.every(P=>P.every((p,i)=>!i||Math.hypot(p[0]-P[i-1][0],p[1]-P[i-1][1])<6&&axe(p)<.5&&axe([(p[0]+P[i-1][0])/2,(p[1]+P[i-1][1])/2])<.5)),`${TR.length} trajets continus, à moins de 50 cm de l'axe des routes`);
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
/* ---------- les fiches : chaque mois, toutes celles des pops, des lieux, des champs et de la commune.
   Deux parties ordinaires, et deux crises pour lire les phrases rares : l'extérieur achète moitié moins de vêtements ; les récoltes varient de moitié ---------- */
const{Fiches}=X,nombre=v=>+v.replace(/[^\d,−]/g,'').replace('−','-').replace(',','.'),RUB=['etat','liens','argent','histoire'],FREF=E=>[...E.pops.map(p=>'pop:'+p.id),...Object.keys({...E.lieux,...E.logis}).map(k=>'lieu:'+k),...E.champs.map(c=>'champ:'+c.id),'commune'];
let fiches=0,lumiere=0,touche=0,motsKo=[],liensKo=0,comptesKo=[],dires=[],baux=0,DIT={};const MAL=/undefined|NaN|\bnull\b|Infinity|\bobject\b|  | ,|\(\)|: \.|^\s*$/;
const lire1=(E,r,mot)=>{const f=Fiches.fiche(E,S,r);fiches++;for(const t of[f.type,f.nom,f.clair,...RUB.flatMap(k=>f[k].flatMap(l=>[l.valeur,...(l.nom?[l.nom]:[])]))])if(typeof t!=='string'||MAL.test(t))motsKo.push(`${r} ${mot} « ${t} »`);
 for(const k of RUB)for(const l of f[k])if(l.vers&&l.vers!=='*')try{Fiches.fiche(E,S,l.vers)}catch{liensKo++}return f};
for(const[g,opt]of[[1],[2],[3,{tissu:35}],[4,{meteo:.5}]]){const E=Vie.creer(S,{...opt,graine:g}),fin={};for(let m=0;m<ANS*12;m++){const a=acteurs(E).map(x=>x.caisse),J=E.champs.map(c=>c.ferme);Vie.mois(E);
  /* le bail affiché disait vrai : un champ loué n'est remis en jeu qu'à la date annoncée */
  E.champs.forEach((c,i)=>{if(J[i]&&fin[i]!==undefined&&(c.bail.mois===m)!==(fin[i]===Fiches.date(E,m)))baux++});
  /* lire une fiche ou allumer une sélection ne change rien à l'état ; une pop allume son logement, son travail et son trajet, une ferme tous ses champs */
  const photo=JSON.stringify(E);for(const p of E.pops){const C=Fiches.carte(E,S,'pop:'+p.id),F=C.fort.flat(),h=L[p.logis],w=p.travail&&L[p.travail];if(!F.includes(h)||w&&!F.includes(w)||w&&w!==h&&(C.trajet[0]!==h||C.trajet[1]!==w)||C.pops.join()!==''+p.id)lumiere++}
  for(const k of['ferme','hameau'])if(Fiches.carte(E,S,'lieu:'+k).fin.flat().length!==Vie.tuilesDe(E,k))lumiere++;
  for(const r of FREF(E)){const f=lire1(E,r,`graine ${g}, mois ${m}`),[t,i]=r.split(':');
   DIT[t+' '+f.clair.replace(/[\d  ,]+/g,'#').slice(0,t==='champ'?130:60)]=f.clair;
   if(t==='champ'){const b=f.etat.find(l=>l.nom==='Bail').valeur;fin[i]=b==='aucun'?undefined:b.replace('jusqu’en ','');continue}
   /* l'argent affiché : la somme des lignes est le reste, et le reste est ce dont la caisse a bougé ce mois-ci */
   const L1=f.argent.filter(l=>/^[+−] /.test(l.valeur)&&!l.total),T1=f.argent.find(l=>l.total),s=L1.reduce((s,l)=>s+nombre(l.valeur.replace('+ ','').replace('− ','−')),0),jeu=L1.reduce((s,l)=>s+(Math.abs(nombre(l.valeur))>=100?.5:.05),.01),x=t==='pop'?E.pops[i]:t==='lieu'&&i!=='hameau'&&E.lieux[i],j=x&&acteurs(E).indexOf(x);
   if(T1&&Math.abs(nombre(T1.valeur.replace('+ ','').replace('− ','−'))-s)>.051+(Math.abs(s)>=100?.5:0)||x&&Math.abs(s-(x.caisse-a[j]))>jeu)comptesKo.push(`${r} graine ${g} mois ${m} : ${s.toFixed(1)} affiché, ${x?(x.caisse-a[j]).toFixed(1):'?'} réel`);
   /* la phrase « en clair » d'un lieu de travail dit vrai à la fin du mois, quand on la lit */
   const f1=x&&t==='lieu'&&x;if(f1){const n=f1.equipe.length,v=f1.voulu-n,c=f.clair,vrai=(/une place est vide|Cherche une pop/.test(c)?v===1:true)&&(/places sont vides/.test(c)?v>1:true)&&(/toutes les places sont prises/.test(c)?v<=0:true)&&(/^Compl/.test(c)?n===f1.places:true)&&(/embaucher la pop n° (\d+)/.test(c)?f1.equipe.includes(+RegExp.$1-1):true)&&(/(perdre|renvoyer) la pop n° (\d+)/.test(c)?!f1.equipe.includes(+RegExp.$2-1):true)&&(v>0?/vide/.test(c):!/vide/.test(c));if(!vrai)dires.push(`${r} graine ${g} mois ${m} « ${c} » (${n} sur ${f1.voulu} voulues)`)}}
  if(JSON.stringify(E)!==photo)touche++}
 if(g===1)S.tiles.forEach((t,i)=>{lire1(E,'tuile:'+i,'');const N=Fiches.niveaux(S,t,E.pops[0]);if(N[0]!=='pop:0'||N[N.length-1]!=='commune'||N.some(r=>!Fiches.fiche(E,S,r)))liensKo++;for(const r of N){const C=Fiches.carte(E,S,r);if([...C.fort,...C.fin,C.ici,C.trajet||[]].flat().some(t=>!t||!S.tiles.includes(t)))liensKo++}})}
dit(!motsKo.length,`${fiches} fiches relues, aucun mot manquant ou mal formé${motsKo.length?' : '+motsKo[0]:''}`);
dit(!liensKo,'chaque lien ouvre une fiche, chaque clic répété remonte jusqu\'à la commune');
dit(!comptesKo.length,`argent affiché : le reste est la somme des lignes, et ce dont la caisse a bougé${comptesKo.length?' : '+comptesKo.length+' écarts, '+comptesKo[0]:''}`);
dit(!dires.length,`phrases des lieux de travail : vraies au moment où on les lit${dires.length?' : '+dires.length+' fausses, '+dires[0]:''}`);
dit(!lumiere,'une pop allume son logement, son travail et son trajet ; une ferme, tous ses champs');
dit(!touche,"lire les fiches ne change rien à l'état simulé");
dit(!baux,`fin des baux : ${baux} date fausse`);
if(process.argv.includes('--phrases'))console.log(Object.entries(DIT).sort().map(([k,v])=>'     '+k.split(' ')[0].padEnd(8)+v).join('\n'));
process.exit(ko?1:0);
