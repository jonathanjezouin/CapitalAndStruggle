/* Ce qu'on voit des pops, ce qu'on pointe, ce qui s'allume. Lit l'état et la carte, n'y écrit jamais rien (D12).
   - une pop se voit à toutes les distances : dix silhouettes, et une pastille de la couleur de sa classe (D49) ;
   - un clic désigne l'objet le plus précis sous le curseur (objets.md §10) ;
   - ce qui est choisi s'allume en orange : son contour, ce qui en dépend, son trajet.
   Rien de tout cela ne projette d'ombre : la carte d'ombres est fixe. */
function Selection(Rd,Cam,S,boite){
const{T,sc,sol}=Rd,L=S.lieux,ORANGE=[1,.478,.102],ROUGE=[.62,.1,.08],CLASSE={ouvriere:'#2f6fb5',paysanne:'#2f9e7c',bourgeoise:'#b8336a'};// distinctes aussi pour un daltonien
/* distance à laquelle un regard parti de o dans la direction d entre dans un bâtiment ; 1e9 s'il passe à côté */
const COTE=h=>h.g==='halle'?11:h.g==='etal'?2.8:h.f*(h.g==='filature'?3.75:3)+h.d*.35+1;
function entree(h,o,d){const c=Math.cos(h.a),s=Math.sin(h.a),X=o.x-h.x,Y=o.z-h.y,z=sol(h.x,h.y)-1;let k0=0,k1=1e9;
 for(const[p,v,a,e]of[[X*c+Y*s,d.x*c+d.z*s,-h.w/2,h.w/2],[Y*c-X*s,d.z*c-d.x*s,-h.d/2,h.d/2],[o.y,d.y,z,z+1+COTE(h)]]){if(Math.abs(v)<1e-9){if(p<a||p>e)return 1e9;continue}const x=(a-p)/v,y=(e-p)/v;k0=Math.max(k0,Math.min(x,y));k1=Math.min(k1,Math.max(x,y))}
 return k0<=k1?k0:1e9}
/* ---------- où se tient une pop : à son travail, sinon chez elle. En attendant l'horloge, elle n'en bouge pas ---------- */
const COURS={};// par lieu : des endroits dégagés, près du plus grand bâtiment, et que les murs ne cachent pas quand on regarde du sud
function cours(k,n){if(COURS[k])return COURS[k];const t=L[k],G=geo(t).road,g=t.houses.reduce((m,h)=>m&&m.w*m.d*m.f>h.w*h.d*h.f?m:h),arbres=semer(t),axe=(x,y)=>Math.min(...G.flatMap((r,i)=>r.p.map(p=>Math.hypot(p[0]-x,p[1]-y)-hw(t,t.links[i].c))));
 const C=[];for(let y=-44;y<=44;y+=2)for(let x=-44;x<=44;x+=2)if([0,1,2,3,4,5].every(d=>x*COS[d]+y*SIN[d]<43))C.push([t.x+x,t.y+y]);
 const cache=(x,y)=>[-.5,0,.4].filter(a=>{const o={x,y:sol(x,y)+1.5,z:y},d={x:Math.sin(a)*.88,y:.48,z:Math.cos(a)*.88};return t.houses.some(h=>entree(h,o,d)<1e9)}).length;
 const note=new Map(C.map(p=>[p,Math.hypot(p[0]-g.x,p[1]-g.y)+25*cache(...p)]));C.sort((a,b)=>note.get(a)-note.get(b));let P=[];
 for(const m of[6,5,4,3,2]){P=[];for(const[x,y]of C){if(P.length>=n)break;if(!t.houses.some(h=>pres(h,x,y,m))&&axe(x,y)>m-2&&!arbres.some(a=>Math.hypot(a.x-x,a.y-y)<m)&&P.every(p=>Math.hypot(p[0]-x,p[1]-y)>15))P.push([x,y])}if(P.length>=n)break}
 return COURS[k]=P}
let E=null,ici=[];const poste=new Map();// ici : les pops et l'endroit où elles sont ; poste : l'endroit que chacune garde tant qu'elle ne change pas de lieu
function placer(){const pris=new Set(),K=E.pops.map(p=>p.travail||p.logis);E.pops.forEach((p,j)=>{const o=poste.get(p.id);if(o&&o.k===K[j])pris.add(o.k+o.i);else poste.delete(p.id)});
 ici=E.pops.map((p,j)=>{const k=K[j];if(!poste.has(p.id)){let i=0;while(pris.has(k+i))i++;pris.add(k+i);poste.set(p.id,{k,i})}
  const{i}=poste.get(p.id),P=cours(k,(E.lieux[k]||E.logis[k]).places),q=P[i%P.length]||[L[k].x,L[k].y];return{p,k,x:q[0],y:q[1],z:sol(...q)}})}
/* ---------- silhouettes : quatre boîtes par personne, et une ombre couchée dans le sens du soleil ---------- */
const TENUE=['#3f4a5c','#7a3b2e','#5b5a3a','#8a7a5a','#4b3a4d'],CORPS=[[.42,.9,.5,.45,'#2d2a2a'],[.5,.85,.75,1.25,null],[.4,.42,.4,1.85,'#d8a886'],[.52,.2,.52,2.14,'#2d2a2a']],K=1.25;// largeur, hauteur, épaisseur, altitude, couleur
const N=S.tiles.reduce((s,t)=>s+t.pops,0)*10,corps=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshLambertMaterial(),N*4),ombre=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#1c1408',transparent:true,opacity:.34,depthWrite:false}),N);
for(const m of[corps,ombre]){m.frustumCulled=false;sc.add(m)}corps.receiveShadow=true;
const Q=new T.Quaternion(),UP=new T.Vector3(0,1,0),M=new T.Matrix4(),v1=new T.Vector3(),v2=new T.Vector3(),teinte=new T.Color(),SOLEIL=Math.atan2(-120,190);
function silhouettes(){let n=0,o=0;for(const{p,x,y}of ici)for(let i=0;i<10;i++){const r=1.55*Math.sqrt(i+.4),a=i*2.4+p.id,X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r,z=sol(X,Y);
  Q.setFromAxisAngle(UP,H(p.id,i,61)*2*PI);for(const[l,h,e,b,c]of CORPS){corps.setMatrixAt(n,M.compose(v1.set(X,z+b*K,Y),Q,v2.set(l*K,h*K,e*K)));corps.setColorAt(n++,teinte.set(c||TENUE[(i+p.id)%5]))}
  Q.setFromAxisAngle(UP,-SOLEIL);ombre.setMatrixAt(o++,M.compose(v1.set(X+Math.cos(SOLEIL)*1.3,z+.09,Y+Math.sin(SOLEIL)*1.3),Q,v2.set(2.6,1,.75)))}
 corps.count=n;ombre.count=o;corps.instanceMatrix.needsUpdate=ombre.instanceMatrix.needsUpdate=true;if(corps.instanceColor)corps.instanceColor.needsUpdate=true}
/* ---------- surlignage : des rubans d'une largeur constante à l'écran, et un voile sur les champs ---------- */
const taille={value:1},allume=new T.Group();sc.add(allume);// taille : mètres par pixel, à un mètre de la caméra
const encre=(alpha,devant,px,m,teinte=ORANGE)=>new T.ShaderMaterial({uniforms:{taille,c:{value:[...teinte,alpha]},px:{value:px/2},m:{value:m/2}},transparent:true,depthWrite:false,depthTest:devant,side:T.DoubleSide,
 vertexShader:'attribute vec3 cote;uniform float taille,px,m;void main(){vec4 p=viewMatrix*vec4(position,1.);float d=max(1.,-p.z);p.xyz+=(viewMatrix*vec4(cote,0.)).xyz*max(m,px*taille*d);p.xyz*=1.-min(.5,(1.2+d*.004)/d);gl_Position=projectionMatrix*p;}',// on rapproche un peu de l'œil : le sol ne mange pas le trait
 fragmentShader:'uniform vec4 c;void main(){gl_FragColor=c;}'});
const TRAIT=[encre(.32,false,5,.9),encre(1,true,5,.9)],FIN=[encre(.22,false,2.5,.5),encre(.9,true,2.5,.5)],VOILE=[encre(.2,true,0,0)],BORD=[encre(.45,false,8,1.4,ROUGE),encre(1,true,8,1.4,ROUGE)];// chaque trait deux fois : pâle à travers les murs et les arbres, franc ailleurs
const haut=(x,y)=>{const t=tuile(x,y);return Math.max(sol(x,y),t?zAt(t,x,y):0)+.5};
/* un ruban le long de lignes de points (x, y, altitude si on l'impose) ; ses coins sont joints */
function ruban(lignes,encres,boucle){const P=[],C=[],I=[];for(const A of lignes){const n=A.length,b0=P.length/3;if(n<2)continue;
  A.forEach(([x,y,h],i)=>{const a=A[i?i-1:boucle?n-1:0],b=A[i<n-1?i+1:boucle?0:n-1],u=Math.hypot(x-a[0],y-a[1]),w=Math.hypot(b[0]-x,b[1]-y),n1=u>.01?[(a[1]-y)/u,(x-a[0])/u]:null,n2=w>.01?[(y-b[1])/w,(b[0]-x)/w]:null,p=n1||n2||[1,0],q=n2||p;let mx=p[0]+q[0],my=p[1]+q[1];const l=Math.hypot(mx,my)||1;mx/=l;my/=l;
   const k=1/Math.max(.5,mx*p[0]+my*p[1]),z=h===undefined?haut(x,y):h+.6;P.push(x,z,y,x,z,y);C.push(mx*k,0,my*k,-mx*k,0,-my*k);if(i||boucle){const j=b0+2*(i||n)-2,e=b0+2*i;I.push(j,j+1,e+1,j,e+1,e)}})}
 poser(P,C,I,encres)}
function poser(P,C,I,encres){if(!I.length)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('cote',new T.Float32BufferAttribute(C,3));g.setIndex(I);encres.forEach((e,i)=>{const o=new T.Mesh(g,e);o.frustumCulled=false;o.renderOrder=encres.length+i;allume.add(o)})}
/* un voile sur des tuiles : douze triangles chacune, qui suivent exactement la pente */
function voile(A){const P=[],I=[];for(const t of A){const g=geo(t),b=P.length/3;P.push(t.x,t.h+.6,t.y);for(let d=0;d<6;d++){const a=(d+.5)*PI/3;P.push(t.x+50*COS[d],g.m[d]+.6,t.y+50*SIN[d],t.x+R*Math.cos(a),g.v[d]+.6,t.y+R*Math.sin(a));I.push(b,b+1+d*2,b+2+d*2,b,b+2+d*2,b+1+(d*2+2)%12)}}poser(P,new Array(P.length).fill(0),I,VOILE)}
let choisi=null,C=null,signe='';
function surligner(){C=choisi&&Fiches.carte(E,S,choisi);const s=C?JSON.stringify([choisi,C.fort.concat(C.fin).map(G=>G.map(id)),C.trajet&&C.trajet.map(id),C.pops.map(i=>poste.get(i))]):'';if(s===signe)return;signe=s;
 for(const o of allume.children)o.geometry.dispose();allume.clear();if(!C)return;
 for(const G of C.fort)ruban(contour(G),TRAIT,true);for(const G of C.fin)if(G.length){voile(G);ruban(contour(G),FIN,true)}
 if(C.falaises)ruban(C.falaises.map(d=>edgePts(C.fort[0][0],d,false)),BORD);if(C.trajet)ruban([trajet(...C.trajet)],TRAIT);if(choisi.startsWith('pop'))ruban(ici.filter(o=>C.pops.includes(o.p.id)).map(o=>[...Array(40)].map((_,i)=>[o.x+7*Math.cos(i*PI/20),o.y+7*Math.sin(i*PI/20)])),TRAIT,true)}
/* ---------- pastilles et noms, posés par-dessus l'image ---------- */
const jeton=()=>{const e=document.createElement('i');boite.append(e);return e},JETONS=[...Array(S.tiles.reduce((s,t)=>s+t.pops,0))].map(jeton);
const NOMS=[['commune','Kettleford','marche',16,1300],['lieu:filature','Filature Holt','filature',46,620],['lieu:ferme','Ferme du Pont','ferme',18,620],['lieu:hameau','Long Croft','hameau',16,620],['lieu:marche','Marché','marche',16,620,1300],['lieu:maisons','Les Ormes','maisons',16,620,1300],['lieu:habA','Rue du Moulin','habA',14,620,1300],['lieu:habB','Rue du Puits','habB',14,620,1300]]
 .map(([ref,nom,k,h,de,a=1e9])=>{const e=document.createElement('span');e.textContent=nom;boite.append(e);return{ref,e,k,h,de,a}});// de, a : distances entre lesquelles on lit ce nom
const PLACE=[0,-16,-32,-48].flatMap(b=>[0,-.22,.22,-.42,.42].map(a=>[a,b]));// décalages d'un nom : en largeurs d'étiquette, puis en pixels
let panneaux=[];// ce que la page pose sur la carte, et qui couperait un nom en deux : {x, y, l, h}
let vus=[];// ce qui est affiché à cet instant : pastilles {x, y, k, p} et noms {x, y, l, h, ref}
/* m : pixels pour un mètre, à cet endroit */
function jetons(D){const V=[],c=Rd.cam,f=innerHeight/2/Math.tan(c.fov*PI/360),par={};for(const o of ici)(par[o.k]=par[o.k]||[]).push(o);let j=0;
 for(const k in par){const G=par[k],n=G.length,A=G.map(o=>Rd.ecran(o.x,o.z+6.5,o.y)),d=Math.hypot(c.position.x-L[k].x,c.position.y-G[0].z,c.position.z-L[k].y),m=f/d,mx=A.reduce((s,a)=>s+a[0],0)/n,my=A.reduce((s,a)=>s+a[1],0)/n,devant=A.every(a=>a[2]);
  const seul=n>1&&m*100<52,s=Math.max(0,Math.min(1,(m*15-26)/18)),col=n<4?n:Math.ceil(n/2);// une pastille pour tout le lieu s'il est minuscule ; sinon une par pop, écartées tant que leurs vraies places se confondent
  for(let i=0;i<(seul?1:n);i++){const o=G[i],e=JETONS[j++],on=C&&(seul?G.some(o=>C.pops.includes(o.p.id)):C.pops.includes(o.p.id)),r=Math.floor(i/col),large=r?n-col:col,gx=mx+((i%col)-(large-1)/2)*30,gy=my+r*27,x=seul?mx:gx+(A[i][0]-gx)*s,y=seul?my:gy+(A[i][1]-gy)*s,ok=devant&&x>-20&&y>-20&&x<innerWidth+20&&y<innerHeight+20;
   e.hidden=!ok;if(!ok)continue;e.className=on?'on':'';e.style.setProperty('--c',on?'#ff7a1a':CLASSE[Vie.classe(o.p)]);e.textContent=seul?n:'';e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;V.push({x,y,k,p:seul?null:o.p,m})}}
 while(j<JETONS.length)JETONS[j++].hidden=true;
 /* les noms : au-dessus de leur lieu, sinon un peu de côté ou plus haut ; on cache celui qui n'a plus de place */
 for(const n of NOMS){const t=L[n.k],p=D>n.de&&D<=n.a&&Rd.ecran(t.x,sol(t.x,t.y)+n.h,t.y);let ok=p&&p[2]&&p[0]>-80&&p[0]<innerWidth+80&&p[1]>-20&&p[1]<innerHeight+40;if(ok){n.e.hidden=false;n.l=n.l||n.e.offsetWidth;n.H=n.H||n.e.offsetHeight;
   const y0=p[1]-10-n.H/2,gene=([a,b])=>V.some(v=>Math.abs(v.x-p[0]-a*n.l)<(n.l+(v.l||26))/2-2&&Math.abs(v.y-y0-b)<(n.H+(v.h||26))/2-3)||panneaux.some(v=>Math.abs(v.x-p[0]-a*n.l)<(n.l+v.l)/2+4&&Math.abs(v.y-y0-b)<(n.H+v.h)/2+4);n.c=[PLACE[0],n.c||PLACE[0],...PLACE].find(c=>!gene(c));ok=!!n.c;
   if(ok){const[a,b]=n.c,x=p[0]+a*n.l,y=y0+b;n.e.style.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-50%)`;n.e.style.setProperty('--t',8-b+'px');n.e.style.setProperty('--x',-a*n.l+'px');V.push({x,y,l:n.l,h:n.H,ref:n.ref,k:n.k})}}n.e.hidden=!ok}
 vus=V}
/* ---------- ce qu'on pointe ---------- */
const bati=S.tiles.flatMap(t=>t.houses.map(h=>({t,h})));
/* le premier bâtiment, ou le sol, que rencontre le regard ; donne la tuile */
function viser(px,py){const o=Rd.cam.position,d=new T.Vector3(px/innerWidth*2-1,1-py/innerHeight*2,.5).unproject(Rd.cam).sub(o).normalize();let b=1e9,t=null;
 for(const{t:u,h}of bati){const k=entree(h,o,d);if(k<b){b=k;t=u}}
 if(d.y<-.01)for(let k=Math.max(0,(o.y-60)/-d.y),F=(o.y+16)/-d.y;k<Math.min(b,F);k+=1.5){const x=o.x+d.x*k,y=o.z+d.z*k;if(o.y+d.y*k<=sol(x,y))return tuile(x,y)||null}
 return t}
/* du plus précis au plus large ; null si l'on a touché le vide */
function pointer(px,py,doigt=24){let m=null,b=doigt;for(const v of vus){if(v.ref)continue;const d=Math.hypot(v.x-px,v.y-py);if(d<b){b=d;m=v}}
 if(b>13)for(const v of vus)if(v.ref&&Math.abs(px-v.x)<v.l/2+3&&Math.abs(py-v.y)<v.h/2+3)return v.ref==='commune'?['commune']:Fiches.niveaux(S,L[v.k]);
 if(!m)for(const o of ici){const v=vus.find(v=>v.p===o.p);if(!v||v.m<5)continue;const p=Rd.ecran(o.x,o.z+1.5,o.y);if(Math.hypot(p[0]-px,p[1]-py)<5.5*v.m)m=v}// de près, on touche les silhouettes
 if(m)return Fiches.niveaux(S,L[m.k],m.p);const t=viser(px,py);return t&&Fiches.niveaux(S,t)}
/* ---------- */
const coins=t=>[0,1,2,3,4,5].map(d=>[t.x+R*Math.cos((d+.5)*PI/3),t.y+R*Math.sin((d+.5)*PI/3)]);
return{pointer,
 /* l'état a changé : les pops ont pu changer de lieu */
 maj(e){E=e;placer();silhouettes();surligner()},
 choisir(ref){choisi=ref;surligner()},
 /* les points à garder à l'écran : l'objet choisi, ou tout ce qui s'allume avec lui */
 points(tout){if(!C)return[];if(tout)return[...C.fort,...C.fin].flat().flatMap(coins);if(choisi.startsWith('pop')){const o=ici.find(o=>o.p.id===C.pops[0]);return[[o.x-8,o.y-8],[o.x+8,o.y+8]]}return C.ici.flatMap(coins)},
 panneaux(R){panneaux=R.map(r=>({x:r.x+r.width/2,y:r.y+r.height/2,l:r.width,h:r.height}))},
 image(){taille.value=2*Math.tan(Rd.cam.fov*PI/360)/innerHeight;corps.visible=ombre.visible=Cam.E.D<2600;jetons(Cam.E.D)},
 survol:(px,py)=>vus.some(v=>v.ref?Math.abs(px-v.x)<v.l/2&&Math.abs(py-v.y)<v.h/2:Math.hypot(v.x-px,v.y-py)<15)}}
