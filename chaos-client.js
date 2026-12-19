
const T=window.THREE;import {start,tick,hints,titles,guns,heroes,sites,banks,track,meds,pads,events,walls} from './rules.js';const $=id=>document.getElementById(id), scene=new T.Scene();scene.background=new T.Color(0x9cb9d1);scene.fog=new T.Fog(0x9cb9d1,65,150);const r=renderer();r.setSize(innerWidth,innerHeight);r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.setPixelRatio(Math.min(devicePixelRatio,1.5));document.body.prepend(r.domElement);scene.add(new T.HemisphereLight(0xe4f4ff,0x59604b,2));const sun=new T.DirectionalLight(0xffe1b4,3);sun.position.set(-35,55,20);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-50,right:50,top:50,bottom:-50});sun.shadow.mapSize.set(2048,2048);scene.add(sun);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.15;
function texture(kind){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');let seed=123;const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;g.fillStyle=kind==='brick'?'#b9aaa0':kind==='wood'?'#bca17e':'#999999';g.fillRect(0,0,256,256);for(let i=0;i<18000;i++){let v=rand()*60|0;g.fillStyle=`rgba(${v},${v},${v},${rand()*.16})`;g.fillRect(rand()*256,rand()*256,1+rand()*3,1+rand()*2)}if(kind==='brick'){g.strokeStyle='#655e59';g.lineWidth=3;for(let y=0;y<256;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke();for(let x=(y/32%2)*32;x<256;x+=64){g.beginPath();g.moveTo(x,y);g.lineTo(x,y+32);g.stroke()}}}if(kind==='wood'){g.strokeStyle='#786449';for(let y=0;y<256;y+=32){g.beginPath();g.moveTo(0,y);g.lineTo(256,y);g.stroke()}for(let i=0;i<100;i++){g.globalAlpha=.2;g.fillStyle='#59442f';g.fillRect(rand()*256,rand()*256,20+rand()*80,1)}g.globalAlpha=1}let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());return t}const textures={road:texture('road'),brick:texture('brick'),wood:texture('wood')};const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.72});function mesh(g,c,x,y,z,parent=scene){let m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;parent.add(m);return m}function box(x,y,z,w,h,d,c,p=scene){let m=mesh(new T.BoxGeometry(w,h,d),c,x,y,z,p);let kind=c===0x424e5b?"road":c===0x687d8c?"brick":c===0xa48259?"wood":null;if(kind){let t=textures[kind].clone();t.repeat.set(Math.max(1,w/4),Math.max(1,(kind==="road"?d:h)/4));t.needsUpdate=true;m.material.map=t;m.material.bumpMap=t;m.material.bumpScale=.07;m.material.color.setHex(kind==="brick"?0xb7b4ae:kind==="road"?0x777e85:0xc2a47d)}return m}box(0,-.3,0,100,.6,100,0x424e5b);const obstacles=[];for(let x of [-32,32])for(let z of [-32,-12,12,32]){let h=9+((x+z+100)%7);box(x,h/2,z,12,h,12,0x687d8c);obstacles.push([x,z,6,6]);for(let k=1;k<h;k+=2)for(let j=-4;j<=4;j+=4)box(x+j,k,z+(z>0?-6.02:6.02),2,1,.1,0x9fd9e7);box(x,h+.2,z,13,.4,13,0x303d50)}for(let x of [-15,15])for(let z of [-18,18]){box(x,.5,z,5,1,5,0xa48259);obstacles.push([x,z,2.5,2.5]);}for(let i=-45;i<46;i+=5){box(i,.015,0,2,.03,.13,0xe9d59b);box(0,.015,i,.13,.03,2,0xe9d59b)}for(let x of [-22,22])for(let z of [-42,42]){box(x,2,z,.2,4,.2,0x283646);box(x,4,z,1,.25,.5,0xffd98a)}for(let x of [-23,23]){box(x,.08,0,4,.16,94,0x93999b);for(let z=-38;z<=38;z+=19){box(x,.3,z,3,.6,3,0x777b79);mesh(new T.CylinderGeometry(.19,.28,3,8),0x795b40,x,1.8,z);mesh(new T.IcosahedronGeometry(1.7,1),0x537a42,x,3.8,z);obstacles.push([x,z,1.5,1.5])}}for(let x of [-32,32])for(let z of [-32,-12,12,32]){for(let k=-4;k<=4;k+=4){box(x-6.03,3,z+k,.08,1.6,2,0x314d63);box(x+6.03,3,z+k,.08,1.6,2,0x314d63)}box(x,1,z+(z>0?-6.08:6.08),2.1,2,.15,0x303b45)}const colors=[0xffad38,0x35b9ee,0x78df75,0xe76dd1], names=['Болт','Винт','Искра','Шторм'];let mouseDX=0,mouseYaw=0,mouseFire=false;let models=[],coins=[],players=[],inputs={},keys={},mode='cash',running=false,local=false,host=false,peer,conns=[],conn,my=0,remaining=90,last=performance.now(),bomb=0,bombTime=8,pass=0,shots=[],checkpoints=[[0,-40],[40,0],[0,40],[-40,0]],marker=mesh(new T.TorusGeometry(3,.17,8,40),0xffd04c,0,.1,0);marker.rotation.x=-Math.PI/2;marker.visible=false;let coinData=Array.from({length:35},(_,i)=>({x:Math.sin(i*2.39)* (8+i%6*5),z:Math.cos(i*2.39)*(8+i%6*5),on:true}));for(let c of coinData){if(obstacles.some(o=>Math.abs(c.x-o[0])<o[2]+.8&&Math.abs(c.z-o[1])<o[3]+.8)){c.x*=.65;c.z*=.65}let m=mesh(new T.CylinderGeometry(.55,.55,.18,16),0xffc42c,c.x,1,c.z);m.rotation.z=Math.PI/2;neon(m,0x9a4a04);coins.push(m)}function model(i){
 const g=new T.Group(),fox=i%2===0,fur=[0xff7c28,0x24bdf4,0x8be253,0xfb6cb3][i],ink=0x20203c,white=0xffefcf,accent=[0x09eced,0xff4841,0x8955ff,0xffc42c][i]
 scene.add(g)
 function joint(parent,x,y,z){let a=new T.Group();a.position.set(x,y,z);parent.add(a);return a}
 function ball(parent,c,x,y,z,w,h,d){let o=mesh(new T.SphereGeometry(1,16,12),c,x,y,z,parent);o.scale.set(w,h,d);return o}
 const body=joint(g,0,1.02,0),head=joint(body,0,.96,-.05),tail=joint(body,0,-.28,.32),arms=[],legs=[],eyes=[],ears=[]
 ball(body,ink,0,0,0,.49,.59,.4)
 ball(body,fur,0,.11,-.04,.47,.47,.4)
 ball(body,white,0,.09,-.29,.29,.37,.15)
 ball(head,fur,0,0,0,.69,.59,.55)
 ball(tail,fur,0,.09,.43,.22,.21,.56).rotation.x=-.3
 ball(tail,white,0,.28,.88,.18,.18,.29).rotation.x=-.42
 for(let s of [-1,1]){
 let ear=joint(head,s*.43,.34,0);ears.push(ear)
 for(let j of [0,1]){
 let o=mesh(new T.ConeGeometry(j?.17:.285,(fox?.67:.47)*(j?.71:1),5),j?0xffab97:fur,0,.19,j?-.115:0,ear);o.scale.z=.66}
 let eye=joint(head,s*.24,.04,-.48);eyes.push(eye)
 ball(eye,white,0,0,0,.171,.218,.088)
 ball(eye,ink,-s*.015,0,-.064,.105,.155,.05)
 ball(eye,0xffffff,.013,.067,-.107,.036,.039,.02)
 ball(head,white,s*.145,-.169,-.486,.202,.139,.129)
 box(s*.25,.271,-.469,.24,.051,.056,ink,head).rotation.z=s*.22
 ball(head,ink,s*.66,0,.04,.109,.24,.243)
 neon(ball(head,accent,s*.746,0,.04,.035,.15,.145),accent)
 let leg=joint(g,s*.225,.69,0);legs.push(leg)
 ball(leg,ink,0,-.235,0,.176,.32,.18)
 ball(leg,ink,0,-.51,-.08,.21,.18,.298)
 ball(leg,fur,0,-.47,-.145,.211,.116,.25)
 let arm=joint(body,s*.48,.23,0);arms.push(arm)
 ball(arm,fur,s*.066,-.21,0,.168,.295,.168)
 ball(arm,ink,s*.083,-.471,-.05,.184,.198,.196)
 }
 ball(head,ink,0,-.118,-.61,.11,.08,.066)
 ball(head,ink,0,-.278,-.486,.105,.046,.066)
 ball(body,accent,0,.468,0,.526,.15,.49)
 let ribbon=box(-.38,.42,.71,.24,.086,.87,accent,body)
 box(0,.01,.415,.68,.71,.345,ink,body)
 box(0,.03,.601,.52,.52,.055,fur,body)
 for(let k of [-1,1])neon(box(0,k*.093,.64,.34,.058,.044,accent,body),accent)
 const gun=joint(body,.565,.056,-.36)
 box(0,0,-.25,.236,.264,.73,ink,gun);box(0,.13,-.25,.18,.085,.54,accent,gun)
 let flash=neon(ball(gun,0xffb534,0,0,-.69,.13,.13,.3),0xffdd66)
 let step=0,speed=0,px,pz
 g.userData.pose=(t,p)=>{
  const air=p?.y>.04,fire=p?.cd>.21
  if(p){let dist=Math.hypot(p.x-(px??p.x),p.z-(pz??p.z));px=p.x;pz=p.z;step+=Math.min(.76,dist*1.72);speed+=(Math.min(1,dist*17)-speed)*(dist?.75:.11)}
  let sway=Math.sin(step)*speed
  body.position.y=1.02+.027*Math.sin(t*3+i)+Math.abs(sway)*.105
  body.rotation.x=air?-.2:-.115*speed;body.rotation.z=sway*.069
  head.rotation.y=Math.sin(t*1.75+i)*.086;head.rotation.x=.06*Math.sin(t*2.7+i)
  eyes.forEach(e=>e.scale.y=Math.min(1,.07+Math.abs(Math.sin(t*.89+i*1.31))*15))
  ears.forEach((e,j)=>e.rotation.z=(j?-1:1)*(.38+.076*Math.sin(t*4+j)+.09*sway))
  tail.rotation.y=Math.sin(t*4+i)*.55;tail.rotation.x=.18*Math.sin(t*5)-.12
  ribbon.rotation.x=.18*Math.sin(t*6)+.25;ribbon.rotation.y=-.33+.18*Math.cos(t*4)
  legs.forEach((l,j)=>l.rotation.x=(j?1:-1)*(air?.75:sway*.93))
  arms[0].rotation.x=air?1.6:sway*.95;arms[1].rotation.x=fire?1.6:1.04
  flash.visible=!!fire;gun.position.z=fire?-.245:-.36
 }
 return g
}
scene.background=null;scene.fog=new T.FogExp2(0xf19c94,.008)
sun.position.set(-42,37,-35);sun.color.setHex(0xffbb89);sun.intensity=3.2;sun.shadow.camera.far=160;sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.035
let sky=document.createElement('canvas');sky.width=1024;sky.height=512
let brush=sky.getContext('2d'),grad=brush.createLinearGradient(0,0,0,512)
for(let [pos,c] of [[0,'#1b1646'],[.27,'#563da0'],[.39,'#c467ad'],[.465,'#ff977d'],[.51,'#ffda9d'],[1,'#563768']])grad.addColorStop(pos,c)
brush.fillStyle=grad;brush.fillRect(0,0,1024,512)
const dome=new T.Mesh(new T.SphereGeometry(137,48,32),new T.MeshBasicMaterial({map:new T.CanvasTexture(sky),side:T.BackSide,fog:false,toneMapped:false}))
dome.material.map.colorSpace=T.SRGBColorSpace;scene.add(dome)
function neon(o,c){o.material.emissive.setHex(c);o.material.emissiveIntensity=1.65;return o}
let disk=mesh(new T.CircleGeometry(10,64),0xffd966,19,17,-83);disk.material=new T.MeshBasicMaterial({color:0xffec94,fog:false,toneMapped:false});disk.castShadow=false
const windows=document.createElement('canvas');windows.width=128;windows.height=256
let wc=windows.getContext('2d');wc.fillStyle='#25244a';wc.fillRect(0,0,128,256)
for(let i=0;i<8;i++)for(let j=0;j<20;j++){wc.fillStyle=['#635680','#33345c','#ffbe82','#514584','#75d0f0','#282353'][(i*13+j*23+i*j)%6];wc.fillRect(i*16+3,j*13+2,9,6)}
let glass=new T.CanvasTexture(windows);glass.colorSpace=T.SRGBColorSpace
let towerMat=new T.MeshBasicMaterial({map:glass,color:0xbbabda})
for(let i=0;i<64;i++){
 let a=i*Math.PI/32,h=9+Math.sin(i*81)**2*24,x=Math.sin(a)*74,z=Math.cos(a)*74
 if(z<0&&x>2&&x<34)h*=.31
 let o=box(x,h/2,z,7,h,8,0x211c42);o.material=towerMat;o.castShadow=false
}
for(let s of [-1,1]){
 for(let z of [-32,-12,12,32]){
 let c=z<0?0x37dce9:0xff478f
 neon(box(25.86*s,5,z,.18,.16,12,c),c)
 for(let j=0;j<3;j++)neon(box(25.88*s,6+j*.4,z-4,.16,.13,2.4,c),c)
 }
 for(let z of [-44,-25,-7,7,25,44]){
 box(20*s,2.75,z,.16,5.5,.16,0x292848);box(19*s,5.5,z,2.2,.15,.25,0x292848)
 neon(box(18.5*s,5.37,z,1.3,.12,.32,0xffcb71),0xffb449)
 }
 for(let x of [-19,19])box(x,.019,s*24,.11,.025,43,0xfed48a)
 for(let j=-4;j<=4;j++)box(j*1.6,.04,s*10,.82,.035,3.8,0xe6d6c6)
}
for(let j=0;j<4;j++){
 const x=[-15,-15,15,15][j],z=j%2?18:-18
 for(let k of [-2,2])box(x+k,.55,z,.16,1.15,5.07,0x333448)
}
const intro=new T.PerspectiveCamera(43,1,.1,180)
const details3=new T.Group();scene.add(details3)
function sign(label,c){
 const el=document.createElement('canvas');el.width=512;el.height=128
 let b=el.getContext('2d');b.fillStyle='#141837';b.fillRect(0,0,512,128);b.strokeStyle=b.fillStyle=c;b.lineWidth=7;b.strokeRect(4,4,504,120);b.font='900 72px Arial';b.textAlign='center';b.shadowColor=c;b.shadowBlur=15;b.fillText(label,256,89)
 let tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace
 return new T.MeshBasicMaterial({map:tex,toneMapped:false})
}
let labels=['АРКАДА','КОФЕ','РАДИО','СИНЕМА','ПИЦЦА','МАРКЕТ','ТЕХНО','КЛУБ']
for(let s of [-1,1])for(let z of [-32,-12,12,32]){
 let c=z<0?0x4af7fb:0xff5b97
 let panel=mesh(new T.PlaneGeometry(7.5,1.875),c,s*25.76,4.35,z,details3)
 panel.material=sign(labels.shift(),z<0?'#62ffff':'#ff699f');panel.rotation.y=-s*Math.PI/2
 for(let j=-4;j<=4;j++){
  box(s*25.95,1.61,z+j, .12,3,.97,0x273753,details3)
  neon(box(s*25.83,1.46,z+j,.06,2.52,.083,c,details3),c)
  box(s*25.51,3.26,z+j,1.1,.135,.99,j%2?0xfef1cc:c,details3).rotation.z=s*.19
 }
}
for(let s of [-1,1])for(let k=-4;k<=4;k++){
 let x=k*10
 box(x, .54,49*s,9.96,1.1,.5,0x30335b,details3)
 neon(box(x,1,49*s,9.2,.09,.54,0xffc847,details3),0xff833d)
 box(49*s,.54,x,.5,1.1,9.96,0x30335b,details3)
 neon(box(49*s,1,x,.54,.09,9.2,0x63eaff,details3),0x38d0e7)
}
const cars=[]
for(let j=0;j<8;j++){
 let car=new T.Group();details3.add(car);cars.push(car)
 let c=colors[j%4]
 box(0,.64,0,2,.81,4.24,c,car);box(0,1.24,0,1.8,.72,2.28,0x25274e,car)
 box(0,1.62,0,1.86,.13,2.31,c,car)
 for(let s of [-1,1]){
 neon(box(.65*s,.71,2.14,.47,.22,.09,0xfff8be,car),0xffe399)
 for(let z of [-1.34,1.34])mesh(new T.CylinderGeometry(.42,.42,.26,10),0x161731,s,.4,z,car).rotation.z=1.571
 }
}
let dust=new T.BufferGeometry(),dots=[]
for(let i=0;i<470;i++)dots.push(Math.random()*90-45,Math.random()*14,Math.random()*90-45)
dust.setAttribute('position',new T.Float32BufferAttribute(dots,3))
let fireflies=new T.Points(dust,new T.PointsMaterial({color:0xffed96,size:.074,transparent:true,opacity:.73}));details3.add(fireflies)
function animateTown(t){
 cars.forEach((o,j)=>{let s=j%2?1:-1;o.position.set(((t*13+j*23)%156-78)*s,0,54*s);o.rotation.y=s*Math.PI/2})
 fireflies.rotation.y=t*.018;fireflies.position.y=Math.sin(t*.72)*.66
}

let stars=[model(0),model(1)];coins.forEach(c=>c.visible=false)
function preview(t){
 const ratio=innerWidth/innerHeight
 intro.aspect=ratio;intro.updateProjectionMatrix()
 intro.position.set(.4*Math.sin(t*.00035),1.85,8.5);intro.lookAt(0,1.75,0)
 stars.forEach((g,i)=>{g.userData.pose(t/1000);g.position.set(1.58*ratio+(i?1.06:-1.06),.035*Math.sin(t*.002+i),i?-.7:.2);g.rotation.y=Math.PI+(i?.47:-.22)+.08*Math.sin(t*.001);g.scale.setScalar(1.12)})
 r.render(scene,intro)
}

function renderer(){
 let canvas=document.createElement('canvas')
 if(canvas.getContext('webgl2')||canvas.getContext('webgl'))return new T.WebGLRenderer({canvas,antialias:true})
 const ctx=canvas.getContext('2d'),normal=new T.Matrix3(),mvp=new T.Matrix4(),vertices=new Float32Array(40000),clip=new T.Frustum(),vp=new T.Matrix4(),G={}
 let sw,sh,low,high,pixels,depth,im,sky,camera,mat
 function size(w,h){
 sw=canvas.width=2*Math.ceil(Math.min(w,880)/2);sh=canvas.height=Math.round(sw*h/w)
 canvas.style.width=w+'px';canvas.style.height=h+'px'
 im=ctx.createImageData(sw,sh);pixels=new Uint32Array(im.data.buffer);depth=new Float32Array(sw*sh)
 let grad=ctx.createLinearGradient(0,0,0,sh)
 grad.addColorStop(0,'#7057ab');grad.addColorStop(.38,'#ffa275');grad.addColorStop(.55,'#625070');grad.addColorStop(1,'#2c2844');ctx.fillStyle=grad;ctx.fillRect(0,0,sw,sh)
 sky=new Uint32Array(ctx.getImageData(0,0,sw,sh).data.buffer)
 }
function cpuShape(geom,col,lit){
 let v=geom.attributes.position.array,n=geom.attributes.normal.array,indices=geom.index?.array
 let m=mvp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(mat).elements
 let r=normal.getNormalMatrix(mat).elements,V=vertices,cx=(high+low)*.5,wx=(high-low)*.5
 for(let j=0,i=0;j<v.length;j+=3,i+=4){
  let x=v[j],y=v[j+1],z=v[j+2],h=m[3]*x+m[7]*y+m[11]*z+m[15]
  V[i]=cx+(m[0]*x+m[4]*y+m[8]*z+m[12])*wx/h
  V[i+1]=sh*.5-(m[1]*x+m[5]*y+m[9]*z+m[13])*sh*.5/h
  V[i+2]=h>.1?(m[2]*x+m[6]*y+m[10]*z+m[14])/h:3
  if(lit){
   x=n[j];y=n[j+1];z=n[j+2]
   let nx=r[0]*x+r[3]*y+r[6]*z,ny=r[1]*x+r[4]*y+r[7]*z,nz=r[2]*x+r[5]*y+r[8]*z
   let f=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1),d=Math.max(0,(-.45*nx+.78*ny+.41*nz)*f),rim=Math.max(0,(.59*nx+.35*ny-.71*nz)*f)
   V[i+3]=(.56+.52*d+.33*rim+.25*Math.pow(d,20))*(G.dark?.74:1)
  }else V[i+3]=1
 }
 let color=col,red=color>>16,green=color>>8&255,blue=color&255
 for(let i=0,end=indices?indices.length:v.length/3;i<end;i+=3){
  let a=(indices?indices[i]:i)*4,b=(indices?indices[i+1]:i+1)*4,c=(indices?indices[i+2]:i+2)*4
  let ax=V[a],ay=V[a+1],bx=V[b],by=V[b+1],cx=V[c],cy=V[c+1],az=V[a+2],bz=V[b+2],cz=V[c+2]
  if(az>1||bz>1||cz>1)continue
  let dx=bx-ax,dy=by-ay,ex=cx-ax,ey=cy-ay,area=dx*ey-dy*ex
  if(area>=-.001)continue
  let x0=Math.max(low,Math.ceil(Math.min(ax,bx,cx))),x1=Math.min(high-1,Math.floor(Math.max(ax,bx,cx))),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy))),y1=Math.min(sh-1,Math.floor(Math.max(ay,by,cy)))
  if(x0>x1||y0>y1)continue
  let U=ey/area,F=-ex/area,B=-dy/area,C=dx/area
  let la=V[a+3],lb=V[b+3]-la,lc=V[c+3]-la
  for(let y=y0;y<=y1;y++){
   let u=(x0-ax)*U+(y-ay)*F,f=(x0-ax)*B+(y-ay)*C,idx=y*sw+x0
   for(let x=x0;x<=x1;x++,idx++,u+=U,f+=B){
    if(u<-.00001||f<-.00001||u+f>1.00001)continue
    let z=az+u*(bz-az)+f*(cz-az)
    if(z>=depth[idx])continue
    depth[idx]=z
    let L=la+lb*u+lc*f,add=L>1?(L-1)*83:0
    pixels[idx]=0xff000000|Math.min(255,red*L+add)|Math.min(255,green*L+add)<<8|Math.min(255,blue*L+add)<<16
   }
  }
 }
}
 const ground=new T.BoxGeometry(100,.6,100,36,1,36)
 return {domElement:canvas,shadowMap:{},capabilities:{getMaxAnisotropy:()=>1},setSize:size,setPixelRatio(){},setScissorTest(){},setScissor(){},setViewport(x,y,w){low=x?sw/2:0;high=w>=innerWidth?sw:low+sw/2},
 render(scene,c){
  if(!running){low=0;high=sw}
  if(!low){depth.fill(2);pixels.set(sky)}
  camera=c;c.updateMatrixWorld();scene.updateMatrixWorld()
  clip.setFromProjectionMatrix(vp.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
  scene.traverseVisible(o=>{
   if(!o.isMesh||o===dome||!clip.intersectsObject(o))return
   mat=o.matrixWorld
   let geom=o.geometry,m=o.material
   if(geom.parameters.width===100)geom=ground
   if(o===lava)geom=ground
   cpuShape(geom,m===towerMat?0x52466e:m.color.getHex(),!m.isMeshBasicMaterial)
  })
  if(high===sw)ctx.putImageData(im,0,0)
 }}
}
let paused=false,locked=false,escTime=-1000,ac
function sfx(hz){
 if(!ac||ac.state!=='running'||paused)return
 let o=ac.createOscillator(),v=ac.createGain(),t=ac.currentTime
 o.type='triangle';o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(hz*.22,t+.14)
 v.gain.setValueAtTime(.002*+$('fx').value,t);v.gain.linearRampToValueAtTime(0,t+.17)
 o.connect(v);v.connect(ac.destination);o.start();o.stop(t+.18)
}
document.addEventListener('pointerdown',()=>{if(window.AudioContext){ac??=new AudioContext();ac.resume()}})
function quality(){
 let q=+$('quality').value
 r.setPixelRatio(Math.min(devicePixelRatio,[.72,1,1.65][q]))
 r.shadowMap.enabled=$('shadow').checked
 sun.shadow.mapSize.setScalar([512,1024,2048][q])
 if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 details3.visible=true;fireflies.visible=q>0;cars.forEach((v,j)=>v.visible=q>0||j<3)
 r.setSize(innerWidth,innerHeight)
}
for(let id of ['sense','fov','fx','quality','shadow']){
 let e=$(id),k=id==='shadow'?'checked':'value'
 try{let old=localStorage.getItem('chaos4'+id);if(old!==null)e[k]=JSON.parse(old)}catch{}
 e.oninput=()=>{
  if(id==='quality'){$('shadow').checked=e.value!=='0';$('shadow').oninput()}
  if(id==='shadow')quality()
  try{localStorage.setItem('chaos4'+id,JSON.stringify(e[k]))}catch{}
 }
}
quality()
$('enabled').onchange=()=>{muted=!$('enabled').checked;playMusic()}
$('gain').oninput=()=>{vol.value=$('gain').value;adjust()}
function overlay(show){
 paused=show;keys={};mouseFire=false;last=performance.now()
 $('pause').hidden=!show;$('ask').hidden=true
 if(show){
 if(document.pointerLockElement)document.exitPointerLock()
 $('heading').textContent=running?(local?'Пауза':'Онлайн-матч'):'Настройки'
 $('note').textContent=running?(local?'Матч остановлен для обоих игроков.':'Матч продолжается. Ваш герой остаётся на арене.'):'Настройки сохраняются на этом устройстве.'
 $('gain').value=vol.value;$('enabled').checked=!muted
 $('leave').hidden=!running;$('resume').textContent=running?'Продолжить':'Готово'
 }
}
$('options').onclick=()=>overlay(true)
$('resume').onclick=()=>overlay(false)
$('leave').onclick=()=>{$('ask').hidden=false;$('warn').textContent=host&&!local?'Ведущим станет следующий игрок.':'Выйти из матча? Текущий счёт будет потерян.';$('ask').scrollIntoView({block:'nearest'})}
$('no').onclick=()=>{$('ask').hidden=true}
let game,auth={},command='',lastPhase='',connected=false,err=0,stamp=0,ads=false,buttons={},yaw=[0,0],pitch=[0,0],choice=[0,0],seenAt=0
const invite=new URLSearchParams(location.search).get('room'),hud=$('overlay'),draw=hud.getContext('2d')
let record={xp:0,money:0,cap:0,owned:[0]},stage=0
try{Object.assign(record,JSON.parse(localStorage.party6||'{}'))}catch{}
function stats(){
 $('progress').textContent='Ур. '+(1+Math.floor(record.xp/100))+'   •   '+record.xp+' XP　 /　 '+record.money+' ◈'
 $('hat').textContent=['Без шапки','Корона','Цилиндр','Ореол'][record.cap]+' • сменить'
 try{localStorage.party6=JSON.stringify(record)}catch{}
}
stats()
$('hat').onclick=()=>{
 let n=(record.cap+1)%4
 if(!record.owned.includes(n)){if(record.money<20){$('status').textContent='Следующий аксессуар стоит 20 ◈. За матч даётся 10 и ещё 10 за победу.';return}
 if(!confirm('Открыть аксессуар за 20 монет?'))return
 record.owned.push(n);record.money-=20}
 record.cap=n;stats();stars.forEach(m=>scene.remove(m));stars=[model(0),model(1)];stars.forEach(m=>dress(m,record.cap))
}
function dress(m,n){
 if(!n)return
 let hat=mesh(n===3?new T.TorusGeometry(.64,.057,6,24):new T.CylinderGeometry(.51,.43,.48,12),n===2?0x312554:0xffbc2f,0,2.77,0,m)
 if(n===3)hat.rotation.x=Math.PI/2
 else if(n===2)mesh(new T.CylinderGeometry(.7,.7,.08,16),0x241934,0,2.56,0,m)
 else for(let j=0;j<7;j++)mesh(new T.ConeGeometry(.13,.35,5),0xffbd3d,.39*Math.cos(j*.898),3.12,.39*Math.sin(j*.898),m)
}
stars.forEach(m=>dress(m,record.cap))
const option=()=>({cap:record.cap,rounds:+$('rounds').value,district:$('district').selectedIndex,team:$('team').checked,kind:$('mode').selectedIndex,duration:+$('duration').value,events:$('events').checked,name:$('nick').value.trim(),skin:$('skin').selectedIndex})
titles.forEach(t=>$('mode').add(new Option(t)))
$('mode').onchange=()=>{$('teamLabel').hidden=option().kind!==1||option().rounds>1;$('desc').textContent=hints[option().kind]}
$('rounds').onchange=$('mode').onchange;$('mode').onchange()
if(invite){$('rules').hidden=$('local').hidden=true;$('host').textContent='Войти в комнату';$('status').textContent='Тебя пригласили в матч. Выбери героя и присоединяйся.'}
function exit(){location.href='/'}
$('exit').onclick=$('yes').onclick=$('return').onclick=exit
$('copy').onclick=async()=>{let el=$('link');el.select();try{await navigator.clipboard.writeText(el.value);$('copy').textContent='Скопировано'}catch{$('copy').textContent=document.execCommand('copy')?'Скопировано':'Нажми Ctrl+C'}}
$('go').onclick=()=>{command='start';$('go').disabled=true}
$('local').onclick=()=>{
 local=true;let o={...option(),team:false},j=(o.skin+1)%4
 game={...o,players:[{i:0,cap:o.cap,skin:o.skin,name:o.name||heroes[o.skin]},{i:1,skin:j,name:heroes[j]}]}
 start(game,performance.now());enter()
}
$('host').onclick=()=>{if(connected)return;connected=true;command=invite?'join':'create';auth={code:invite};$('host').disabled=$('local').disabled=true;$('status').textContent='Подключение…';sync()}
function send(data,end=false){return fetch('/api/chaos',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...auth,...data}),keepalive:end,signal:AbortSignal.timeout(6000)})}
window.addEventListener('pagehide',()=>{if(auth.key)send({op:'leave'},true).catch(()=>{})})
async function sync(){
 let op=command||'sync';command=''
 try{
 const res=await send({op,...option(),...(running?input(0):{})})
 if(res.status>=500)throw Error()
 let g=await res.json()
 if(g.error){$('status').textContent=g.error;$('host').disabled=$('local').disabled=false;connected=false;if(running){running=false;$('return').hidden=false}return}
 err=0;seenAt=performance.now();game=g;auth={key:g.key,code:g.code};my=g.me;host=my===g.host
 if(g.phase==='play'){if(!running||stage!==g.round)enter();else if(models.length!==g.players.length){models.forEach(m=>scene.remove(m));models=g.players.map(p=>[2,10].includes(g.kind)?carModel(p.skin):model(p.skin))}}
 else{
 if(running)finish()
 $('setup').hidden=true;$('lobby').hidden=false
 $('roomtitle').textContent=titles[g.kind]+' • '+g.rounds+' игр • '+g.players.length+'/4 • '+g.duration+' с'
 $('members').textContent=g.players.map(p=>(p.i===my?'★ ':'')+(g.team?(p.i%2?'Алые • ':'Синие • '):'')+p.name+' / '+heroes[p.skin]+(p.i===g.host?' • ведущий':'')+(g.phase==='done'?'　'+(g.rounds>1?p.wins:Math.floor(p.score))+' оч.':'')).join('\n')
 $('link').value=location.origin+'/?room='+g.code
 $('go').hidden=!host;$('go').disabled=g.players.length<(g.team?4:2)
 $('go').textContent=g.phase==='done'?'Реванш':'Начать матч'
 $('status').textContent=(g.phase==='done'?winner()+' • ':'')+(host?'Пригласи друзей до старта. ':'Ожидаем старта. ')+hints[g.kind]
 }
 }catch(e){if(op!=='sync')command=op;if(++err>6){$('return').hidden=false;$('status').textContent='Нет связи. Обнови страницу.';if(running)finish();return}}
 setTimeout(sync,err?650:running?24:750)
}
function winner(){
 if(game.rounds>1){let top=Math.max(...game.players.map(p=>p.wins));return '🏆 '+game.players.filter(p=>p.wins===top).map(p=>p.name).join(' и ')+'　•　'+game.players.map(p=>p.name+' '+p.wins).join(' / ')}
 if(game.team){let d=game.players.reduce((s,p)=>s+(p.i%2?-1:1)*p.score,0);return d===0?'Ничья':d>0?'Победа синих':'Победа алых'}
 let top=Math.max(...game.players.map(p=>Math.floor(p.score))),list=game.players.filter(p=>Math.floor(p.score)===top)
 return (list.length>1?'Ничья • ':'Победа • ')+list.map(p=>p.name).join(' и ')
}
function finish(){
 if(game.phase==='done'){let me=game.players.find(p=>p.i===my),win=me&&me.wins===Math.max(...game.players.map(p=>p.wins))&&me.wins>0;record.money+=win?20:10;record.xp+=win?45:20;stats()}
 running=false;overlay(false);document.exitPointerLock?.();document.body.classList.remove('match');window.adjust()
 $('menu').style.display='flex';$('line').style.display='none';stars.forEach(g=>g.visible=true);models.forEach(g=>g.visible=false);props.visible=false;clearShots()
 draw.clearRect(0,0,hud.width,hud.height)
 if(local)$('status').textContent=winner()+(game.rounds>1?'':' • '+game.players.map(p=>Math.floor(p.score)).join(' : '))
}
function enter(){
 stage=game.round;clearShots();$('pause').hidden=true;
 running=true;paused=false;keys={};buttons={};choice=[0,0];pitch=[0,0];yaw=local?game.players.map(p=>p.a):[game.players.find(p=>p.i===my).a,0]
 $('menu').style.display='none';document.body.classList.add('match');window.adjust()
 stars.forEach(g=>g.visible=false);models.forEach(g=>scene.remove(g))
 models=game.players.map(p=>{
 if([2,10].includes(game.kind))return carModel(p.skin)
 let m=model(p.skin);dress(m,p.cap);return m
 })
 const theme=game.district||0
 dome.material.color.setHex([0xffffff,0x5577dc,0xffe6a4][theme]);sun.intensity=[3.2,1.3,4][theme];scene.fog.color.setHex([0xf19c94,0x493777,0xffc071][theme])
 setupProps();last=performance.now()
}
function carModel(i){
 let g=cars[i].clone();scene.add(g)
 for(let m of g.children){if(m.geometry.parameters.width===2)m.material=mat(colors[i]);m.position.x*=-1;m.position.z*=-1}
 g.userData.pose=()=>{};return g
}
function release(){keys={};buttons={};ads=mouseFire=false}
onblur=()=>{release();if(local&&running&&!paused)overlay(true)}
onkeydown=e=>{
 let k=e.code
 if(k==='Escape'&&!e.repeat&&performance.now()-escTime>220&&(paused||running)){escTime=performance.now();release();overlay(!paused);return}
 if(!running||paused||e.metaKey||e.altKey)return
 e.preventDefault();if(e.repeat)return
 keys[k]=buttons[k]=true
 if(/^Digit[1-5]$/.test(k))choice[0]=+k.at(-1)-1
 if(k==='KeyH')choice[1]=(choice[1]+1)%5
}
onkeyup=e=>delete keys[e.code]
r.domElement.oncontextmenu=e=>e.preventDefault()
r.domElement.onmousedown=e=>{
 if(!running||paused)return
 if(!locked)r.domElement.requestPointerLock?.()?.catch(()=>{})
 if(e.button===2)ads=true
 if(e.button===0&&locked)mouseFire=buttons.Mouse=true
}
onmouseup=e=>{if(e.button===2)ads=false;if(e.button===0)mouseFire=false}
document.addEventListener('pointerlockchange',()=>{
 let active=document.pointerLockElement===r.domElement
 if(locked&&!active&&running&&!paused){release();escTime=performance.now();overlay(true)}
 locked=active
})
onmousemove=e=>{
 if(!locked||!running||paused)return
 let v=.00048*+$('sense').value*(ads?.44:1)
 yaw[0]-=e.movementX*v;pitch[0]=Math.max(-.98,Math.min(.92,pitch[0]-e.movementY*v))
}
function input(i){
 const axis=(a,b)=>+!!keys[b]-!!keys[a],key=k=>{let v=keys[k]||buttons[k];delete buttons[k];return !!v}
 if(paused)return {a:yaw[i],b:pitch[i],gun:choice[i]}
 return {x:i?axis('ArrowLeft','ArrowRight'):axis('KeyA','KeyD'),z:i?axis('ArrowUp','ArrowDown'):axis('KeyW','KeyS'),a:yaw[i],b:pitch[i],gun:choice[i],grenade:key(i?'KeyY':'KeyG'),run:!!keys[i?'KeyO':'ShiftLeft'],use:!!keys[i?'KeyN':'KeyE'],roll:key(i?'Comma':'KeyC'),low:!!keys[i?'KeyP':'ControlLeft'],jump:key(i?'ShiftRight':'Space'),fire:i?key('Enter'):key('KeyF')||key('Mouse')||mouseFire,ads:i?!!keys.KeyU:ads,reload:key(i?'Period':'KeyR')}
}
const props=new T.Group();scene.add(props)
let fixtures=[],lava,arch,lines=[]
function setupProps(){
 props.clear();props.visible=true;fixtures=[]
 const kind=game.kind
 let tint=[0xec9e40,0x459ad1,0xff4025,0x789756,0xba49dc,0xea682a][kind]||colors[kind%4]
 for(let [x,z,w,d,h] of game.blocks){
 box(x,h/2,z,w*2,h,d*2,0x373951,props)
 neon(box(x,h-.16,z,w*2+.05,.19,d*2+.05,tint,props),tint)
 for(let j=-1;j<=1;j++)box(x+j*w*.68,h*.55,z+j*d*.68,w*.59,h*.6,d*.59,tint,props)
 }
 if(kind===4){let wheel=mesh(new T.TorusGeometry(8,.32,7,32),tint,0,9,-21,props);neon(wheel,tint);for(let n=0;n<12;n++)box(8*Math.sin(n*.524),9+8*Math.cos(n*.524),-21,1.8,1.4,1.6,colors[n%4],props)}
 if(kind===5)for(let x of [-18,18])for(let z of [-14,0,14])mesh(new T.CylinderGeometry(.9,1,11,10),0x6a7180,x,5,z,props)
 if(kind===0||kind===12)for(let x of [-18,18]){box(x,6,-5,.5,12,.5,0xfac033,props);box(x,6,16,.5,12,.5,0xfac033,props);box(x,12,5,1,1,24,tint,props)}
 
 if(kind>=6){
 let k=kind
 for(let b of game.objects){
 let f=new T.Group();props.add(f);fixtures.push(f)
 if(k===8||k===14){let m=model(k===8?2:0);f.add(m);m.scale.setScalar(.91)}
 else if(k===10)mesh(new T.SphereGeometry(1.38,16,12),0xffde79,0,1.38,0,f)
 else if(k===13)box(0,.55,0,4.7,1.1,4.7,0x354570,f)
 else if(k===17)neon(box(0,1,0,1.1,2,1.1,0xff2642,f),0xff2642)
 else{box(0,.58,0,2,1.16,2,0x304364,f);box(0,1.34,0,1.52,.38,1.52,kind===16?0xff7744:0x42c8ee,f)}
 }
 if(k===10)for(let z of [-26,26]){for(let x of [-7,7])box(x,2,z,.33,4,.34,0xffffee,props);box(0,4,z,14,.32,.32,0xffffee,props)}
 if(k===7)for(let j=0;j<21;j++)box(Math.sin(5*j)*15,.85,Math.cos(3*j)*16,1.7,1.7,1.7,0xbc7544,props)
 marker.visible=[11,15].includes(k)
 if(marker.visible){marker.position.set(0,.16,0);props.add(marker)}
 }
 let points=[banks,meds,track,sites,[],pads][kind]||[]
 for(let [x,z,h] of points){
 let g=new T.Group();props.add(g);g.position.set(x,0,z);fixtures.push(g)
 if(kind===5){box(0,h/2,z*0,5.2,h,5.2,0x353461,g);neon(box(0,h,0,5.1,.07,5.1,0x1acaaa,g),0x127b85);continue}
 let col=[0xffbb29,0x4eff99,0xffcb32,0x64dfff][kind]
 let ring=mesh(new T.TorusGeometry([3,2,4.8,5][kind],.115,6,40),col,0,.2,0,g);ring.rotation.x=Math.PI/2;neon(ring,col)
 if(kind===0){box(0,1,0,2,2,1.8,0x463d64,g);neon(box(0,1,0,1.65,.34,1.9,col,g),col)}
 if(kind===1){neon(box(0,1,0,.43,1.7,.45,col,g),col);neon(box(0,1,0,1.7,.43,.45,col,g),col)}
 if(kind===2)for(let s of [-1,1])neon(box(s*4.8,2,0,.25,4,.25,col,g),col)
 if(kind===3){box(0,2,0,.13,4,.13,0x20203a,g);let f=mesh(new T.PlaneGeometry(3,1.4),col,1.45,3.35,0,g);f.material=sign('ABC'[fixtures.length-1],'#ffffbf');f.material.side=T.DoubleSide}
 }
 if(!kind){let o=mesh(new T.TorusGeometry(3,.19,8,32),0x35ffa0,0,.22,0,props);neon(o,0x33ff99);o.rotation.x=Math.PI/2}
 if(kind===2)for(let [x,z] of [[11,-42],[43,17],[-17,42],[-43,-17]])neon(box(x,1,z,1.5,2,1.5,0x00afff,props),0x0099ff)
 if(kind===5){lava=box(0,0,0,97,.1,97,0xeb3815,props);lava.material.emissive.setHex(0xe42508);lava.material.transparent=true;lava.material.opacity=.86}
}
function clearShots(){for(let l of lines){scene.remove(l);l.geometry.dispose();l.material.dispose()}lines=[]}
function renderWorld(t){
 const g=game,k=g.kind
 if([11,15].includes(k))marker.scale.setScalar((g.radius||14)/3)
 fixtures.forEach((f,j)=>{
 if(k>=6){let b=g.objects[j];f.position.set(b.x,0,b.z);f.visible=b.wait<=0;return}
 if(k<2)f.visible=g.stock[j]<=0
 if(k===3){let o=f.children[0];o.material.emissive.setHex(j===g.gold?0xffbe13:colors[g.zones[j]]||0x47d1ec);o.material.color.copy(o.material.emissive)}
 if(k===5){f.visible=j!==g.fall;f.children[1].material.emissive.setHex(j===(g.fall+7)%25?0xff1909:0x127b85)}
 })
 if(k===5)lava.position.y=g.lava
 g.players.forEach((p,j)=>{
 let m=models[j];if(!m)return
 let u=m.userData
 if(p.cd>0&&!(u.cd>0))sfx(380)
 if(p.score>u.score&&k===0)sfx(1200)
 u.cd=p.cd;u.score=p.score;m.visible=p.lives>0
 if(local||!u.born||Math.hypot(m.position.x-p.x,m.position.z-p.z)>5)m.position.set(p.x,p.y,p.z);else m.position.lerp(new T.Vector3(p.x,p.y,p.z),.38);u.born=true;m.rotation.order='YXZ'
 m.rotation.y=k===2?p.a:local?yaw[p.i]:p.i===my?yaw[0]:p.a
 m.rotation.x=p.roll>0?p.roll*19.635:0;m.scale.y=p.low?.65:1;u.pose(t,p)
 if(k===7||k===6){
 if(!u.disguise){u.disguise=box(0,.85,0,1.7,1.7,1.7,0xbc7544,m);u.crown=neon(mesh(new T.SphereGeometry(.24),0xff1122,0,3.35,0,m),0xff1122)}
 for(let child of m.children)child.visible=child===u.crown?g.hunter===p.i:child===u.disguise?k===7&&p.hidden&&g.hunter!==p.i:!(k===7&&p.hidden&&g.hunter!==p.i)
 }
 })
 clearShots()
 for(let b of g.shots){
 let o=new T.Line(new T.BufferGeometry().setFromPoints([new T.Vector3(b.x,b.y,b.z),new T.Vector3(b.X,b.Y,b.Z)]),new T.LineBasicMaterial({color:b.blast?0xff5500:0xffffab,transparent:true,opacity:b.life*3.5}))
 scene.add(o);lines.push(o)
 }
}
const cameras=[0,1].map(()=>new T.PerspectiveCamera(65,1,.08,180)),palette=['#ffbf51','#55edff','#95ff8b','#ff89ee']
function view(i){
 const g=game,k=g.kind,p=g.players.find(q=>q.i===(local?i:my)),w=hud.width/(local?2:1),h=hud.height,c=cameras[i],zoom=![2,10].includes(k)&&(i?keys.KeyU:ads),a=[2,10].includes(k)?p.a:yaw[i],b=[2,10].includes(k)?-.21:pitch[i],sc=Math.min(1.2,w/550,h/540)
 c.aspect=w/h;c.fov=zoom?(p.gun===3?21:40):+$('fov').value;c.updateProjectionMatrix()
 const eye=new T.Vector3(p.x,p.y+(p.low?1.05:1.55),p.z),v=new T.Vector3(-Math.sin(a)*Math.cos(b),Math.sin(b),-Math.cos(a)*Math.cos(b))
 const end=eye.clone().addScaledVector(v,zoom?18:12)
 for(let n=1;n<=10;n++){
 c.position.copy(eye).addScaledVector(v,-(zoom?2.45:[2,10].includes(k)?8:5.7)*n/10)
 c.position.y=Math.max(.65,c.position.y+(zoom?.37:[2,10].includes(k)?2.7:1.86)*n/10)
 if(zoom)c.position.addScaledVector(new T.Vector3(Math.cos(a),0,-Math.sin(a)),1.02*n/10)
 if(walls.concat(g.blocks).some(([x,z,r,d,H])=>Math.abs(c.position.x-x)<r+.4&&Math.abs(c.position.z-z)<d+.4&&c.position.y<H))break
 }
 c.lookAt(end);dome.position.copy(c.position)
 if([12,13,16,17].includes(k)){
 let target=g.objects[p.target]
 marker.visible=!!target
 if(target){props.add(marker);marker.scale.setScalar(.8);marker.position.set(target.x,1.8,target.z)}
 }
 if(k===2)fixtures.forEach((f,j)=>f.visible=j===p.cp%track.length)
 r.setScissor(i*w,0,w,h);r.setViewport(i*w,0,w,h);r.render(scene,c)
 draw.save();draw.translate(i*w,0);draw.beginPath();draw.rect(0,0,w,h);draw.clip()
 const box2=(x,y,W,H,col='#10142ce8')=>{draw.fillStyle=col;draw.fillRect(x,y,W,H)}
 function label(s,x,y,size=16,col='white',align='center'){
 draw.font='bold '+size*sc+'px Arial';draw.textAlign=align;draw.fillStyle=col;draw.shadowBlur=4;draw.shadowColor='#080c22';draw.fillText(s,x,y,w*.94);draw.shadowBlur=0
 }
 const col=palette[p.skin],health=(q,x,y,W)=>{box2(x,y,W,7*sc,'#352f4a');box2(x,y,W*Math.max(0,q.hp)/100,7*sc,q.hp<35?'#ff5268':'#51eab4')}
 for(let q of g.players)if(q!==p&&q.lives&&k!==14&&!(k===7&&q.hidden)){
 let m=new T.Vector3(q.x,q.y+3.26,q.z).project(c)
 if(m.z>1||m.z<0)continue
 let x=(1+m.x)*w/2,y=(1-m.y)*h/2
 label((k===4&&q.i===g.bomb?'💣 ':'')+q.name,x,y,15,g.team?(q.i%2?'#ff697d':'#65ccff'):palette[q.skin]);health(q,x-40*sc,y+5,80*sc)
 }
 if(p.hit>0){draw.strokeStyle='#ff4343';draw.lineWidth=12;draw.strokeRect(0,0,w,h);draw.save();draw.translate(w/2,h/2);draw.rotate(a-p.from);box2(-21,-88,42,6,'#ff3344');draw.restore()}
 box2(12,h-89*sc,231*sc,78*sc);label(p.name+'   '+Math.ceil(p.hp)+' HP',25,h-64*sc,16,col,'left');health(p,25,h-53*sc,192*sc)
 const [gun,cap]=guns[p.gun]
 label([2,10].includes(k)?'Нитро  '+Math.round(p.fuel)+'%':k===4?'Жизни   '+p.lives:p.reload>0?'Перезарядка…':gun+'   '+p.ammo[p.gun]+' / '+cap+'   ♦ '+p.grenades,25,h-22*sc,15,'#fff','left')
 const cx=w-79*sc,cy=79*sc
 box2(cx-68*sc,cy-68*sc,136*sc,136*sc)
 function dot(x,z,s,color){box2(cx+(x*1.27-s/2)*sc,cy+(z*1.27-s/2)*sc,s*sc,s*sc,color)}
 walls.concat(g.blocks).forEach(([x,z,r])=>dot(x,z,r*2.35,'#454565'))
 if(k===0){banks.forEach(([x,z],j)=>{if(g.stock[j]<=0)dot(x,z,8,'gold')});dot(0,0,9,'#41fca5')}
 if(k===1)meds.forEach(([x,z],j)=>{if(g.stock[j]<=0)dot(x,z,7,'#41fca5')})
 if(k>=6)g.objects.forEach((b,j)=>{if(b.wait<=0&&k!==14)dot(b.x,b.z,6,k===8||k===17?'red':j===p.target||k===9||k===10?'gold':'#77acdd')})
 if(k===2)dot(...track[p.cp%track.length],11,'gold')
 if(k===3)sites.forEach(([x,z],j)=>label('ABC'[j],cx+x*1.27*sc,cy+(z*1.27+4)*sc,14,j===g.gold?'gold':palette[g.players.find(q=>q.i===g.zones[j])?.skin]))
 g.players.forEach(q=>{if(q.lives&&(q===p||k!==14&&!(k===7&&q.hidden)))dot(q.x,q.z,7,palette[q.skin])})
 draw.save();draw.translate(cx+p.x*1.27*sc,cy+p.z*1.27*sc);draw.rotate(-a);label('▲',0,-5,12);draw.restore()
 box2(12,12,164*sc,61*sc);label(titles[k],23,35*sc,15,col,'left')
 label(Math.ceil(Math.min(g.left,g.duration))+' с   •   '+(g.rounds>1?p.wins:Math.floor(p.score))+(g.rounds>1?' ★':' оч.'),23,58*sc,16,'white','left')
 if(g.team)label(p.i%2?'Алые':'Синие',w/2,36,19,p.i%2?'#ff697d':'#65ccff');let tip=[p.charge?'Взлом '+Math.floor(p.charge*100)+'%':'Наличные '+p.loot+'   •   E / N у сейфа','ПКМ • прицел   /   1–5 • оружие','Ворота '+(1+p.cp%track.length)+' / 9','Двойные очки • '+'ABC'[g.gold],(p.i===g.bomb?'Бомба у тебя!':('Бомба • '+g.players.find(q=>q.i===g.bomb)?.name))+'　'+Math.ceil(g.fuse)+' с','Прыгай на синие площадки'][k]
 if(k>=6)tip=hints[k]+([6,7].includes(k)&&p.i===g.hunter?' • ТЫ ОХОТНИК':'')
 if(g.rounds>1)label((g.tie?'ФИНАЛ':'Раунд '+g.round+' / '+g.rounds)+' • '+Math.floor(p.score)+' оч.',w/2,80*sc,17,'gold')
 label(tip,w/2,h-109*sc,17,'#ffe584')
 if(g.ev)label(events[g.ev],w/2,104*sc,19,'#ffdb68')
 if(zoom){let x=w/2,y=h/2;for(let j of [-1,1]){box2(x+10*j-4,y-1,8,2,'white');box2(x-1,y+10*j-4,2,8,'white')}box2(x-1,y-1,3,3,'#ffbc42')}
 if(g.left>g.duration)label(Math.ceil(g.left-g.duration),w/2,h/2,68)
 if(keys.Tab||!p.lives&&!g.tie){box2(w*.15,h*.3,w*.7,h*.4);[...g.players].sort((a,b)=>b.score-a.score).forEach((q,j)=>label(q.name+'   '+Math.floor(q.score),w/2,h*(.39+.073*j),22,palette[q.skin]))}
 if(err||(!local&&performance.now()-seenAt>1800))label('Восстанавливаем связь…',w/2,h*.67)
 if(g.breakTime>0){
 box2(w*.04,h*.18,w*.92,h*.65,'#10102aee')
 label(g.result,w/2,h*.27,28,'gold')
 ;[...g.players].sort((a,b)=>b.wins-a.wins).forEach((q,j)=>label(q.name+'   '+Math.floor(q.score)+' оч.     ★ '+q.wins,w/2,h*(.35+j*.055),20,palette[q.skin]))
 label((g.tie?'Решающий раунд':'Далее')+' • '+titles[g.next],w/2,h*.62,23)
 label(hints[g.next],w/2,h*.69,16)
 label(Math.ceil(g.breakTime),w/2,h*.78,28,'gold')
 }
 if(i)box2(0,0,3,h,'#ffc450')
 draw.restore()
}
function resize(){hud.width=innerWidth;hud.height=innerHeight;r.setSize(innerWidth,innerHeight)}
resize();onresize=resize
function frame(now){
 requestAnimationFrame(frame)
 let dt=Math.min(.09,(now-last)/1000);last=now
 if(paused&&local&&running)return
 animateTown(now/1000)
 if(!running){preview(now);return}
 for(let i=0;i<2;i++){
 yaw[i]+=dt*2.45*(i?+!!keys.KeyJ-!!keys.KeyL:game.kind===0?0:+!!keys.KeyQ-!!keys.KeyE)
 if(i)pitch[i]=Math.max(-1,Math.min(1,pitch[i]+dt*(+!!keys.KeyI-!!keys.KeyK)))
 }
 if(local){
 for(let p of game.players){p.u=input(p.i);p.seen=now}
 while(dt>0){tick(game,Math.min(dt,.016),now);dt-=.016}
 if(game.phase==='done'){finish();return}if(stage!==game.round)enter()
 }
 renderWorld(now/1000)
 draw.clearRect(0,0,hud.width,hud.height);r.setScissorTest(true);view(0);if(local)view(1);r.setScissorTest(false)
}
requestAnimationFrame(frame)
