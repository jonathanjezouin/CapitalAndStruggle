"""Essai jetable : le vrai relief Lyon - Saint-Étienne en tuiles de 100 m.
Falaises, part joignable depuis Lyon, terres labourables, pops nourries.
Reproduire : pip install numpy rasterio pillow ; python3 mesures.py ; python3 lyon.py
Sources : Copernicus DEM 30 m, ESA WorldCover 2021 (eaux actuelles, pas celles de 1800)."""
import rasterio, numpy as np
from rasterio.windows import from_bounds
B=(4.27,45.37,4.97,45.83)
for name,u in {'cop':'https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N45_00_E004_00_DEM/Copernicus_DSM_COG_10_N45_00_E004_00_DEM.tif','wc':'https://esa-worldcover.s3.eu-central-1.amazonaws.com/v200/2021/map/ESA_WorldCover_10m_2021_v200_N45E003_Map.tif'}.items():
    with rasterio.open(u) as s:
        w=from_bounds(*B,s.transform).round_offsets().round_lengths();a=s.read(1,window=w);t=s.window_transform(w)
        np.save(name+'.npy',a);np.save(name+'_t.npy',np.array([t.c,t.a,t.f,t.e]));print(name,a.shape,a.dtype,a.min(),a.max(),s.res)
import numpy as np
cop=np.load('cop.npy');wc=np.load('wc.npy');LA1,LO0=45.83,4.27;KY=111132;KX=111320*np.cos(np.radians(45.6))
nc=int(.70*KX/100);nr=int(.46*KY/86.6)
def centers(nr,nc):
    r,c=np.mgrid[0:nr,0:nc];return (r+.5)*86.6,(c+.5+(r&1)*.5)*100
Y,X=centers(nr,nc)
def agg(a,f,dx,dy,rad=45):
    R=int(rad//dy),int(rad//dx);o=[]
    i=(Y/dy).astype(int);j=(X/dx).astype(int)
    for u in range(-R[0],R[0]+1):
        for v in range(-R[1],R[1]+1):
            o.append(f(a[np.clip(i+u,0,a.shape[0]-1),np.clip(j+v,0,a.shape[1]-1)]))
    return np.mean(o,0)
h=agg(cop,lambda z:z,KX/3600,KY/3600);w=agg(wc,lambda z:(z==80).astype(float),KX/12000,KY/12000)
np.save('h2.npy',h);np.save('w2.npy',w)
# ecarts aux six voisines
P=np.pad(h,1,mode='edge');r=np.arange(nr)[:,None]+1;c=np.arange(nc)[None]+1;o=(np.arange(nr)&1)[:,None]
G=np.stack([np.abs(P[r+a,c+b]-h) for a,b in((0,1),(0,-1),(-1,o-1),(-1,o),(1,o-1),(1,o))]);mx=G.max(0)
print('h srtm vs cop ok; ecart max median',np.median(mx))
for S in(12,25,30):print(S,'bloqués %.1f%%'%(100*(G>S).mean()))
def box(n,la0,la1,lo0,lo1,pop=None):
    la=LA1-Y/KY;lo=LO0+X/KX;m=(la>la0)&(la<la1)&(lo>lo0)&(lo<lo1);N=m.sum();eau=(w>.5)&m
    lab=m&~eau&(mx<=15)&(h<850);pre=m&~eau&(mx>15)&(mx<=25)&(h<1000)
    print(f'{n}: {N} tuiles {N*.00866:.0f} km2 | labour {lab.sum()} ({100*lab.sum()/N:.0f}%) pré/vigne {pre.sum()} ({100*pre.sum()/N:.0f}%) | nourrit {lab.sum()/50:.0f} pops (modèle 50 t) ; {lab.sum()/85:.0f} (rendement réel prudent 85 t)'+(f' ; habitants estimés {pop} pops' if pop else ''))
box('orange',45.48,45.615,4.53,4.80)
box('région',45.37,45.83,4.27,4.97)
box('sud de Lyon : Givors-plateau mornantais-plaine du Rhône, St-Chamond',45.45,45.68,4.48,4.90)
box('avec Lyon, sans St-Etienne',45.45,45.83,4.48,4.97)
box('Saint-Etienne+Forez+Gier',45.37,45.62,4.27,4.80)

# part joignable à pied depuis Lyon, selon le seuil de falaise
def joint(S):
    r0=int((LA1-45.764)*KY/86.6);c0=int((4.832-LO0)*KX/100);vu=np.zeros(h.shape,bool);vu[r0,c0]=True;F=[(r0,c0)]
    while F:
        r,c=F.pop();o=r&1
        for a,b in((0,1),(0,-1),(-1,o-1),(-1,o),(1,o-1),(1,o)):
            i,j=r+a,c+b
            if 0<=i<nr and 0<=j<nc and not vu[i,j] and abs(h[i,j]-h[r,c])<=S:vu[i,j]=True;F.append((i,j))
    return 100*vu.mean()
for S in(12,25):print('seuil',S,'joignable depuis Lyon : %.1f %%'%joint(S))
