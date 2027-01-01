/* La carte de la scène : lieux, routes, bois, champs et bâtiments. Aucun dessin ici.
   Tout vient du hasard à graine : deux chargements donnent la même carte. */
const RAY=13;// rayon de la scène, en tuiles : 547 tuiles
const LIEUX={marche:[0,0],habA:[1,0],habB:[-1,1],maisons:[0,-1],filature:[4,-2],ferme:[-6,3],hameau:[4,6],sortieE:[13,-6],sortieO:[-13,6]};
const dT=(a,b)=>{const x=a.q-b.q,y=a.r-b.r;return(Math.abs(x)+Math.abs(y)+Math.abs(x+y))/2};// distance en tuiles
const vois=t=>[0,1,2,3,4,5].map(d=>nb(t,d)).filter(Boolean);
/* le meilleur chemin de a à b, de tuile en tuile : il suit les routes existantes, évite les pentes et les bois */
function chemin(a,b){const D=new Map([[a,0]]),P=new Map(),F=[a],fait=new Set();
 while(F.length){let i=0;for(let j=1;j<F.length;j++)if(D.get(F[j])<D.get(F[i]))i=j;const t=F.splice(i,1)[0];if(fait.has(t))continue;fait.add(t);if(t===b)break;
  for(let d=0;d<6;d++){const n=nb(t,d);if(!n||fait.has(n)||rup(t,n))continue;const l=t.links.find(l=>l.d===d),c=D.get(t)+(l?.35:1+Math.abs(t.h-n.h)*.22+(n.type==='bois'?.5:0)+(n.type==='travail'&&n!==b?3:0)+H(id(n),5)*.5);if(c<(D.get(n)??1e9)){D.set(n,c);P.set(n,[t,d]);F.push(n)}}}
 const o=[];let t=b;while(t!==a){const[p,d]=P.get(t);o.unshift([p,d,t]);t=p}return o}
function tracer(a,b,c){for(const[t,d]of chemin(a,b)){const l=t.links.find(l=>l.d===d);setLink(t,d,Math.max(c,l?l.c:0))}}
function carte(){
 S={tiles:[],lieux:{},parcelles:[]};
 /* relief, bois et landes : un plateau boisé au nord-ouest, des collines douces ailleurs */
 for(let r=-RAY;r<=RAY;r++)for(let q=-RAY;q<=RAY;q++){if(Math.abs(q+r)>RAY)continue;const x=q+r/2,y=r*.866;
  let h=9+3.4*Math.sin(x*.3+.6)*Math.cos(y*.33-.5)+2.2*Math.sin(x*.14-y*.24+1.7);
  const pl=Math.hypot(x+4.6,(y+9.2)*1.1)-1.1*Math.sin(x*1.3);if(pl<4.6)h+=19;
  const v=Math.sin(q*.33+1.3)*Math.cos(r*.41+.4)+.6*Math.sin((q+r)*.52+2.1);
  S.tiles.push({q,r,h:Math.round(h*2)/2,type:'champ',sol:pl<4.6?(H(q,r,3)<.72?'bois':'lande'):v>.86?'bois':v<-1.12?'lande':'arable',pops:0,links:[],houses:[],n:0,f:-1,pc:-1})}
 index();
 const L=S.lieux;for(const k in LIEUX)L[k]=at(...LIEUX[k]);
 for(const k of['marche','habA','habB','maisons','filature','ferme','hameau'])for(const t of[L[k],...vois(L[k])])t.sol='arable';
 for(const t of S.tiles)if(t.sol==='bois')t.type='bois';
 L.marche.type=L.filature.type=L.ferme.type='travail';for(const k of['habA','habB','maisons','hameau'])L[k].type='hab';
 /* routes : empierrée du village à la filature et vers l'est, chemins ailleurs */
 tracer(L.marche,L.habA,2);tracer(L.marche,L.habB,1);tracer(L.marche,L.maisons,1);tracer(L.marche,L.filature,2);tracer(L.filature,L.sortieE,2);tracer(L.marche,L.ferme,1);tracer(L.habB,L.hameau,1);tracer(L.ferme,L.sortieO,1);
 /* logements : une pop après l'autre */
 for(const[k,n]of[['habA',4],['habB',3],['hameau',1]]){const t=L[k];while(t.pops<n){t.pops++;clear(t);grow(t)}}
 L.maisons.pops=2;for(let i=0;i<9;i++){const h=place(L.maisons,12+H(i,1)*4,9,i*.7,2);if(h){h.g='maitre';h.f=2+(H(i,2)<.5?1:0)}}
 /* lieux de travail */
 for(const[g,w,d,f]of[['corps',30,10,2],['grange',34,11,1],['grange',26,10,1],['logis',13,9,2]]){const h=place(L.ferme,w,d,1.2,2);if(h){h.g=g;h.f=f}}
 const u=usine(L.filature);u.g='filature';
 const m=place(L.marche,20,11,2.2,1);m.g='halle';for(let i=0;i<14;i++){const h=place(L.marche,3.6,2.6,i*.9,.6);if(h)h.g='etal'}
 /* champs : les tuiles arables les plus proches, 70 pour le hameau, 300 pour la grande ferme */
 const libre=t=>t.type==='champ'&&t.sol==='arable'&&t.f<0;
 [[L.hameau,70],[L.ferme,300]].forEach(([c,n],i)=>{const F=[[0,c]],vu=new Set();let k=0;while(k<n&&F.length){let m=0;for(let j=1;j<F.length;j++)if(F[j][0]<F[m][0])m=j;const[d,t]=F.splice(m,1)[0];if(vu.has(t))continue;vu.add(t);if(libre(t)){t.f=i;k++}for(const u of vois(t))if(!vu.has(u))F.push([d+1+H(id(u),17)*.9+(rup(t,u)?4:0),u])}c.nch=k});
 /* parcelles : on réunit 5 à 13 tuiles voisines de la même ferme ; les restes rejoignent une voisine */
 for(const f of[0,1,-1]){const A=new Set(S.tiles.filter(t=>t.type==='champ'&&t.sol==='arable'&&t.f===f));
  while(A.size){let s=null,b=1e9;for(const t of A){const v=vois(t).filter(u=>A.has(u)).length+H(id(t),23)*.9;if(v<b){b=v;s=t}}
   const P=[s],n=5+Math.floor(H(id(s),24)*9);A.delete(s);
   while(P.length<n){let m=null,c=-1e9;for(const p of P)for(const u of vois(p))if(A.has(u)){const v=vois(u).filter(x=>P.includes(x)).length*1.2-dT(u,s)*.5+H(id(u),25)*.5;if(v>c){c=v;m=u}}if(!m)break;P.push(m);A.delete(m)}
   if(P.length<3){const o=P.flatMap(vois).find(u=>u.pc>=0&&u.f===f);if(o){for(const p of P){p.pc=o.pc;S.parcelles[o.pc].T.push(p)}continue}}
   const i=S.parcelles.length,a=H(id(s),22)*PI;S.parcelles.push({f,T:P,sa:Math.sin(a),ca:Math.cos(a),c:Math.floor(H(id(s),21)*(f<0?1:5))});P.forEach(p=>p.pc=i)}}
 return S}
/* ---------- tracés : un trajet par la route, le tour d'un groupe de tuiles ---------- */
/* le carrefour d'une tuile, depuis son bord d : une route qui s'embranche suit ensuite celle qu'elle rejoint */
function versNoeud(t,d){const G=geo(t).road;let i=t.links.findIndex(l=>l.d===d),o=G[i].p.slice();
 while(i>1){const e=G[i].end;i=G.findIndex((r,j)=>j<i&&r.p.some(z=>Math.hypot(z[0]-e[0],z[1]-e[1])<.01));const p=G[i].p;o=o.concat(p.slice(p.findIndex(z=>Math.hypot(z[0]-e[0],z[1]-e[1])<.01)+1))}
 return o.map(z=>[z[0],z[1]])}
/* de carrefour à carrefour, de la tuile a à la tuile b, en points (x, y) espacés d'au moins 1,5 m */
function trajet(a,b){const E=chemin(a,b),o=[],egal=(p,q)=>p&&q&&Math.hypot(p[0]-q[0],p[1]-q[1])<.01;
 E.forEach(([t,d],i)=>{const s=versNoeud(t,d);if(i){const e=versNoeud(t,(E[i-1][1]+3)%6);while(e.length>1&&s.length>1&&egal(e[e.length-2],s[s.length-2])){e.pop();s.pop()}o.push(...e)}o.push(...s.reverse())});
 if(E.length)o.push(...versNoeud(b,(E[E.length-1][1]+3)%6));
 return o.filter((p,i)=>{if(!i)return true;const q=o.der||o[0];if(Math.hypot(p[0]-q[0],p[1]-q[1])<1.5)return false;o.der=p;return true})}
/* une boucle de points (x, y, altitude) par morceau du groupe, et par trou */
function contour(T){const F=new Set(T),vu=new Set(),B=[],dehors=(t,d)=>{const n=nb(t,d);return!n||!F.has(n)};
 for(const t0 of T)for(let d0=0;d0<6;d0++){if(!dehors(t0,d0)||vu.has(id(t0)*6+d0))continue;const P=[];let t=t0,d=d0;
  do{vu.add(id(t)*6+d);P.push(...edgePts(t,d,false).slice(0,-1));const e=(d+1)%6;if(dehors(t,e))d=e;else{t=nb(t,e);d=(d+5)%6}}while(t!==t0||d!==d0);B.push(P)}
 return B}
/* ---------- arbres, haies et buissons d'une tuile : du décor, jamais lu par la simulation ---------- */
function semer(t){const A=[],V=[t,...vois(t)],bat=V.flatMap(v=>v.houses);
 const loin=(u,x,y,m)=>!geo(u).road.some((r,i)=>r.p.some(p=>Math.hypot(p[0]-x,p[1]-y)<hw(u,u.links[i].c)+m)),seul=(x,y,m)=>!bat.some(h=>pres(h,x,y,m));
 const n=t.type==='bois'?62:t.type==='hab'?Math.max(6,26-t.pops*4):t.type==='travail'?5:t.sol==='lande'?7:H(id(t),71)<.3?1:0;
 for(let i=0;i<n;i++){const a=H(id(t),i,31)*2*PI,q=Math.sqrt(H(id(t),i,32))*52,x=t.x+Math.cos(a)*q,y=t.y+Math.sin(a)*q;if(tuile(x,y)&&loin(t,x,y,3)&&seul(x,y,3))A.push({x,y,k:t.sol==='lande'?3:[0,1,2,0,1][Math.floor(H(id(t),i,34)*5)],s:.8+H(id(t),i,33)*.5})}
 /* haies : entre deux parcelles seulement, pour que les hexagones ne se voient pas */
 for(let d=0;d<3;d++){const m=nb(t,d);if(!m||rup(t,m)||t.type==='travail'||m.type==='travail'||t.type==='bois'&&m.type==='bois'||t.type==='champ'&&m.type==='champ'&&t.pc===m.pc)continue;
  const s=edge(t,d).s;edgePts(t,d).forEach((p,i)=>{const x=p[0]+(H(s,i,12)-.5)*5,y=p[1]+(H(s,i,13)-.5)*5;if(H(s,i,9)<.72&&loin(t,x,y,3)&&loin(m,x,y,3)&&seul(x,y,2.5))A.push({x,y,k:H(s,i,10)<.12?0:3,s:.8+H(s,i,8)*.6})})}
 return A}
