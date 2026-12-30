// Vérifie les critères de la fiche 02 sur dix graines : node prototypes/boucle/criteres.js
const B=require('./sim.js'),V={reference:{},sansFerme:{grandeFerme:false},sansFilature:{filature:false},choc:{choc:{mois:360,facteur:.5}}};
const moy=(a,k)=>a.reduce((s,x)=>s+x[k],0)/a.length,G=[...Array(10)].map((_,i)=>i+1);
const W=require('worker_threads'); // une variante par fil d'exécution
if(!W.isMainThread)W.parentPort.postMessage(G.map(graine=>{const S=B.lancer({...V[W.workerData],graine});return{h:S.h}}));
else Promise.all(Object.keys(V).map(v=>new Promise((ok,ko)=>new W.Worker(__filename,{workerData:v}).on('message',r=>ok([v,r])).on('error',ko)))).then(x=>rapport(Object.fromEntries(x)));
function rapport(R){
const fin=S=>S.h.slice(-240);
const ecartAnnuel=(S,k)=>{const h=fin(S),m=moy(h,k);let e=0;for(let i=0;i<20;i++)e=Math.max(e,Math.abs(moy(h.slice(i*12,i*12+12),k)/m-1));return e};
console.log('Argent, écart max',Math.max(...Object.values(R).flat().map(S=>Math.max(...S.h.map(x=>Math.abs(x.ecart))))).toExponential(1));
console.log('Déterminisme',G.every((g,i)=>JSON.stringify(B.lancer({graine:g}).h)===JSON.stringify(R.reference[i].h)));
for(const k of['pNourriture','pChauffage','pVetements','salaire','loyer'])console.log('Stabilité',k,G.map((g,i)=>(100*ecartAnnuel(R.reference[i],k)).toFixed(0)+'%').join(' '));
for(const v in R)for(const [n,k] of[['part rurale','rural'],['chômage','chomage'],['faim','faim'],['salaire','salaire'],['atelier','atelier'],['filature','filature'],['mine','mine'],['hameaux','hameaux'],['bourgeois','bourgeois'],['prix vêt.','pVetements'],['prix nourr.','pNourriture'],['loyer','loyer'],['ouvriers','ouvriers'],['logements','logements']])console.log(v.padEnd(13),n.padEnd(12),R[v].map(S=>moy(fin(S),k)).map(x=>x.toFixed(x<2?2:x<100?1:0).padStart(6)).join(' '));
console.log('Choc, chômage (3 ans avant, 1 an après, 5 ans, 15 ans) :');
for(const S of R.choc)console.log([[324,360],[360,372],[372,420],[504,540]].map(([a,b])=>moy(S.h.slice(a,b),'chomage').toFixed(1)+' (sal. '+moy(S.h.slice(a,b),'salaire').toFixed(0)+')').join('  '));
}
