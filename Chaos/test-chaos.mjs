import {DatabaseSync} from "node:sqlite"
import assert from "node:assert/strict"
import {readFileSync,readdirSync} from "node:fs"
import {arenaRequest} from "./worker/chaos.js"
const sqlite=new DatabaseSync(':memory:')
for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')))sqlite.exec(readFileSync('drizzle/'+f,'utf8'))
const db={prepare(q){const stmt=sqlite.prepare(q);return {bind(...args){return {first:()=>stmt.get(...args),run:()=>({meta:stmt.run(...args)})}}}},batch:a=>a.map(b=>b.run())}
let clock=Date.now();Date.now=()=>clock
const run=async(op,p={},x={})=>(await arenaRequest(new Request('https://test/api/arena',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({op,key:p.key,code:p.code,...x})}),db)).json()
for(let kind of [0,1,2,3,4,5]){
const host=await run('create',{},{kind,duration:60,events:true})
let clients=[host,...await Promise.all([1,2,3].map(()=>run('join',{code:host.code})))]
assert.equal(new Set(clients.map(p=>p.me)).size,4)
assert.ok((await run('join',{code:host.code})).error)
assert.equal((await run('start',clients[1])).phase,'lobby')
let g=await run('start',host)
assert.equal(g.players.length,4)
assert.ok(!JSON.stringify(g).includes(clients[1].key))
for(let k=0;k<970&&g.phase==='play';k++){
 clock+=100
 let v=await Promise.all(clients.map((p,i)=>run('sync',p,{a:0,fire:i===2})))
 g=v[3]
}
assert.equal(g.phase,'done')
console.log('4 clients, mode',kind,'result',g.players.map(p=>p.score))
assert.equal((await run('start',host)).phase,'play')
await run('leave',host)
assert.equal((await run('sync',clients[1])).host,1)
for(let p of clients.slice(1))await run('leave',p)
assert.ok((await run('join',{code:host.code})).error)
}
import {start,tick} from './public/rules.js'
for(let kind=0;kind<6;kind++){
 const a={i:0,seen:clock},b={i:1,seen:clock},g={kind,players:[a,b],duration:90}
 start(g,clock);g.left=90
 if(!kind)Object.assign(a,{x:15,z:-8,u:{use:true}})
 if(kind===1){a.u={fire:true,ads:true};Object.assign(b,{x:a.x,z:a.z-5,inv:0})}
 if(kind===2)Object.assign(a,{x:0,z:-40})
 if(kind===3)Object.assign(a,{x:0,z:-23})
 if(kind===4)Object.assign(b,{x:a.x,z:a.z})
 for(let i=0;i<80;i++)tick(g,.016,clock)
 if(!kind){assert.equal(a.loot,50);a.x=a.z=0;tick(g,.016,clock)}
 if(kind===1)assert(b.hp<100||a.score>0)
 else if(kind===4)assert(g.bomb===1||g.pass>0)
 else assert(a.score>0)
}
