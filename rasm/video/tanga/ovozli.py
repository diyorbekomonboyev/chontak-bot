# Tanga ovozini sahnalarga joylaydi, og'iz harakatini va vaqt xaritasini v5.html ga yozadi
import numpy as np,wave,json
R=44100;T=22.0;n=int(R*T);t=np.arange(n)/R
def oqi(f):
    w=wave.open(f);x=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;return x.reshape(-1,w.getnchannels()).mean(1)
q={1:oqi('q1p.wav'),2:oqi('q2p.wav')}
G=np.zeros(n)
B=[(1,0,.56,.55),(1,.68,2.0,1.12),(1,2.14,3.02,2.55),(1,3.15,4.25,3.6),(1,4.37,5.02,4.95),(1,5.12,6.15,5.7),(1,6.29,6.98,6.95),(1,7.03,7.65,7.95),(1,7.78,9.26,8.9),
   (2,0,2.27,10.6),(2,2.33,3.68,13.2),(2,3.76,5.42,14.75),(2,5.53,6.5,16.85),(2,6.57,7.56,18.2),(2,7.64,9.5,19.35)]
for k,a,b,p in B:
    x=q[k][int(a*R):int(b*R)].copy();f=int(.012*R);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);i=int(p*R);G[i:i+len(x)]+=x
e=np.array([np.sqrt((G[int(max(0,i/30-.02)*R):int((i/30+.035)*R)]**2).mean()) for i in range(int(T*30)+1)]);e=np.clip(e/np.percentile(e[e>.02],88),0,1)
X=[(0,0),(2.45,2.6),(3.5,4.2),(4.85,6),(6.8,8.4),(7.8,10),(8.75,11.6),(10.5,13.4),(13.1,16),(14.7,18.6),(16.6,21.4),(18.05,23.8),(22,27)]
s=open('v.html').read();s=s.replace("window.JAMI=27;window.OG=null;","window.JAMI=22;const OA="+json.dumps([round(float(v),2) for v in e])+";let VV=0;const OG=()=>OA[Math.min(OA.length-1,Math.round(VV*30))];")
a="window.kadr=t=>{";assert s.count(a)==1 and 'const OA' in s
s=s.replace(a,"const XR="+json.dumps([list(x) for x in X])+";window.kadr=v=>{VV=v;let i=XR.findIndex(x=>x[0]>v);if(i<0)i=XR.length-1;const [a0,b0]=XR[i-1],[a1,b1]=XR[i],t=b0+(b1-b0)*(v-a0)/(a1-a0);")
open('v5.html','w').write(s)
V=lambda z:float(np.interp(z,[x[1] for x in X],[x[0] for x in X]))
o=np.zeros(n);g=np.random.default_rng(2);Y=lambda d:np.arange(int(d*R))/R
def add(a,x):
    a=int(a*R);x=x[:max(0,n-a)];o[a:a+len(x)]+=x
def pl(a,f,v=.16): y=Y(.35);add(a,v*np.exp(-y*13)*(np.sin(2*np.pi*f*y)+.5*np.sin(4*np.pi*f*y)+.25*np.sin(6*np.pi*f*y)))
def hit(a,v=.7): y=Y(.6);add(a,v*np.exp(-y*8)*np.sin(2*np.pi*(42*y+6*(1-np.exp(-y*28))))+v*.25*np.exp(-y*22)*g.standard_normal(len(y)))
def sw(a,f0,f1,d,v=.15): y=Y(d);add(a,v*np.sin(np.pi*y/d)*np.sin(2*np.pi*(f0*y+(f1-f0)*y*y/2/d)))
m=[220,0,261.6,0,329.6,0,311.1,293.7,220,0,261.6,0,246.9,233.1,220,0];b=.55;i=0
while b<6.7:
    if m[i%16]: pl(b,m[i%16])
    if i%4==0: pl(b,110,.2)
    b+=.2;i+=1
for z in (8.68,10.28): hit(V(z));sw(V(z)-.2,900,200,.22)
b=8.8;i=0
while b<10.4: pl(b,[110,116.5][i%2],.2);b+=.2;i+=1
for k in range(14): add(10.5+k*.045,.12*np.exp(-Y(.05)*60)*np.sin(2*np.pi*(900+k*70)*Y(.05)))
hit(V(13.5),.8)
for f in (220,261.6,311.1): add(11.2,.07*np.exp(-Y(1.6)*1.8)*np.sin(2*np.pi*f*Y(1.6)))
sw(12.95,1400,350,.4,.14);b=13.3;i=0
while b<16.6:
    pl(b,[329.6,349.2,329.6,311.1,329.6,392,349.2,311.1][i%8]*(1 if b<14.7 else 2),.11)
    if i%2==0: y=Y(.2);add(b,.32*np.exp(-y*18)*np.sin(2*np.pi*(50*y+4*(1-np.exp(-y*35)))))
    b+=.14;i+=1
for z in (18.7,19.5): add(V(z),.28*np.exp(-Y(.14)*32)*np.sin(2*np.pi*(700*Y(.14)+2500*Y(.14)**2)))
h=V(21.92);hit(h,.9);y=Y(1);add(h,.12*np.exp(-y*6)*(np.sin(2*np.pi*1870*y)+np.sin(2*np.pi*2710*y)+np.sin(2*np.pi*3330*y)))
for r in range(4):
    for k,f in enumerate((523,659,784,1047) if r%2==0 else (587,698,880,1047)): y=Y(1.1);add(18.15+r*.8+k*.1,.12*np.exp(-y*4)*(np.sin(2*np.pi*f*y)+.3*np.sin(4*np.pi*f*y)))
y=Y(.5);add(.45,.3*np.exp(-y*9)*(np.sin(2*np.pi*2100*y)+.6*np.sin(2*np.pi*3170*y)));hit(.45,.4)
k=int(.12*R);d=np.convolve(np.abs(G)>.02,np.ones(k)/k,'same');k=int(.2*R);d=1-.6*np.minimum(1,np.convolve(d,np.ones(k)/k,'same')*1.6)
o=o*d*.55*np.minimum(1,(T-t)/.7);w=G>0.02
A=np.tanh((G+o)*1.05)
mask=np.abs(G)>.02;print('ovoz/musiqa dB',round(20*np.log10(np.sqrt((G[mask]**2).mean())/np.sqrt((o[mask]**2).mean())),1))
f=wave.open('aralash.wav','wb');f.setnchannels(1);f.setsampwidth(2);f.setframerate(R);f.writeframes((A/np.abs(A).max()*.93*32767).astype('<i2').tobytes());f.close()
