import {start,tick} from './public/rules.js'
import assert from 'node:assert/strict'
for(let n of [3,5,7,10,15]){
 let g={rounds:n,players:[0,1,2,3].map(i=>({i,name:'P'+i,seen:1})),kind:0,duration:60}
 start(g,1)
 let modes=[]
 for(let j=0;j<n;j++){
 modes.push(g.kind)
 g.left=.01;g.players[0].score=120;tick(g,.02,1);assert.equal(g.players[0].wins,j+1)
 if(j+1<n){g.breakTime=.01;tick(g,.02,1)}
 }
 assert.equal(new Set(modes).size,n);assert.equal(g.phase,'done')
}
let g={rounds:3,players:[0,1].map(i=>({i,name:'P'+i,seen:1})),kind:0,duration:60}
start(g,1)
g.round=3;g.left=.01;tick(g,.02,1);assert.equal(g.next,12)
g.breakTime=.01;tick(g,.02,1);g.left=60;g.players[1].score=1;tick(g,.02,1);assert.equal(g.phase,'done');assert.equal(g.players[1].wins,1)
