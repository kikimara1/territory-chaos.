import {DatabaseSync} from "node:sqlite"
import {readFileSync,readdirSync} from "node:fs"
import {arenaRequest} from "./worker/chaos.js"
const sqlite=new DatabaseSync(':memory:')
for(const f of readdirSync('drizzle').filter(f=>f.endsWith('.sql')))sqlite.exec(readFileSync('drizzle/'+f,'utf8'))
const db={prepare(q){const stmt=sqlite.prepare(q);return {bind(...args){return {first:()=>stmt.get(...args),run:()=>({meta:stmt.run(...args)})}}}},batch:a=>a.map(b=>b.run())}
import {createServer} from 'node:http'
const files = new Map([['/', 'index.html'], ['/index.html','index.html'], ['/rules.js','rules.js'], ['/chaos-client.js','chaos-client.js']])
const port = Number(process.env.PORT || 3000)
createServer(async (req,res)=>{
  try {
    const path = req.url.split('?')[0]
    if(path==='/api/chaos' && req.method==='POST'){
      const request=new Request('http://localhost/api/chaos',{method:'POST',headers:req.headers,body:req,duplex:'half'})
      const response=await arenaRequest(request,db)
      res.writeHead(response.status,Object.fromEntries(response.headers))
      return res.end(Buffer.from(await response.arrayBuffer()))
    }
    const file=files.get(path)
    if(!file) return res.writeHead(404).end()
    const content=readFileSync('public/'+file)
    res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':'text/html; charset=utf-8')
    res.end(content)
  } catch(error) {
    console.error(error)
    res.writeHead(500).end()
  }
}).listen(port,process.env.HOST || '127.0.0.1',()=>console.log('http://localhost:'+port))
