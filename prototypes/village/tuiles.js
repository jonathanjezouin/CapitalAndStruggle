/* La grille : tuiles, relief, routes, maisons. Aucun dessin ici.
   Repris de prototypes/essai-styles/scene.js, sans les quatre âges, les arbres ni les passants.
   La recherche d'une tuile et son altitude sont accélérées : la scène en compte 547, et 4,7 millions de cases. */
const PI=Math.PI,S3=Math.sqrt(3),R=100/S3;
/* ---------- règles ---------- */
const CAPD=[2,6,10,9,8,7,6];
const CL=[{n:'Sentier',w:2,cap:2},{n:'Chemin',w:4,cap:4},{n:'Empierrée',w:6.5,cap:7},{n:'Pavée',w:8.5,cap:10}];
const relief=(a,b)=>{const e=Math.abs(a-b);return e<=4?0:e<=12?1:2};
const DIR=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
const best=t=>t.links.reduce((m,l)=>Math.max(m,l.c),-1);
const cap=t=>t.type==='hab'?Math.min(CAPD[t.links.length],best(t)<0?2:CL[best(t)].cap):0;
/* ---------- hasard à graine ---------- */
const H=(a,b,c=0)=>{let h=Math.imul(a|0,374761393)^Math.imul(b|0,668265263)^Math.imul(c|0,982451653)^0x5bd1e995;h=Math.imul(h^h>>>13,1274126177);h=Math.imul(h^h>>>15,2246822519);return((h^h>>>16)>>>0)/4294967296};
const id=t=>(t.q+50)*101+t.r+50,rn=t=>H(id(t),++t.n,7);
const dou=t=>t*t*(3-2*t);
const lisse=(x,y,k)=>{const i=Math.floor(x),j=Math.floor(y),a=dou(x-i),b=dou(y-j);return(H(i,j,k)*(1-a)+H(i+1,j,k)*a)*(1-b)+(H(i,j+1,k)*(1-a)+H(i+1,j+1,k)*a)*b};
/* ---------- état : S.tiles, et un tableau pour les retrouver vite (coordonnées de -31 à 31) ---------- */
let S;const TAB=new Array(4096),GEO=new Map();
const at=(q,r)=>q>-32&&q<32&&r>-32&&r<32?TAB[(q+32)*64+r+32]:undefined,nb=(t,d)=>at(t.q+DIR[d][0],t.r+DIR[d][1]);
function index(){TAB.fill(undefined);GEO.clear();for(const t of S.tiles){TAB[(t.q+32)*64+t.r+32]=t;t.x=100*(t.q+t.r/2);t.y=50*S3*t.r}}
const ctr=t=>[t.x,t.y];
/* la tuile sous un point */
function tuile(x,y){const r0=y/(50*S3),q0=x/100-r0/2,s0=-q0-r0;let q=Math.round(q0),r=Math.round(r0);const s=Math.round(s0),a=Math.abs(q-q0),b=Math.abs(r-r0),c=Math.abs(s-s0);if(a>b&&a>c)q=-r-s;else if(b>c)r=-q-s;return at(q,r)}
/* ---------- relief : une altitude par tuile, continue sauf aux ruptures ---------- */
const rup=(a,b)=>relief(a.h,b.h)===2;
function vertH(t,k){// sommet entre les bords k et k+1
 const a=nb(t,k),b=nb(t,(k+1)%6),L=[t];
 if(a&&!rup(t,a))L.push(a);if(b&&!rup(t,b))L.push(b);
 if(a&&b&&!rup(a,b)){if(L.includes(a)&&!L.includes(b))L.push(b);else if(L.includes(b)&&!L.includes(a))L.push(a)}
 return L.reduce((s,x)=>s+x.h,0)/L.length}
const midH=(t,d)=>{const n=nb(t,d);return n&&!rup(t,n)?(t.h+n.h)/2:t.h};
function geo(t){let g=GEO.get(t);if(!g){g={v:[0,1,2,3,4,5].map(k=>vertH(t,k)),m:[0,1,2,3,4,5].map(d=>midH(t,d))};GEO.set(t,g);g.road=roads(t)}return g}
const COS=[0,1,2,3,4,5].map(d=>Math.cos(d*PI/3)),SIN=[0,1,2,3,4,5].map(d=>Math.sin(d*PI/3));
function zAt(t,x,y){const g=geo(t),dx=x-t.x,dy=y-t.y,a=dx,b=dx*.5+dy*SIN[1],c=dy*SIN[1]-dx*.5;
 let u=Math.abs(a),d=a>=0?0:3;if(Math.abs(b)>u){u=Math.abs(b);d=b>=0?1:4}if(Math.abs(c)>u){u=Math.abs(c);d=c>=0?2:5}// bord le plus proche
 const v=dy*COS[d]-dx*SIN[d],k=Math.min(1,u/50),e=u>1e-6?Math.min(1,Math.abs(v)/u*100/R):0,ve=v>=0?g.v[d]:g.v[(d+5)%6];
 return t.h+(g.m[d]+(ve-g.m[d])*e-t.h)*k}
/* bord partagé : même point de passage et même ondulation pour les deux voisines */
function edge(t,d){const n=[t.q+DIR[d][0],t.r+DIR[d][1]],own=d<3,a=own?[t.q,t.r]:n,e=own?d:d-3,s=(a[0]+50)*101+a[1]+50;return{s:s*7+e,sg:own?1:-1}}
const passO=(t,d)=>{const e=edge(t,d);return(H(e.s,3,1)-.5)*22*e.sg};
function pass(t,d){const o=passO(t,d);return[t.x+50*COS[d]-o*SIN[d],t.y+50*SIN[d]+o*COS[d]]}
function edgePts(t,d,wob=true){const e=edge(t,d),o=passO(t,d),g=geo(t),out=[],N=10;
 for(let i=0;i<=N;i++){const s=(i/N-.5)*R,ss=s*e.sg,w=wob?Math.sin(PI*i/N)*Math.min(1,Math.abs(s-o)/14)*(Math.sin(ss*.16+H(e.s,1)*6)*2.6+Math.sin(ss*.37+H(e.s,2)*6)*1.5)*e.sg:0,f=Math.abs(s)/(R/2),ve=s>=0?g.v[d]:g.v[(d+5)%6];
  out.push([t.x+(50+w)*COS[d]-s*SIN[d],t.y+(50+w)*SIN[d]+s*COS[d],g.m[d]+(ve-g.m[d])*f])}return out}
/* ---------- routes : la première donne l’axe, les suivantes s’y branchent sans le déplacer ---------- */
const node=t=>[t.x+(H(id(t),11)-.5)*18,t.y+(H(id(t),12)-.5)*18];
function bez(a,b,c,d){const o=[];for(let i=0;i<=22;i++){const t=i/22,u=1-t;o.push([u*u*u*a[0]+3*u*u*t*b[0]+3*u*t*t*c[0]+t*t*t*d[0],u*u*u*a[1]+3*u*u*t*b[1]+3*u*t*t*c[1]+t*t*t*d[1]])}return o}
function roads(t){const out=[],J=node(t);let tan=null;
 t.links.forEach((l,i)=>{const p=pass(t,l.d),inn=[-COS[l.d],-SIN[l.d]],q=[p[0]+inn[0]*24,p[1]+inn[1]*24];let end=J,c2;
  if(i===0){const dx=J[0]-q[0],dy=J[1]-q[1],k=Math.hypot(dx,dy)||1;tan=[dx/k,dy/k];c2=[J[0]-tan[0]*10,J[1]-tan[1]*10]}
  else if(i===1)c2=[J[0]+tan[0]*20,J[1]+tan[1]*20];
  else{const g=[p[0]+inn[0]*42,p[1]+inn[1]*42];let bd=1e9;for(const r of out)for(const z of r.p){if(z[2]<26)continue;const dd=Math.hypot(z[0]-g[0],z[1]-g[1])+.35*Math.hypot(z[0]-J[0],z[1]-J[1]);if(dd<bd){bd=dd;end=[z[0],z[1]]}}const dx=end[0]-q[0],dy=end[1]-q[1],k=Math.hypot(dx,dy)||1;c2=[end[0]-dx/k*8,end[1]-dy/k*8]}
  const n=nb(t,l.d),rel=n?relief(t.h,n.h):0;let b=bez(p,q,c2,end),s=0;const pts=[];
  b.forEach((z,j)=>{if(j)s+=Math.hypot(z[0]-b[j-1][0],z[1]-b[j-1][1]);let[x,y]=z;if(rel===1){const a=b[Math.max(0,j-1)],c=b[Math.min(b.length-1,j+1)],L=Math.hypot(c[0]-a[0],c[1]-a[1])||1,w=8*Math.sin(j/22*4*PI)*Math.sin(PI*j/22);x-=(c[1]-a[1])/L*w;y+=(c[0]-a[0])/L*w}pts.push([x,y,s])});
  out.push({d:l.d,p:pts,rel,zm:n?(t.h+n.h)/2:t.h,end})});return out}
const hw=(t,c)=>CL[c].w/2+(c>1?2:0);// place du trottoir réservée dès la route empierrée
function rz(t,r,z){const g=zAt(t,z[0],z[1]);if(r.rel<2)return g;const k=Math.max(0,1-z[2]/42);return g+(r.zm-g)*dou(k)}
/* ---------- maisons : on complète la tuile, on ne la redessine jamais ---------- */
const corners=h=>{const c=Math.cos(h.a),s=Math.sin(h.a);return[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[h.x+c*h.w/2*i-s*h.d/2*j,h.y+s*h.w/2*i+c*h.d/2*j])};
function over(a,b,m=.2){if(Math.hypot(a.x-b.x,a.y-b.y)>(a.w+a.d+b.w+b.d)/2)return false;const A=corners(a),B=corners(b);
 for(const g of[a.a,a.a+PI/2,b.a,b.a+PI/2]){const c=Math.cos(g),s=Math.sin(g),f=P=>P.map(p=>p[0]*c+p[1]*s),x=f(A),y=f(B);if(Math.max(...x)<Math.min(...y)+m||Math.max(...y)<Math.min(...x)+m)return false}return true}
/* le point (x,y) est-il à moins de m mètres du bâtiment ? */
const pres=(h,x,y,m)=>{const c=Math.cos(h.a),s=Math.sin(h.a),X=x-h.x,Y=y-h.y;return Math.abs(X*c+Y*s)<h.w/2+m&&Math.abs(Y*c-X*s)<h.d/2+m};
function onRoad(t,h,pad=.6){const c=Math.cos(h.a),s=Math.sin(h.a),G=geo(t).road;const hit=(x,y,w)=>{const dx=x-h.x,dy=y-h.y,u=Math.abs(dx*c+dy*s)-h.w/2,v=Math.abs(-dx*s+dy*c)-h.d/2;return Math.hypot(Math.max(0,u),Math.max(0,v))<w};
 return G.some((r,i)=>r.p.some(z=>hit(z[0],z[1],hw(t,t.links[i].c)+pad))||i>1&&hit(r.end[0],r.end[1],hw(t,t.links[i].c)+3.5))}
function inHex(t,h){const C=corners(h);for(let d=0;d<6;d++){const n=nb(t,d),m=n&&rup(t,n)?8:!n?4:1;if(C.some(p=>(p[0]-t.x)*COS[d]+(p[1]-t.y)*SIN[d]>50-m))return false}return true}
const okH=(t,h)=>inHex(t,h)&&!onRoad(t,h)&&!t.houses.some(o=>over(o,h));
function cands(t){const L=t.pops,o=[],G=geo(t).road,J=node(t),big=L>=7;
 const push=(x,y,a,w,d,row)=>o.push({x,y,a,w,d,k:Math.hypot(x-J[0],y-J[1])*(L<2?.3:.8)+row*26+rn(t)*(L<2?50:14)});
 G.forEach((r,i)=>{const W=hw(t,t.links[i].c),len=r.p[r.p.length-1][2];
  for(const sd of[-1,1])for(let row=0;row<(L<4?1:6);row++){let s=2+rn(t)*4;while(s<len+4){const w=big?8+rn(t)*5:L<4?6.5+rn(t)*3:5.5+rn(t)*2,d=big?9+rn(t)*2:6.5+rn(t)*2;s+=w/2;
    let j=1;while(j<r.p.length-1&&r.p[j][2]<s)j++;const a=r.p[j-1],b=r.p[j],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l,f=(s-a[2])/l,set=L<2?4+rn(t)*14:L<4?2.5+rn(t)*2:.9;
    const off=sd*(W+set+d/2+row*(d+(row%2?1:6)));push(a[0]+ux*l*f-uy*off,a[1]+uy*l*f+ux*off,Math.atan2(uy,ux)+(L<2?(rn(t)-.5)*.5:0),w,d,row);
    s+=w/2+(L<2?5+rn(t)*12:L<4?1.5+rn(t)*5:rn(t)<.12?2.5:.25)}}});
 if(L<4||!G.length)for(let i=0;i<40;i++){const a=rn(t)*2*PI,q=Math.sqrt(rn(t))*40;push(J[0]+Math.cos(a)*q,J[1]+Math.sin(a)*q,rn(t)*PI,6.5+rn(t)*3,6.5+rn(t)*1.5,G.length?1.2:0)}
 return o.sort((a,b)=>a.k-b.k)}
const units=t=>t.houses.reduce((s,h)=>s+h.f*h.w/6.5,0);
function grow(t){if(t.type!=='hab')return;const L=t.pops,need=L*11,mf=L<2?1:L<4?2:L<7?3:5;let C=cands(t),g=0;
 while(units(t)<need&&g++<500){const up=L>=4&&rn(t)<.38;let done=false;
  if(!up)while(C.length){const h=C.shift();if(okH(t,h)){t.houses.push({x:h.x,y:h.y,a:h.a,w:h.w,d:h.d,f:L<2?1:Math.max(1,Math.min(mf,Math.round(1+rn(t)*(mf-1)))),s:rn(t),e:L});done=true;break}}
  if(!done){const lim=C.length?mf:6,low=t.houses.filter(h=>h.f<lim);if(!low.length){if(!C.length)break;continue}low.sort((a,b)=>a.f-b.f||a.s-b.s);const h=low[Math.floor(rn(t)*Math.min(6,low.length))];h.f++;h.e=L}}}
const clear=t=>{t.houses=t.houses.filter(h=>inHex(t,h)&&!onRoad(t,h,0))};
/* ouvrir ou améliorer une route entre deux tuiles voisines */
function setLink(t,d,c){for(const[x,e]of[[t,d],[nb(t,d),(d+3)%6]]){if(!x)continue;const l=x.links.find(y=>y.d===e);if(l)l.c=c;else x.links.push({d:e,c});GEO.delete(x);clear(x);if(x.type==='hab')x.pops=Math.min(x.pops,cap(x));grow(x)}}
/* ---------- un grand bâtiment : on essaie des places autour du centre, hors des routes et des voisins ---------- */
function place(t,w,d,a0=0,m=1){for(let i=0;i<240;i++){const q=[8,16,24,30,36][Math.floor(i/48)],a=a0+(i%48)*PI/24*(i%2?1:-1),h={x:t.x+Math.cos(a)*q,y:t.y+Math.sin(a)*q,a:Math.floor(i/24)%2?a:a+PI/2,w,d,s:H(id(t),t.houses.length,3),e:9,f:1};
 if(inHex(t,h)&&!onRoad(t,h,m)&&!t.houses.some(o=>over(o,h,-1.5))){t.houses.push(h);return h}}}
function usine(t){for(let i=0;i<72;i++)for(const q of[26,20,32,14]){const a=i*PI/12+.3,h={x:t.x+Math.cos(a)*q,y:t.y+Math.sin(a)*q,a:a+PI/2,w:i<24?52:i<48?40:28,d:15,s:.5,e:9,f:5};
 if(inHex(t,h)&&!onRoad(t,h,1)){const c=Math.cos(h.a),s=Math.sin(h.a);h.cx=h.x+c*(h.w/2-4)+s*11;h.cy=h.y+s*(h.w/2-4)-c*11;t.houses.push(h);return h}}}
