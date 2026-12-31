const {chromium}=require('playwright'),fs=require('fs'),D=__dirname,F=30;
(async()=>{const b=await chromium.launch();const n=+process.argv[2],N=+process.argv[3],only=process.argv[4];
const p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://'+D+'/c.html');await p.evaluate(x=>{document.querySelectorAll('.L').forEach(e=>e.src=x)},'data:image/png;base64,'+fs.readFileSync('/home/user/chontak-bot/rasm/logo-toliq.png').toString('base64'));await p.evaluate(()=>Promise.all([document.fonts.ready,...[...document.querySelectorAll('.L')].map(e=>e.decode())]));
fs.mkdirSync(D+'/kc',{recursive:true});
if(only){for(const t of only.split(',')){await p.evaluate(t=>kadr(t),+t);await p.screenshot({path:`${D}/k/t${t}.jpg`,type:'jpeg',quality:80})}}
else{const J=Math.round(await p.evaluate(()=>JAMI)*F);for(let i=542+n;i<J;i+=N){await p.evaluate(t=>kadr(t),i/F);await p.screenshot({path:`${D}/kc/${String(i).padStart(4,'0')}.jpg`,type:'jpeg',quality:94})}}
await b.close()})()
