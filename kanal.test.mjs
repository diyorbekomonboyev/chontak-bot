// kanalAvto: kuniga bitta, xatoda navbat joyida, to'xtatilganda jim, tugaganda bir marta aytadi
import assert from 'assert'; import {DatabaseSync} from 'node:sqlite'; import {kanalAvto,POSTLAR,YANGILIK} from './src/kanal.js';
const db=new DatabaseSync(':memory:');db.exec('CREATE TABLE tizim(kalit TEXT PRIMARY KEY, qiymat TEXT)');
const P=(q,a=[])=>({bind:(...x)=>P(q,x),first:async()=>db.prepare(q).get(...a)??null,run:async()=>({meta:{changes:Number(db.prepare(q).run(...a).changes)}})});
const env={ADMIN_ID:'20',DB:{prepare:q=>P(q)}},holat=()=>JSON.parse(db.prepare("select qiymat from tizim").get().qiymat),qoy=k=>{db.exec('delete from tizim');db.prepare("insert into tizim values('kanal',?)").run(JSON.stringify(k))},yangiKun=()=>db.exec("UPDATE tizim SET qiymat=json_set(qiymat,'$.d','2020-01-01')");
let ok=true;const c=[],tg=async(e,u,d)=>{if(d.chat_id!==-1||ok)c.push([u,d]);return d.chat_id===-1&&!ok?{ok:false,description:'yoq'}:{ok:true,result:{message_id:5}}},kan=()=>c.filter(x=>x[1].chat_id===-1).length;
qoy({n:0,y:YANGILIK.length-1,s:1,id:-1,nom:'k'});
await Promise.all([kanalAvto(env,tg,'A'),kanalAvto(env,tg,'A')]);assert.equal(kan(),1);assert.equal(await kanalAvto(env,tg,'A'),false);assert.equal(holat().y,YANGILIK.length);
yangiKun();ok=false;await kanalAvto(env,tg,'A');assert.equal(holat().n,0);assert.equal(await kanalAvto(env,tg,'A'),false);ok=true;
yangiKun();await kanalAvto(env,tg,'A');assert.equal(holat().n,1);
qoy({...holat(),a:0,d:''});assert.equal(await kanalAvto(env,tg,'A'),false);
qoy({...holat(),a:1,d:'',n:POSTLAR.length,y:YANGILIK.length});const n=c.length;await kanalAvto(env,tg,'A');assert.equal(await kanalAvto(env,tg,'A'),false);assert.equal(c.length,n+1);assert.equal(kan(),2);console.log("Kanalga o'zi chiqarish: hammasi to'g'ri");
