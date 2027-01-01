"""Lyon en tuiles de 100 m : relief, falaises, fleuves tracés de centre en centre. Après mesures.py."""
import numpy as np, heapq
from PIL import Image, ImageDraw, ImageFont
h=np.load('h2.npy');w=np.load('w2.npy');nr,nc=h.shape
LA1,LO0,KY,KX=45.83,4.27,111132,111320*np.cos(np.radians(45.6))
F=lambda s,b=True:ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans'+('-Bold' if b else '')+'.ttf',s)
def tile(la,lo):
    r=round((LA1-la)*KY/86.6-.5);return r,round((lo-LO0)*KX/100-.5-.5*(r&1))
def nb(r,c):
    o=r&1
    return [(r,c+1),(r,c-1),(r-1,c+o-1),(r-1,c+o),(r+1,c+o-1),(r+1,c+o)]
def path(a,b):
    D={a:0};P={};Q=[(0,a)]
    while Q:
        d,t=heapq.heappop(Q)
        if t==b:break
        if d>D[t]:continue
        for n in nb(*t):
            if not(0<=n[0]<nr and 0<=n[1]<nc):continue
            e=d+.15+6*(1-w[n])**2
            if e<D.get(n,1e9):D[n]=e;P[n]=t;heapq.heappush(Q,(e,n))
    o=[b]
    while o[-1]!=a:o.append(P[o[-1]])
    return o[::-1]
def wet(la,lo,R=6):
    r,c=tile(la,lo);return max(((i,j) for i in range(max(0,r-R),min(nr,r+R+1)) for j in range(max(0,c-R),min(nc,c+R+1))),key=lambda t:w[t]-.02*(abs(t[0]-r)+abs(t[1]-c)))
conf=wet(45.7265,4.8175,3);sud=wet(45.70,4.845,8)
sa=[wet(45.826,4.845),wet(45.7985,4.8325,3),wet(45.7667,4.8277,2),wet(45.7510,4.8215,2),conf];rh=[wet(45.806,4.90,12),wet(45.787,4.866,5),wet(45.7690,4.8400,2),wet(45.7510,4.8385,2),conf,sud]
J=lambda L:sum([path(a,b)[(1 if i else 0):] for i,(a,b) in enumerate(zip(L,L[1:]))],[])
S,Rh=J(sa),J(rh);print('eau sur tracé : Saône %.2f Rhône %.2f'%(np.mean([w[t] for t in S]),np.mean([w[t] for t in Rh])))
la0,la1,lo0,lo1=45.738,45.800,4.795,4.868;p=.19
x0,y0=(lo0-LO0)*KX,(LA1-la1)*KY;W,H=int((lo1-lo0)*KX*p),int((la1-la0)*KY*p)
ctr=lambda t:(((t[1]+.5+(t[0]&1)*.5)*100-x0)*p,((t[0]+.5)*86.6-y0)*p)
pal=np.array([[160,126,178,120],[180,150,192,128],[200,186,206,134],[220,214,208,138],[245,222,190,126],[270,212,170,112],[310,196,146,100]],float)
Pd=np.pad(h,1,mode='edge')
def draw(Smax,titre):
    im=Image.new('RGB',(W,H),'white');D=ImageDraw.Draw(im)
    rs=range(int(y0/86.6)-2,int((y0+H/p)/86.6)+3);cs=range(int(x0/100)-2,int((x0+W/p)/100)+3)
    for r in rs:
        for c in cs:
            x,y=ctr((r,c));col=np.array([np.interp(h[r,c],pal[:,0],pal[:,k]) for k in(1,2,3)])
            e=h[r,c]-h[r+1,c-1+(r&1)];nw=h[r,c]-h[r-1,c-1+(r&1)];col=np.clip(col*np.clip(1+.012*nw,.72,1.14),0,255)
            pts=[(x+57.9*p*np.cos(np.radians(60*k+30)),y+57.9*p*np.sin(np.radians(60*k+30))) for k in range(6)]
            D.polygon(pts,fill=tuple(int(v) for v in col),outline=tuple(int(v*.9) for v in col))
    for T,wd in((S,80),(Rh,105)):
        pt=[ctr(t) for t in T];q=pt
        for _ in range(2):q=[q[0]]+sum([[(.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]),(.25*a[0]+.75*b[0],.25*a[1]+.75*b[1])] for a,b in zip(q,q[1:])],[])+[q[-1]]
        k=wd*p
        D.line(q,fill=(64,124,184),width=int(k),joint='curve')
        for a in q:D.ellipse([a[0]-k/2,a[1]-k/2,a[0]+k/2,a[1]+k/2],fill=(64,124,184))
    n=0;tot=0
    for r in rs:
        for c in cs:
            x,y=ctr((r,c))
            for q,ang in(((r,c+1),0),((r+1,c+(r&1)),60),((r+1,c+(r&1)-1),120)):
                tot+=1
                if abs(h[r,c]-h[q])>Smax:
                    n+=1;t=np.radians(ang);mx,my=x+50*p*np.cos(t),y+50*p*np.sin(t);ux,uy=-np.sin(t)*29*p,np.cos(t)*29*p
                    D.line([(mx-ux,my-uy),(mx+ux,my+uy)],fill=(170,20,20),width=5)
    f=F(25)
    for n_,la,lo,a in(('Croix-Rousse',45.7785,4.8300,'mm'),('Fourvière',45.7623,4.8190,'mm'),('Presqu’île',45.7600,4.8345,'mm'),('Rhône',45.7530,4.8420,'lm'),('Saône',45.7905,4.8215,'mm'),('Brotteaux',45.7680,4.8570,'mm'),('Vaise',45.7745,4.8045,'mm')):
        D.text((((lo-LO0)*KX-x0)*p,((LA1-la)*KY-y0)*p),n_,font=f,fill=(25,25,25),anchor=a,stroke_width=4,stroke_fill='white')
    for i,(la,lo) in enumerate(((45.7712,4.8345),(45.7728,4.8372)),1):
        x,y=((lo-LO0)*KX-x0)*p,((LA1-la)*KY-y0)*p;D.ellipse([x-14,y-14,x+14,y+14],fill=(20,20,20),outline='white',width=2);D.text((x,y),str(i),font=F(18),fill='white',anchor='mm')
    D.rectangle([0,0,W,50],fill='white');D.text((14,25),titre,font=F(24),fill=(20,20,20),anchor='lm')
    D.rectangle([0,H-44,W,H],fill='white');D.text((14,H-22),'1 montée St-Sébastien   2 rue des Fantasques (repères approx.)',font=F(20,False),fill=(20,20,20),anchor='lm')
    D.rectangle([W-205,H-14,W-205+1000*p,H-8],fill='black');D.text((W-205+500*p,H-28),'1 km',font=F(18),fill='black',anchor='mm');print(Smax,'%.1f%% bloqués dans le cadre'%(100*n/tot));return im
draw(25,'Lyon en tuiles : en rouge, falaise à plus de 25 m').save('lyon25.png')
for la in(45.7712,45.7728,45.776):
    r,c=tile(la,4.825);print(la,[round(float(h[r,k])) for k in range(c,c+20)])
# fond de vallée du Gier : combien de tuiles de front, à moins de 12 m au-dessus de la rivière ?
print('largeur réelle Rhône/Saône (tuiles eau par rangée, Lyon):',[int((w[r,int((4.80-LO0)*KX/100):int((4.86-LO0)*KX/100)]).sum()*100) for r in range(tile(45.765,4.83)[0],tile(45.745,4.83)[0],4)],'m')
