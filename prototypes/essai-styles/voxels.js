/* Rendu voxel : tout est fabriqué par le code, aucun modèle ni image. */
function Voxels(cv){
const T=THREE,rd=new T.WebGLRenderer({canvas:cv,antialias:true}),sc=new T.Scene(),cam=new T.PerspectiveCamera(24,1,20,4000);
rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;rd.shadowMap.autoUpdate=false;rd.toneMapping=T.ACESFilmicToneMapping;rd.toneMappingExposure=1.12;
sc.background=new T.Color('#d9d3bf');
sc.add(new T.HemisphereLight('#dfe9ff','#a98f66',1.7));
const sun=new T.DirectionalLight('#ffe7bd',3.4);sun.position.set(-190,230,120);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096);Object.assign(sun.shadow.camera,{left:-215,right:215,top:190,bottom:-190,near:20,far:620});sun.shadow.bias=-.0006;sun.shadow.normalBias=.35;sc.add(sun);
const mat=new T.MeshLambertMaterial({vertexColors:true});mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=pow(vColor.rgb,vec3(2.2));')};
const monde=new T.Group();sc.add(monde);
/* tampon de faces */
class Buf{constructor(n=4096){this.n=0;this.p=new Float32Array(n*12);this.m=new Int8Array(n*12);this.c=new Uint8Array(n*12)}
 quad(P,nx,ny,nz,col,ao){if((this.n+1)*12>this.p.length)for(const k of['p','m','c']){const a=new this[k].constructor(this[k].length*2);a.set(this[k]);this[k]=a}
  let o=this.n++*12;const f=ao&&ao[0]+ao[2]<ao[1]+ao[3]?1:0;for(let j=0;j<4;j++){const i=(j+f)%4,q=P[i],k=ao?ao[i]:1;this.p[o]=q[0];this.p[o+1]=q[1];this.p[o+2]=q[2];this.m[o]=nx*127;this.m[o+1]=ny*127;this.m[o+2]=nz*127;this.c[o]=Math.min(255,col[0]*k);this.c[o+1]=Math.min(255,col[1]*k);this.c[o+2]=Math.min(255,col[2]*k);o+=3}}
 geo(){const g=new T.BufferGeometry(),n=this.n,ix=new Uint32Array(n*6);for(let i=0;i<n;i++)ix.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);g.setAttribute('position',new T.BufferAttribute(this.p.slice(0,n*12),3));g.setAttribute('normal',new T.BufferAttribute(this.m.slice(0,n*12),3,true));g.setAttribute('color',new T.BufferAttribute(this.c.slice(0,n*12),3,true));g.setIndex(new T.BufferAttribute(ix,1));return g}}
const gri=(c,k)=>[c[0]*k,c[1]*k,c[2]*k],AO=[.5,.7,.86,1];
/* un petit modèle : boîte de voxels, posée et tournée */
class Mod{constructor(x,y,z){this.d=[x,y,z];this.v=new Array(x*y*z)}
 set(x,y,z,c){const d=this.d;if(x>=0&&y>=0&&z>=0&&x<d[0]&&y<d[1]&&z<d[2])this.v[x+d[0]*(y+d[1]*z)]=c}
 get(x,y,z){const d=this.d;return x>=0&&y>=0&&z>=0&&x<d[0]&&y<d[1]&&z<d[2]?this.v[x+d[0]*(y+d[1]*z)]:undefined}
 poser(B,s,ox,oy,oz,a=0){const D=this.d,c=Math.cos(a),n=Math.sin(a),W=q=>{const x=(q[0]-D[0]/2)*s,z=(q[2]-D[2]/2)*s;return[ox+c*x-n*z,oy+q[1]*s,oz+n*x+c*z]};const p=[0,0,0];
  for(p[2]=0;p[2]<D[2];p[2]++)for(p[1]=0;p[1]<D[1];p[1]++)for(p[0]=0;p[0]<D[0];p[0]++){const col=this.get(...p);if(!col)continue;for(let d=0;d<3;d++)for(const g of[-1,1]){const e=p.slice();e[d]+=g;if(this.get(...e)||(d===1&&g<0))continue;const u=(d+1)%3,v=(d+2)%3,P=[],A=[];
   for(const[i,j]of[[0,0],[1,0],[1,1],[0,1]]){const q=p.slice();if(g>0)q[d]++;q[u]+=i;q[v]+=j;P.push(W(q));const s1=e.slice(),s2=e.slice(),s3=e.slice();s1[u]+=i*2-1;s2[v]+=j*2-1;s3[u]+=i*2-1;s3[v]+=j*2-1;const x=!!this.get(...s1),y=!!this.get(...s2),z=!!this.get(...s3);A.push(AO[x&&y?0:3-x-y-z])}
   if(g<0){P.reverse();A.reverse()}const N=[0,0,0];N[d]=g;B.quad(P,c*N[0]-n*N[2],N[1],n*N[0]+c*N[2],col,A)}}}}
/* ---------- sol ---------- */
const X0=-165,Y0=-150,NX=330,NY=300,HB=-9;let HT;
const sol=(x,y)=>{const i=Math.round(x-X0-.5),j=Math.round(y-Y0-.5);return HT[Math.max(0,Math.min(NX-1,i))+NX*Math.max(0,Math.min(NY-1,j))]};
const ROCHE=[[150,136,114],[132,120,102],[160,147,124],[120,110,96]],TERRE=[[134,100,68],[120,88,60],[146,112,78]];
/* mod : retouche facultative de chaque case (voie ferrée, rivière) ; mod.net : cases où la limite de tuile reste nette */
function terrain(B,mod){HT=new Float32Array(NX*NY).fill(-99);const C=new Array(NX*NY),RT=new Int8Array(NX*NY),RH=new Float32Array(NX*NY);
 const peint=(t,r,w,k,cond)=>{for(let j=1;j<r.p.length;j++){const a=r.p[j-1],b=r.p[j],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.7));for(let e=0;e<=n;e++){const z=[a[0]+(b[0]-a[0])*e/n,a[1]+(b[1]-a[1])*e/n,a[2]+(b[2]-a[2])*e/n],h=rz(t,r,z);for(let y=Math.floor(z[1]-w-Y0);y<=z[1]+w-Y0;y++)for(let x=Math.floor(z[0]-w-X0);x<=z[0]+w-X0;x++){if(x<0||y<0||x>=NX||y>=NY||Math.hypot(x+.5+X0-z[0],y+.5+Y0-z[1])>w)continue;const i=x+NX*y;if(k>=RT[i]||RT[i]===0){RT[i]=k;RH[i]=h}}}}};
 for(const k of VUES){const t=M.get(k);geo(t).road.forEach((r,i)=>{const c=t.links[i].c;if(c>1)peint(t,r,CL[c].w/2+2,1)})}
 for(const k of VUES){const t=M.get(k);geo(t).road.forEach((r,i)=>{const c=t.links[i].c;peint(t,r,CL[c].w/2,2+c);if(i>1)peint(t,{...r,p:r.p.slice(-2)},CL[c].w/2+1.5,2+c)})}
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const x=i+X0+.5,y=j+Y0+.5,F=mod?.net(x,y)?0:7,t=tuile(x+(lisse(x/9,y/9,5)-.5)*F,y+(lisse(x/9,y/9,6)-.5)*F);if(!t||!VUES.includes(key(t.q,t.r)))continue;const n=i+NX*j,g=H(i,j,51),L=lisse(x/13,y/13,8);let c,h=zAt(t,x,y);
  if(RT[n]){h=RH[n];const k=RT[n]-2;c=k<0?[[204,196,176],[126,142,78]][lit(t)?0:1]:k===3?((i+j)%2?[134,130,124]:[148,144,137]):k===2?[190,178,150]:[180,152,108]}
  else if(t.type==='champ'){const a=H(id(t),22)*PI,u=Math.floor((x*Math.sin(a)+y*Math.cos(a))/2);c=H(id(t),21)<.5?(u%2?[206,178,88]:[186,156,72]):(u%2?[138,164,72]:[112,138,60])}
  else if(t.type==='bois')c=L>.55?[96,120,58]:[82,106,52];
  else{const d=t.type==='travail'?.8:Math.min(.85,(t.pops-1.5)/8);c=lisse(x/6,y/6,9)*.6+L*.4<d?[178,158,124]:L>.55?[134,164,76]:[120,150,68]}
  if(mod)[h,c]=mod.case(x,y,h,c,t,RT[n]>0);h=Math.round(h*2)/2;HT[n]=h;C[n]=gri(c,.94+g*.12)}
 const ht=(i,j)=>i<0||j<0||i>=NX||j>=NY||HT[i+NX*j]<-90?HB:HT[i+NX*j];
 for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const n=i+NX*j,h=HT[n];if(h<-90)continue;const x=i+X0,y=j+Y0,up=(a,b)=>ht(i+a,j+b)>h?1:0,ao=(a,b)=>AO[3-Math.min(3,up(a,0)+up(0,b)+up(a,b))];
  B.quad([[x,h,y],[x,h,y+1],[x+1,h,y+1],[x+1,h,y]],0,1,0,C[n],[ao(-1,-1),ao(-1,1),ao(1,1),ao(1,-1)]);
  for(const[a,b,P]of[[1,0,[[1,1],[1,0]]],[-1,0,[[0,0],[0,1]]],[0,1,[[0,1],[1,1]]],[0,-1,[[1,0],[0,0]]]]){let l=ht(i+a,j+b);if(l>=h)continue;const bord=l===HB;for(let z=l;z<h;){const w=Math.min(h,z+1),e=h-z<=1?gri(C[n],.82):gri((bord&&z<h-6||bord&&h<12?TERRE:ROCHE)[Math.floor(H(Math.floor((x+y)/2),Math.floor(z),7)*(bord?3:4))],.95+.12*H(i,j,z*2)),q=P;B.quad([[x+q[0][0],z,y+q[0][1]],[x+q[1][0],z,y+q[1][1]],[x+q[1][0],w,y+q[1][1]],[x+q[0][0],w,y+q[0][1]]],a,0,b,e);z=w}}}}
/* ---------- maisons ---------- */
const V=.75,jit=(c,a,b,d,k=.13)=>gri(c,1-k/2+k*H(a*7+d,b*13+d,d));
function maison(B,h,o={}){const{mur,toit}=o.mur?o:aspect(h),z=corners(h).map(p=>sol(...p)),z0=Math.min(...z),so=Math.round((Math.max(...z)-z0)/V)+1,nx=Math.max(7,Math.round(h.w/V)),nz=Math.max(7,Math.round(h.d/V)),fl=o.fl||4,H1=so+h.f*fl,rh=Math.ceil((nz+2)/2),m=new Mod(nx+2,H1+rh+4,nz+2),sd=Math.floor(h.s*9999);
 const pas=o.pas||3,fen=(u,n)=>{const g=n-2,k=Math.max(1,Math.floor((g+1)/pas)),m0=Math.floor((g-(k*pas-(pas-1)))/2)+1;const q=u-m0;return q>=0&&q<k*pas-(pas-1)+(o.lg||1)-1&&q%pas<(o.lg||1)};
 for(let y=0;y<H1;y++)for(let x=0;x<nx;x++)for(let q=0;q<nz;q++){const ex=x===0||x===nx-1,ez=q===0||q===nz-1;if(!ex&&!ez)continue;let c;if(y<so)c=jit([150,142,128],x+q,y,sd);else{const f=(y-so)%fl,et=Math.floor((y-so)/fl),u=ez?x:q,n=ez?nx:nz,porte=et===0&&ez&&Math.abs(x-Math.floor(nx/2))<1&&f<3;
   if(porte)c=[[70,92,84],[112,58,44],[64,70,92]][sd%3];else if(f>=1&&f<=(o.hf||2)&&fen(u,n)&&!(et===0&&ez&&Math.abs(x-Math.floor(nx/2))<2&&!o.pas))c=H(sd,x*31+q,y>>2)<.16?[250,214,132]:[62,76,92];else if(f===0&&et>0&&o.pas)c=jit([200,170,136],x+q,y,sd);else c=jit(mur,x+q,y,sd)}m.set(x+1,y,q+1,c)}
 for(let k=0;k<rh;k++)for(let q=k;q<nz+2-k;q++)for(let x=0;x<nx+2;x++){const b=q===k||q===nz+1-k||(k===rh-1),pig=x===1||x===nx;if(b)m.set(x,H1+k,q,jit(gri(toit,k===rh-1?.86:(k%2?1:.93)),x,k*2+(q>nz/2),sd,.2));else if(pig)m.set(x,H1+k,q,jit(mur,q,H1+k,sd))}
 if(!o.pas)for(const x of h.w>9?[2,nx-1]:[2])for(let y=0;y<rh+3;y++)for(const q of[Math.floor(nz/2),Math.floor(nz/2)+1])m.set(x,H1+y,q,y===rh+2?[88,72,66]:jit([166,98,76],q,y,sd));
 m.poser(B,V,h.x,z0-V*.5,h.y,h.a)}
function cheminee(B,u){const z=sol(u.cx,u.cy),n=46,m=new Mod(7,n,7);for(let y=0;y<n;y++){const r=y<5?3:y<26?2.4:1.9;for(let x=0;x<7;x++)for(let q=0;q<7;q++)if(Math.hypot(x-3,q-3)<=r+.1)m.set(x,y,q,y>n-4?[96,76,68]:jit([172,96,72],x+q,y,3,.18))}m.poser(B,V,u.cx,z,u.cy,u.a);return z+n*V}
/* ---------- arbres : quatre modèles, répétés ---------- */
const ARB=[0,1,2,3].map(k=>{const n=k===3?5:9,h=k===2?15:k===3?5:12,m=new Mod(n,h,n),c=(n-1)/2;const vert=[[92,128,58],[110,140,62],[60,96,62],[98,126,60]][k];for(let y=0;y<h;y++)for(let x=0;x<n;x++)for(let q=0;q<n;q++){const d=Math.hypot(x-c,q-c);if(k===2){if(y<3?d<.5:d<=(h-y)*.33+(y%3===0?.9:0))m.set(x,y,q,y<3?[96,70,50]:jit(vert,x*9+q,y,k,.24))}else if(k===3){if(d+Math.abs(y-1.5)*.6<2.4+H(x,q,y)*.6)m.set(x,y,q,jit(vert,x*9+q,y,k,.24))}else{if(y<4&&d<.5)m.set(x,y,q,[104,76,54]);if(Math.hypot(d,(y-7.3)*.95)<3.7+H(x*5+q,y,k)*.9)m.set(x,y,q,jit(gri(vert,.9+y*.015),x*9+q,y,k,.24))}}const B=new Buf();m.poser(B,.8,0,0,0);return B.geo()});
/* ---------- passants et fumée ---------- */
const boite=new T.BoxGeometry(1,1,1),MAX=2600,gens=new T.InstancedMesh(boite,new T.MeshLambertMaterial(),MAX),fum=new T.InstancedMesh(boite,new T.MeshLambertMaterial({color:'#b9b1a6'}),40);gens.frustumCulled=fum.frustumCulled=false;sc.add(gens,fum);
const COAT=['#3f4a5c','#7a3b2e','#5b5a3a','#8a7a5a','#4b3a4d'].map(c=>new T.Color(c)),cc=c=>new T.Color(c),PEAU=cc('#d8a886'),NOIR=cc('#2d2a2a'),BOIS=cc('#8a6238'),SAC=cc('#d9c79a'),CHEV=cc('#6a4630');
const HOM=[[0,.45,0,.42,.9,.5,NOIR],[0,1.25,0,.5,.85,.75,null],[0,1.85,0,.4,.42,.4,PEAU],[0,2.14,0,.52,.2,.52,NOIR]],CHA=[[2.4,1.5,0,2.2,1,.8,CHEV],[3.6,2.1,0,.8,.7,.5,CHEV],[1.6,.5,.25,.3,1,.3,CHEV],[3.2,.5,-.25,.3,1,.3,CHEV],[-.8,1.2,0,3,.5,1.9,BOIS],[-.8,1.8,0,2.4,.8,1.5,SAC],[-1.4,.6,1,1.2,1.2,.2,NOIR],[-1.4,.6,-1,1.2,1.2,.2,NOIR]];
const Q=new T.Quaternion(),UP=new T.Vector3(0,1,0),m4=new T.Matrix4(),vp=new T.Vector3(),vs=new T.Vector3();let PAS=[],feu=null;
function bouge(tm){let n=0;for(const p of PAS){const o=ou(p,tm),c=Math.cos(o.a),s=Math.sin(o.a),K=p.cart?1.15:1.25;Q.setFromAxisAngle(UP,-o.a);for(const b of p.cart?CHA:HOM){if(n>=MAX)break;vp.set(o.x+(c*b[0]-s*b[2])*K,o.z+.2+b[1]*K,o.y+(s*b[0]+c*b[2])*K);vs.set(b[3]*K,b[4]*K,b[5]*K);gens.setMatrixAt(n,m4.compose(vp,Q,vs));gens.setColorAt(n++,b[6]||COAT[p.c])}}
 gens.count=n;gens.instanceMatrix.needsUpdate=true;if(gens.instanceColor)gens.instanceColor.needsUpdate=true;
 fum.count=feu?18:0;Q.identity();if(feu)for(let i=0;i<18;i++){const u=(i/18+tm*.035)%1,k=Math.sin(PI*Math.min(1,u*1.05))*3.4+.3;vp.set(feu[0]+u*34+Math.sin(i*2.1)*2*u,feu[1]+u*24,feu[2]-u*9+Math.cos(i*1.7)*2*u);vs.setScalar(k);fum.setMatrixAt(i,m4.compose(vp,Q,vs))}fum.instanceMatrix.needsUpdate=true}
/* ---------- contour de tuile ---------- */
let trait=new T.Group();sc.add(trait);
function contour(sel,tout){trait.traverse(o=>o.geometry?.dispose());trait.clear();for(const k of VUES){if(k!==sel&&!tout)continue;const t=M.get(k),B=new Buf(64),P=[0,1,2,3,4,5].flatMap(d=>edgePts(t,d,false)),L=k===sel?.55:.3,col=k===sel?[190,58,28]:[255,252,240];P.forEach((p,i)=>{const q=P[(i+1)%P.length],dx=q[0]-p[0],dy=q[1]-p[1],l=Math.hypot(dx,dy);if(l<.01)return;const nx=-dy/l*L,ny=dx/l*L,za=p[2]+.7,zb=q[2]+.7;B.quad([[p[0]-nx,za,p[1]-ny],[p[0]+nx,za,p[1]+ny],[q[0]+nx,zb,q[1]+ny],[q[0]-nx,zb,q[1]-ny]],0,1,0,col)});trait.add(new T.Mesh(B.geo(),new T.MeshBasicMaterial({color:k===sel?'#d8401c':'#fffbe8',side:T.DoubleSide,toneMapped:false,depthTest:k!==sel})))}}
let faces=0;
return{kit:{T,rd,sc,cam,mat,monde,Buf,Mod,ARB,boite,maison,terrain,sol,jit,gri,bouge,passants:l=>PAS=l},construire(){monde.traverse(o=>{if(o.geometry&&!ARB.includes(o.geometry))o.geometry.dispose()});monde.clear();const B=new Buf(200000);terrain(B);feu=null;for(const k of VUES){const t=M.get(k);t.houses.forEach(h=>maison(B,h));if(t.type==='travail'){const u=usine(t);if(u){maison(B,u,{mur:[176,100,74],toit:TOIT.ardoise,fl:5,pas:4,lg:2,hf:3});feu=[u.cx,cheminee(B,u),u.cy]}}}
 const g=new T.Mesh(B.geo(),mat);g.castShadow=g.receiveShadow=true;monde.add(g);faces=B.n;const A=arbres();ARB.forEach((G,k)=>{const L=A.filter(a=>a.v===k);if(!L.length)return;const I=new T.InstancedMesh(G,mat,L.length);L.forEach((a,i)=>{Q.setFromAxisAngle(UP,Math.floor(H(a.x*9,a.y*9)*4)*PI/2+.2);vp.set(a.x,sol(a.x,a.y),a.y);vs.setScalar(a.r/(k===3?1.9:3));I.setMatrixAt(i,m4.compose(vp,Q,vs))});I.castShadow=I.receiveShadow=true;I.frustumCulled=false;monde.add(I)});PAS=passants();rd.shadowMap.needsUpdate=true;return faces},
 contour,taille(w,h,d){rd.setPixelRatio(d);rd.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()},
 rendre(v,h,tm){bouge(tm);const D=h/2/Math.tan(12*PI/180)/v.k,e=.72,x=v.x,z=v.y;cam.position.set(x+Math.sin(v.r)*Math.cos(e)*D,6+Math.sin(e)*D,z+Math.cos(v.r)*Math.cos(e)*D);cam.lookAt(x,6,z);rd.render(sc,cam)},
 viser(nx,ny){const r=new T.Raycaster();r.setFromCamera(new T.Vector2(nx,ny),cam);const o=r.ray.origin,d=r.ray.direction;let b=null,bt=1e9;for(const k of VUES){const t=M.get(k),u=(t.h-o.y)/d.y,x=o.x+d.x*u,y=o.z+d.z*u;if(tuile(x,y)===t&&u<bt){bt=u;b=k}}return b}}}
