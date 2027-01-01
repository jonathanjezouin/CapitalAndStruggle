/* node verifier.js : contrôle la carte sans l'afficher. */
const fs=require('fs'),vm=require('vm'),lire=()=>{const c=vm.createContext({});vm.runInContext(['tuiles','carte'].map(f=>fs.readFileSync(__dirname+'/'+f+'.js','utf8')).join('\n')+';this.X={S:carte(),chemin,geo,onRoad,over,inHex,nb,semer}',c);return c.X};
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
process.exit(ko?1:0);
