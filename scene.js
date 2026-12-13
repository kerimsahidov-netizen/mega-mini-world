const T=THREE, renderer=new T.WebGLRenderer({antialias:true,alpha:true}),camera=new T.PerspectiveCamera(42,1,.1,140),scene=new T.Scene()
document.body.prepend(renderer.domElement)
scene.fog=new T.FogExp2(0xa6ecff,.013)
scene.add(new T.HemisphereLight(0xfffaff,0xffdcdf,2.02))
const sun=new T.DirectionalLight(0xfff4d0,2.05)
sun.position.set(-6,10,5);scene.add(sun)
const mats={},geos={},pi=Math.PI,white=0xfffafa,red=0xff3049,yellow=0xffbb0b,blue=0x187dfa,mint=0x16c890,ink=0x241733
function group(p,x=0,y=0,z=0){let a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
function mesh(p,g,c,x,y,z,w,h,d){
 let a=new T.Mesh(g,typeof c=='object'?c:(mats[c]??=new T.MeshStandardMaterial({color:c,roughness:.7})))
 p.add(a);a.position.set(x,y,z);a.scale.set(w,h,d);return a
}
const ball=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,geos.s??=new T.SphereGeometry(1,24,16),c,x,y,z,w,h,d)
const box=(p,c,x,y,z,w,h,d)=>mesh(p,geos.b??=new T.BoxGeometry(),c,x,y,z,w,h,d)
const cyl=(p,c,x,y,z,r,h,t=1,n=32)=>mesh(p,geos[t+'-'+n]??=new T.CylinderGeometry(t,1,1,n),c,x,y,z,r,h,r)
const ring=(p,c,x,y,z,r,a)=>mesh(p,new T.TorusGeometry(r,a,10,60),c,x,y,z,1,1,1)
function line(p,c,points,r){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v))),16,r,8),c,0,0,0,1,1,1)}
let shade=new T.MeshBasicMaterial({color:0x432569,transparent:true,opacity:.16,depthWrite:false})
const shadow=(p,x,z,r,d=r)=>ball(p,shade,x,.025,z,r,.012,d)
function star(p,x,y,z,r,c=yellow){
 let s=new T.Shape()
 for(let i=0;i<10;i++){let a=i*pi/5,q=i%2?.54:1;s[i?'lineTo':'moveTo'](q*Math.sin(a),q*Math.cos(a))}
 s.closePath();return mesh(p,new T.ExtrudeGeometry(s,{depth:.2,bevelSize:.08,bevelThickness:.08,bevelSegments:3}),c,x,y,z,r,r,r)
}
const city=group(scene),pitch=group(scene),world=group(scene)
pitch.visible=false
box(world,0x1acde8,0,-1.7,-10,180,.2,120)
for(let i=0;i<33;i++){
 let x=Math.sin(i*37)*48,z=-34-i%7*5,h=4+i%8
 ball(world,i%2?0x45cabb:0x2da6be,x,-3,z,5,h,6)
 if(i%3==0)for(let j=-2;j<=2;j++)ball(world,white,x+j*2,8+i%10,z,3,3-.9*Math.abs(j),2)
}
function tree(p,x,z,s){
 let a=group(p,x,0,z);a.scale.setScalar(s)
 shadow(a,0,0,1.3);cyl(a,0xa45631,0,1,0,.24,2,.75)
 ball(a,0x17ae63,0,2,0,1.18,1.23,1.1);ball(a,0x68d930,-.28,2.65,.03,1,1.05,1)
 for(let i of [-1,1])ball(a,yellow,i*.68,2.45+i*.24,.89,.13)
}
function balloon(x,y,z,c,s){
 let a=group(world,x,y,z);a.scale.setScalar(s)
 for(let i=0;i<12;i++){let b=i*pi/6;ball(a,i%2?white:c,.69*Math.cos(b),0,.69*Math.sin(b),.52,1.37,.52)}
 cyl(a,c,0,-1.14,0,.28,.58,2.6);cyl(a,0xb25126,0,-1.88,0,.3,.45,1.23)
 for(let i of [-1,1])cyl(a,ink,i*.25,-1.49,0,.025,.5)
 return a
}
let air=balloon(-8,7.3,-14,red,1.12),air2=balloon(13,7,-21,0xaa47ff,1.45)
cyl(city,0x80db32,0,-1,-5,18,1.94)
cyl(city,0xf7ba77,0,-.17,0,8.6,.29)
cyl(city,0xffe3ab,0,-.105,0,8.25,.19)
for(let i=0;i<36;i++){let a=group(city);a.rotation.y=i*pi/18;box(a,0xffce84,0,-.012,6.65,.035,.01,3.2)}
for(let i=0;i<16;i++){tree(city,(i%2?1:-1)*(10+Math.sin(i)*2),-16+i*.95,1+i%3*.38)}
function shop(x,z,c,roof){
 let a=group(city,x,0,z);a.rotation.y=-Math.sign(x)*.49
 cyl(a,c,0,1.66,0,2.48,3.32);cyl(a,white,0,.29,0,2.54,.56)
 cyl(a,roof,0,3.64,0,2.94,1.03,.72);ball(a,roof,0,4,0,2.23,.75,2.23)
 star(a,0,4,2.69,.75)
 box(a,0x215180,0,1,2.42,1.35,2,.16)
 for(let i of [-1,1]){
 let b=group(a);b.rotation.y=i*.91
 box(b,white,0,1.6,2.41,1.42,1.7,.22);box(b,0x2acfff,0,1.6,2.54,1.17,1.48,.1)
 box(b,white,0,1.6,2.61,.09,1.5,.05)
 }
 for(let i=-3;i<=3;i++){let b=group(a);b.rotation.y=i*.16;box(b,i%2?white:roof,0,2.42,2.79,.54,.19,.91).rotation.x=.38;ball(b,i%2?white:roof,0,2.21,3.19,.27,.25,.13)}
}
shop(-7,-3.3,0xffb52c,red);shop(7,-3.3,0x42c8fa,0x7143ec)
let wheel=group(city,6.7,4.75,-13)
for(let i of [-1,1])box(city,0x4561c4,6.7+i*.94,2.3,-13.2,.32,5,.33).rotation.z=i*.4
ring(wheel,white,0,0,0,4,.16);ring(wheel,red,0,0,0,3.61,.1)
for(let i=0;i<12;i++){
 let a=group(wheel);a.rotation.z=i*pi/6
 box(a,white,0,2,0,.09,4,.08);ball(a,[red,yellow,blue,mint][i%4],0,4,.23,.55)
}
ball(wheel,yellow,0,0,.25,.84);star(wheel,0,0,1,.5,white)
for(let i=-2;i<=2;i++){
 let x=i*1.52-4.3,h=5.6-Math.abs(i)*1.32
 cyl(city,0xffeed9,x,h/2,-12,1,h);cyl(city,i%2?blue:red,x,h+.95,-12,1.31,2,.04)
 cyl(city,yellow,x,h+2.42,-12,.055,1);box(city,yellow,x+.42,h+2.69,-12,.79,.51,.07)
}
for(let j of [-1,1]){
 for(let i=0;i<10;i++){
 let a=group(city,j*(3.25+Math.sin(i*8)*.46+i*.38),0,1.9-i*.39)
 ball(a,i%2?0x52cf29:0x14ac51,0,.24,0,.75,.66,.72)
 for(let k=0;k<3;k++)ball(a,[white,yellow,red][(i+k)%3],k*.28-.31,.7+.12*Math.sin(i+k),.39,.12)
 }
 tree(city,j*7,1.6,1.16)
}
let fountain=group(city,0,0,-4.7)
for(let [y,r] of [[.28,2.33],[1.23,1.24],[2,.62]]){
 cyl(fountain,white,0,y,0,r,.5);cyl(fountain,0x12caff,0,y+.26,0,r*.94,.08)
 cyl(fountain,0x56deff,0,y+.56,0,.34,.68)
}
for(let i=0;i<10;i++){let a=group(fountain);a.rotation.y=i*pi/5;line(a,0x27daff,[[0,1.33,0],[1.34,2,0],[2,.56,0]],.064)}
let gem=star(fountain,0,3.12,0,.62)
for(let j of [-1,1]){
 let fn=t=>[j*(2.1+t*10),4.4+3.1*(t-.24)**2,-6+t*3]
 line(city,ink,[fn(0),fn(.5),fn(1)],.024)
 for(let i=0;i<15;i++){let [x,y,z]=fn(i/15);cyl(city,[yellow,red,mint,blue][i%4],x,y-.31,z,.012,.62,28,3)}
}
const fox=group(city,0,0,2.4),body=group(fox),head=group(body,0,1.78,0),orange=0xff6813,cream=0xfff4dc
const ground=shadow(city,0,2.4,.97,.56)
let cloth=new T.MeshStandardMaterial({color:blue})
ball(body,cloth,0,.8,0,.53,.58,.42);ball(body,orange,.54,.55,-.37,.31,.66,.32).rotation.z=-.9
ball(body,cream,.97,.9,-.35,.24,.31,.24).rotation.z=-.9
ball(head,orange,0,0,0,.89,.76,.72)
let eyes=[],arms=[]
for(let j of [-1,1]){
 let ear=group(head,j*.59,.54,0);ear.rotation.z=-j*.37
 cyl(ear,orange,0,.1,0,.385,.82,.16);ball(ear,orange,0,.5,0,.068)
 cyl(ear,0xff9892,0,.12,.17,.22,.52,.08).scale.z=.114
 ball(head,cream,j*.34,-.24,.39,.514,.345,.33)
 let eye=group(head,j*.338,.06,.667);eyes.push(eye)
 ball(eye,ink,0,0,0,.113,.154,.068);ball(eye,white,-.025,.052,.059,.039)
 ball(head,0xff8776,j*.535,-.133,.694,.099,.048,.026)
 ball(head,ink,j*.33,.316,.617,.096,.028,.03).rotation.z=-j*.21
 let arm=group(body,j*.44,.993,0);arms.push(arm);arm.rotation.z=j*.41
 ball(arm,cloth,0,-.145,0,.18,.27,.19);ball(arm,orange,0,-.4,0,.166,.18,.174)
 ball(body,ink,j*.24,.36,0,.179,.235,.161);ball(body,white,j*.26,.164,.057,.23,.169,.31)
 ball(body,cloth,j*.26,.226,.059,.218,.14,.3)
}
ball(head,cream,0,-.197,.636,.32,.217,.177);ball(head,ink,0,-.126,.809,.116,.077,.055)
line(head,ink,[[-.119,-.237,.797],[0,-.293,.796],[.119,-.237,.797]],.022)
star(body,0,.827,.433,.188);ring(body,yellow,0,1.144,0,.45,.077).rotation.x=pi/2
function cityTick(t){
 wheel.rotation.z=t*.087;gem.rotation.y=.6*Math.sin(t);air.position.y=7.3+.31*Math.sin(t);air2.position.y=7+.54*Math.cos(t*.74)
 body.position.y=.026*Math.sin(t*3);head.rotation.z=.055*Math.sin(t*1.4)
 for(let eye of eyes)eye.scale.y=t%4<.116?.08:1
 arms[1].rotation.z=.42+Math.max(0,Math.sin(t*.88))**6*(1.71+.28*Math.sin(t*14))
}
for(let i=-6;i<=6;i++)box(pitch,i%2?0x49cc58:0x36bd56,0,-.17,i*2,36,.32,2)
for(let x of [-5,5]){
 cyl(pitch,white,x,2,0,.104,4.2)
 box(pitch,white,x*1.42,0,3,.1,.036,10)
}
box(pitch,white,0,4,0,10.2,.2,.2);box(pitch,white,0,.01,0,19,.02,.1)
for(let i=-12;i<=12;i++)box(pitch,white,i*.41,2,-1,.026,4,.026)
for(let i=0;i<11;i++)box(pitch,white,0,i*.4,-1,10,.025,.025)
for(let i=-11;i<=11;i++){
 box(pitch,i%2?blue:0x293daf,i*1.51,.59,-3,1.51,1.2,.31)
 star(pitch,i*1.51,.6,-2.8,.34)
 tree(pitch,i*2,-9-(i%3),1.2+Math.cos(i)*.45)
}
const target=group(pitch),football=group(pitch),marker=shadow(pitch,0,6,.45)
for(let i=0;i<5;i++)cyl(target,i%2?white:red,0,0,i*.034,1-i*.2,.12).rotation.x=pi/2
ball(football,white,0,0,0,.43)
for(let i=-1;i<=1;i++)for(let j=0;j<5;j++){
 let a=group(football);a.rotation.y=j*pi*.4+i*.52
 let b=group(a);b.rotation.x=i*.93;cyl(b,ink,0,0,.418,.131,.015,1,5).rotation.x=pi/2
}
const bits=Array.from({length:44},(_,i)=>box(scene,[red,blue,yellow,mint,0xff51da][i%5],0,-10,0,.105,.17,.04))
let burstTime=-5
function burst(t,x,y,z){burstTime=t;bits.forEach(a=>a.position.set(x,y,z))}
function particles(t,dt){bits.forEach((a,i)=>{
 let age=t-burstTime;a.visible=age<1
 if(a.visible){a.position.x+=Math.cos(i*9)*dt*(2+i%4);a.position.y+=dt*(i%6+2-14*age);a.position.z+=dt*Math.sin(i)*3;a.rotation.x+=dt*8;a.rotation.z+=dt*5}
})}




// Batch fixed props once. Animated subtrees keep their local transforms.
function batch(root,excluded){
 const buckets=new Map()
 root.updateMatrixWorld(true)
 function collect(node){
  if(excluded.includes(node))return
  if(node.isMesh&&!node.material.transparent){
   const key=node.geometry.uuid+node.material.uuid
   if(!buckets.has(key))buckets.set(key,[])
   buckets.get(key).push(node)
  }
  node.children.forEach(collect)
 }
 collect(root)
 const inverse=root.matrixWorld.clone().invert()
 for(let items of buckets.values()){
  if(items.length<3)continue
  const first=items[0],set=new T.InstancedMesh(first.geometry,first.material,items.length)
  items.forEach((item,i)=>{
   set.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inverse,item.matrixWorld))
   item.removeFromParent()
  })
  root.add(set)
 }
}
batch(city,[fox,wheel,gem,ground]);batch(world,[air,air2]);batch(pitch,[target,football,marker])
