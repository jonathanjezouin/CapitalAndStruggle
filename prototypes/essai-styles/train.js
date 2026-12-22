/* Le petit train : une boucle de voie ferrée qui traverse six tuiles, avec gare, ponts, tunnel et passages à niveau. */
function PetitTrain(cv){
const X=Voxels(cv),K=X.kit,{T,sc,cam,mat,monde,Buf,Mod,jit,gri,sol,rd}=K;rd.shadowMap.autoUpdate=true;
/* ---------- les tuiles ---------- */
S={tiles:[]};const TU={'0,0':[7,'hab',6],'1,0':[7,'hab',1],'0,1':[6,'hab',1],'-1,1':[6,'hab',1],'-1,0':[6,'champ',0],'0,-1':[9,'bois',0],'1,-1':[27,'bois',0]};
for(let r=-2;r<=2;r++)for(let q=-2;q<=2;q++)if(Math.abs(q+r)<=2){const u=TU[key(q,r)];S.tiles.push({q,r,h:u?u[0]:7,type:u?u[1]:'champ',pops:0,links:[],houses:[],n:0})}
index();setLink(at(0,0),0,2);setLink(at(1,0),0,2);setLink(at(0,0),2,2);
/* ---------- la voie : une boucle fermée, à altitude constante ---------- */
const HV=8,ray=a=>93+4*Math.sin(2*a+1)+2*Math.sin(3*a),N=1440,VO=[];let LG=0;
for(let i=0;i<=N;i++){const a=i/N*2*PI,x=Math.cos(a)*ray(a),y=Math.sin(a)*ray(a);if(i)LG+=Math.hypot(x-VO[i-1].x,y-VO[i-1].y);VO.push({x,y,s:LG,a})}
const pos=s=>{s=((s%LG)+LG)%LG;let a=0,b=N;while(b-a>1){const m=a+b>>1;VO[m].s<=s?a=m:b=m}const p=VO[a],q=VO[b],f=(s-p.s)/(q.s-p.s);return[p.x+(q.x-p.x)*f,p.y+(q.y-p.y)*f]},dirV=s=>{const p=pos(s-.6),q=pos(s+.6);return Math.atan2(q[1]-p[1],q[0]-p[0])},angS=d=>VO[Math.round(((d%360)+360)%360/360*N)].s;
const dV=(x,y)=>Math.abs(Math.hypot(x,y)-ray(Math.atan2(y,x)));
/* ---------- la rivière ---------- */
const RI=[];{const C=[[175,212],[140,204],[95,192],[66,168],[92,143],[140,131],[175,128]].map(([r,d])=>[Math.cos(d*PI/180)*r,Math.sin(d*PI/180)*r]);for(let i=1;i<C.length-2;i++)for(let j=0;j<24;j++){const u=j/24,f=k=>{const[a,b,c,d]=[C[i-1][k],C[i][k],C[i+1][k],C[i+2][k]];return.5*(2*b+(c-a)*u+(2*a-5*b+4*c-d)*u*u+(3*b-a-3*c+d)*u*u*u)};RI.push([f(0),f(1)])}for(const[a,b]of[[C[0],C[1]],[C[5],C[6]]])for(let j=0;j<=12;j++)RI.push([a[0]+(b[0]-a[0])*j/12,a[1]+(b[1]-a[1])*j/12])}
const dR=(x,y)=>{let m=1e9;for(const p of RI){const d=(p[0]-x)**2+(p[1]-y)**2;if(d<m)m=d}return Math.sqrt(m)};
/* ---------- la gare et son chemin ---------- */
const GA=angS(50),GB=angS(88),GM=(GA+GB)/2,dedans=(s,o)=>{const p=pos(s),a=dirV(s);return[p[0]-Math.sin(a)*o,p[1]+Math.cos(a)*o,a]};// o>0 : vers le centre
const [gx,gy,ga]=dedans(GM,13.5),J0=node(at(0,0)),colline=at(1,-1);
const surChemin=(x,y)=>{const bx=gx*.86,by=gy*.86,dx=bx-J0[0],dy=by-J0[1],u=Math.max(0,Math.min(1,((x-J0[0])*dx+(y-J0[1])*dy)/(dx*dx+dy*dy)));return Math.hypot(x-J0[0]-dx*u,y-J0[1]-dy*u)<3.2};
const mod={net:(x,y)=>dV(x,y)<11,case(x,y,h,c,t,route){if(t===colline)return[h,c];const d=dV(x,y),e=dR(x,y),g=H(Math.floor(x),Math.floor(y),51);
 if(e<9.5){if(e<5.8)return[2,gri(lisse(x/5,y/3,4)>.62?[142,196,206]:[84,152,178],.94+g*.12)];const k=(e-5.8)/3.7;return[2.5+(h-2.5)*k,k<.45?[206,190,146]:c]}
 if(d<3.4)return[HV,route?c:gri(g<.5?[150,142,130]:[126,118,108],.92+g*.16)];
 if(d<8){const k=(d-3.4)/4.6;return[HV+(h-HV)*k,route?c:[122,148,70]]}
 return[h,!route&&surChemin(x,y)?[190,176,146]:c]}};
{for(const[k,u]of Object.entries(TU)){const t=M.get(k);while(t.type==='hab'&&t.pops<u[2]){t.pops++;clear(t);grow(t)}}
 for(const t of S.tiles)t.houses=t.houses.filter(h=>dV(h.x,h.y)>h.w/2+9&&dR(h.x,h.y)>h.w/2+10&&Math.hypot(h.x-gx,h.y-gy)>17&&!corners(h).concat([[h.x,h.y]]).some(p=>surChemin(...p)))}
/* ---------- le décor fixe ---------- */
const B=new Buf(160000);K.terrain(B,mod);for(const k of VUES)M.get(k).houses.forEach(h=>K.maison(B,h));
K.maison(B,{x:gx,y:gy,a:ga,w:24,d:9,f:2,s:.33,e:9},{mur:[214,164,112],toit:[84,112,108],fl:5,pas:4,lg:2,hf:3});
{const m=new Mod(6,16,6);for(let y=0;y<16;y++)for(let x=0;x<6;x++)for(let z=0;z<6;z++){const b=x===0||z===0||x===5||z===5;if(y<13&&b){const f=x===0||x===5?z:x;m.set(x,y,z,y>8&&y<12&&(f===2||f===3)?[250,244,220]:jit([214,164,112],x+z,y,4))}else if(y>=13&&Math.max(Math.abs(x-2.5),Math.abs(z-2.5))<=16-y)m.set(x,y,z,[84,112,108])}const[x,y,a]=dedans(GM+15,13.5);m.poser(B,.75,x,sol(x,y),y,a)}
/* portes du tunnel, là où la voie coupe la falaise */
const TA=angS(270),TB=angS(330);for(const[s,g]of[[TA,-1],[TB,1]]){const m=new Mod(4,17,18);for(let x=0;x<4;x++)for(let y=0;y<17;y++)for(let z=0;z<18;z++){const c=Math.abs(z-8.5),tr=y<8?c<5:Math.hypot(c,y-8)<5,arc=y<8?c<6.4:Math.hypot(c,y-8)<6.4;if(tr){if(x===0)m.set(x,y,z,[17,15,18])}else m.set(x,y,z,y>14&&(z>>1)%2&&y===16?undefined:jit(arc?[206,190,158]:[160,148,130],z+x,y,7))}const p=pos(s+g*2.1),a=dirV(s)+(g<0?PI:0);m.poser(B,.75,p[0],HV-.4,p[1],a)}
const sm=new T.Mesh(B.geo(),mat);sm.castShadow=sm.receiveShadow=true;monde.add(sm);
const Q=new T.Quaternion(),UP=new T.Vector3(0,1,0),m4=new T.Matrix4(),vp=new T.Vector3(),vs=new T.Vector3();
const PT=[TA,TB].map(pos),AR=arbres().filter(a=>{const t=tuile(a.x,a.y);return sol(a.x,a.y)>0&&(t===colline||PT.every(p=>Math.hypot(a.x-p[0],a.y-p[1])>24))&&(t===colline||dV(a.x,a.y)>9)&&dR(a.x,a.y)>8&&Math.hypot(a.x-gx,a.y-gy)>19&&!surChemin(a.x,a.y)});
K.ARB.forEach((G,k)=>{const L=AR.filter(a=>a.v===k);if(!L.length)return;const I=new T.InstancedMesh(G,mat,L.length);L.forEach((a,i)=>{Q.setFromAxisAngle(UP,H(a.x*9,a.y*9)*6);vp.set(a.x,sol(a.x,a.y),a.y);vs.setScalar(a.r/(k===3?1.9:3));I.setMatrixAt(i,m4.compose(vp,Q,vs))});I.castShadow=I.receiveShadow=true;I.frustumCulled=false;monde.add(I)});
/* petites boîtes : rails, traverses, ponts, quai, voyageurs */
const BX=[],bx=(x,y,z,l,h,p,a,c)=>BX.push([x,y,z,l,h,p,a,c]),le=(s,o,y,l,h,p,c)=>{const q=dedans(s,o);bx(q[0],y,q[1],l,h,p,q[2],c)};
for(let s=0;s<LG;s+=1.25){if(s>TA+2&&s<TB-2)continue;le(s,0,HV+.12,.55,.25,4.2,gri([112,78,52],.85+.3*H(s*9,1)));for(const o of[-1.35,1.35])le(s,o,HV+.42,1.32,.34,.26,[186,190,196])}
{let deb=null;for(let s=0;s<=LG+1;s+=.5){const p=pos(s),i=dR(...p)<11.5;if(i&&deb===null)deb=s;if(!i&&deb!==null){const L=s-deb;for(let u=0;u<L;u+=.75){const w=L/2,v=((u%w)/w*2-1)/.8,b=Math.abs(v)<1?2.4+4*Math.sqrt(1-v*v):.5,y=Math.round(b*2)/2,k=.92+.16*H(u*8,s);le(deb+u,0,(HV-.05+y)/2,.78,HV-.05-y,7.4,gri([188,170,138],k));for(const o of[-3.6,3.6])le(deb+u,o,HV+.6,.78,1.3,.6,gri([204,188,156],k))}deb=null}}}
for(let s=GA;s<GB;s+=1){le(s,4.7,HV+.35,1.03,1.3,4,gri([196,186,164],.94+.12*H(s*7,2)));le(s,2.75,HV+1.03,1.03,.1,.35,[246,240,220])}
const COA=[[63,74,92],[150,60,46],[96,96,58],[176,140,80],[86,62,110],[60,120,120]];
for(let i=0;i<15;i++){const s=GA+3+H(i,61)*(GB-GA-6),o=4+H(i,62)*2.4,k=i%4===3?.72:1.2,y=HV+1,c=COA[i%6];le(s,o,y+.45*k,.4*k,.9*k,.5*k,[52,48,52]);le(s,o,y+1.25*k,.5*k,.85*k,.75*k,c);le(s,o,y+1.86*k,.42*k,.42*k,.42*k,[222,176,142]);le(s,o,y+2.16*k,.55*k,.2*k,.55*k,k<1?[196,60,44]:[44,40,42])}
for(let s=GA+4;s<GB;s+=11){le(s,6.4,HV+3.2,.25,4.6,.25,[44,58,56]);le(s,6.4,HV+5.7,.8,.8,.8,[255,226,150])}
/* passages à niveau */
const PN=[];for(const t of[at(1,0),at(-1,1)]){let b=1e9,sp;for(const r of geo(t).road)for(const z of r.p){const d=dV(z[0],z[1]);if(d<b){b=d;sp=VO[Math.round((Math.atan2(z[1],z[0])/(2*PI)+1)%1*N)].s}}for(const o of[-6,6]){const q=dedans(sp-5.5*Math.sign(o),o),G=new T.Group(),P=new T.Group();G.position.set(q[0],HV+1.4,q[1]);G.rotation.y=-q[2]+(o<0?PI:0);for(let i=0;i<9;i++){const e=new T.Mesh(K.boite,new T.MeshLambertMaterial({color:i%2?'#f6f1e4':'#cf3527'}));e.scale.set(1.15,.42,.42);e.position.set(.6+i*1.15,0,0);e.castShadow=true;P.add(e)}G.add(P);sc.add(G);PN.push({s:sp,P});bx(q[0],HV+.4,q[1],.9,2.6,.9,q[2],[246,241,228])}}
{const I=new T.InstancedMesh(K.boite,new T.MeshLambertMaterial(),BX.length),c=new T.Color();BX.forEach((b,i)=>{Q.setFromAxisAngle(UP,-b[6]);vp.set(b[0],b[1],b[2]);vs.set(b[3],b[4],b[5]);I.setMatrixAt(i,m4.compose(vp,Q,vs));I.setColorAt(i,c.setRGB(...b[7].map(v=>v/255),T.SRGBColorSpace))});I.castShadow=I.receiveShadow=true;I.frustumCulled=false;monde.add(I)}
K.passants(passants().filter(p=>p.P.every(z=>dV(z[0],z[1])>9)));
/* ---------- le matériel roulant, en voxels de 50 cm ---------- */
const VX=.5,VERT=[40,112,76],ROUGE=[190,48,38],NOIR=[42,42,48],OR=[232,184,72],CREME=[246,232,196],LONG=[];
const roue=(n,c)=>{const m=new Mod(n,n,1),o=(n-1)/2;for(let x=0;x<n;x++)for(let y=0;y<n;y++){const d=Math.hypot(x-o,y-o);if(d<=o+.25&&(d>o-.9||d<1||x===o||y===o))m.set(x,y,0,d>o-.9?NOIR:c)}const b=new Buf(64);m.poser(b,VX,0,-n*VX/2,0);return b.geo()},R7=roue(7,ROUGE),R4=roue(5,ROUGE),R5=roue(5,[90,70,54]);
function wagon(L,Hh,f,roues,g=1){const W=9,m=new Mod(L,Hh,W);f(m,L,W);const b=new Buf(),G=new T.Group(),k=new T.Mesh((m.poser(b,VX,0,.9,0),b.geo()),mat);k.castShadow=k.receiveShadow=true;G.add(k);G.roues=[];for(const[x,geo,n]of roues)for(const z of[-1,1]){const r=new T.Mesh(geo,mat);r.position.set(x,n*VX/2,z*1.75);r.castShadow=true;r.material=mat;G.add(r);G.roues.push([r,n*VX/2])}G.L=L*VX+g;sc.add(G);LONG.push(G);return G}
const chassis=(m,L,W,c=NOIR)=>{for(let x=0;x<L;x++)for(let z=1;z<W-1;z++)for(let y=0;y<2;y++)m.set(x,y,z,c)};
const loco=wagon(25,17,(m,L,W)=>{chassis(m,L,W,[122,34,30]);for(let x=8;x<24;x++)for(let y=1;y<10;y++)for(let z=0;z<W;z++){const d=Math.hypot(y-5.4,z-4);if(d<=3.35)m.set(x,y,z,x>=20?(x===23&&d<1.2?OR:NOIR):x===11||x===16?OR:jit(VERT,x+z,y,3,.08))}
 for(let y=8;y<15;y++)for(let x=19;x<24;x++)for(let z=2;z<7;z++){const d=Math.hypot(x-21,z-4);if(d<=(y>12?2.3:1.2)&&!(y===14&&d<1))m.set(x,y,z,y===13?OR:NOIR)}
 for(let y=8;y<12;y++)for(let x=12;x<16;x++)for(let z=2;z<7;z++)if(Math.hypot(x-13.5,z-4)<=(y>10?1:1.8))m.set(x,y,z,OR);
 for(let y=2;y<12;y++)for(let x=0;x<8;x++)for(let z=0;z<W;z++){const b=z===0||z===W-1||x===7;if(!b)continue;const vit=y>=7&&y<=9&&((x>=2&&x<=5&&x!==7)||(x===7&&(z===2||z===6)));if(vit){if(x===7)m.set(x,y,z,[190,222,230])}else m.set(x,y,z,y===6?OR:jit(VERT,x+z,y,5,.08))}
 for(let x=0;x<10;x++)for(let z=0;z<W;z++)if(x<9)m.set(x,12,z,z===0||z===W-1?NOIR:[64,62,70]);
 for(const z of[1,7])for(const y of[0,1])m.set(24,y,z,[214,210,200]);for(let z=1;z<8;z++)m.set(24,2,z,ROUGE);m.set(24,3,4,[255,240,190]);
 for(let y=2;y<9;y++)for(const x of[3,4])for(const z of[3,4])m.set(x,y,z,y<5?[50,60,96]:y<7?[70,96,150]:y<8?[222,176,142]:[40,40,60])},[[-3.4,R7,7],[.4,R7,7],[4.4,R4,5]]);
const bielles=[-1,1].map(z=>{const b=new T.Mesh(K.boite,new T.MeshLambertMaterial({color:'#d9dce0'}));b.scale.set(4.6,.35,.2);b.userData.z=z;b.castShadow=true;loco.add(b);return b});
wagon(12,9,(m,L,W)=>{chassis(m,L,W,[122,34,30]);for(let x=0;x<L;x++)for(let z=0;z<W;z++)for(let y=2;y<9;y++){const b=x===0||z===0||x===L-1||z===W-1;if(y<7&&b)m.set(x,y,z,y===6?OR:jit(VERT,x+z,y,6,.08));else if(!b&&y<6+Math.floor(H(x,z,3)*3))m.set(x,y,z,gri([54,52,58],.7+H(x,z,y)*.7))}},[[-1.7,R5,5],[1.7,R5,5]]);
const voiture=c=>wagon(24,13,(m,L,W)=>{chassis(m,L,W);for(let x=0;x<L;x++)for(let z=0;z<W;z++)for(let y=2;y<11;y++){if(x&&z&&x<L-1&&z<W-1)continue;const f=z===0||z===W-1,p=x%8,vit=f?y>=6&&y<=8&&(p===2||p===3||p===5||p===6):y>=6&&y<=8&&(z===3||z===5),porte=f&&p===0&&x;m.set(x,y,z,vit?(H(x>>1,z,c[0])<.45?[255,222,150]:[70,92,112]):porte?gri(c,.72):y>=5&&y<10?CREME:y===10?OR:jit(c,x+z,y,8,.07))}
 for(let x=0;x<L;x++)for(let z=0;z<W;z++){m.set(x,11,z,[96,92,96]);if(z>1&&z<W-2)m.set(x,12,z,[116,112,114])}},[[-4,R5,5],[-1.4,R5,5],[1.4,R5,5],[4,R5,5]]);
voiture(ROUGE);voiture([44,92,150]);voiture([216,150,40]);
wagon(18,9,(m,L,W)=>{chassis(m,L,W);for(let x=0;x<L;x++)for(const[y,z]of[[2,1],[2,4],[2,7],[4,2],[4,6],[6,4]])for(const a of[0,1])for(const b of[0,1])m.set(x,y+a,Math.min(8,z+b),x===0||x===L-1?[226,190,136]:jit([134,92,58],x,y+z+a,9,.25));for(const x of[4,13])for(let y=2;y<9;y++)for(const z of[0,8])m.set(x,y,z,NOIR)},[[-2.8,R5,5],[2.8,R5,5]]);
wagon(13,13,(m,L,W)=>{chassis(m,L,W);for(let x=0;x<L;x++)for(let z=0;z<W;z++)for(let y=2;y<10;y++){if(x<2||x>L-2){if(x===0&&y<5)m.set(x,y,z,NOIR);continue}if(x>2&&z&&x<L-2&&z<W-1)continue;m.set(x,y,z,y>=6&&y<=7&&(x===5||x===8||x===2&&(z===2||z===6))?[255,222,150]:jit([176,52,40],x,y,10,.1))}for(let x=0;x<L;x++)for(let z=0;z<W;z++)m.set(x,10,z,[74,70,76]);for(let x=5;x<9;x++)for(let z=2;z<7;z++){m.set(x,11,z,[176,52,40]);m.set(x,12,z,[74,70,76])}m.set(0,4,4,[255,70,50])},[[-1.9,R5,5],[1.9,R5,5]]);
/* ---------- vapeur ---------- */
const NF=90,FU=[],fu=new T.InstancedMesh(K.boite,new T.MeshLambertMaterial({color:'#f4f0ea',emissive:'#6b675f'}),NF);fu.frustumCulled=false;sc.add(fu);let iF=0,crach=0;
const bouffee=(x,y,z,k,vx,vz)=>{FU[iF++%NF]={x,y,z,k,vx,vz,t:0,r:H(iF,3)*6}};
let sT=GM+22,vit=0,cible=1,allure=1,tm=0,siffle=0,surTour=null;
const enTunnel=s=>{s=((s%LG)+LG)%LG;return s>TA-1&&s<TB+1};
function avance(dt){tm+=dt;const vm=cible*[0,9,17,28][allure];vit+=(vm-vit)*Math.min(1,dt*.9);if(vit<.05&&!cible)vit=0;sT+=vit*dt;let s=sT;const L0=loco.L/2;
 LONG.forEach((G,i)=>{if(i)s-=LONG[i-1].L/2+G.L/2;const e=G.L*.3,a=pos(s+e),b=pos(s-e);G.position.set((a[0]+b[0])/2,HV+.58,(a[1]+b[1])/2);G.rotation.y=-Math.atan2(a[1]-b[1],a[0]-b[0]);G.s=s;G.visible=!(((s%LG)+LG)%LG>TA+7&&((s%LG)+LG)%LG<TB-7);for(const[r,n]of G.roues)r.rotation.z=-sT/n;});
 bielles.forEach(b=>{const w=-sT/1.75+(b.userData.z>0?PI/2:0);b.position.set(-1.5+Math.cos(w)*.95,1.75+Math.sin(w)*.95,b.userData.z*2.2)});
 const q=Math.floor(sT/2.75);if(vit>.3&&q!==crach){crach=q;surTour?.();if(!enTunnel(sT+4)){const p=pos(sT+4.2);bouffee(p[0],HV+9,p[1],1,Math.cos(dirV(sT))*vit*.25,Math.sin(dirV(sT))*vit*.25)}}
 if(siffle>0){siffle-=dt;const p=pos(sT+.5);if(H(Math.floor(tm*60),8)<.6&&!enTunnel(sT))bouffee(p[0],HV+7.5,p[1],.6,(H(iF,1)-.5)*5,(H(iF,2)-.5)*5)}
 let n=0;for(const f of FU){f.t+=dt;const u=f.t/3.4;if(u>=1)continue;const k=f.k*(1+u*3.6)*(1-u**4);vp.set(f.x+f.vx*f.t+2.2*u,f.y+11*u-3*u*u,f.z+f.vz*f.t);Q.setFromAxisAngle(UP,f.r+u);fu.setMatrixAt(n++,m4.compose(vp,Q,vs.setScalar(Math.max(.01,k))))}fu.count=n;fu.instanceMatrix.needsUpdate=true;
 const LT=LONG.reduce((a,g)=>a+g.L,0);for(const p of PN){const av=((p.s-sT)%LG+LG)%LG,ap=((sT-p.s)%LG+LG)%LG,f=av<62||ap<LT+4;p.P.rotation.z+=((f?0:1.35)-p.P.rotation.z)*Math.min(1,dt*2.2)}
 K.bouge(tm)}
/* ---------- caméra libre ---------- */
const V={mode:'tout',x:0,y:14,yaw:-.3,pit:.64,D:570};let noir=0,cx=0,cy=0,cz=8;
function rendre(w,h,dt){const large=Math.min(1,w/h/1.25);let tx=V.x,tz=V.y,ty=8,D=V.D/large,yaw=V.yaw,pit=V.pit;noir=0;
 if(V.mode==='bord'){const p=pos(sT-13),a=pos(sT+26),c=dirV(sT);cam.fov=58;cam.position.set(p[0]+Math.sin(c)*2.2,HV+12.5,p[1]-Math.cos(c)*2.2);cam.lookAt(a[0],HV+2,a[1]);noir=[-13,-6,0].some(k=>enTunnel(sT+k))?1:0;cx=NaN}
 else{cam.fov=24;if(V.mode==='suivre'){const p=pos(sT-22);tx=p[0];tz=p[1];ty=HV+2;D=V.D*.36/large}const k=isNaN(cx)?1:Math.min(1,dt*5);cx=isNaN(cx)?tx:cx+(tx-cx)*k;cz=isNaN(cz)?ty:cz+(ty-cz)*k;cy=isNaN(cy)?tz:cy+(tz-cy)*k;V.d=V.d?V.d+(D-V.d)*Math.min(1,dt*5):D;cam.position.set(cx+Math.sin(yaw)*Math.cos(pit)*V.d,cz+Math.sin(pit)*V.d,cy+Math.cos(yaw)*Math.cos(pit)*V.d);cam.lookAt(cx,cz,cy)}
 cam.near=V.mode==='bord'?.5:10;cam.updateProjectionMatrix();rd.render(sc,cam);return noir}
return{V,avance,rendre,taille:X.taille,siffler(){siffle=1.1},set marche(b){cible=b?1:0},set allure(a){allure=a},set surTour(f){surTour=f},aller:s=>sT=s,LG,TA,TB,GM,PN,LONG,get s(){return sT},get v(){return vit}}}
