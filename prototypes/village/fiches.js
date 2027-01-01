/* Les fiches : ce qu'on lit d'un objet, dans le même ordre pour tous (D48) : titre, « en clair », état, liens, argent, histoire.
   Aucun dessin ici. Tout vient de l'état (etat.js) ou de la carte (carte.js) : une phrase « en clair » traduit la raison
   que la simulation a gardée, elle n'est jamais écrite d'avance.
   Un objet se désigne par un mot : 'pop:3', 'lieu:filature', 'champ:12', 'tuile:40', 'commune'. */
const Fiches=(()=>{
/* ---------- mots et nombres ---------- */
const MOIS=['janvier','février','mars','avril','mai','juin','juillet','août','septembre','octobre','novembre','décembre'];
const date=(E,m)=>`${MOIS[m%12]} ${E.P.annee+Math.floor(m/12)}`,maj=s=>s[0].toUpperCase()+s.slice(1);
const rond=x=>{const a=Math.abs(x),r=a>=100?Math.round(a):Math.round(a*10)/10;return x<0?-r:r},num=x=>rond(x).toLocaleString('fr-FR'),livres=x=>`${num(x)} £`,signe=x=>rond(x)?`${x<0?'−':'+'} ${num(Math.abs(x))} £`:'0 £';
const qte=(n,s)=>`${num(n)} ${s}${n>=2&&!/s$/.test(s)?'s':''}`,pct=x=>`${Math.round(x*100)} %`,mois=n=>n<1.5?'un mois':`${Math.round(n)} mois`;
const liste=A=>A.length<2?A.join(''):A.slice(0,-1).join(', ')+' et '+A[A.length-1];
const aPied=t=>`${qte(t,'tuile')}, ${Math.max(1,Math.round(t*1.25))} min`;// 100 m par tuile, à 4,8 km/h
/* un lieu dans une phrase ; f : féminin */
const DIT={filature:{le:'la filature',a:'à la filature',de:'de la filature',f:1},ferme:{le:'la ferme',a:'à la ferme',de:'de la ferme',f:1},marche:{le:'le marché',a:'au marché',de:'du marché'},hameau:{le:'Long Croft',a:'à Long Croft',de:'de Long Croft'}};
const PORTE={filature:'la filature Holt',ferme:'la ferme du Pont',marche:'la halle et les étals du marché',hameau:'le hameau de Long Croft',habA:'les maisons de la rue du Moulin',habB:'les maisons de la rue du Puits',maisons:'les maisons des Ormes'};
const complet=k=>DIT[k].f?'complète':'complet',il=k=>DIT[k].f?'elle':'il';
const METIER={filature:['Fileurs de coton','fileurs'],ferme:['Journaliers de ferme','journaliers'],marche:['Porteurs et commis','commis'],hameau:['Paysans de Long Croft','paysans']};
const nomPop=p=>p.nom||(p.travail?METIER[p.travail][0]:'Sans travail'),court=p=>p.nom||`Pop n° ${p.id+1}, ${p.travail?METIER[p.travail][1]:'sans travail'}`;
/* ---------- lignes d'une fiche ---------- */
/* vers : l'objet que la ligne ouvre ; '*' montre sur la carte tout ce que la sélection allume */
const ligne=(nom,valeur,vers)=>({nom,valeur,vers}),jauge=(nom,part,valeur)=>({nom,valeur,part,manque:part<.995});
const versPop=(nom,p)=>ligne(nom,court(p),'pop:'+p.id),versLieu=(nom,x)=>ligne(nom,x.nom,'lieu:'+x.id);
/* les comptes : chaque somme est arrondie, et le reste est le total de ce qu'on voit */
function comptes(L,caisse){let t=0;const o=L.filter(([,x])=>x&&Math.abs(x)>=.05).map(([n,x])=>{t+=rond(x);return ligne(n,signe(x))});
 if(o.length>1)o.push({...ligne('Reste',signe(rond(t))),total:true});if(caisse!==undefined)o.push(ligne('En caisse',livres(caisse)));return o}
const moisson=h=>`Récolte pour ${qte(h.recolte/12,'pop')}, ${h.meteo>1.04?'beau temps':h.meteo<.96?'mauvais temps':'temps moyen'}`;
const passe=h=>h.a&&h.de?`quitte ${DIT[h.de].le} pour ${DIT[h.a].le}`:h.a?`trouve une place ${DIT[h.a].a}`:`est renvoyée ${DIT[h.de].de}`;
const derniers=(E,H,f,rien)=>H.length?H.slice(-5).reverse().map(h=>ligne(f(h),date(E,h.mois))):[ligne(rien,date(E,0))];

/* ---------- la pop ---------- */
function clairPop(E,p){const c=p.choix,w=p.travail,d=w&&DIT[w],m=c.mieux&&DIT[c.mieux],peine=c.gain<.01,g=c.gain&&(peine?'à peine plus':pct(c.gain)+' de plus'),chez=w&&{filature:'à la filature Holt',ferme:'à la ferme du Pont',marche:'au marché'}[w];
 return({
  rien:()=>chez?`Reste ${chez} : aucune autre place ne paie mieux, trajet compris.`:'Reste sur sa terre : aucune place au village ne lui rapporterait plus.',
  peu:()=>`Reste ${chez} : ${m.le} ${peine?'paie':'ne paie que'} ${g}, trajet compris.`,
  complet:()=>`Reste ${chez} : ${m.le} paie ${g}, trajet compris, mais ${il(c.mieux)} est ${complet(c.mieux)}.`,
  hesite:()=>`Songe à quitter ${d.le} : ${m.le} a une place libre et paie ${g}, trajet compris.`,
  arrive:()=>c.de?`Vient de quitter ${DIT[c.de].le} pour ${d.le}, qui paie ${g}, trajet compris.`:`Vient de trouver une place ${chez}.`,
  renvoi:()=>`Vient d’être renvoyée ${DIT[c.de].de}, qui ferme une place.`,
  chomage:()=>`Cherche du travail depuis ${mois(c.depuis)} : tout est complet.`,
  terre:()=>`Reste sur sa terre : elle gagnerait ${g} ${m.a}, loyer payé, pas assez pour tout quitter.`,
  logement:()=>`Gagnerait ${g} ${m.a}, loyer payé, mais aucun logement n’est libre au village.`,
  biens:()=>{const e=p.entrees,o=[[e.profit,'de profits'],[e.loyers,'de loyers'],[e.fermage,'de ses champs']].filter(x=>x[0]>=.05);return`Vit de ses biens : ${o.length?liste(o.map(([x,n])=>`${livres(x)} ${n}`)):'ils n’ont rien rapporté'} ce mois-ci, pour ${livres(somme(Object.values(p.sorties),x=>x))} de dépenses.`},
  debut:()=>'Vient de s’installer.'}[c.type])()}
function pop(E,p){const k=Vie.classe(p),g=E.logis[p.logis],w=p.travail&&E.lieux[p.travail],e=p.entrees,s=p.sorties,b=p.besoins;
 const biens=k==='bourgeoise'?[...Object.values(E.lieux),...Object.values(E.logis).filter(x=>x.id!=='hameau')].filter(x=>x.proprio===p.id):[],terres=E.champs.filter(c=>c.proprio===p.id);
 return{type:`Pop ${k.replace('ouvriere','ouvrière')} n° ${p.id+1}, 100 habitants`,classe:k,nom:nomPop(p),clair:(b.nourriture<.95?'Ne mange pas à sa faim. ':'')+clairPop(E,p),
  etat:[['Nourriture',b.nourriture],['Logement',b.logement],['Chauffage',b.chauffage],['Vêtements',b.vetements]].map(([n,x])=>jauge(n,x,x>=.995?'couvert':pct(Math.floor(x*100)/100))),
  liens:k==='paysanne'?[versLieu('Habite et travaille',w),ligne('Terres',qte(Vie.tuilesDe(E,w.id),'tuile'),'*'),versPop('Terres louées à',E.pops[w.proprio])]
   :k==='bourgeoise'?[versLieu('Habite',g),...biens.map((x,i)=>versLieu(i?'':'Possède',x)),ligne('Terres',`${qte(somme(terres,c=>c.tuiles),'tuile')}, ${qte(terres.length,'champ')}`,'*')]
   :[versLieu('Habite',g),w?versLieu('Travaille',w):ligne('Travaille','nulle part'),...(w?[ligne('Trajet',aPied(g.route[w.id]),'*')]:[]),versPop('Loyer versé à',E.pops[g.proprio])],
  argent:[...(p.nourri>.005?[ligne('Nourriture',k==='paysanne'?'tirée de sa récolte':'fournie par la ferme')]:[]),...comptes([['Salaire',e.salaire],['Récolte vendue',e.ventes],['Profits',e.profit],['Loyers des logements',e.loyers],['Loyers des champs',e.fermage],
   ['Nourriture achetée',-s.nourriture],['Loyer',-s.logement],['Loyer des champs',-s.fermage],['Chauffage',-s.chauffage],['Vêtements',-s.vetements],[k==='bourgeoise'?'Thé, sucre et luxe':'Thé et sucre',-s.superflu],['Avancé à ses affaires',-s.avance]],p.caisse)],
  histoire:k==='paysanne'?recoltes(E,w):k==='bourgeoise'?[ligne('Installée au village',date(E,0))]:derniers(E,p.histoire,h=>maj(passe(h))+(h.de&&h.a?`, + ${pct(h.gain)}`:''),'Même travail depuis')}}
const somme=(A,f)=>A.reduce((s,x)=>s+f(x),0),recoltes=(E,f)=>derniers(E,f.histoire.filter(h=>h.recolte),moisson,'Pas encore de récolte depuis');

/* ---------- le lieu : travail, habitations, ou les deux au hameau ---------- */
/* l'employeur décide avant que les pops ne bougent : si l'une est venue ou partie ce mois-ci, c'est cela qu'il faut dire */
const bouge=(E,f)=>f.histoire.filter(h=>h.mois===E.mois-1&&!h.recolte).pop(),vides=f=>Math.max(0,f.voulu-f.equipe.length);
function clairLieu(E,f){const a=f.acte,h=bouge(E,f),v=vides(f),C=maj(complet(f.id)),q=h&&`la pop n° ${h.pop+1}`,place=v>1?`${v} places sont vides`:v?'une place est vide':'toutes les places sont prises',cherche=()=>`Cherche ${v>1?v+' pops':'une pop'} : ${place} depuis ${mois(a.depuis)}`;
 if(h)return h.a===f.id?`Vient d’embaucher ${q}${h.de?`, qui quitte ${DIT[h.de].le}`:''} : ${place}.`:h.a?`Vient de perdre ${q}, partie pour ${DIT[h.a].le} : ${place}.`:`Vient de renvoyer ${q}, qui coûtait plus qu’elle ne rapportait.`;
 return({
  hausse:()=>`${cherche()}, le salaire monte.`,
  plafond:()=>`${cherche()}, mais payer plus rognerait la marge du patron.`,
  marge:()=>`${C}, mais la marge est mince : le patron baisse le salaire.`,
  candidats:()=>`${C}, et ${a.candidats>1?a.candidats+' autres pops demandaient':'une autre pop demandait'} une place : le patron baisse le salaire.`,
  complet:()=>`${C} : le salaire ne bouge pas.`,
  perte:()=>`A fermé une place : la dernière pop coûtait plus qu’elle ne rapportait.`}[a.type])()}
const terrain=(S,k)=>{const t=S.lieux[k];return ligne('Terrain',`tuile à ${num(t.h)} m d’altitude`,'tuile:'+S.tiles.indexOf(t))};
function travail(E,S,f){const n=f.equipe.length,k=f.id,e=f.entrees,s=f.sorties,M=1+E.P.marge,der=f.histoire.filter(h=>h.recolte).pop();
 return{type:'Lieu de travail, 1 tuile',nom:f.nom,clair:clairLieu(E,f),
  etat:[jauge('Places',n/f.places,`${n} sur ${f.places}`),ligne('Salaire d’une pop',`${livres(f.salaire)} par mois`),
   ...(k==='filature'?[ligne('Production',`de quoi habiller ${qte(n*f.prod,'pop')}`),ligne('Invendu',`${qte(E.avance.vetements,'mois')} d’avance`)]
    :k==='ferme'?[ligne('Dernière récolte',der?`nourrit ${qte(der.recolte/12,'pop')} un an`:'pas encore'),ligne('En grange',`de quoi nourrir ${qte(f.stock/12,'pop')} un an`)]
    :[['Nourriture','nourriture'],['Chauffage','chauffage'],['Vêtements','vetements']].map(([t,b])=>ligne(t+', pour une pop',`${livres(E.prix[b]*M)} par mois`)))],
  liens:[versPop('Propriétaire',E.pops[f.proprio]),...(n?f.equipe.map((i,j)=>versPop(j?'':'Travailleurs',E.pops[i])):[ligne('Travailleurs','aucun')]),...(f.parPop?[ligne('Champs',qte(Vie.tuilesDe(E,k),'tuile'),'*')]:[]),terrain(S,k)],
  argent:comptes([['Ventes',e.ventes],['Marge sur les ventes',e.marge],['Avance du propriétaire',e.avance],['Salaires',-s.salaires],['Coton',-s.coton],['Charbon',-s.chauffage],['Outils et machines',-s.outils],['Loyer des champs',-s.fermage],['Profit versé au propriétaire',-s.profit]],f.caisse),
  histoire:derniers(E,f.histoire,h=>h.recolte?moisson(h):h.a===k?`Pop n° ${h.pop+1} arrive${h.de?' '+DIT[h.de].de:''}`:h.a?`Pop n° ${h.pop+1} part pour ${DIT[h.a].le}`:`Pop n° ${h.pop+1} est renvoyée`,'Même équipe depuis')}}
function habitations(E,S,g){const P=E.pops.filter(p=>p.logis===g.id),riches=P.every(p=>p.possede),par=Object.keys(DIT).map(k=>[k,P.filter(p=>p.travail===k).length]).filter(x=>x[1]),sans=P.filter(p=>!p.travail).length;
 return{type:'Habitations, 1 tuile',nom:g.nom,clair:riches?`${qte(P.length,'maison')} bourgeoises y vivent de leurs biens.`:`${qte(P.length,'pop')} y logent : ${liste([...par.map(([k,n],i)=>`${n}${i?'':n>1?' travaillent':' travaille'} ${DIT[k].a}`),...(sans?[`${sans} sans travail`]:[])])}.`,
  etat:[jauge('Places',P.length/g.places,`${P.length} sur ${g.places}`),...(g.loyer?[ligne('Loyer d’une pop',`${livres(g.loyer)} par mois`)]:[])],
  liens:[...(g.proprio!==undefined?[versPop('Propriétaire',E.pops[g.proprio])]:[]),...P.map((p,i)=>versPop(i?'':'Habitants',p)),terrain(S,g.id)],
  argent:g.loyer?comptes([['Loyers versés au propriétaire',somme(P,p=>p.sorties.logement||0)]]):[],
  histoire:riches?[ligne('Mêmes habitants depuis',date(E,0))]:derniers(E,P.flatMap(p=>p.histoire).sort((a,b)=>a.mois-b.mois||a.pop-b.pop),h=>`Pop n° ${h.pop+1} ${passe(h)}`,'Mêmes métiers depuis')}}
function hameau(E,S,f){const p=E.pops[f.equipe[0]],n=Vie.tuilesDe(E,f.id),v=p.entrees.ventes||0;
 return{type:'Hameau paysan, 1 tuile',nom:f.nom,clair:`Une pop y vit et cultive ${qte(n,'tuile')} : ${f.stock<.05?'sa récolte est épuisée':`elle mange sa récolte, et ${v<.05?'n’a rien vendu':`en a vendu pour ${livres(v)}`} ce mois-ci`}.`,
  etat:[jauge('Places',f.equipe.length/f.places,`${f.equipe.length} sur ${f.places}`),ligne('En grange',`de quoi manger ${f.stock<1?'moins d’un mois':qte(Math.floor(f.stock),'mois')}`)],
  liens:[versPop('Propriétaire',E.pops[f.proprio]),versPop('Y vit et y travaille',p),ligne('Champs',qte(n,'tuile'),'*'),terrain(S,f.id)],
  argent:comptes([['Récolte vendue',p.entrees.ventes],['Loyer des champs',-p.sorties.fermage]]),histoire:recoltes(E,f)}}
const lieu=(E,S,k)=>k==='hameau'?hameau(E,S,E.lieux[k]):E.lieux[k]?travail(E,S,E.lieux[k]):habitations(E,S,E.logis[k]);

/* ---------- le champ, la tuile, la commune ---------- */
/* un bail sur cinq arrive à terme à chaque récolte : la première, dans l'avenir, où c'est le tour de ce champ */
const terme=(E,c)=>{const h=E.P.moisson;let an=Math.ceil((E.mois-h)/12);while((an+c.id)%E.P.bail)an++;return an*12+h};
function champ(E,c){const o=c.bail.offres,k=c.ferme,x=k==='ferme'?'hameau':'ferme',rien=k=>o[k]!==null&&o[k]<.05,offre=k=>o[k]===null?'aucune, faute de bras':rien(k)?'aucune, rien à y gagner':`${livres(o[k])} par mois`;
 const refus=k=>`${DIT[k].le} ${o[k]===null?'n’avait pas assez de bras':rien(k)?'n’y aurait rien gagné':`en offre ${livres(o[k])} par mois`}`;
 return{type:`${k?'Champ':'Friche'}, ${qte(c.tuiles,'tuile')}`,nom:c.nom,
  clair:!k?`En friche : ${o.ferme===null&&o.hameau===null?'personne n’avait assez de bras pour le cultiver':`${refus('ferme')}, et ${refus('hameau')}`}.`
   :`Cultivé par ${DIT[k].le}, pour ${livres(c.loyer)} par mois. ${maj(DIT[x].le)} ${o[x]===null?'n’avait pas assez de bras pour le prendre':rien(x)?'n’y aurait rien gagné':livres(o[x])===livres(o[k])?'en offrait autant':o[x]>o[k]*1.1?`en offre ${livres(o[x])}, mais le bail court encore`:o[x]>o[k]?'en offrait un peu plus, pas assez pour que le propriétaire change de fermier':`n’en offrait que ${livres(o[x])}`}.`,
  etat:[ligne('Surface',qte(c.tuiles,'hectare')),ligne('Offre de la ferme',offre('ferme')),ligne('Offre de Long Croft',offre('hameau')),ligne('Bail',k?`jusqu’en ${date(E,terme(E,c))}`:'aucun')],
  liens:[versPop('Propriétaire',E.pops[c.proprio]),...(k?[versLieu('Cultivé par',E.lieux[k]),ligne('Distance',aPied(Math.round(c.loin[k])))]:[]),ligne('Commune',COMMUNE,'commune')],
  argent:k?comptes([['Loyer versé au propriétaire',c.loyer]]):[],
  histoire:derniers(E,c.histoire,h=>h.a?`Loué ${h.a==='ferme'?'à la ferme':'à Long Croft'}`:'Laissé en friche',k?'Même fermier depuis':'En friche depuis')}}
const COMMUNE='Kettleford',COTE=['est','sud-est','sud-ouest','ouest','nord-ouest','nord-est'],SOL={bois:'forêt',lande:'lande',arable:'terre arable'},ROUTE={Sentier:'sentier',Chemin:'chemin','Empierrée':'route empierrée','Pavée':'route pavée'};
function tuile(E,S,i){const t=S.tiles[i],P=parent(S,t),[genre,k]=P?P.split(':'):[],nom=P&&(genre==='champ'?E.champs[k].nom:(E.lieux[k]||E.logis[k]).nom),b=best(t),R=[0,1,2,3,4,5].map(d=>[d,nb(t,d)]).filter(([,n])=>n&&rup(t,n)),m=S.lieux.marche;
 return{type:'Tuile, 1 hectare',nom:nom||(t.sol==='bois'?'Bois':'Lande'),
  clair:!P?(t.sol==='bois'?'Un bois, que personne n’exploite.':'Une lande, trop pauvre pour être cultivée.'):genre==='champ'?`Une des ${qte(E.champs[k].tuiles,'tuile')} de ${nom}.`:`Porte ${PORTE[k]}.`,
  etat:[ligne('Sol',SOL[t.sol]),ligne('Altitude',`${num(t.h)} m`),...(b>=0?[ligne('Route',ROUTE[CL[b].n])]:[]),...(R.length?[ligne('Falaise',`${num(Math.max(...R.map(([,n])=>Math.abs(t.h-n.h))))} m : ${R.map(([d])=>COTE[d]).join(', ')}`)]:[])],
  liens:[...(P?[ligne(genre==='champ'?'Champ':'Lieu',nom,P)]:[]),...(t===m?[]:[ligne('Marché',`à ${qte(dT(t,m),'tuile')}`,'lieu:marche')]),ligne('Commune',COMMUNE,'commune')],argent:[],histoire:[]}}
function commune(E,S){const F=Vie.SALARIES.map(k=>E.lieux[k]),V=F.filter(vides),sans=E.pops.filter(p=>!p.possede&&!p.travail),n=somme(F,f=>f.equipe.length),N=somme(F,f=>f.places),M=1+E.P.marge,x=E.exterieur,faim=E.pops.filter(p=>p.besoins.nourriture<.95).length;
 return{type:`Commune, ${qte(S.tiles.length,'tuile')}`,nom:COMMUNE,
  clair:(faim?`${qte(faim,'pop')} ${faim>1?'ne mangent pas à leur faim':'ne mange pas à sa faim'}. `:'')+(sans.length?`${qte(sans.length,'pop')} cherche${sans.length>1?'nt':''} du travail.`:V.length?`Il manque des bras : ${liste(V.map(f=>`${DIT[f.id].le} cherche ${vides(f)>1?vides(f)+' pops':'une pop'}${bouge(E,f)?'':' depuis '+mois(f.vide)}`))}.`:'Toutes les places sont prises, et personne ne cherche de travail.'),
  etat:[ligne('Population',`${num(E.pops.length*100)} habitants, ${qte(E.pops.length,'pop')}`),jauge('Places',n/N,`${n} sur ${N}`),ligne('Nourriture, pour une pop',`${livres(E.prix.nourriture*M)} par mois`),ligne('Vêtements, pour une pop',`${livres(E.prix.vetements*M)} par mois`)],
  liens:[...Object.values(E.lieux).map((f,i)=>versLieu(i?'':'Travail',f)),...Object.values(E.logis).filter(g=>g.id!=='hameau').map((g,i)=>versLieu(i?'':'Habitations',g))],
  argent:comptes([['Vêtements vendus au dehors',(x.sorties.vetements||0)+(x.sorties.marge||0)],['Nourriture achetée',-x.entrees.nourriture],['Charbon',-x.entrees.chauffage],['Coton',-x.entrees.coton],['Outils et machines',-x.entrees.outils],['Thé, sucre et luxe',-x.entrees.superflu],['Vêtements achetés',-x.entrees.vetements]]),
  histoire:derniers(E,E.pops.flatMap(p=>p.histoire).sort((a,b)=>a.mois-b.mois||a.pop-b.pop),h=>`Pop n° ${h.pop+1} ${passe(h)}`,'Mêmes métiers depuis')}}

/* ---------- retrouver un objet, remonter d'un niveau, savoir ce qui s'allume ---------- */
const parent=(S,t)=>{const k=Object.keys(S.lieux).find(k=>S.lieux[k]===t&&!k.startsWith('sortie'));return k?'lieu:'+k:t.pc>=0?'champ:'+t.pc:null};
const fiche=(E,S,ref)=>{const[t,i]=ref.split(':');return t==='pop'?pop(E,E.pops[i]):t==='lieu'?lieu(E,S,i):t==='champ'?champ(E,E.champs[i]):t==='tuile'?tuile(E,S,+i):commune(E,S)};
/* du plus précis au plus large, pour la tuile t et la pop p qu'on y a pointée */
const niveaux=(S,t,p)=>[p&&'pop:'+p.id,parent(S,t),'tuile:'+S.tiles.indexOf(t),'commune'].filter(Boolean);
/* ce qui s'allume : fort, l'objet lui-même ; fin, ce qui en dépend ; trajet, d'une tuile à l'autre ; falaises, les bords où la tuile se rompt ; pops, leurs pastilles ; ici, ce qui doit rester à l'écran */
function carte(E,S,ref){const[t,i]=ref.split(':'),L=S.lieux,champs=f=>E.champs.filter(f).flatMap(c=>S.parcelles[c.id].T);
 if(t==='pop'){const p=E.pops[i],h=L[p.logis],w=p.travail&&L[p.travail];
  if(p.possede)return{fort:[[h]],fin:[[...Object.values(E.lieux),...Object.values(E.logis)].filter(x=>x.proprio===p.id).map(x=>L[x.id]).concat(champs(c=>c.proprio===p.id))],pops:[p.id],ici:[h]};
  if(w===h)return{fort:[[h]],fin:[champs(c=>c.ferme==='hameau')],pops:[p.id],ici:[h]};
  return{fort:w?[[h],[w]]:[[h]],fin:[],trajet:w&&[h,w],pops:[p.id],ici:w?[h,w]:[h]}}
 if(t==='lieu'){const f=E.lieux[i],T=L[i];return{fort:[[T]],fin:f&&f.parPop?[champs(c=>c.ferme===i)]:[],pops:E.pops.filter(p=>p.logis===i||p.travail===i).map(p=>p.id),ici:[T]}}
 if(t==='champ'){const T=S.parcelles[i].T,f=E.champs[i].ferme;return{fort:[T],fin:f?[[L[f]]]:[],pops:[],ici:T}}
 if(t==='tuile'){const T=S.tiles[i];return{fort:[[T]],fin:[],falaises:[0,1,2,3,4,5].filter(d=>nb(T,d)&&rup(T,nb(T,d))),pops:[],ici:[T]}}
 return{fort:[S.tiles],fin:[],pops:[],ici:[]}}
return{fiche,niveaux,carte,date}})();
