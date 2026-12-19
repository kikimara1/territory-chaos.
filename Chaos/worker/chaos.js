const uid=()=>crypto.randomUUID().replaceAll('-','')
const reply=(data,status=200)=>Response.json(data,{status,headers:{'cache-control':'no-store'}})
const fail=(msg,status=400)=>reply({error:msg},status)
import {start,tick} from '../public/rules.js'
function seat(i,now,r,g){
 let skin=[0,1,2,3].find(j=>j===r.skin&&!g?.players.some(p=>p.skin===j))??[0,1,2,3].find(j=>!g?.players.some(p=>p.skin===j))
 return {i,cap:[1,2,3].includes(r.cap)?r.cap:0,key:uid(),seen:now,skin,name:String(r.name||'').replace(/[^а-яА-ЯёЁa-zA-Z0-9 _-]/g,'').trim().slice(0,14)||['Болт','Винт','Искра','Шторм'][skin]}
}
function evolve(g,now){
 if(g.phase!=='play')return
 let elapsed=Math.min(1,(now-g.at)/1000)
 while(elapsed>0&&g.phase==='play'){let dt=Math.min(.01667,elapsed);tick(g,dt,now);elapsed-=dt}
 g.at=now
}
function snapshot(code,g,p){
 return reply({code,key:p.key,me:p.i,...g,players:g.players.map(({u,key,seen,...rest})=>rest)})
}
export async function arenaRequest(request,db){
 if(!db||request.method!=='POST'||!request.headers.get('content-type')?.startsWith('application/json'))return fail('Сервер недоступен',405)
 let data=await request.text()
 if(data.length>1000)return fail('Слишком большой запрос')
 let r
 try{r=JSON.parse(data)}catch{return fail('Неверные данные')}
 if(!r||typeof r.op!=='string')return fail('Неизвестная команда')
 const {op}=r,now=Date.now(),ttl=3600000
 if(op==='create'){
  const code='c'+uid().slice(0,19),p=seat(0,now,r),g={players:[p],host:0,phase:'lobby',rounds:[3,5,7,10,15].includes(r.rounds)?r.rounds:1,version:5,team:r.rounds===1&&r.kind===1&&r.team===true,district:[1,2].includes(r.district)?r.district:0,duration:[60,90,180].includes(r.duration)?r.duration:90,events:!!r.events,kind:Number.isInteger(r.kind)&&r.kind>=0&&r.kind<18?r.kind:0}
  await db.batch([db.prepare('DELETE FROM rooms WHERE code IN (SELECT code FROM rooms WHERE touched<? LIMIT 50)').bind(now-ttl),db.prepare('INSERT INTO rooms VALUES (?,0,?,?)').bind(code,now,JSON.stringify(g))])
  return snapshot(code,g,p)
 }
 const code=r.code
 if(typeof code!=='string'||!/^[a-f0-9]{20}$/.test(code))return fail('Проверьте ссылку')
 for(let tries=0;tries<6;tries++){
  const row=await db.prepare('SELECT * FROM rooms WHERE code=?').bind(code).first()
  if(!row||row.touched<now-ttl)return fail('Комната закрыта. Попросите новую ссылку.',404)
  const g=JSON.parse(row.data),at=Math.max(now,row.touched)
  if(g.version!==5)return fail("Неверная комната")
  let p=g.players.find(q=>q.key===r.key)
  if(!p&&op!=='join')return fail('Вы вышли из комнаты.',403)
  g.players=g.players.filter(q=>q===p||at-q.seen<25000)
  if(!g.players.length)return fail('Ведущий вышел. Создайте свою комнату.',404)
  if(!g.players.some(q=>q.i===g.host))g.host=g.players[0].i
  if(g.phase==='play'&&g.players.length<(g.team?4:2))g.phase='lobby'
  evolve(g,at)
  if(op==='join'&&!p){
   if(g.players.length===4)return fail('Все четыре места заняты.',409)
   if(g.phase==='play')return fail('Матч уже идёт. Зайдите после раунда.',409)
   p=seat([0,1,2,3].find(i=>g.players.every(q=>q.i!==i)),at,r,g);g.players.push(p)
  }
  if(op==='leave'){
   g.players=g.players.filter(q=>q!==p)
   g.shots=g.shots?.filter(b=>b.i!==p.i)
   if(g.host===p.i)g.host=g.players[0]?.i
   if(g.players.length<2)g.phase='lobby'
  }
  p.seen=at
  if(op==='start'&&p.i===g.host&&g.phase!=='play'&&g.players.length>=(g.team?4:2))start(g,at)
  if(op==='sync'&&g.phase==='play'){
   const dir=v=>[-1,1].includes(v)?v:0
   p.u={x:dir(r.x),z:dir(r.z),gun:Number.isInteger(r.gun)?r.gun:0,a:Number.isFinite(r.a)?r.a%6.283185307:p.a,b:Number.isFinite(r.b)?Math.max(-1,Math.min(1,r.b)):0}
   for(let j of ['ads','fire','low','run','roll','jump','reload','use','grenade'])p.u[j]=r[j]===true
  }
  const result=await (g.players.length?db.prepare('UPDATE rooms SET data=?,touched=?,rev=rev+1 WHERE code=? AND rev=?').bind(JSON.stringify(g),at,code,row.rev):db.prepare('DELETE FROM rooms WHERE code=? AND rev=?').bind(code,row.rev)).run()
  if(result.meta.changes)return op==='leave'?reply({ok:true}):snapshot(code,g,p)
 }
 return fail('Повторяем запрос',503)
}
