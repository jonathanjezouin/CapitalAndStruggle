/* La caméra libre : se déplacer, tourner, incliner, zoomer, à la souris, aux doigts ou au clavier.
   Le point du sol saisi reste sous le curseur. V est la vue demandée, E la vue affichée, qui la rejoint en douceur. */
function Camera(cv,{altitude,dedans,bornes:[BX,BY]}){
const V={x:0,y:0,D:960,yaw:0,pit:.7},E={...V,z:0};let l=1,h=1,tan=1,fov=24,vol=0,LIB=[0,0,1,1],surGeste=()=>{},surTape=()=>{};
const entre=(v,a,b)=>Math.max(a,Math.min(b,v)),DMIN=40;let DMAX=9000,DTOUT=7000;
/* angle vertical : 24° en largeur ; plus ouvert sur un écran en hauteur, pour garder du champ sur les côtés */
function taille(L,Hh){l=L;h=Hh;tan=Math.tan(PI/15)/entre(l/h,.6,1);fov=Math.atan(tan)*360/PI;DTOUT=Math.max(1360/(tan*l/h),1310/tan);DMAX=DTOUT*1.3;V.D=Math.min(V.D,DMAX)}
/* point du sol vu en (nx,ny), coordonnées d'écran de -1 à 1 */
function vise(c,nx,ny){const cp=Math.cos(c.pit),sp=Math.sin(c.pit),cy=Math.cos(c.yaw),sy=Math.sin(c.yaw),X=nx*tan*l/h,Y=ny*tan,dx=cy*X-sy*(cp+sp*Y),dy=cp*Y-sp,dz=-sy*X-cy*(cp+sp*Y),k=dy<-.04?sp*c.D/-dy:sp*c.D/.04;
 return[c.x+sy*cp*c.D+dx*k,c.y+cy*cp*c.D+dz*k]}
/* l'inverse : où se voit un point du sol, en pixels */
function vu(c,[x,y]){const cp=Math.cos(c.pit),sp=Math.sin(c.pit),cy=Math.cos(c.yaw),sy=Math.sin(c.yaw),dx=x-c.x,dy=y-c.y,dz=altitude(x,y)-altitude(c.x,c.y)-3,r=dx*sy+dy*cy,f=Math.max(1,c.D-r*cp-dz*sp);return[((dx*cy-dy*sy)/(f*tan*l/h)+1)*l/2,(1-(dz*cp-r*sp)/(f*tan))*h/2]}
const ecran=(px,py)=>[px/l*2-1,1-py/h*2];
/* on ne perd pas la carte : elle reste sous le milieu de la partie libre de l'écran, ou sous le point le plus proche du milieu de l'écran pris dans la moitié centrale de cette partie */
const sur=(x,y)=>dedans(x*1.04,y*1.04),sort=([x,y])=>{if(sur(x,y))return[0,0];let a=0,b=1;for(let i=0;i<12;i++){const m=(a+b)/2;if(sur(x*m,y*m))a=m;else b=m}return[x*(1-a),y*(1-a)]};// de combien un point dépasse
function borne(c=V){c.D=entre(c.D,DMIN,DMAX);c.pit=entre(c.pit,.22,1.5);const[x0,y0,x1,y1]=LIB,q=(m,u,v)=>entre(m,u+(v-u)/4,v-(v-u)/4);let e=null;
 for(const p of[[q(l/2,x0,x1),q(h/2,y0,y1)],[(x0+x1)/2,(y0+y1)/2]]){const f=sort(vise(c,...ecran(...p)));if(!f[0]&&!f[1])return;if(!e||Math.hypot(...f)<Math.hypot(...e))e=f}c.x-=e[0];c.y-=e[1]}
/* la partie de l'écran que rien ne cache : gauche, haut, droite, bas, en pixels */
const libre=z=>{LIB=z;const{x,y}=V;borne();if(V.x!==x||V.y!==y)vol=1};
/* ramène sous le curseur le point du sol P */
const tenir=(P,px,py)=>{const q=vise(V,...ecran(px,py)),dx=P[0]-q[0],dy=P[1]-q[1],k=Math.min(1,V.D*.8/(Math.hypot(dx,dy)||1));V.x+=dx*k;V.y+=dy*k;borne()};
const zoomer=(f,px,py)=>{const P=vise(V,...ecran(px,py));V.D=entre(V.D/f,DMIN,DMAX);tenir(P,px,py)},tourner=(a,b)=>{V.yaw+=a;V.pit+=b;borne()};
const geste=()=>{vol=0;surGeste()};
/* ---------- souris et doigts ---------- */
const D=new Map();let mode=null,ec=0,an=0;
cv.addEventListener('contextmenu',e=>e.preventDefault());
cv.addEventListener('pointerdown',e=>{try{cv.setPointerCapture(e.pointerId)}catch{}D.set(e.pointerId,{x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY});mode=null;cv.style.cursor='grabbing'});
cv.addEventListener('pointermove',e=>{const p=D.get(e.pointerId);if(!p)return;
 if(D.size>1)for(const q of D.values())q.glisse=true;else if(!p.glisse){if(Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<(e.pointerType==='mouse'?4:9))return;p.glisse=true;p.x=e.clientX;p.y=e.clientY;return}// un doigt qui tremble touche, il ne déplace pas
 const ax=p.x,ay=p.y;
 if(D.size===1){p.x=e.clientX;p.y=e.clientY;geste();if(e.pointerType==='mouse'&&(e.buttons&6||e.shiftKey||e.ctrlKey))tourner(-(p.x-ax)*.005,(p.y-ay)*.004);else tenir(vise(V,...ecran(ax,ay)),p.x,p.y);return}
 if(D.size!==2)return;
 /* deux doigts : ensemble de haut en bas, on incline ; sinon on zoome, on tourne et on déplace */
 const[a,b]=[...D.values()],mx=(a.x+b.x)/2,my=(a.y+b.y)/2;p.x=e.clientX;p.y=e.clientY;
 if(!mode){const A=[a.x-a.x0,a.y-a.y0],B=[b.x-b.x0,b.y-b.y0],la=Math.hypot(...A),lb=Math.hypot(...B),vert=m=>Math.abs(m[1])>Math.abs(m[0])*1.5;if(Math.max(la,lb)<9)return;
  mode=la>3&&lb>3&&vert(A)&&vert(B)&&A[1]*B[1]>0?'incliner':Math.min(la,lb)<3&&Math.max(la,lb)<18?null:'pincer';ec=Math.hypot(a.x-b.x,a.y-b.y);an=Math.atan2(b.y-a.y,b.x-a.x);return}
 geste();const nx=(a.x+b.x)/2,ny=(a.y+b.y)/2;if(mode==='incliner'){tourner(0,(ny-my)*.007);return}
 const P=vise(V,...ecran(mx,my)),e2=Math.hypot(a.x-b.x,a.y-b.y),a2=Math.atan2(b.y-a.y,b.x-a.x),da=Math.atan2(Math.sin(a2-an),Math.cos(a2-an));V.D=entre(V.D*ec/Math.max(20,e2),DMIN,DMAX);V.yaw+=da;ec=e2;an=a2;tenir(P,nx,ny)});
const fin=e=>{const p=D.get(e.pointerId);if(p&&!p.glisse&&D.size===1&&e.type==='pointerup'&&e.button===0)surTape(e.clientX,e.clientY);D.delete(e.pointerId);mode=null;for(const p of D.values()){p.x0=p.x;p.y0=p.y}if(!D.size)cv.style.cursor='grab'};
cv.addEventListener('pointerup',fin);cv.addEventListener('pointercancel',fin);
cv.addEventListener('wheel',e=>{e.preventDefault();geste();const d=e.deltaY*(e.deltaMode===1?18:e.deltaMode===2?400:1);zoomer(Math.exp(-entre(d,-240,240)*(e.ctrlKey?.008:.0016)),e.clientX,e.clientY)},{passive:false});
/* ---------- clavier : flèches ou ZQSD pour se déplacer, A et E pour tourner, + et - pour zoomer ---------- */
const T=new Set(),SUIT=/^(Arrow|Key[WASDQE]$|Equal|Minus|Numpad(Add|Subtract))/;
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey||!SUIT.test(e.code))return;if(e.target.closest?.('button')&&!e.code.startsWith('Arrow')&&!e.code.startsWith('Key'))return;T.add(e.code);geste();e.preventDefault()});
addEventListener('keyup',e=>T.delete(e.code));addEventListener('blur',()=>T.clear());
const touche=(...k)=>k.some(c=>T.has(c))?1:0;
function clavier(dt){if(!T.size)return;const a=touche('ArrowRight','KeyD')-touche('ArrowLeft','KeyA'),b=touche('ArrowDown','KeyS')-touche('ArrowUp','KeyW'),r=touche('KeyE')-touche('KeyQ'),z=touche('Equal','NumpadAdd')-touche('Minus','NumpadSubtract'),v=V.D*.55*dt;
 V.x+=(a*Math.cos(V.yaw)+b*Math.sin(V.yaw))*v;V.y+=(b*Math.cos(V.yaw)-a*Math.sin(V.yaw))*v;V.yaw+=r*1.3*dt;V.D*=Math.exp(-z*1.4*dt);borne()}
/* ---------- à chaque image ---------- */
function avance(dt){clavier(dt);const k=1-Math.exp(-dt*(vol?2.6:20)),g=Math.exp(Math.log(E.D)+(Math.log(V.D)-Math.log(E.D))*k);E.x+=(V.x-E.x)*k;E.y+=(V.y-E.y)*k;E.yaw+=(V.yaw-E.yaw)*k;E.pit+=(V.pit-E.pit)*k;E.D=g;E.z+=(altitude(E.x,E.y)+3-E.z)*(1-Math.exp(-dt*6));
 const cp=Math.cos(E.pit),x=E.x+Math.sin(E.yaw)*cp*E.D,y=E.y+Math.cos(E.yaw)*cp*E.D,pos=[x,Math.max(E.z+Math.sin(E.pit)*E.D,altitude(x,y)+6),y],Z=[];
 for(const i of[-1,-.5,0,.5,1])for(const j of[-1,-.5,0,.5,1]){const p=vise(E,i,j);Z.push([entre(p[0],-BX,BX),entre(p[1],-BY,BY)])}
 return{pos,cible:[E.x,E.z,E.y],fov,D:E.D,Z}}
/* aller quelque part : en volant, ou d'un coup */
function aller(v,net){Object.assign(V,v);borne();while(V.yaw-E.yaw>PI)E.yaw+=2*PI;while(V.yaw-E.yaw<-PI)E.yaw-=2*PI;vol=1;if(net){Object.assign(E,V);E.z=altitude(E.x,E.y)+3;vol=0}}
const etendue=(c,P)=>{const Q=P.map(p=>vu(c,p)),X=Q.map(q=>q[0]),Y=Q.map(q=>q[1]);return[Math.min(...X),Math.min(...Y),Math.max(...X),Math.max(...Y)]};
/* les points P tiendraient-ils ensemble dans la partie libre de l'écran, sans changer de zoom ? */
const tient=P=>{const b=etendue(V,P);return b[2]-b[0]<=LIB[2]-LIB[0]&&b[3]-b[1]<=LIB[3]-LIB[1]};
/* amène les points P dans la partie libre de l'écran : juste assez, sans changer de zoom ; ou au milieu, en reculant s'il le faut. Rien ne bouge s'ils y sont déjà. */
function cadrer(P,recul){const c={...V},[x0,y0,x1,y1]=LIB,voir=()=>etendue(c,P);
 const dans=b=>b[0]>=x0-1&&b[1]>=y0-1&&b[2]<=x1+1&&b[3]<=y1+1,pousse=(a,b,u,v)=>b-a>v-u||recul?(u+v-a-b)/2:a<u?u-a:b>v?v-b:0;if(dans(voir()))return false;
 for(let i=0;i<60;i++){for(let j=0;j<4;j++){const b=voir(),mx=(b[0]+b[2])/2,my=(b[1]+b[3])/2,A=vise(c,...ecran(mx,my)),B=vise(c,...ecran(mx+pousse(b[0],b[2],x0,x1),my+pousse(b[1],b[3],y0,y1)));c.x+=A[0]-B[0];c.y+=A[1]-B[1];borne(c)}
  if(!recul||dans(voir())||c.D>=DMAX)break;c.D=Math.min(DMAX,c.D*1.06)}
 aller(c);return true}
return{V,E,taille,avance,aller,libre,cadrer,tient,quandTape:f=>surTape=f,tout:()=>({x:0,y:l>h?190:60,D:DTOUT,pit:1}),quandGeste:f=>surGeste=f}}
