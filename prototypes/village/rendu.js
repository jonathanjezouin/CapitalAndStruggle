/* Le rendu en voxels : il lit la carte et n'y écrit jamais rien (D12).
   Trois idées le rendent léger :
   - le sol est fusionné : les cases d'un mètre de même altitude forment de grands rectangles, et leurs couleurs sont dans une image ;
   - la scène est découpée en blocs de 256 m, dessinés seulement s'ils sont dans le champ ;
   - les arbres ont quatre finesses, choisies selon la distance. */
function Rendu(cv,{carteOmbres=4096}={}){
const T=THREE,rd=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'}),sc=new T.Scene(),cam=new T.PerspectiveCamera(24,1,20,16000);
rd.shadowMap.enabled=true;rd.shadowMap.type=T.PCFSoftShadowMap;rd.shadowMap.autoUpdate=false;rd.toneMapping=T.ACESFilmicToneMapping;rd.toneMappingExposure=1.12;
sc.background=new T.Color('#d9d3bf');sc.add(new T.HemisphereLight('#dfe9ff','#a98f66',1.7));
const monde=new T.Group();sc.add(monde);monde.matrixWorldAutoUpdate=false;// tout le décor est fixe
/* couleurs par sommet, pour les bâtiments et les arbres */
const mat=new T.MeshLambertMaterial({vertexColors:true});mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb*=pow(vColor.rgb,vec3(2.2));')};
/* toutes les faces sont des carrés : un seul tableau d'indices sert à tous les objets */
const IX=(()=>{const n=65536,a=new Uint32Array(n*6);for(let i=0;i<n;i++)a.set([i*4,i*4+1,i*4+2,i*4,i*4+2,i*4+3],i*6);return new T.BufferAttribute(a,1)})();
const objet=(g,m,ombre=true)=>{const o=new T.Mesh(g,m);o.castShadow=ombre;o.receiveShadow=true;monde.add(o);return o};
/* ---------- tampons de faces ---------- */
class Buf{// une couleur par face, assombrie dans les angles
 constructor(n=1024){this.n=0;this.p=new Float32Array(n*12);this.m=new Int8Array(n*16);this.c=new Uint8Array(n*16)}
 place(){if((this.n+1)*12>this.p.length)for(const k of['p','m','c']){const a=new this[k].constructor(this[k].length*2);a.set(this[k]);this[k]=a}return this.n++}
 quad(P,nx,ny,nz,col,ao){const q=this.place(),f=ao&&ao[0]+ao[2]<ao[1]+ao[3]?1:0;
  for(let j=0;j<4;j++){const i=(j+f)%4,o=q*12+j*3,u=q*16+j*4,k=ao?ao[i]:1;this.p[o]=P[i][0];this.p[o+1]=P[i][1];this.p[o+2]=P[i][2];this.m[u]=nx*127;this.m[u+1]=ny*127;this.m[u+2]=nz*127;
   this.c[u]=Math.min(255,col[0]*k);this.c[u+1]=Math.min(255,col[1]*k);this.c[u+2]=Math.min(255,col[2]*k);this.c[u+3]=255}}
 geo(){const g=new T.BufferGeometry(),n=this.n;g.setAttribute('position',new T.BufferAttribute(this.p.slice(0,n*12),3));g.setAttribute('normal',new T.BufferAttribute(this.m.slice(0,n*16),4,true));g.setAttribute('color',new T.BufferAttribute(this.c.slice(0,n*16),4,true));g.setIndex(IX);g.setDrawRange(0,n*6);return g}}
class BufSol{// une image par bloc, et une teinte par face
 constructor(n=1024){this.n=0;this.p=new Float32Array(n*12);this.u=new Float32Array(n*8);this.m=new Int8Array(n*16);this.c=new Uint8Array(n*16)}
 quad(P,U,nx,ny,nz,t){if((this.n+1)*12>this.p.length)for(const k of['p','u','m','c']){const a=new this[k].constructor(this[k].length*2);a.set(this[k]);this[k]=a}
  const q=this.n++;this.p.set(P,q*12);this.u.set(U,q*8);for(let o=q*16;o<q*16+16;o+=4){this.m[o]=nx*127;this.m[o+1]=ny*127;this.m[o+2]=nz*127;this.c[o]=this.c[o+1]=this.c[o+2]=t;this.c[o+3]=255}}
 geo(){const g=new T.BufferGeometry(),n=this.n;g.setAttribute('position',new T.BufferAttribute(this.p.slice(0,n*12),3));g.setAttribute('uv',new T.BufferAttribute(this.u.slice(0,n*8),2));g.setAttribute('normal',new T.BufferAttribute(this.m.slice(0,n*16),4,true));g.setAttribute('color',new T.BufferAttribute(this.c.slice(0,n*16),4,true));g.setIndex(IX);g.setDrawRange(0,n*6);return g}}
const gri=(c,k)=>[c[0]*k,c[1]*k,c[2]*k],AO=[.5,.7,.86,1],jit=(c,a,b,d,k=.13)=>gri(c,1-k/2+k*H(a*7+d,b*13+d,d));
/* un petit modèle : boîte de voxels, posée et tournée */
class Mod{constructor(x,y,z){this.d=[x,y,z];this.v=new Array(x*y*z)}
 set(x,y,z,c){const d=this.d;if(x>=0&&y>=0&&z>=0&&x<d[0]&&y<d[1]&&z<d[2])this.v[x+d[0]*(y+d[1]*z)]=c}
 get(x,y,z){const d=this.d;return x>=0&&y>=0&&z>=0&&x<d[0]&&y<d[1]&&z<d[2]?this.v[x+d[0]*(y+d[1]*z)]:undefined}
 poser(B,s,ox,oy,oz,a=0){const D=this.d,c=Math.cos(a),n=Math.sin(a),W=q=>{const x=(q[0]-D[0]/2)*s,z=(q[2]-D[2]/2)*s;return[ox+c*x-n*z,oy+q[1]*s,oz+n*x+c*z]};const p=[0,0,0];
  for(p[2]=0;p[2]<D[2];p[2]++)for(p[1]=0;p[1]<D[1];p[1]++)for(p[0]=0;p[0]<D[0];p[0]++){const col=this.get(...p);if(!col)continue;for(let d=0;d<3;d++)for(const g of[-1,1]){const e=p.slice();e[d]+=g;if(this.get(...e)||(d===1&&g<0))continue;const u=(d+1)%3,v=(d+2)%3,P=[],A=[];
   for(const[i,j]of[[0,0],[1,0],[1,1],[0,1]]){const q=p.slice();if(g>0)q[d]++;q[u]+=i;q[v]+=j;P.push(W(q));const s1=e.slice(),s2=e.slice(),s3=e.slice();s1[u]+=i*2-1;s2[v]+=j*2-1;s3[u]+=i*2-1;s3[v]+=j*2-1;const x=!!this.get(...s1),y=!!this.get(...s2),z=!!this.get(...s3);A.push(AO[x&&y?0:3-x-y-z])}
   if(g<0){P.reverse();A.reverse()}const N=[0,0,0];N[d]=g;B.quad(P,c*N[0]-n*N[2],N[1],n*N[0]+c*N[2],col,A)}}}}
/* ---------- le sol, par blocs ---------- */
const BL=256,NBX=11,NBY=10,X0=-NBX*BL/2,Y0=-NBY*BL/2,NX=NBX*BL,NY=NBY*BL,VIDE=255,SOCLE=-14;
const HT=new Uint8Array(NX*NY).fill(VIDE),RT=new Uint8Array(NX*NY),RH=new Uint8Array(NX*NY);// altitudes en demi-mètres ; nature et altitude des routes
/* altitude du sol dessiné ; tant que le bloc n'est pas calculé, celle du relief */
const sol=(x,y)=>{const i=Math.floor(x-X0),j=Math.floor(y-Y0),h=i<0||j<0||i>=NX||j>=NY?VIDE:HT[i+NX*j];if(h!==VIDE)return h/2;const t=tuile(x,y);return t?zAt(t,x,y):0};
const ROCHE=[[150,136,114],[132,120,102],[160,147,124],[120,110,96]],TERRE=[[134,100,68],[120,88,60],[146,112,78]];
const CULT=[[[208,180,90],[188,158,74]],[[220,200,122],[204,182,104]],[[124,150,66],[146,116,78]],[[142,168,76],[128,154,66]],[[158,132,98],[143,118,86]]];// blé, orge, légumes, herbe, labour
const C={bois:[[82,106,52],[96,120,58]],lande:[[128,134,72],[150,140,88],[150,118,112]],pre:[[122,152,68],[134,164,76]],cour:[178,158,124],jardin:[[120,150,68],[134,164,76]],route:[[182,154,110],[182,154,110],[196,184,156],[140,136,130]]};
const BLOCS=[];for(let j=0;j<NBY;j++)for(let i=0;i<NBX;i++)BLOCS.push({i,j,x:X0+(i+.5)*BL,y:Y0+(j+.5)*BL,T:[],niv:-1});
const blocDe=(x,y)=>BLOCS[Math.floor((x-X0)/BL)+NBX*Math.floor((y-Y0)/BL)];
/* les routes, peintes d'avance sur la grille */
function routes(){const peint=(t,r,w,k)=>{for(let j=1;j<r.p.length;j++){const a=r.p[j-1],b=r.p[j],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.7));
  for(let e=0;e<=n;e++){const z=[a[0]+(b[0]-a[0])*e/n,a[1]+(b[1]-a[1])*e/n,a[2]+(b[2]-a[2])*e/n],h=Math.round(rz(t,r,z)*2);
   for(let y=Math.floor(z[1]-w-Y0);y<=z[1]+w-Y0;y++)for(let x=Math.floor(z[0]-w-X0);x<=z[0]+w-X0;x++){if(x<0||y<0||x>=NX||y>=NY||Math.hypot(x+.5+X0-z[0],y+.5+Y0-z[1])>w)continue;const i=x+NX*y;if(k>=RT[i]){RT[i]=k;RH[i]=h}}}}};
 for(const t of S.tiles)geo(t).road.forEach((r,i)=>{const c=t.links[i].c;peint(t,r,CL[c].w/2+.4,1+c);if(i>1)peint(t,{...r,p:r.p.slice(-2)},CL[c].w/2+1.5,1+c)})}
/* un bruit lissé calculé ligne par ligne : une case ne coûte qu'une interpolation */
class Bruit{constructor(pas,k){this.pas=pas;this.k=k;this.v=new Float32Array(BL);this.n=new Float32Array(Math.ceil(BL/pas)+3);this.c=new Uint8Array(BL);this.f=new Float32Array(BL)}
 colonnes(x0){const{pas}=this;this.i0=Math.floor((x0+.5)/pas);for(let i=0;i<BL;i++){const u=(x0+i+.5)/pas-this.i0;this.c[i]=u;this.f[i]=dou(u-Math.floor(u))}}
 ligne(y){const{pas,k,v,n,c,f,i0}=this,a=y/pas,j=Math.floor(a),b=dou(a-j);for(let i=0;i<n.length;i++)n[i]=H(i0+i,j,k)*(1-b)+H(i0+i,j+1,k)*b;
  for(let i=0;i<BL;i++){const q=c[i];v[i]=n[q]+(n[q+1]-n[q])*f[i]}}}
const B1=new Bruit(9,5),B2=new Bruit(9,6),B3=new Bruit(31,15),B4=new Bruit(31,16),B5=new Bruit(13,8),B6=new Bruit(6,9),BR=[B1,B2,B3,B4,B5,B6];
/* 1. altitude et couleur de chaque case. Les limites de tuiles sont brouillées pour ne pas se voir ; l'altitude ne l'est qu'aux falaises, ailleurs elle reste continue */
function hauteurs(b){b.h=true;const px=b.px=new Uint8Array(BL*BL*4),x0=X0+b.i*BL,y0=Y0+b.j*BL;for(const B of BR)B.colonnes(x0);
 for(let j=0;j<BL;j++){const y=y0+j+.5;for(const B of BR)B.ligne(y);
  for(let i=0;i<BL;i++){const x=x0+i+.5,t=tuile(x+(B1.v[i]-.5)*9+(B3.v[i]-.5)*16,y+(B2.v[i]-.5)*9+(B4.v[i]-.5)*16);if(!t)continue;
   const gi=b.i*BL+i,gj=b.j*BL+j,n=gi+NX*gj,L=B5.v[i],r=RT[n];let c;
   if(r)c=C.route[r-1];
   else if(t.type==='bois')c=C.bois[L>.55?1:0];
   else if(t.type==='champ'&&t.sol==='lande')c=C.lande[L>.62?2:L>.4?1:0];
   else if(t.type==='champ'){const p=S.parcelles[t.pc];c=p.f<0?C.pre[L>.5?1:0]:CULT[p.c][Math.floor((x*p.sa+y*p.ca)/3)&1]}
   else c=B6.v[i]*.6+L*.4<(t.type==='travail'?.62:Math.min(.85,(t.pops-1.5)/8))?C.cour:C.jardin[L>.55?1:0];
   const t0=r?t:tuile(x,y);HT[n]=r?RH[n]:Math.round(zAt(t0&&t0!==t&&!rup(t0,t)?t0:t,x,y)*2);const k=.94+H(gi,gj,51)*.12,o=(i+j*BL)*4;px[o]=c[0]*k;px[o+1]=c[1]*k;px[o+2]=c[2]*k;px[o+3]=255}}}
const image=(d,l,rep)=>{const t=new T.DataTexture(d,l,l,T.RGBAFormat);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.NearestFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.needsUpdate=true;return t};
const roche=(()=>{const d=new Uint8Array(64*64*4);for(let j=0;j<64;j++)for(let i=0;i<64;i++){const c=(H(i>>1,j,7)<.5?ROCHE:TERRE)[Math.floor(H(i>>1,j,9)*3)],k=.95+.12*H(i,j,2),o=(i+64*j)*4;d[o]=c[0]*k;d[o+1]=c[1]*k;d[o+2]=c[2]*k;d[o+3]=255}return new T.MeshLambertMaterial({map:image(d,64,true)})})();
const vu=new Uint8Array(BL*BL),VOIS=[[1,0],[-1,0],[0,1],[0,-1]],JEU=.05;// les faces débordent de 5 cm : sans cela, on voit des points clairs à leurs jointures
const PAS=2;// en demi-mètres : jusqu'à 1 m, une marche se fond dans la pente (même couleur, même lumière, pas d'ombre) ; au-delà, c'est une falaise
/* 2. ombre au pied des falaises, puis grands rectangles pour le dessus et longues bandes pour les côtés */
function dresser(b){const px=b.px,I0=b.i*BL,J0=b.j*BL,x0=X0+I0,y0=Y0+J0,ht=n=>HT[n]===VIDE?SOCLE*2:HT[n],D=new BufSol(),F=new BufSol(64),K=new BufSol(256);// sol, rebord des falaises, roche
 for(let j=0;j<BL;j++)for(let i=0;i<BL;i++){const n=I0+i+NX*(J0+j),h=HT[n]+PAS;if(HT[n]===VIDE)continue;const o=(ht(n+1)>h)+(ht(n-1)>h)+(ht(n+NX)>h)+(ht(n-NX)>h);if(o){const k=1-.13*Math.min(3,o),q=(i+j*BL)*4;px[q]*=k;px[q+1]*=k;px[q+2]*=k}}
 vu.fill(0);
 for(let j=0;j<BL;j++)for(let i=0;i<BL;i++){const m=i+j*BL,n=I0+i+NX*(J0+j),h=HT[n];if(vu[m]||h===VIDE)continue;let w=1,k=1;while(i+w<BL&&!vu[m+w]&&HT[n+w]===h)w++;
  ext:for(;j+k<BL;k++)for(let a=0;a<w;a++)if(vu[m+a+k*BL]||HT[n+a+k*NX]!==h)break ext;
  for(let c=0;c<k;c++)vu.fill(1,m+c*BL,m+c*BL+w);
  const X=x0+i-JEU,Y=y0+j-JEU,X2=x0+i+w+JEU,Y2=y0+j+k+JEU,z=h/2,u=(X-x0)/BL,v=(Y-y0)/BL,U=(X2-x0)/BL,V=(Y2-y0)/BL;D.quad([X,z,Y,X,z,Y2,X2,z,Y2,X2,z,Y],[u,v,u,V,U,V,U,v],0,1,0,255);i+=w-1}
 for(const[a,c]of VOIS){const ve=a!==0,pas=a+c*NX;for(let u=0;u<BL;u++)for(let v=0;v<BL;){const de=ve?I0+u+NX*(J0+v):I0+v+NX*(J0+u),av=ve?NX:1,h=HT[de],l=ht(de+pas);if(h===VIDE||l>=h){v++;continue}
   let e=v+1;for(let n=de+av;e<BL&&HT[n]===h&&ht(n+pas)===l;n+=av)e++;
   const[s0,s1]=a>0||c<0?[e+JEU,v-JEU]:[v-JEU,e+JEU],f=u+(a>0||c>0?1:0),m=Math.max(l,h-2)/2,zl=l/2,zh=h/2,w=(u+.5)/BL;// une bande d'un mètre de la couleur du sol, puis la roche
   const mur=(z,Z)=>ve?[x0+f,z,y0+s0,x0+f,z,y0+s1,x0+f,Z,y0+s1,x0+f,Z,y0+s0]:[x0+s0,z,y0+f,x0+s1,z,y0+f,x0+s1,Z,y0+f,x0+s0,Z,y0+f];
   const uv=ve?[w,s0/BL,w,s1/BL,w,s1/BL,w,s0/BL]:[s0/BL,w,s1/BL,w,s1/BL,w,s0/BL,w];if(h-l>PAS)F.quad(mur(m-JEU,zh),uv,a,0,c,165);else D.quad(mur(m-JEU,zh),uv,0,1,0,255);
   if(m>zl)K.quad(mur(zl-JEU,m),[s0/64,zl/64,s1/64,zl/64,s1/64,m/64,s0/64,m/64],a,0,c,255);v=e}}
 b.px=null;if(!D.n)return false;ST.sol+=D.n+F.n+K.n;const terre=new T.MeshLambertMaterial({map:image(px,BL),vertexColors:true});
 objet(D.geo(),terre,false);if(F.n)objet(F.geo(),terre);if(K.n)objet(K.geo(),roche);return true}
/* ---------- bâtiments ---------- */
const MUR=[[222,206,172],[205,178,140],[170,108,86],[182,128,100]],TOIT={chaume:[186,154,92],tuile:[164,92,70],ardoise:[92,102,118]},V=.75;
/* l'aspect se déduit du contenu : densité de la tuile pour une maison, genre pour le reste */
const aspect=h=>({
 maitre:{mur:[[226,214,188],[214,196,164],[196,132,104]][Math.floor(h.s*97)%3],toit:TOIT.ardoise},
 corps:{mur:[214,196,164],toit:TOIT.tuile,pas:5,hf:1},grange:{mur:[150,112,78],toit:TOIT.chaume,pas:5,hf:1},logis:{mur:[222,206,172],toit:TOIT.tuile},
 filature:{mur:[176,100,74],toit:TOIT.ardoise,fl:5,pas:4,lg:2,hf:3}}[h.g]||{mur:MUR[h.e>=4?(h.s<.7?2+Math.floor(h.s*97)%2:1):Math.floor(h.s*97)%2],toit:h.e<2?TOIT.chaume:h.e>=4&&h.s>.35?TOIT.ardoise:TOIT.tuile});
function maison(B,h){const o=aspect(h),{mur,toit}=o,z=corners(h).map(p=>sol(...p)),z0=Math.min(...z),so=Math.round((Math.max(...z)-z0)/V)+1,nx=Math.max(7,Math.round(h.w/V)),nz=Math.max(7,Math.round(h.d/V)),fl=o.fl||4,H1=so+h.f*fl,rh=Math.ceil((nz+2)/2),m=new Mod(nx+2,H1+rh+4,nz+2),sd=Math.floor(h.s*9999);
 const pas=o.pas||3,fen=(u,n)=>{const g=n-2,k=Math.max(1,Math.floor((g+1)/pas)),m0=Math.floor((g-(k*pas-(pas-1)))/2)+1,q=u-m0;return q>=0&&q<k*pas-(pas-1)+(o.lg||1)-1&&q%pas<(o.lg||1)};
 for(let y=0;y<H1;y++)for(let x=0;x<nx;x++)for(let q=0;q<nz;q++){const ex=x===0||x===nx-1,ez=q===0||q===nz-1;if(!ex&&!ez)continue;let c;if(y<so)c=jit([150,142,128],x+q,y,sd);else{const f=(y-so)%fl,et=Math.floor((y-so)/fl),u=ez?x:q,n=ez?nx:nz,porte=et===0&&ez&&Math.abs(x-Math.floor(nx/2))<1&&f<3;
   if(porte)c=[[70,92,84],[112,58,44],[64,70,92]][sd%3];else if(f>=1&&f<=(o.hf||2)&&fen(u,n)&&!(et===0&&ez&&Math.abs(x-Math.floor(nx/2))<2&&!o.pas))c=H(sd,x*31+q,y>>2)<.16?[250,214,132]:[62,76,92];else if(f===0&&et>0&&o.pas)c=jit([200,170,136],x+q,y,sd);else c=jit(mur,x+q,y,sd)}m.set(x+1,y,q+1,c)}
 for(let k=0;k<rh;k++)for(let q=k;q<nz+2-k;q++)for(let x=0;x<nx+2;x++){const b=q===k||q===nz+1-k||(k===rh-1),pig=x===1||x===nx;if(b)m.set(x,H1+k,q,jit(gri(toit,k===rh-1?.86:(k%2?1:.93)),x,k*2+(q>nz/2),sd,.2));else if(pig)m.set(x,H1+k,q,jit(mur,q,H1+k,sd))}
 if(!o.pas)for(const x of h.w>9?[2,nx-1]:[2])for(let y=0;y<rh+3;y++)for(const q of[Math.floor(nz/2),Math.floor(nz/2)+1])m.set(x,H1+y,q,y===rh+2?[88,72,66]:jit([166,98,76],q,y,sd));
 m.poser(B,V,h.x,z0-V*.5,h.y,h.a)}
function cheminee(B,u){const z=sol(u.cx,u.cy),n=46,m=new Mod(7,n,7);for(let y=0;y<n;y++){const r=y<5?3:y<26?2.4:1.9;for(let x=0;x<7;x++)for(let q=0;q<7;q++)if(Math.hypot(x-3,q-3)<=r+.1)m.set(x,y,q,y>n-4?[96,76,68]:jit([172,96,72],x+q,y,3,.18))}m.poser(B,V,u.cx,z,u.cy,u.a);return z+n*V}
function halle(B,h){const m=new Mod(28,17,17);for(let x=0;x<28;x++)for(let q=0;q<17;q++){const k=Math.min(q,16-q);m.set(x,7+k,q,jit(TOIT.tuile,x,k*2,4,.2));if((x===1||x===26||x%6===1)&&(q===1||q===15))for(let y=0;y<8;y++)m.set(x,y,q,[112,82,56])}m.poser(B,V,h.x,sol(h.x,h.y)-.2,h.y,h.a)}
/* une boîte pleine, sans dessous : table, toile, poteau */
function pave(B,x,z,y,l,h,p,a,col){const c=Math.cos(a),s=Math.sin(a),q=(i,j,k)=>[x+c*i*l/2-s*k*p/2,z+j*h,y+s*i*l/2+c*k*p/2];
 B.quad([q(-1,1,-1),q(-1,1,1),q(1,1,1),q(1,1,-1)],0,1,0,col);B.quad([q(-1,0,1),q(1,0,1),q(1,1,1),q(-1,1,1)],-s,0,c,col);B.quad([q(1,0,-1),q(-1,0,-1),q(-1,1,-1),q(1,1,-1)],s,0,-c,col);B.quad([q(1,0,1),q(1,0,-1),q(1,1,-1),q(1,1,1)],c,0,s,col);B.quad([q(-1,0,-1),q(-1,0,1),q(-1,1,1),q(-1,1,-1)],-c,0,-s,col)}
function etal(B,h){const z=sol(h.x,h.y),c=Math.cos(h.a),s=Math.sin(h.a);pave(B,h.x,z+.1,h.y,3,1,1.8,h.a,[138,98,56]);pave(B,h.x,z+2.5,h.y,3.6,.3,2.6,h.a,[[200,69,47],[228,194,90],[63,111,143],[239,230,204]][Math.floor(h.s*4)]);for(const i of[-1,1])pave(B,h.x+c*1.5*i,z,h.y+s*1.5*i,.25,2.5,.25,h.a,[91,70,50])}
let feu=null;
function batir(t){if(!t.houses.length)return;const B=new Buf(8192);for(const h of t.houses){if(h.g==='halle')halle(B,h);else if(h.g==='etal')etal(B,h);else{maison(B,h);if(h.g==='filature')feu=[h.cx,cheminee(B,h),h.cy]}}ST.bati+=B.n;objet(B.geo(),mat)}
/* ---------- arbres : voxels de 0,8 m, 1,3 m ou 2 m selon la distance, et une simple boîte au loin ---------- */
const VERT=[[92,128,58],[110,140,62],[60,96,62],[98,126,60]];// deux feuillus, un sapin, un buisson
const arbre=(k,v)=>{const Rr=k===3?1.9:k===2?3.4:3.3,Ht=k===3?3:k===2?12:9,n=2*Math.ceil(Rr/v-.5)+1,h=Math.ceil(Ht/v),m=new Mod(n,h,n),c=(n-1)/2;
 for(let y=0;y<h;y++)for(let x=0;x<n;x++)for(let q=0;q<n;q++){const d=Math.hypot(x-c,q-c)*v,z=(y+.5)*v;let col=null;
  if(k===2){if(z<2?d<.5*v:d<=(Ht-z)*.3+.3)col=z<2?[96,70,50]:jit(VERT[k],x*9+q,y,k,.24)}else if(k===3){if(d+Math.abs(z-1.2)*.6<1.7+H(x,q,y)*.5)col=jit(VERT[k],x*9+q,y,k,.24)}
  else{if(z<3&&d<.5*v)col=[104,76,54];if(Math.hypot(d,(z-5.8)*.95)<2.8+H(x*5+q,y,k)*.7)col=jit(gri(VERT[k],.9+z*.018),x*9+q,y,k,.24)}if(col)m.set(x,y,q,col)}
 const B=new Buf(256);m.poser(B,v,0,0,0);return B};
const FIN=[.8,1.3,2],ARB=FIN.map(v=>[0,1,2,3].map(k=>{const B=arbre(k,v),g=B.geo();g.faces=B.n;return g}));
const LOIN=[[5.4,6.4,2.4],[5.4,6.4,2.4],[3.6,10,1],[3.2,2.4,0]];// largeur, hauteur et base de la boîte
const boite=(()=>{const B=new Buf(8);pave(B,0,0,0,1,1,1,0,[255,255,255]);return B.geo()})(),matLoin=new T.MeshLambertMaterial(),PORTEE=[300,1000,2500];// distances (m) où l'on change de finesse, pour une image de 1000 pixels de haut
const Q=new T.Quaternion(),UP=new T.Vector3(0,1,0),m4=new T.Matrix4(),vp=new T.Vector3(),vs=new T.Vector3(),cc=new T.Color();
function planter(b){const A=b.T.flatMap(semer);if(!A.length)return;ST.arbres+=A.length;
 const pose=(a,i,l,h,z,I)=>{Q.setFromAxisAngle(UP,Math.floor(H(a.x*9,a.y*9)*4)*PI/2+.2);vp.set(a.x,sol(a.x,a.y)+z*a.s,a.y);vs.set(l*a.s,h*a.s,l*a.s);m4.compose(vp,Q,vs).toArray(I,i*16)};
 const r=Math.max(...A.map(a=>Math.hypot(a.x-b.x,a.y-b.y)))+6,zm=A.reduce((s,a)=>s+sol(a.x,a.y),0)/A.length,sph=new T.Sphere(new T.Vector3(b.x,zm,b.y),r+15);b.r=r;b.z=zm;
 b.fin=[0,1,2,3].map(()=>{const g=new T.Group();g.visible=false;g.matrixWorldAutoUpdate=false;monde.add(g);return g});
 const ajoute=(g,geo,m,n,M,Co)=>{const I=new T.InstancedMesh(geo,m,0);I.instanceMatrix=M;if(Co)I.instanceColor=Co;I.count=n;I.boundingSphere=sph;I.castShadow=I.receiveShadow=true;g.add(I)};
 for(let k=0;k<4;k++){const L=A.filter(a=>a.k===k);if(!L.length)continue;const M=new Float32Array(L.length*16);L.forEach((a,i)=>pose(a,i,1,1,0,M));const at=new T.InstancedBufferAttribute(M,16);for(let f=0;f<3;f++)ajoute(b.fin[f],ARB[f][k],mat,L.length,at)}
 const M=new Float32Array(A.length*16),Co=new Float32Array(A.length*3);A.forEach((a,i)=>{const[l,h,z]=LOIN[a.k],c=jit(VERT[a.k],a.x*3|0,a.y*3|0,1,.22);pose(a,i,l,h,z,M);cc.setRGB(c[0]/255,c[1]/255,c[2]/255,T.SRGBColorSpace).toArray(Co,i*3)});
 ajoute(b.fin[3],boite,matLoin,A.length,new T.InstancedBufferAttribute(M,16),new T.InstancedBufferAttribute(Co,3));b.niv=-1}
/* ---------- fumée de la filature ---------- */
const fum=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial({color:'#b9b1a6'}),18);fum.frustumCulled=false;fum.visible=false;sc.add(fum);
function fumer(tm){if(!feu)return;fum.visible=true;Q.identity();for(let i=0;i<18;i++){const u=(i/18+tm*.035)%1;vp.set(feu[0]+u*40+Math.sin(i*2.1)*2*u,feu[1]+u*28,feu[2]-u*11+Math.cos(i*1.7)*2*u);vs.setScalar(Math.sin(PI*Math.min(1,u*1.05))*3.8+.3);fum.setMatrixAt(i,m4.compose(vp,Q,vs))}fum.instanceMatrix.needsUpdate=true}
/* ---------- soleil : la carte d'ombres ne couvre que ce qu'on voit, et n'est refaite que si on en sort ---------- */
const sun=new T.DirectionalLight('#ffe7bd',3.4),DS=new T.Vector3(-190,230,120).normalize(),DL=2400,ax=[DS.z,-DS.x].map(v=>v/Math.hypot(DS.x,DS.z)),hx=[DS.x,DS.z].map(v=>v/Math.hypot(DS.x,DS.z));
sun.castShadow=true;sun.shadow.mapSize.set(carteOmbres,carteOmbres);sc.add(sun,sun.target);let boiteO=null;const BORD=1400;
function ombrer(Z,force){// Z : points du sol visibles
 let a0=1e9,a1=-1e9,b0=1e9,b1=-1e9;for(const[x,y]of Z){const a=x*ax[0]+y*ax[1],b=-(x*hx[0]+y*hx[1])*DS.y;a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,b);b1=Math.max(b1,b)}
 a0=Math.max(a0,-BORD);a1=Math.min(a1,BORD);b0=Math.max(b0,-BORD*DS.y);b1=Math.min(b1,BORD*DS.y)+35;// jamais plus que la scène, sinon on recalcule à chaque image
 const L=Math.max(a1-a0,b1-b0)/2,o=boiteO;if(!force&&o&&a0>=o.a-o.L&&a1<=o.a+o.L&&b0>=o.b-o.L&&b1<=o.b+o.L&&L>o.L*.35)return;
 const n={a:(a0+a1)/2,b:(b0+b1)/2,L:Math.min(BORD+60,Math.max(70,L*1.3))};boiteO=n;const h=-n.b/DS.y,x=n.a*ax[0]+h*hx[0],y=n.a*ax[1]+h*hx[1],c=sun.shadow.camera,px=2*n.L/sun.shadow.mapSize.x;
 sun.target.position.set(x,0,y);sun.position.set(x+DS.x*DL,DS.y*DL,y+DS.z*DL);Object.assign(c,{left:-n.L,right:n.L,top:n.L,bottom:-n.L,near:10,far:DL*2});c.updateProjectionMatrix();sun.shadow.bias=-(.3+.4*px)/(DL*2);sun.shadow.normalBias=Math.max(.2,px*1.1);rd.shadowMap.needsUpdate=true;ST.ombres++}
/* ---------- construction progressive, du village vers les bords : la page reste utilisable ---------- */
const ST={sol:0,bati:0,arbres:0,ombres:0,ms:0};
async function construire(avance,x=0,y=0,budget=40){const t0=performance.now();let t=t0;const souffle=async f=>{if(performance.now()-t<budget)return;if(f>=0)avance(f);await new Promise(r=>requestAnimationFrame(r));t=performance.now()};
 let tO=t0;routes();for(const t of S.tiles)blocDe(t.x,t.y).T.push(t);
 const L=BLOCS.slice().sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y));let n=0;
 for(const b of L){for(const v of BLOCS)if(Math.abs(v.i-b.i)<2&&Math.abs(v.j-b.j)<2&&!v.h){hauteurs(v);await souffle(n/L.length)}
  if(dresser(b)){await souffle(n/L.length);for(const t of b.T){batir(t);await souffle(n/L.length)}planter(b);if(performance.now()-tO>450){boiteO=null;tO=performance.now()}}n++;await souffle(n/L.length)}
 boiteO=null;ST.ms=Math.round(performance.now()-t0);avance(1)}
/* ---------- image ---------- */
let larg=1,haut=1,dens=1,finesse=1,tm=0;
return{T,rd,sc,cam,mat,monde,sol,Buf,Mod,ST,construire,fumee:()=>feu,
 taille(l,h,px){larg=l;haut=h;dens=Math.sqrt(px);rd.setPixelRatio(px);rd.setSize(l,h,false);cam.aspect=l/h},
 detail(f,ombres){finesse=f;if(ombres!==sun.shadow.mapSize.x){sun.shadow.map?.dispose();sun.shadow.map=null;sun.shadow.mapSize.set(ombres,ombres)}boiteO=null},
 /* pos, cible : caméra ; fov : angle vertical en degrés ; Z : points du sol visibles */
 image(dt,pos,cible,fov,D,Z){tm+=dt;cam.fov=fov;cam.near=Math.max(1,D/60);cam.far=D*4+4000;cam.updateProjectionMatrix();cam.position.set(...pos);cam.lookAt(...cible);
  const e=finesse*dens*haut/1000*Math.tan(PI/15)/Math.tan(fov*PI/360);
  for(const b of BLOCS){if(!b.fin)continue;const d=Math.max(0,Math.hypot(pos[0]-b.x,pos[1]-b.z,pos[2]-b.y)-b.r)/e,n=d<PORTEE[0]?0:d<PORTEE[1]?1:d<PORTEE[2]?2:3;if(n!==b.niv){b.fin.forEach((g,i)=>g.visible=i===n);b.niv=n}}
  ombrer(Z);fumer(tm);rd.render(sc,cam);return rd.info.render},
 ecran(x,z,y){const v=vp.set(x,z,y).project(cam);return[(v.x+1)/2*larg,(1-v.y)/2*haut,v.z<1]}}}
