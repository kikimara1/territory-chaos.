export const titles=['Ограбление','Перестрелка','Уличная гонка','Захват районов','Горячая картошка','Пол — лава'],heroes=['Болт','Винт','Искра','Шторм']
export const hints=['Удерживай E у жёлтого сейфа. Отнеси деньги к зелёному банку в центре. При попадании можно потерять добычу.','Выбивай соперников. Выстрел в голову наносит двойной урон. Зелёные аптечки восстанавливают здоровье.','Газ W, тормоз S, поворот A/D, нитро Shift. Проезжай золотые ворота по порядку. Синие батареи дают нитро.','Удерживай зоны A, B и C. Захваченные точки приносят очки, золотая даёт вдвое больше.','Коснись соперника или брось бомбу выстрелом. При взрыве теряешь жизнь. Три жизни на игрока.','Забирайся на платформы. Лава поднимается, а красные площадки временно исчезают. Выстрелы отталкивают.']
export const guns=[['Пистолет',12,.33,24],['Автомат',30,.115,12],['Дробовик',6,.79,13],['Снайпер',5,1.18,65],['Гранатомёт',3,1.4,65]]
export const sites=[[0,-23],[-15,5],[15,5]],banks=[[-15,-8],[15,-8],[-12,29],[12,29]],track=[[0,-40],[21,-43],[43,-39],[44,0],[43,42],[0,42],[-43,42],[-43,0],[-43,-40]],meds=[[0,-14],[0,19],[15,0],[-15,0]]
export const walls=[]
for(let s of [-1,1]){
 for(let z of [-32,-12,12,32])walls.push([32*s,z,6,6,16])
 for(let z of [-18,18])walls.push([15*s,z,2.5,2.5,1])
 for(let z=-38;z<=38;z+=19)walls.push([23*s,z,1.5,1.5,5])
}
export const pads=Array.from({length:25},(_,j)=>[(j%5-2)*7,(Math.floor(j/5)-2)*7,1.1+(j%3)*.51])
export const events=['','Лунная гравитация','Турбо','Восстановление','Бесконечные патроны']
const {sin,cos,abs,hypot,min,max}=Math,D=(p,a)=>hypot(p.x-a[0],p.z-a[1]),dist=(p,q)=>hypot(p.x-q.x,p.z-q.z),clip=(x,l)=>max(-l,min(l,x))
function resetRound(g,now){
 g.sudden=false;g.objects=[]
 const k=g.kind
 const layouts=[
 [[-8,-4,4,1],[8,-4,4,1],[0,13,6,1],[0,-19,7,1]],
 [[0,-6,4,1],[0,6,4,1],[-12,0,1,5],[12,0,1,5]],
 [[-8,-33,1,5],[8,33,1,5],[36,0,1,5],[-36,0,1,5]],
 [[-10,1,1,6],[10,1,1,6],[-7,-15,4,1],[7,-15,4,1]],
 [[0,0,3,3],[13,-5,1,4],[-13,5,1,4]],
 [[-18,0,1,17],[18,0,1,17],[0,-18,18,1],[0,18,18,1]]
 ]
 g.blocks=(layouts[k]||([6,7,9,12,17].includes(k)?layouts[0]:[])).map(a=>[...a,3.3])
 const spots=k===10?[[0,0]]:k===13?[[0,0],[6,0],[12,0],[12,6],[12,12],[6,12],[0,12],[-6,12],[-12,12],[-12,6],[-12,0],[-6,0]]:k===16?[[10,-8],[-10,-8],[0,0],[-10,9],[10,9],[0,0]]:[[12,-10],[-12,-10],[0,0],[12,10],[-12,10],[0,21]]
 if(k>=8&&k!==11&&k!==15)g.objects=spots.map(([x,z])=>({x,z,base:x,row:z,vx:0,vz:0,wait:0}))
 if(k===8||k===14)for(let j=0;j<10;j++){let x=16*Math.sin(j),z=18*Math.cos(j);g.objects.push({x,z,base:x,row:z,wait:0})}

 Object.assign(g,{phase:'play',left:g.duration+3,at:now,shots:[],zones:[-1,-1,-1],stock:[0,0,0,0],bomb:g.players[0].i,fuse:9,pass:0,ev:0,seed:Math.floor(Math.random()*4),lava:0,fall:-1,gold:0})
 for(let p of g.players)Object.assign(p,{x:(p.i%2?1:-1)*(g.kind===2?2:7),z:(p.i<2?1:-1)*(g.kind===2?4:7),a:p.i<2?0:Math.PI,b:0,y:g.kind===5?3:0,v:0,score:0,hp:100,cd:0,inv:1,cp:0,ammo:guns.map(w=>w[1]),gun:0,reload:0,roll:0,skill:0,loot:0,charge:0,speed:0,fuel:100,lives:3,hit:0,grenades:2,u:{}})
}
let active=walls
function clear(x,z,y){return !active.some(([a,b,w,d,h])=>y<h&&abs(x-a)<w+.65&&abs(z-b)<d+.65)}
function move(p,x,z){
 if(clear(p.x+x,p.z,p.y))p.x=clip(p.x+x,47)
 if(clear(p.x,p.z+z,p.y))p.z=clip(p.z+z,47)
}
function damage(g,p,q,n){
 if(p.inv>0||p.lives<=0)return
 p.hp-=n;p.hit=.45;p.from=q?Math.atan2(p.x-q.x,p.z-q.z):p.a
 if(p.hp>0)return
 if(q&&[1,14,15].includes(g.kind))q.score+=g.kind===15?10:1
 if([8,15].includes(g.kind))p.score=max(0,p.score-5)
 if(g.kind===0){if(q)q.loot+=Math.ceil(p.loot/2);p.loot=Math.floor(p.loot/2)}
 Object.assign(p,{hp:100,x:p.i%2?7:-7,z:p.i<2?7:-7,y:3,inv:2,v:0,charge:0})
}
function shoot(g,p){
 const bomb=g.kind===4,toss=p.u.grenade&&p.grenades>0&&!bomb,gun=bomb?0:toss?4:p.gun,[,cap,cd,dmg]=guns[gun]
 if(bomb&&(p.i!==g.bomb||g.pass>0))return
 if(toss){p.grenades--;p.u.grenade=false}else if(!bomb&&g.ev!==4){if(!p.ammo[gun]){p.reload=1.35;return}p.ammo[gun]--}
 p.cd=cd
 for(let j=0;j<(gun===2?7:1);j++){
 let spread=(gun===2?.18:gun===1?.052:.018)*(p.ads?.33:1)*(p.low?.65:1)
 let a=p.a+(Math.random()-.5)*spread,b=p.b+(Math.random()-.5)*spread
 let dx=-sin(a)*cos(b),dz=-cos(a)*cos(b),dy=sin(b),start=p.y+(p.low?1.05:1.55)
 let x=p.x,z=p.z,y=start,victim,head=false
 for(let d=.28;d<([42,48,18,95,32][gun]);d+=.28){
 x=p.x+dx*d;z=p.z+dz*d;y=start+dy*d
 if(y<0||abs(x)>49||abs(z)>49||active.some(([a,b,w,h,H])=>abs(x-a)<w&&abs(z-b)<h&&y<H))break
 if([8,14].includes(g.kind)){
 let npc=g.objects.find(o=>dist(o,{x,z})<.74&&y<2.6)
 if(npc){p.score+=g.kind===8?3:-2;npc.x=20;npc.z=-20;break}}
 victim=g.players.find(q=>q!==p&&q.lives&&dist(q,{x,z})<.74&&y>=q.y&&y<q.y+(q.low?1.6:2.55))
 if(victim){head=y-victim.y>(victim.low?1.1:1.8);break}
 }
 g.shots.push({x:p.x,z:p.z,y:start,X:x,Y:y,Z:z,life:.27,i:p.i,blast:gun===4})
 if(bomb){if(victim){g.bomb=victim.i;g.pass=1.15}return}
 for(let q of g.players)if(q!==p&&g.kind!==8&&(!g.team||q.i%2!==p.i%2)&&(gun===4?hypot(q.x-x,q.z-z,q.y+1-y)<5:q===victim)){
 if(g.kind===5||g.kind===11)move(q,dx*3.4,dz*3.4)
 else damage(g,q,p,dmg*(head&&gun!==4?2:1))
 }
 }
}
function simulate(g,dt,now){
 g.left-=dt
 if(g.left>g.duration)return
 const k=g.kind,t=g.duration-g.left,ps=g.players
 g.ev=g.events&&t%25>16?(k===2?2:1+(g.seed+Math.floor(t/25))%4):0
 g.gold=Math.floor(t/13)%3;g.lava=.1+1.6*t/g.duration;g.fall=Math.floor(t/3)*7%25;g.pass-=dt
 g.shots=g.shots.filter(o=>(o.life-=dt)>0)
 g.stock=g.stock.map(s=>s-dt)
 for(let p of ps){
 if(g.tie&&!g.tie.includes(p.i))p.lives=0;if(!p.lives)continue
 let u=now-p.seen<850?p.u:{},x=u.x||0,z=u.z||0
 for(let h of ['cd','inv','skill','roll','hit'])p[h]-=dt
 p.ads=!!u.ads;p.low=!!u.low
 if(g.ev===3)p.hp=min(100,p.hp+dt*9)
 if(k===2||k===10){
 p.speed=clip(p.speed-z*dt*24,26)*Math.exp(-dt*(z?.42:1.8))
 let boost=u.run&&p.fuel>0
 p.fuel=clip(p.fuel+dt*(boost?-28:4),100);p.a-=x*dt*2.3
 let v=(p.speed+(boost?12:0))*dt*(g.ev===2?1.3:1)
 move(p,-sin(p.a)*v,-cos(p.a)*v)
 if(k===2&&D(p,track[p.cp%track.length])<5){p.cp++;p.score++}
 for(let [a,b] of [[11,-42],[43,17],[-17,42],[-43,-17]])if(D(p,[a,b])<3)p.fuel=100
 for(let q of ps)if(q!==p&&dist(p,q)<3.1){let l=dist(p,q)||1;move(q,(q.x-p.x)/l*.11,(q.z-p.z)/l*.11)}
 continue
 }
 if(Number.isFinite(u.a)){p.a=u.a;p.b=u.b||0}
 if(u.roll&&p.skill<=0){p.roll=.32;p.inv=.32;p.skill=2.4}
 if(p.roll>0&&!x&&!z)z=-1
 let v=dt*(p.roll>0?18:p.low?3:p.ads?4:u.run?11:7)*(g.ev===2?1.5:1)/(hypot(x,z)||1)
 move(p,(x*cos(p.a)+z*sin(p.a))*v,(z*cos(p.a)-x*sin(p.a))*v)
 let floor=0
 if(k===13&&g.objects.some(o=>dist(o,p)<2.5)&&p.y>=1)floor=1.1; if(k===5)pads.forEach(([a,b,h],i)=>{if(i!==g.fall&&abs(p.x-a)<2.6&&abs(p.z-b)<2.6&&p.y>=h-.13)floor=h})
 if(u.jump&&p.y<=floor+.01&&p.v<=0)p.v=9.6
 p.v-=dt*(g.ev===1?10:19);p.y=max(floor,p.y+p.v*dt);if(p.y===floor)p.v=0
 if(k===5){if(p.y<g.lava)damage(g,p,null,dt*38);else p.score+=dt}
 if(k===0){
 let j=banks.findIndex(a=>D(p,a)<3)
 if(j>=0&&u.use&&g.stock[j]<=0){p.charge+=dt;if(p.charge>=1){p.loot+=50;p.charge=0;g.stock[j]=7}}else p.charge=0
 if(hypot(p.x,p.z)<3){p.score+=p.loot;p.loot=0}
 }
 if(k===1)meds.forEach((a,i)=>{if(g.stock[i]<=0&&p.hp<100&&D(p,a)<2){p.hp=min(100,p.hp+45);g.stock[i]=9}})
 p.hidden=k===7&&!x&&!z
 if(k===6||k===7){if(g.hunter===p.i)move(p,(x*cos(p.a)+z*sin(p.a))*v*.38,(z*cos(p.a)-x*sin(p.a))*v*.38);continue}
 if(k===1)u.gun=min(4,p.score)
 if(Number.isInteger(u.gun)&&guns[u.gun]&&p.gun!==u.gun){p.gun=u.gun;p.reload=0}
 if(p.reload>0){p.reload-=dt;if(p.reload<=0)p.ammo[p.gun]=guns[p.gun][1]}
 else if(u.reload&&p.ammo[p.gun]<guns[p.gun][1])p.reload=1.35
 else if((u.fire||u.grenade&&p.grenades>0)&&p.cd<=0)shoot(g,p)
 }
 if(k===3)sites.forEach((a,j)=>{let inside=ps.filter(p=>D(p,a)<5);if(inside.length===1)g.zones[j]=inside[0].i;let owner=ps.find(p=>p.i===g.zones[j]);if(owner&&inside.length<2)owner.score+=dt*(j===g.gold?2:1)})
 if(k===4){
 let live=ps.filter(p=>p.lives),p=live.find(q=>q.i===g.bomb)||live[0];g.bomb=p.i
 let q=live.find(q=>q!==p&&dist(p,q)<2)
 if(q&&g.pass<=0){g.bomb=q.i;g.pass=1.3}
 if((g.fuse-=dt)<=0){p.lives--;p.hp=Math.round(p.lives*100/3);g.fuse=max(4,9-Math.floor(t/24));g.pass=1;for(let q of live)if(p!==q){q.score++;g.bomb=q.i}}
 if(ps.filter(p=>p.lives).length<=1)g.left=0
 }
 if(k>=6)extras(g,dt,t)
}
titles[1]='Оружейная гонка';hints[1]='Каждое выбивание открывает следующее оружие. Зелёные аптечки восстанавливают здоровье.';titles.push('Монстр','Прятки','Зомби','Ремонт','Автофутбол','Сумо','Супермаркет','Паркур','Тайный агент','Последний герой','Битва поваров','Побег')
hints.push('Красный монстр ловит касанием. Роль меняется каждые 15 с.','Лови ящики касанием. Без движения ты ящик. Охотник меняется.','Беги от зомби и стреляй. Убийство +3, падение −5.','Удерживай E / N у поломок. Опережай друзей.','Врежься в мяч и забей в любые ворота. Турбо — Shift / O.','Выталкивай соперников из кольца выстрелами.','Собирай заказ по жёлтым меткам и возвращайся к кассе.','Прыгай по блокам. Коснись золотой платформы.','Найди игроков в толпе. За выстрел в мирного −2.','Оставайся в круге. За выбивание +10, за гибель −5.','Собери заказ по меткам. На кухне удерживай E / N.','Забери ключи по меткам и избегай движущейся охраны.')
export function start(g,now){
 g.round=1;g.session=now;g.rounds=g.rounds||1;g.first??=g.kind;g.kind=g.first;g.breakTime=0;g.tie=null
 if(g.rounds>1)g.team=false
 g.queue=titles.map((_,i)=>i).filter(i=>i!==g.kind)
 for(let i=g.queue.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[g.queue[i],g.queue[j]]=[g.queue[j],g.queue[i]]}
 for(let p of g.players)p.wins=0
 resetRound(g,now)
}
function endRound(g){
 const ps=g.players.filter(p=>!g.tie||g.tie.includes(p.i))
 let best=Math.max(...ps.map(p=>Math.floor(p.score))),w=ps.filter(p=>Math.floor(p.score)===best)
 if(g.tie&&w.length>1){
  g.left=5;g.sudden=true;return
 }
 g.result=w.length===1?w[0].name+'   +1':'Ничья • без очков'
 if(w.length===1)w[0].wins++
 if(g.round>=g.rounds){
 let top=Math.max(...g.players.map(p=>p.wins)),leaders=g.players.filter(p=>p.wins===top)
 if(g.rounds===1||leaders.length===1){g.phase='done';return}
 g.tie=leaders.map(p=>p.i)
 }
 g.next=g.tie?12:g.queue.shift();g.breakTime=7
}
export function tick(g,dt,now){
 if(g.tie&&!g.players.some(p=>g.tie.includes(p.i)))g.tie=null; if(g.breakTime>0){
 g.breakTime-=dt
 if(g.breakTime<=0){g.kind=g.next;g.round++;resetRound(g,now)}
 return
 }
 active=walls.concat(g.blocks||[]);simulate(g,dt,now)
 if(g.tie&&g.players.some(p=>g.tie.includes(p.i)&&p.score>0))g.left=0; if(g.left<=0)endRound(g)
}
function extras(g,dt,t){
 let k=g.kind,ps=g.players.filter(p=>p.lives),o=g.objects
 if(!ps.length)return
 const nearest=b=>ps.reduce((a,p)=>dist(b,p)<dist(b,a)?p:a)
 let hunter=ps[Math.floor(t/15)%ps.length];g.hunter=hunter.i
 if(k===6||k===7){
 for(let p of ps)if(p!==hunter){
 p.score+=dt/Math.max(1,ps.length-1)
 if(dist(p,hunter)<2){hunter.score+=5;p.x=p.x>0?-14:14;p.z=0}
 }else p.speed=1
 }
 if(k===8||k===14||k===17)for(let [j,b] of o.entries()){
 let p=nearest(b),l=dist(b,p)||1
 if(k===8){
 b.x+=(p.x-b.x)*dt*4/l;b.z+=(p.z-b.z)*dt*4/l
 if(l<1.6)damage(g,p,null,18)
 }else{b.x=b.base+Math.sin(t*1.6+j)*6;b.z=b.row+Math.sin(t+j)*4}
 if(k===17&&l<2&&p.inv<=0){p.cp=0;damage(g,p,null,20)}
 }
 if(k===10){
 let b=o[0]
 for(let p of ps)if(dist(p,b)<2.9){
 let d=dist(p,b)||1;b.vx=(b.x-p.x)*24/d;b.vz=(b.z-p.z)*24/d;b.last=p.i}
 b.x+=b.vx*dt;b.z+=b.vz*dt
 if(abs(b.x)>18){b.vx*=-1;b.x=clip(b.x,18)}
 if(abs(b.z)>26){
 if(abs(b.x)<7){let q=ps.find(p=>p.i===b.last);if(q)q.score++;Object.assign(b,{x:0,z:0,vx:0,vz:0})}
 else{b.z=clip(b.z,26);b.vz*=-1}
 }
 }
 for(let p of ps){
 if(k===10){p.x=clip(p.x,18);p.z=clip(p.z,26)}
 if(k===11||k===15){
 g.radius=max(5,(k===11?14:32)*(1-.82*t/g.duration))
 if(hypot(p.x,p.z)>g.radius){if(k===11){p.x=p.z=0;p.score=max(0,p.score-3)}else damage(g,p,null,12)}
 else p.score+=dt
 }
 if([9,12,13,16,17].includes(k)){
 let j=k===9?o.findIndex(q=>dist(p,q)<3&&q.wait<=0):(p.i*2+p.cp)%o.length
 p.target=j
 if(j>=0&&dist(p,o[j])<(k===13?2.45:3)&& (k!==13||p.y>.85)){
 if((k===9||k===16&&j%3===2)&&!p.u.use){p.charge=0;continue}
 p.charge+=dt
 if(p.charge>(k===9||k===16&&j%3===2?.75:0)){
 p.charge=0;p.cp++;p.score+=k===9?1:j%3===2?3:1
 if(k===9)o[j].wait=5
 }
 }else p.charge=0
 }
 }
 for(let b of o)b.wait-=dt
}
