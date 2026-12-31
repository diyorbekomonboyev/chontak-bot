# Ovozni sahnalarga joylaydi, og'iz harakati va vaqt xaritasini v2.html ga yozadi, kuyni gap paytida pasaytiradi
import re,json,numpy as np,wave
s=open('musiqa.py').read();s=s[:s.index('for i,f in ((0,440)')].replace('T=21.5','T=17.4');exec(s)
w=wave.open('op.wav');v=np.frombuffer(w.readframes(w.getnframes()),'<i2')/32768;G_=np.zeros(n);q=.93
for a,b,p in ((.06,1.22,2.1),(1.39,2.79,4.15),(3.38,4.70,6.3),(4.80,5.60,8.3),(5.86,6.68,9.8),(7.835,8.84,10.95),(9.10,10.03,14.25)):
    x=v[int(a/q*R):int(b/q*R)].copy();f=int(.012*R);x[:f]*=np.linspace(0,1,f);x[-f:]*=np.linspace(1,0,f);i=int(p*R);G_[i:i+len(x)]+=x
G_*=.75/np.abs(G_).max()
e=np.array([np.sqrt((G_[int(max(0,i/30-.02)*R):int((i/30+.035)*R)]**2).mean()) for i in range(int(T*30)+1)]);e=np.clip(e/np.percentile(e[e>.02],88),0,1)
X=[(0,0),(1.8,2.4),(1.85,2.45),(3.9,5),(6,8),(8.1,10.8),(9.6,13),(12.6,16.2),(13.4,17.1),(14,17.6),(17.4,21.5)]
h=open('v.html').read()
def r(a,b):
    global h
    assert h.count(a)==1,(h.count(a),a);h=h.replace(a,b)
r('window.JAMI=21.5;','window.JAMI=17.4;let VV=0;const OA='+json.dumps([round(float(z),2) for z in e])+',XR='+json.dumps(X)+';')
r("window.kadr=t=>{","window.kadr=v=>{VV=v;let j=XR.findIndex(x=>x[0]>v);if(j<0)j=XR.length-1;const [a0,b0]=XR[j-1],[a1,b1]=XR[j],t=b0+(b1-b0)*(v-a0)/(a1-a0);")
r("o=c?Math.abs(Math.sin(t*12)*Math.sin(t*5.1+1))*K((c[1]-t-.4)*4):0","o=OA[Math.min(OA.length-1,Math.round(VV*30))]")
open('v2.html','w').write(h)
V=lambda z:float(np.interp(z,[x[1] for x in X],[x[0] for x in X]))
for i,f in ((0,440),(1,440),(2,554)): y=Y(.3);add(i*.6,.3*np.exp(-y*9)*np.sin(2*np.pi*f*y));kick(i*.6,.5)
for a in (2.45,3.1,3.6,4.4,11,11.5,16.6,16.9): boom(V(a),.3 if a<3 else .13)
kuy(1.9,.34,A[:10],[130.8]*3)
for i,f in enumerate((622.3,622.3,622.3,587.3,523.3)): bell(6.05+i*.33,f/2,.24,.8)
y=Y(.6);add(7.45,.14*np.sin(np.pi*y/.6)*np.sin(2*np.pi*(700*y-400*y*y)))
kuy(8.1,.284,A+B,[130.8,130.8,130.8,130.8,174.6,130.8,196,130.8],.21)
p=Y(.14)
for z in (13.5,14.2,15,15.6): add(V(z),.2*np.exp(-p*32)*np.sin(2*np.pi*(700*p+2500*p*p)))
for k,f in enumerate((523.3,659.3,784,1046.5)): bell(16.5+k*.05,f,.12,.8)
k=int(.15*R);d=np.convolve(np.abs(G_)>.02,np.ones(k)/k,'same');k=int(.25*R);d=1-.45*np.minimum(1,np.convolve(d,np.ones(k)/k,'same')*1.6)
o=o*d*.62*np.minimum(1,(T-t)/.35);m=np.abs(G_)>.02;print('ovoz/musiqa dB',round(20*np.log10(np.sqrt((G_[m]**2).mean())/np.sqrt((o[m]**2).mean())),1))
A=np.tanh((G_*1.15+o)*1.05);f=wave.open('aralash.wav','wb');f.setnchannels(1);f.setsampwidth(2);f.setframerate(R);f.writeframes((A/np.abs(A).max()*.92*32767).astype('<i2').tobytes());f.close()
