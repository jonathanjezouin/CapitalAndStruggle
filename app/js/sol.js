/* Le sol en voxels, pour une carte de toute taille.
   Il n'y a pas de maillage de la vallée : une grille suit le regard, entourée d'anneaux deux fois plus grossiers à chaque fois,
   et la carte graphique y pose l'altitude. Le coût ne dépend donc pas de la taille de la carte. */
import * as T from '../lib/three.module.min.js';
import { PAS, hasard } from './monde.js';

export const SOLEIL = new T.Vector3(190, 215, 150).normalize(); // matin, sud-est : face à la vallée, c'est là que les pentes se lisent le mieux
export const LUMIERE = `
uniform vec3 uSoleil,uBrume;uniform vec2 uLoin;
vec3 eclairer(vec3 c,vec3 n){float s=max(0.,dot(n,uSoleil));return c*(vec3(.50,.53,.58)*(.72+.28*n.y)+vec3(.74,.69,.60)*s);}
vec3 brume(vec3 c,float d){return mix(c,uBrume,.72*smoothstep(uLoin.x,uLoin.y,d));}`;

const COMMUN = `
precision highp float;precision highp int;precision highp sampler2D;
uniform sampler2D uZ,uN,uB,uG,uV,uS;uniform vec4 uC,uT;uniform float uP,uFlou;uniform vec3 uF;
vec2 surN(vec2 p){return((p+uC.xy*.5)/${PAS.toFixed(1)}+.5)/uC.zw;}
vec4 bruit(vec2 p){return textureLod(uB,p/1536.,0.);}
float hasard(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
/* la tuile au point p : colonne et rang */
ivec2 tuile(vec2 p){float v=(p.y+uC.y*.5)/uT.y-.5,u=(p.x+uC.x*.5)/uT.x-.5-v*.5;vec3 a=vec3(u,v,-u-v),r=round(a),d=abs(r-a);
 if(d.x>d.y&&d.x>d.z)r.x=-r.y-r.z;else if(d.y>d.z)r.y=-r.x-r.z;int R=clamp(int(r.y),0,int(uT.w)-1);return ivec2(clamp(int(r.x)+int(floor(r.y*.5)),0,int(uT.z)-1),R);}
vec2 milieu(ivec2 t){return vec2((float(t.x)+.5+float(t.y&1)*.5)*uT.x,(float(t.y)+.5)*uT.y)-uC.xy*.5;}
ivec2 dessinee(vec2 p){return tuile(p+(bruit(p).rg-.5)*uFlou);}
ivec4 contenu(ivec2 t){return ivec4(texelFetch(uG,t,0)*255.+.5);}
int nature(ivec2 t){return contenu(t).r&7;}`;

const SOMMETS = `${COMMUN}
in vec4 c;uniform vec2 uO;uniform vec4 uTrou;uniform float uBord,uVox,uHaut;
out vec3 vW;out float vFeuille;flat out vec2 vQ;
float altitude(vec2 p){vec2 a=clamp((p+uC.xy*.5)/${PAS.toFixed(1)},vec2(0.),uC.zw-1.001),f=fract(a);ivec2 i=ivec2(a);
 float z=mix(mix(texelFetch(uZ,i,0).r,texelFetch(uZ,i+ivec2(1,0),0).r,f.x),mix(texelFetch(uZ,i+ivec2(0,1),0).r,texelFetch(uZ,i+ivec2(1,1),0).r,f.x),f.y);return z;}
void main(){vec2 m=uC.xy*.5,p=clamp(uO+(c.xy+c.zw)*uP,-m,m),q=uVox>.5?clamp(uO+(c.xy+.5)*uP,-m,m):p;
 float y=altitude(q),d=textureLod(uN,surN(q),0.).a*127.5-32.;if(d<0.)y-=min(1.,-d*.7);
 /* au loin, les arbres ne sont plus posés un par un : la forêt soulève le sol */
 float k=smoothstep(.82,1.,distance(q,uF.xz)/uF.y);vFeuille=0.;
 if(k>0.&&d>5.&&nature(dessinee(q))==2){vFeuille=k;y+=k*(5.+7.*hasard(floor(q/max(6.,uP))));}
 if(uVox>.5)y=floor(y/uHaut+.5)*uHaut;
 bool bord=c.x<.5||c.y<.5||c.x>uBord-.5||c.y>uBord-.5;float e=uVox>.5?0.:uP*.01;
 if(bord||(q.x>uTrou.x+e&&q.y>uTrou.y+e&&q.x<uTrou.z-e&&q.y<uTrou.w-e))y-=3.+uP*2.;
 vW=vec3(p.x,y,p.y);vQ=q;gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;

const FRAGMENTS = `${COMMUN}${LUMIERE}
in vec3 vW;in float vFeuille;flat in vec2 vQ;uniform float uVox,uPx,uGrille,uEau;uniform vec2 uChoix;uniform vec3 uOeil;
layout(location=0) out vec4 sortie;
/* blé, seigle, avoine, jachère, labour nu : la parcelle choisit ; en dernier, la friche que personne ne cultive */
const vec3 LAB[6]=vec3[6](vec3(.76,.67,.38),vec3(.72,.69,.46),vec3(.60,.64,.36),vec3(.55,.60,.34),vec3(.60,.50,.37),vec3(.57,.59,.38));
void main(){
 vec3 g=normalize(cross(dFdx(vW),dFdy(vW)));if(g.y<0.)g=-g;
 float pas=uP*.5;vec2 p=uVox>.5?vQ:(floor(vW.xz/pas)+.5)*pas;
 vec4 t=textureLod(uN,surN(p),max(0.,log2(uP/${PAS.toFixed(1)})));vec3 n=vec3((t.r*255.-128.)/127.,0.,(t.g*255.-128.)/127.);n.y=sqrt(max(.05,1.-dot(n,n)));
 float d=textureLod(uN,surN(p),0.).a*127.5-32.,loin=distance(vW,uOeil),px=uPx*loin,h=hasard(floor(p/max(1.,pas*2.))),mur=uVox>.5?smoothstep(.6,.4,g.y):0.;
 vec4 b=bruit(p),b2=bruit(p*.21+77.);ivec2 T=dessinee(p);ivec4 K=contenu(T);int s=K.r&7;float ht=hasard(vec2(T)*1.7+3.);vec3 c;
 if(s==2)c=vFeuille>.0?mix(vec3(.30,.41,.20),vec3(.40,.51,.25),hasard(floor(p/max(6.,uP))+9.))*(.9+.2*b.a):mix(vec3(.30,.38,.19),vec3(.38,.44,.23),b.b);
 else if(s==1)c=mix(vec3(.46,.56,.31),vec3(.55,.62,.37),b.b*.7+b.a*.3);
 else if(s==3)c=mix(mix(vec3(.52,.52,.30),vec3(.60,.55,.37),b.a),vec3(.53,.45,.42),smoothstep(.5,.62,b.b));
 else if(s==5)c=mix(vec3(.66,.58,.46),vec3(.52,.57,.34),smoothstep(.45,.62,b.b*.6+b.a*.4)*smoothstep(12.,3.,uP));
 else if(s==6)c=mix(vec3(.62,.56,.40),vec3(.47,.57,.30),smoothstep(.38,.55,b.b*.5+b.a*.5));
 else if(s==7)c=mix(vec3(.30,.28,.27),vec3(.47,.42,.35),smoothstep(.45,.6,b.b));
 else{int q=K.g&7;c=LAB[q];if(q<5){float o=float(K.g>>3)*.3927;c*=1.+.07*sin(dot(p,vec2(cos(o),sin(o)))*1.9)*smoothstep(1.2,.3,px);}c=mix(c,vec3(.55,.61,.37),.12+.2*b2.b);}
 /* la haie ou le talus entre deux parcelles */
 if(px<5.&&s<2){ivec2 T2=dessinee(p+vec2(3.,0.)),T3=dessinee(p+vec2(0.,3.));if(any(notEqual(contenu(T2).ba,K.ba))||any(notEqual(contenu(T3).ba,K.ba)))c=mix(c,vec3(.33,.43,.21),.75*smoothstep(5.,2.5,px));}
 c=mix(c,c*vec3(1.05,1.,.9),b2.b);
 /* prés humides au bord de l'eau, roche dans les falaises */
 c=mix(c,vec3(.46,.58,.28),.6*smoothstep(26.,4.,d));
 vec3 roc=mix(vec3(.56,.50,.42),vec3(.46,.41,.34),hasard(vec2(floor(vW.y*.5),floor((p.x+p.y)*.12))));
 c=mix(c,roc,smoothstep(.35,.7,t.b+(b.a-.5)*.5)*(1.-.7*vFeuille));
 c*=1.+(.13*h-.065)*(1.-.6*smoothstep(4.,40.,uP));
 float rel=1.6+1.3*smoothstep(4.,48.,uP);n=normalize(vec3(n.x*rel,n.y,n.z*rel));
 float eau=1.-smoothstep(-.3,.3+px*.3,d-clamp(max(px*1.15,uP*.45)-2.,0.,24.));
 /* routes, puis quais de pierre et chemin de halage au bord du canal */
 vec4 r=textureLod(uV,surN(p),0.);float demi=r.b*31.875,re=max(length((r.rg*255.-128.)*.251969),length((texelFetch(uV,clamp(ivec2(surN(p)*uC.zw),ivec2(0),ivec2(uC.zw)-1),0).rg*255.-128.)*.251969)-7.1)-demi-clamp(max(px*.8,uP*.3)-1.2,0.,mix(7.,22.,r.a));
 if(demi>.5)c=mix(c,mix(vec3(.72,.62,.45),vec3(.70,.67,.59),r.a)*(.95+.1*h),(1.-smoothstep(-.4,.4+px*.5,re))*mix(.85,1.,r.a));
 if((contenu(tuile(p)).r&8)!=0){c=mix(c,vec3(.72,.63,.46),1.-smoothstep(5.5,6.5,d));c=mix(c,vec3(.62,.60,.55)*(.9+.2*h),1.-smoothstep(2.2,2.8+px*.4,d));}
 vec4 sel=texelFetch(uS,T,0);c=mix(c,sel.rgb,sel.a*(1.-.55*vFeuille));
 c=eclairer(c,n);c*=1.-mur*(.03+.17*t.b);
 if(uEau>.5&&eau>0.){vec3 w=mix(vec3(.36,.52,.58),vec3(.25,.42,.52),smoothstep(0.,-14.,d))*(.97+.06*hasard(floor(p/max(2.,pas*2.))));c=mix(c,w,eau);}
 /* le contour des tuiles, à la demande ; celui de la tuile choisie, toujours */
 ivec2 v=tuile(vW.xz);vec2 q=vW.xz-milieu(v),a=abs(q);float e=uT.x*.5-max(a.x,a.x*.5+a.y*.8660254);
 if(uGrille>.5)c=mix(c,vec3(.12,.11,.09),.5*(1.-smoothstep(px*.5,px*1.3+.15,e))*smoothstep(uT.x/7.,uT.x/16.,px));
 if(vec2(v)==uChoix)c=mix(c,vec3(1.,.62,.12),1.-smoothstep(max(1.2,px*2.2),max(1.5,px*3.),e));
 sortie=vec4(brume(c,loin),1.);}`;

/* une grille de n cases de côté ; creuse, il lui manque le milieu, que l'anneau plus fin recouvre */
const QUARTIERS = 24;
function grille(n, voxel, creuse) {
  const g = new T.BufferGeometry(), dt = (n - 2) / 4 - 3, vide = (i, j) => creuse && Math.abs(i + .5 - n / 2) < dt && Math.abs(j + .5 - n / 2) < dt, ix = [];
  let c, face;
  if (voxel) { // une case = quatre sommets à la même altitude ; les murs relient les cases voisines
    c = new Int16Array(n * n * 16); let o = 0;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { c[o++] = i; c[o++] = j; c[o++] = u; c[o++] = v; }
    face = (a, b, d, e) => ix.push(a, d, b, a, e, d);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { if (vide(i, j)) continue; const k = 4 * (i + n * j); face(k, k + 1, k + 2, k + 3); if (i < n - 1) face(k + 1, k + 4, k + 7, k + 2); if (j < n - 1) face(k + 3, k + 2, k + 4 * n + 1, k + 4 * n); }
  } else {
    const m = n + 1; c = new Int16Array(m * m * 4); for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { c[4 * (i + m * j)] = i; c[4 * (i + m * j) + 1] = j; }
    /* les cases sont rangées par direction autour du centre, sur deux tours : on peut n'en dessiner qu'un quartier */
    const S = Array.from({ length: QUARTIERS }, () => []);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) if (!vide(i, j)) { const k = i + m * j; S[Math.floor((Math.atan2(j + .5 - n / 2, i + .5 - n / 2) / (2 * Math.PI) + 1) * QUARTIERS) % QUARTIERS].push(k, k + m + 1, k + 1, k, k + m, k + m + 1); }
    g.debuts = [0]; for (const t of creuse ? [...S, ...S] : S) { for (const v of t) ix.push(v); g.debuts.push(ix.length); }
  }
  g.setAttribute('c', new T.BufferAttribute(c, 4)); g.setIndex(new T.BufferAttribute(new Uint32Array(ix), 1)); return g;
}

export function Sol(M, scene, communs) {
  const image = (d, l, h, f, t, filtre, plus = {}) => { const x = new T.DataTexture(d, l, h, f, t); x.minFilter = x.magFilter = filtre; Object.assign(x, plus); x.needsUpdate = true; return x; };
  const nat = new Uint8Array(M.n * 4), canal = new Set(M.eaux.filter(e => e.type === 'canal').flatMap(e => e.tuiles)), sel = new Uint8Array(M.n * 4);
  for (let i = 0; i < M.n; i++) { const p = M.parcelle[i]; nat[4 * i] = M.nature[i] + (canal.has(i) ? 8 : 0); nat[4 * i + 1] = (p < 0 ? 5 : M.culture(p)) + 8 * Math.floor(hasard(p, 9) * 8); nat[4 * i + 2] = p + 1 & 255; nat[4 * i + 3] = p + 1 >> 8; }
  const U = {
    uZ: { value: null }, uN: { value: null },
    uB: { value: image(M.B, M.TB, M.TB, T.RGBAFormat, T.UnsignedByteType, T.LinearFilter, { wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping }) },
    uG: { value: image(nat, M.NC, M.NR, T.RGBAFormat, T.UnsignedByteType, T.NearestFilter) }, uV: { value: null }, uS: { value: image(sel, M.NC, M.NR, T.RGBAFormat, T.UnsignedByteType, T.NearestFilter) },
    uC: { value: new T.Vector4(M.W, M.H, M.NX, M.NY) }, uT: { value: new T.Vector4(M.L, M.R, M.NC, M.NR) }, uFlou: { value: M.FLOU },
    uF: { value: new T.Vector3() }, uPx: { value: .001 }, uGrille: { value: 0 }, uEau: { value: 1 }, uChoix: { value: new T.Vector2(-9, -9) }, uOeil: { value: new T.Vector3() }, ...communs,
  };
  const ETAGES = 11, etages = []; let n = 0, s0 = 1, G = null;
  for (let k = 0; k < ETAGES; k++) {
    const u = { ...U, uP: { value: 1 }, uO: { value: new T.Vector2() }, uTrou: { value: new T.Vector4(1, 1, -1, -1) }, uBord: { value: 0 }, uVox: { value: 0 }, uHaut: { value: .5 } };
    const o = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: u, vertexShader: SOMMETS, fragmentShader: FRAGMENTS, side: T.DoubleSide }));
    o.frustumCulled = false; o.visible = false; scene.add(o); etages.push({ o, u });
  }

  /* la tranche de terre, au bord de la carte */
  const socle = new T.Mesh(new T.BufferGeometry(), new T.ShaderMaterial({ glslVersion: T.GLSL3, uniforms: U, side: T.DoubleSide,
    vertexShader: 'in float f;out float vF;out vec3 vW;void main(){vF=f;vW=position;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',
    fragmentShader: `precision highp float;${LUMIERE}in float vF;in vec3 vW;uniform vec3 uOeil;layout(location=0) out vec4 sortie;
     void main(){float h=vF+6.*sin((vW.x+vW.z)*.004)+3.*sin((vW.x-vW.z)*.011);vec3 c=h<5.?vec3(.45,.34,.23):mix(vec3(.55,.46,.36),vec3(.47,.40,.33),step(.5,fract(h/46.)));c*=1.-.3*smoothstep(0.,500.,vF);sortie=vec4(brume(c,distance(vW,uOeil)),1.);}` }));
  socle.frustumCulled = false; scene.add(socle);

  return {
    U, etages,
    /* le sol est calculé : on l'envoie à la carte graphique */
    poser() {
      U.uZ.value = image(M.Z, M.NX, M.NY, T.RedFormat, T.FloatType, T.NearestFilter, { internalFormat: 'R32F' });
      U.uN.value = image(M.N, M.NX, M.NY, T.RGBAFormat, T.UnsignedByteType, T.LinearFilter, { minFilter: T.LinearMipmapLinearFilter, generateMipmaps: true });
      U.uV.value = image(M.V, M.NX, M.NY, T.RGBAFormat, T.UnsignedByteType, T.LinearFilter);
      let bas = 1e9; for (const z of M.Z) if (z < bas) bas = z; bas -= 90;
      const p = [], f = [], ix = [], a = M.W / 2, b = M.H / 2, bord = (x0, y0, x1, y1) => { const m = Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 20); for (let i = 0; i <= m; i++) { const x = x0 + (x1 - x0) * i / m, y = y0 + (y1 - y0) * i / m, z = M.altitude(x, y), k = p.length / 3; p.push(x, z, y, x, bas, y); f.push(0, z - bas); if (i) ix.push(k - 2, k - 1, k, k - 1, k + 1, k); } };
      bord(-a, -b, a, -b); bord(a, -b, a, b); bord(a, b, -a, b); bord(-a, b, -a, -b);
      socle.geometry.setAttribute('position', new T.Float32BufferAttribute(p, 3)); socle.geometry.setAttribute('f', new T.Float32BufferAttribute(f, 1)); socle.geometry.setIndex(ix);
    },
    /* teinter des tuiles : une liste de [tuile, rouge, vert, bleu, force], de 0 à 255 */
    teinter(L) { sel.fill(0); for (const [i, ...c] of L) sel.set(c, 4 * i); U.uS.value.needsUpdate = true; },
    /* finesse : nombre de cases par côté, de la forme 4m + 2 pour que les anneaux s'emboîtent */
    finesse(m) { if (m === n) return; n = m; if (G) Object.values(G).forEach(g => g.dispose()); G = { v: grille(n, true, false), V: grille(n, true, true), l: grille(n, false, false), L: grille(n, false, true) }; },
    /* centre : ce qu'on regarde ; vue : largeur de sol visible */
    suivre(x, y, vue, D, yaw, loin) {
      const v = Math.log2(Math.max(1, vue * .85 / n)); if (Math.abs(v - Math.log2(s0)) > .62) s0 = 2 ** Math.round(v);
      let trou = null;
      etages.forEach(({ o, u }, k) => {
        const s = s0 * 2 ** k, cx = Math.round(x / (2 * s)) * 2 * s, cy = Math.round(y / (2 * s)) * 2 * s, voxel = k < 2 && s <= 4, r = (n / 2 - 1) * s;
        const bord = trou ? trou[2] - x : 0; o.visible = bord < loin && (!trou || trou[0] > -M.W / 2 || trou[1] > -M.H / 2 || trou[2] < M.W / 2 || trou[3] < M.H / 2); if (!o.visible) return;
        /* plus loin que l'œil, on ne voit d'un anneau que le côté vers lequel on regarde */
        const g = G[voxel ? (k ? 'V' : 'v') : (k ? 'L' : 'l')]; if (o.source !== g) { o.source = g; o.geometry = new T.BufferGeometry(); o.geometry.setAttribute('c', g.getAttribute('c')); o.geometry.setIndex(g.index); }
        if (g.debuts && k && bord > D * 1.3) { const d = ((Math.floor(((-Math.PI / 2 - yaw) / (2 * Math.PI) + 2) * QUARTIERS) % QUARTIERS) + QUARTIERS) % QUARTIERS, a = (d - 4 + QUARTIERS) % QUARTIERS; o.geometry.setDrawRange(g.debuts[a], g.debuts[a + 9] - g.debuts[a]); }
        else o.geometry.setDrawRange(0, g.debuts ? g.debuts[QUARTIERS] : Infinity);
        u.uP.value = s; u.uO.value.set(cx - n / 2 * s, cy - n / 2 * s); u.uVox.value = voxel ? 1 : 0; u.uBord.value = voxel ? n - 1 : n; u.uHaut.value = s / 2; trou ? u.uTrou.value.set(...trou) : u.uTrou.value.set(1, 1, -1, -1);
        trou = [cx - r, cy - r, cx + r, cy + r];
      });
    },
  };
}
