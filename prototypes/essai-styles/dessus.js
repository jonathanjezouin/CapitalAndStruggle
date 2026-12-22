/* Rendu vu du ciel : textures de TheAgeOfCapital pour l'herbe, la terre et les cultures ; toits et arbres dessinés par le code. */
function Dessus(cv,TX){
const g=cv.getContext('2d'),X0=-165,Y0=-150,P=8,F=document.createElement('canvas');F.width=330*P;F.height=300*P;const f=F.getContext('2d');let PAS=[],feu=null,sel=null,tout=false;
const rgb=(c,k=1,a=1)=>`rgba(${c.map(v=>Math.min(255,v*k)|0).join()},${a})`;
const motif=(im,m,a=0)=>{const p=f.createPattern(im,'repeat'),k=m/im.width;p.setTransform(new DOMMatrix().rotate(a*180/PI).scale(k));return p};
const chemin=(L,c=true)=>{f.beginPath();L.forEach((p,i)=>i?f.lineTo(p[0],p[1]):f.moveTo(p[0],p[1]));if(c)f.closePath()};
const contourT=(t,w=true)=>[0,1,2,3,4,5].flatMap(d=>edgePts(t,d,w));
function toit(h,o={}){const{toit:c}=o.toit?o:aspect(h),s=h.s;f.save();f.translate(h.x,h.y);f.rotate(h.a);const w=h.w/2+.5,d=h.d/2+.5;// lumière du nord-ouest
 const n=Math.cos(h.a)*-.6-Math.sin(h.a)*.6>0?1:0;for(const k of[0,1]){f.fillStyle=rgb(c,(k===n)?1.1:.8);f.fillRect(-w,k?0:-d,2*w,d);f.fillStyle=rgb(c,.55,.45);for(let y=.55;y<d;y+=.55)f.fillRect(-w,k?y:-y,2*w,.09);for(let i=0;i<w*d*1.6;i++){f.fillStyle=H(i,s*9999,k)<.5?'rgba(255,240,210,.13)':'rgba(20,10,10,.15)';f.fillRect(-w+H(i,s*999,k+3)*(2*w-.6),(k?0:-d)+Math.floor(H(i,s*999,k+5)*d/.55)*.55,.6,.5)}}
 f.fillStyle=rgb(c,1.3);f.fillRect(-w,-.16,2*w,.32);f.strokeStyle='rgba(30,20,15,.6)';f.lineWidth=.16;f.strokeRect(-w,-d,2*w,2*d);
 for(const x of o.toit?[]:h.w>9?[-w+1.6,w-1.6]:[-w+1.6]){f.fillStyle='rgba(20,15,20,.4)';f.fillRect(x-.3,-.2,1.5,1.4);f.fillStyle='#9c6048';f.fillRect(x-.55,-.55,1.1,1.1);f.fillStyle='#30282a';f.fillRect(x-.25,-.25,.5,.5)}
 if(o.toit)for(let x=-w+4;x<w-3;x+=6){f.fillStyle='#c9d6dc';f.fillRect(x,-d*.62,3,1.6);f.fillStyle='#7d8b94';f.fillRect(x,d*.4,3,1.6)}f.restore()}
function ombre(C,l){const dx=l*.62,dy=l*.5;f.beginPath();const Q=C.concat(C.map(p=>[p[0]+dx,p[1]+dy]));const cr=(o,a,b)=>(a[0]-o[0])*(b[1]-o[1])-(a[1]-o[1])*(b[0]-o[0]);Q.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);const lo=[],up=[];for(const p of Q){while(lo.length>1&&cr(lo.at(-2),lo.at(-1),p)<=0)lo.pop();lo.push(p)}for(const p of Q.reverse()){while(up.length>1&&cr(up.at(-2),up.at(-1),p)<=0)up.pop();up.push(p)}lo.slice(0,-1).concat(up.slice(0,-1)).forEach((p,i)=>i?f.lineTo(...p):f.moveTo(...p));f.closePath();f.fill()}
function route(t,r,c,w,etape){const L=r.p;chemin(L,false);f.lineWidth=w*2;f.lineCap='butt';f.lineJoin='round';if(etape===0){f.strokeStyle=c>1&&lit(t)?'#c9c1ad':'rgba(92,76,48,.5)';f.lineWidth=2*w+(c>1?4:1.2);f.stroke()}else{f.strokeStyle=c===3?'#87837c':motif(TX.terre,14);f.stroke();if(c===2){f.strokeStyle='rgba(214,206,186,.5)';f.stroke()}}}
function construire(){f.setTransform(P,0,0,P,-X0*P,-Y0*P);f.clearRect(X0,Y0,330,300);const T=VUES.map(k=>M.get(k));
 // sol
 for(const t of T){const L=contourT(t);chemin(L);f.save();f.clip();f.fillStyle=motif(TX.herbe,64);f.fillRect(X0,Y0,330,300);const[cx,cy]=ctr(t);
  if(t.type==='champ'){const a=H(id(t),22)*PI;f.fillStyle=motif(TX.champ,46,-a);f.globalAlpha=.95;f.fillRect(X0,Y0,330,300);f.globalAlpha=1;if(H(id(t),21)<.5){f.globalCompositeOperation='color';f.fillStyle='rgba(204,164,64,.75)';f.fillRect(X0,Y0,330,300);f.globalCompositeOperation='screen';f.fillStyle='rgba(120,96,30,.45)';f.fillRect(X0,Y0,330,300);f.globalCompositeOperation='source-over'}}
  if(t.type==='bois'){f.fillStyle='rgba(24,40,10,.45)';f.fillRect(X0,Y0,330,300)}
  const d=t.type==='travail'?.85:t.type==='hab'?Math.min(.85,(t.pops-1.5)/8):0;if(d>0){f.fillStyle=motif(TX.terre,26);for(let y=-56;y<=56;y+=2.5)for(let x=-52;x<=52;x+=2.5){const X=cx+x,Y=cy+y;if(lisse(X/6,Y/6,9)*.6+lisse(X/13,Y/13,8)*.4<d){f.globalAlpha=.42;f.beginPath();f.arc(X,Y,2.6,0,7);f.fill()}}f.globalAlpha=1}
  f.restore()}
 // relief : falaises, et ombre légère des pentes
 for(const t of T)for(let d=0;d<6;d++){const n=nb(t,d);if(!n||!rup(t,n)||t.h<n.h||!VUES.includes(key(n.q,n.r)))continue;const e=edgePts(t,d),[cx,cy]=ctr(t),out=[Math.cos(d*PI/3),Math.sin(d*PI/3)],dz=t.h-n.h,E=1.5+dz*.22;f.fillStyle='rgba(18,18,30,.4)';if(out[0]*.62+out[1]*.5>-.3)ombre(e.map(p=>[p[0],p[1]]),dz*.7);const lo=e.map(p=>[p[0]+out[0]*E,p[1]+out[1]*E]);chemin([...e,...lo.slice().reverse()]);f.fillStyle='#8d806c';f.fill();e.forEach((p,i)=>{for(let j=0;j<4;j++){const u=j/4,q=e[Math.min(10,i+1)],x=p[0]+(q[0]-p[0])*u,y=p[1]+(q[1]-p[1])*u;f.strokeStyle=H(i,j,d)<.5?'rgba(50,42,36,.6)':'rgba(225,214,190,.5)';f.lineWidth=.3+H(i,j,9)*.5;f.beginPath();f.moveTo(x,y);f.lineTo(x+out[0]*E*(.5+H(i,j,2)*.5),y+out[1]*E*(.5+H(i,j,2)*.5));f.stroke()}});chemin(e,false);f.strokeStyle='#4d4437';f.lineWidth=.5;f.stroke()}
 // routes
 for(const s of[0,1])for(const t of T)geo(t).road.forEach((r,i)=>route(t,r,t.links[i].c,CL[t.links[i].c].w/2,s));
 for(const t of T)geo(t).road.forEach((r,i)=>{if(t.links[i].c!==3)return;for(let j=1;j<r.p.length;j++){const a=r.p[j-1],b=r.p[j],l=Math.hypot(b[0]-a[0],b[1]-a[1]);for(let u=0;u<l;u+=.6)for(let v=-3.8;v<=3.8;v+=.62){const h=H(j*50+u*10,v*10,i);f.fillStyle=h<.5?'rgba(40,38,40,.2)':'rgba(232,226,214,.2)';f.fillRect(a[0]+(b[0]-a[0])*u/l-(b[1]-a[1])/l*v-.2,a[1]+(b[1]-a[1])*u/l+(b[0]-a[0])/l*v-.2,.45,.42)}}});
 // ombres puis objets, des plus bas aux plus hauts
 const A=arbres(),HS=T.flatMap(t=>t.houses).sort((a,b)=>a.f-b.f),US=T.filter(t=>t.type==='travail').map(usine).filter(Boolean);f.fillStyle='rgba(16,16,30,.36)';const n8=(x,y,r)=>[0,1,2,3,4,5,6,7].map(i=>[x+Math.cos(i*PI/4)*r,y+Math.sin(i*PI/4)*r]);
 HS.forEach(h=>ombre(corners(h),h.f*3+2));US.forEach(u=>{ombre(corners(u),19);ombre(n8(u.cx,u.cy,1.8),34)});A.forEach(a=>ombre(n8(a.x,a.y,a.r*.95),a.r*1.6));
 HS.forEach(h=>toit(h));US.forEach(u=>{toit(u,{toit:TOIT.ardoise});f.fillStyle='#a4583f';f.beginPath();f.arc(u.cx,u.cy,2.2,0,7);f.fill();f.fillStyle='#241d1c';f.beginPath();f.arc(u.cx,u.cy,1.2,0,7);f.fill()});
 A.forEach(a=>{const V=[[62,98,40],[78,108,44],[40,78,46],[72,100,44]][a.v];for(let i=0;i<16;i++){const q=i<8?a.r*.78:i<14?a.r*.42:0,b=i*2.4,x=a.x+Math.cos(b)*q,y=a.y+Math.sin(b)*q;f.fillStyle=rgb(V,(i<8?.72:i<14?.98:1.2)-(Math.cos(b)+Math.sin(b))*.13+H(i,a.x*9)*.16);f.beginPath();f.arc(x,y,a.r*(.42-(i>13?.08:0)),0,7);f.fill()}});
 PAS=passants();feu=US[0]}
const COAT=['#3f4a5c','#7a3b2e','#5b5a3a','#8a7a5a','#4b3a4d'];
function rendre(v,W,Hh,d,tm){g.setTransform(1,0,0,1,0,0);g.fillStyle='#d9d3bf';g.fillRect(0,0,cv.width,cv.height);const k=v.k*d;g.setTransform(k,0,0,k,W*d/2-v.x*k,Hh*d/2-v.y*k);g.imageSmoothingQuality='high';g.drawImage(F,X0,Y0,330,300);
 for(const p of PAS){const o=ou(p,tm);g.save();g.translate(o.x,o.y);g.rotate(o.a);g.scale(1.25,1.25);g.fillStyle='rgba(16,16,30,.3)';if(p.cart){g.fillRect(-2,-.6,6,2);g.fillStyle='#8a6238';g.fillRect(-2.3,-.95,3,1.9);g.fillStyle='#d9c79a';g.fillRect(-2,-.7,2.4,1.4);g.fillStyle='#6a4630';g.beginPath();g.ellipse(2.4,0,1.2,.42,0,0,7);g.ellipse(3.7,0,.5,.24,0,0,7);g.fill()}else{g.beginPath();g.ellipse(.35,.3,.42,.6,0,0,7);g.fill();g.fillStyle=COAT[p.c];g.beginPath();g.ellipse(0,0,.34,.58,0,0,7);g.fill();g.fillStyle='#2d2a2a';g.beginPath();g.arc(.05,0,.29,0,7);g.fill()}g.restore()}
 if(feu)for(let i=0;i<14;i++){const u=(i/14+tm*.035)%1;g.fillStyle=`rgba(196,190,182,${.55*Math.sin(PI*u)})`;g.beginPath();g.arc(feu.cx+u*34+Math.sin(i*2)*2*u,feu.cy-u*9,1.5+u*6,0,7);g.fill()}
 for(const q of VUES)if(q===sel||tout){const L=contourT(M.get(q),false);g.beginPath();L.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.strokeStyle=q===sel?'#be3a1c':'rgba(255,252,240,.8)';g.lineWidth=(q===sel?3:1.3)/v.k;g.stroke()}}
return{construire,rendre,contour(s,t){sel=s;tout=t}}}
