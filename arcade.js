// Festival arcade — local modes share the clock, rewards and scene lifecycle.
const style=document.createElement('style')
style.textContent=`
article.library{width:min(820px,96vw);padding:16px;display:flex;flex-direction:column;height:88dvh;overflow:hidden}
.library h2{margin-bottom:10px}
.filters{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}
.filters>*{flex:1;min-width:100px;border:2px solid #c8e3fc;border-radius:15px;background:white;color:#163465;font:800 15px N;padding:9px;user-select:text}
.filters input{flex:2}
#shelf{overflow:auto;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(204px,100%),1fr));gap:12px;padding:5px 5px 14px;align-content:start}
#shelf button{margin:0;text-align:left;display:flex;align-items:center;gap:10px;padding:12px 9px;border-radius:17px;font-size:16px;line-height:1.13}
#shelf i{font-style:normal;font-size:26px;padding:7px;background:#dff4ff;border-radius:12px}
#shelf small{margin:4px 0 0;font-size:12px}
#shelf .done{background:#e5fff0;box-shadow:0 4px #80dab7}
#shelf .shuffle{background:#ffdf49;box-shadow:0 4px #ffae1a}
#arcTop,#arcBottom{position:absolute;display:flex;align-items:center;justify-content:center;left:0;right:0;gap:8px}
#arcTop{top:max(8px,env(safe-area-inset-top))}
#arcBottom{bottom:max(9px,env(safe-area-inset-bottom));flex-direction:column;gap:5px}
#arcBottom div{border-radius:18px;background:#122d65ed;color:white;padding:7px 16px;font-size:clamp(14px,2.4vh,20px);max-width:96vw;text-align:center;line-height:1.15}
#arcTop .pill{padding:6px 12px;font-size:clamp(13px,2.4vh,20px)}
#arcTop button{width:40px;height:40px}
#arcTop #arcTitle{max-width:34vw;white-space:nowrap;overflow:hidden;display:block;text-overflow:ellipsis}
#flash{color:white;text-shadow:0 2px 6px #123566;position:absolute;left:50%;top:24%;transform:translate(-50%,-50%);white-space:nowrap;font-size:30px}
#flash.intro{top:50%;font-size:72px}
@media(max-width:620px){#arcTop #arcTitle{display:none}.library h2{font-size:21px}.filters input{flex-basis:100%}#arcTop{gap:4px}#arcTop .pill{padding:6px 8px}}
@media(max-height:500px){article.library{height:94dvh;max-height:94dvh;padding:8px 13px}.library h2{font-size:20px;margin:2px 30px 6px}.filters{margin-right:32px;margin-bottom:4px}#arcBottom div{padding:4px 10px}#arcTop{top:4px}#arcBottom{bottom:4px}}
`
document.head.append(style)
const categoryIcons=['🏀','🏎️','⚡','🧩','🧭','🔧','🎵','🎈','🏆']
let filterWorld='',filterGroup='',filterText='',shelfScroll=0,selected
data.records??={}
data.cleared??={}
if(data.best.some((v,i)=>v>=goals[i]))data.cleared[1]=true
function library(w){
 home()
 if(w!==undefined){filterWorld=String(w);filterText=filterGroup='';shelfScroll=0}
 const options=(arr,v)=>arr.map((n,i)=>'<option value="'+i+'" '+(String(i)===v?'selected':'')+'>'+n+'</option>').join('')
 modal('Игры · <span id="total"></span>','<div class="filters"><input id="findGame" placeholder="Название или номер" type="search"><select id="category"><option value="">Все категории</option>'+options(categories,filterGroup)+'</select><select id="island"><option value="">Все миры</option>'+options(islands,filterWorld)+'</select></div><div id="shelf"></div>')
 veil.firstChild.className='library'
 const shelf=el('shelf')
 el('findGame').value=filterText
 function list(){
  filterText=el('findGame').value;filterWorld=el('island').value;filterGroup=el('category').value
  let q=filterText.trim().toLowerCase().replaceAll('ё','е')
  let rows=catalog.filter(g=>(filterWorld===''||g.world===+filterWorld)&&(filterGroup===''||g.group===+filterGroup)&&(!q||String(g.id)===q||g.title.toLowerCase().replaceAll('ё','е').includes(q)))
  el('total').textContent=rows.length+' / 125'
  shelf.innerHTML=rows.length?(rows.length>1?btn('shuffle','<i>🎲</i>Случайная игра','shuffle'):'')+rows.map(g=>btn('pick'+g.id,'<i>'+categoryIcons[g.group]+'</i><span>'+g.id+'. '+g.title+'<small>'+islands[g.world]+' · '+(g.id===1?30:limitFor(g))+' с'+(data.cleared[g.id]?' · ✓':'')+'</small></span>',data.cleared[g.id]?'done':'')).join(''):'Ничего не найдено'
  if(rows.length!==catalog.length)shelf.innerHTML+=btn('clearFilters','Все 125 игр')
  shelf.scrollTop=0
 }
 list();shelf.scrollTop=shelfScroll
 veil.querySelector('.filters').oninput=list
}
function arcadeAction(a){
 if(a==='library'){library();return true}
 if(a==='clearFilters'){library('');return true}
 if(a.startsWith('world')){library(a.slice(5));return true}
 if(a==='shuffle'){
  let rows=el('shelf').querySelectorAll('[data-a^=pick]')
  a=rows[Math.floor(Math.random()*rows.length)].dataset.a
 }
 if(a.startsWith('pick')||a.startsWith('next')){
  if(el('shelf'))shelfScroll=el('shelf').scrollTop
  prepare(catalog[a.startsWith('pick')?Number(a.slice(4))-1:Number(a.slice(4))%125]);return true
 }
 if(a.startsWith('difficulty')){level=+a.at(-1);prepare(selected);return true}
 if(a==='versus'||a==='alone'){bot=a==='versus';prepare(selected);return true}
 if(a==='begin'){launch(selected);return true}
 return false
}
function limitFor(g){return Math.round(g.time*[1.25,1,.8][level])}
function prepare(g){
 home();selected=g
 if(g.id===1){rules();veil.querySelector('article').insertAdjacentHTML('beforeend',btn('library','Все игры'));return}
 let spec=modes[g.id]
 modal(g.title,'<small>'+islands[g.world]+' · '+g.place+'</small><p>'+spec.help+'</p><strong>Цель · '+g.goal+' за '+limitFor(g)+' с</strong><small>Рекорд · '+(data.records[g.id]?.[level]||0)+' очков</small>'+levels.map((n,i)=>btn('difficulty'+i,n,level===i?'active':'')).join('')+'<p>'+btn('alone','Один',bot?'':'active')+btn('versus','С ботом',bot?'active':'')+'</p><small>'+(bot?'Успей раньше виртуального соперника. ':'')+'За успех +100 очков. За матч 10 монет и 15 XP, за победу всего 30 монет и 40 XP.</small>'+btn('begin','Начать','gold')+btn('library','Все игры'),'library')
}
const modes={}
function register(ids,help,setup){for(let id of ids){if(modes[id])throw Error('Duplicate '+id);modes[id]={help,setup}}}
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),rand=n=>Math.floor(Math.random()*n)
function mix(a){for(let i=a.length-1;i>0;i--){let j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a}
const palette=[0xff5d70,0x2d98ff,0xffbb33,0x44da96,0xab73ff,0xff8b40],navy=0x203568
const symbols=new Map()
function lettering(value){
 let key=String(value)
 if(!symbols.has(key)){
  let cv=document.createElement('canvas');cv.width=cv.height=128
  let pen=cv.getContext('2d');pen.font='1000 91px N, Segoe UI Emoji, sans-serif';pen.textAlign='center';pen.textBaseline='middle'
  pen.fillStyle='#192d59';pen.fillText(key,64,69,120)
  let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
  symbols.set(key,new T.SpriteMaterial({map,transparent:true,depthWrite:false}))
 }
 return symbols.get(key)
}
function launch(g){
 home();selected=g;mode='ready';city.visible=false;pitch.visible=false;clock=-2;score=hits=streak=rival=attempts=0
 arcade=new Arcade(g)
}
class Arcade{
 constructor(g){
  this.game=g;this.id=g.id;this.goal=g.goal;this.duration=limitFor(g);this.speed=[.8,1,1.22][level]
  this.botFinish=this.duration*(.89-.11*level+Math.random()*.09)
  this.stage=new T.Scene();this.camera=new T.OrthographicCamera(-6,6,6,-6,.1,100)
  this.camera.position.z=30
  this.root=group(this.stage);this.root.rotation.x=-.19
  this.stage.add(new T.HemisphereLight(0xfffcfa,0xb0ddff,1.95),sun.clone())
  const base=[0x398bd3,0x13ac90,0x107f76,0x9362d9,0x5ca7dc,0x353284][g.world]
  this.stage.background=new T.Color(base)
  box(this.root,base,0,0,-1.2,90,90,.5)
  for(let i=0;i<36;i++){
   let x=Math.sin(i*42+g.id)*15,y=Math.cos(i*13.8)*14
   if(Math.max(Math.abs(x),Math.abs(y))<5.4)continue
   let c=[0x56d6e8,0x6cdc79,0x7d63ef,0xffae68][(i+g.id)%4]
   if(i%2)ball(this.root,c,x,y,-.4,.28+i%5*.25)
   else box(this.root,c,x,y,-.25,1.25,1.25,1.25).rotation.set(.4,.6,i)
  }
  box(this.root,navy,0,0,-.55,10.48,10.45,.64)
  box(this.root,[0x97dffd,0x82e0ba,0xf5c775,0xdfb2ff,0xd3faff,0x838aec][g.world],0,0,-.2,10.2,10.18,.38)
  this.beat=-10;this.flashUntil=0;this.next=0;this.held=false
  ui.innerHTML='<div id="arcTop"><div class="pill" id="arcTitle"></div><div class="pill" id="arcPoints"></div><div class="pill" id="arcTime"></div>'+btn('pause','Ⅱ','round')+'</div><div id="flash" class="intro"></div><div id="arcBottom"><div id="hint"></div></div>'
  el('arcTitle').textContent=g.id+' · '+g.title
  ui.querySelector('button').ariaLabel='Пауза'
  this.hint(modes[g.id].help);modes[g.id].setup(this)
  this.layout()
 }
 layout(){
  const upper=el('arcTop').getBoundingClientRect().bottom+4,lower=el('arcBottom').getBoundingClientRect().top-4
  this.unit=Math.max(1,Math.min(innerWidth/10.94,(lower-upper)/10.8))
  this.mid=(upper+lower)/2
  let c=this.camera
  c.right=innerWidth/2/this.unit;c.left=-c.right;c.top=this.mid/this.unit;c.bottom=(this.mid-innerHeight)/this.unit;c.updateProjectionMatrix()
  this.w=innerWidth;this.h=innerHeight
 }
 hint(s){if(el('hint').textContent!==s){el('hint').textContent=s;if(!routes[this.id])this.w=0}}
 label(v,x,y,z,size,p=this.root){
  let a=new T.Sprite(lettering(v));a.position.set(x,y,z);a.scale.set(size,size,1);p.add(a);a.set=v=>a.material=lettering(v);return a
 }
 tile(x,y,c,v='',size=1.65,disc=false){
  let a=group(this.root,x,y,.16)
  a.top=disc?cyl(a,c,0,0,0,size*.48,.33):box(a,c,0,0,0,size*.94,size*.94,.34)
  if(disc)a.top.rotation.x=pi/2
  a.paint=c=>a.top.material=mats[c]??=new T.MeshStandardMaterial({color:c})
  a.face=this.label(v,0,-.04,.23,size*.84,a);a.set=v=>a.face.set(v)
  return a
 }
 grid(n,m,fn,step=9.35/Math.max(n,m),cy=0){
  return Array.from({length:n*m},(_,i)=>fn((i%n-(n-1)/2)*step,cy+((m-1)/2-Math.floor(i/n))*step,i,step))
 }
 nearest(arr,x,y,r=1.12){
  let best=-1
  arr.forEach((a,i)=>{if(!a.visible)return;let d=Math.hypot(a.position.x-x,a.position.y-y);if(d<r){r=d;best=i}})
  return best
 }
 good(n=1){
  if(mode!=='play')return
  hits=Math.min(this.goal,hits+n);score=hits*100;streak++;tone(587+streak%6*70)
  this.message('+'+n*100,'#fff37b')
  if(hits>=this.goal)this.finish(true)
 }
 miss(){streak=0;attempts++;tone(156);this.message('Ещё раз','#ffdecf')}
 message(s,c){if(!el('flash'))return;el('flash').textContent=s;el('flash').style.color=c;this.flashUntil=clock+.45}
 cancel(){this.held=false;this.pointer=null;this.onCancel?.()}
 input(e){
  if(mode!=='play')return
  let x=(e.clientX-innerWidth/2)/this.unit,y=(this.mid-e.clientY)/this.unit
  if(e.type==='pointerdown'){
   if(this.held)return
   this.pointer=e.pointerId;canvas.setPointerCapture?.(e.pointerId)
   this.held=true;this.px=x;this.py=y;this.since=clock;this.down?.(x,y)
  }else if(e.pointerId===this.pointer){
   if(e.type==='pointermove')this.move?.(x,y)
   else if(e.type==='pointerup'){this.held=false;this.pointer=null;this.up?.(x,y)}
   else this.cancel()
  }
 }
 frame(dt){
  if(mode!=='pause'&&mode!=='end'){
   if(this.w!==innerWidth||this.h!==innerHeight)this.layout()
   clock+=dt
   let tick=Math.floor(clock*2)
   if(this.beat!==tick){
    this.beat=tick
    if(clock<0){if(tick%2===0)tone(370)}
    else tone([330,392,494,587,494,440,392,294][(tick+this.id)%8],.31,true)
   }
   if(clock<0)el('flash').textContent=Math.ceil(-clock)
   else{
    if(mode==='ready'){mode='play';el('flash').className='';tone(880);dt=0}
    if(clock>=this.flashUntil)el('flash').textContent=''
    if(bot)rival=Math.floor(clock/this.botFinish*this.goal)
    if(clock>=this.duration||rival>=this.goal)this.finish(false)
    else this.update?.(Math.min(dt,.1))
   }
   if(mode!=='end'){
    el('arcPoints').textContent='★ '+hits+' / '+this.goal+(bot?' · Бот '+rival:'')
    el('arcTime').textContent='◷ '+Math.ceil(this.duration-Math.max(0,clock))+' с'
   }
  }
  renderer.render(this.stage,this.camera)
 }
 finish(win){
  if(mode!=='play')return
  mode='end';this.cancel();ui.innerHTML=''
  let records=data.records[this.id]??=[0,0,0],best=score>records[level]
  records[level]=Math.max(score,records[level]);data.games++
  if(win){data.wins++;data.cleared[this.id]=true}
  data.coins+=win?30:10;data.xp+=win?40:15;save();tone(win?988:245,.45)
  modal(win?'Победа!':this.id===21&&clock<this.duration&&rival<this.goal?'Финиш! Впереди соперник':rival>=this.goal?'Бот успел первым':'Время вышло','<p>'+this.game.title+'</p><big>'+score+' очков</big>'+(best?'Новый рекорд!':'')+'<p>Цель · '+hits+' / '+this.goal+(bot?' · Бот '+rival:'')+'</p><p>'+(win?'+30 монет · +40 XP':'+10 монет · +15 XP')+'</p>'+btn('begin','Ещё раз','gold')+'<p>'+btn('next'+this.id,'Следующая')+btn('pick'+this.id,'Сложность')+'</p>'+btn('library','Все игры')+btn('home','В город')+(offline?'<small>Сохранение недоступно</small>':''),'')
 }
 dispose(){this.stage.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.geometry?.type==='ExtrudeGeometry')o.geometry.dispose()});this.stage.clear()}
}
for(let event of ['pointerdown','pointermove','pointerup','pointercancel'])canvas.addEventListener(event,e=>arcade?.input(e))


// Sports
register([2],'Коснись синего игрока для паса. Веди игрока с мячом. Свайп вверх — удар по воротам. Обходи красных защитников.',a=>{
 box(a.root,0x33b968,0,0,.03,9.96,9.94,.04)
 box(a.root,white,0,0,.071,9.76,.08,.02)
 for(let s of [-1,1]){
  box(a.root,white,0,4.76*s,.13,4.25,.12,.15)
  for(let j of [-1,1])box(a.root,white,j*2.08,4.47*s,.13,.11,.68,.15)
 }
 let team=[-3.35,0,3.35].map((x,i)=>a.tile(x,i===1?-3.54:-.56,blue,String(i+1),1.25,true))
 let defence=[-2.5,0,2.5].map(x=>a.tile(x,2,red,'',1.14,true))
 let b=ball(a.root,white,0,0,.48,.31),owner=1,flight=null,desired=null
 const reset=()=>{
  team.forEach((v,i)=>v.position.set((i-1)*3.35,i===1?-3.54:-.56,.19))
  owner=1;flight=desired=null
 }
 a.down=(x,y)=>{
  if(flight)return
  let i=a.nearest(team,x,y,.96)
  if(i>=0&&i!==owner){flight={to:i,x:team[i].position.x,y:team[i].position.y};tone(366)}
 }
 a.move=(x,y)=>{if(!flight)desired={x:clamp(x,-4.36,4.36),y:clamp(y,-4.1,3.54)}}
 a.onCancel=()=>desired=null
 a.up=(x,y)=>{
  desired=null
  if(!flight&&y-a.py>.82){flight={to:-1,x:clamp(x,-4.6,4.6),y:4.7};tone(246)}
 }
 a.update=dt=>{
  defence.forEach((v,i)=>{
   let ph=clock*a.speed*(i===1?2.4:1.55)
   v.position.x=i===1?1.66*Math.sin(ph):(i-1)*(2.21+1.84*Math.sin(ph))
   v.position.y=i===1?3.92:1.36+(i-1)*.86*Math.cos(ph)
  })
  let p=team[owner].position,q=b.position
  if(flight){
   let d=Math.hypot(flight.x-q.x,flight.y-q.y),k=Math.min(1,dt*11/(d||1))
   q.x+=(flight.x-q.x)*k;q.y+=(flight.y-q.y)*k
   if(a.nearest(defence,q.x,q.y,.69)>=0){a.miss();reset();return}
   if(k===1){
    if(flight.to<0){if(Math.abs(q.x)<2.06)a.good();else a.miss();reset()}
    else{owner=flight.to;flight=null}
   }
  }else{
   if(desired){
    let k=Math.min(1,dt*4/(Math.hypot(desired.x-p.x,desired.y-p.y)||1))
    p.x+=(desired.x-p.x)*k;p.y+=(desired.y-p.y)*k
   }
   q.set(p.x,p.y+.56,.55)
   if(a.nearest(defence,p.x,p.y,.91)>=0){a.miss();reset()}
  }
 }
})
register([5,6,9],'Веди ракетку внизу поля. Отбей мяч краем, чтобы обойти соперника.',a=>{
 let ice=a.id===9,net=[5,6].includes(a.id)
 box(a.root,ice?0xccfaff:net?0xffb862:0x38be78,0,0,.01,9.9,9.9,.04)
 box(a.root,white,0,0,.07,10,.08,.08)
 let me=box(a.root,blue,0,-4,.29,2.7,.45,.5),other=box(a.root,red,0,4,.29,2.3,.45,.5)
 let b=ball(a.root,ice?ink:white,0,0,.48,.38,.38,ice?.16:.38)
 let vx=2.3,vy=-4,aim=0
 
 a.move=a.down=x=>aim=clamp(x,-3.6,3.6)
 a.update=dt=>{
  let p=b.position,ai=other.position
  me.position.x+=(aim-me.position.x)*Math.min(1,dt*(ice?7:22))
  ai.x+=clamp(p.x+Math.sin(clock*4)*1.3-ai.x,-dt*3.1*a.speed,dt*3.1*a.speed)
  ai.x=clamp(ai.x,-3.85,3.85)
  p.x+=vx*dt;p.y+=vy*dt;p.z=net?.48+.86*(1-Math.abs(p.y)/5):.48
  if(Math.abs(p.x)>4.55){vx=-vx;p.x=Math.sign(p.x)*4.55}
  if(Math.abs(p.y)>=3.4&&p.y*vy>0){
   let d=p.x-(vy<0?me.position.x:ai.x)
   if(Math.abs(d)<(vy<0?1.63:1.29)&&Math.abs(p.y)<4.2){
    vy=-Math.sign(vy)*(ice?6:5)*a.speed;vx=d*4.4+(net?Math.sin(clock):0);tone(460)
   }else if(Math.abs(p.y)>4.9){
    if(p.y>0)a.good();else a.miss()
    p.x=p.y=0;vy=-4*a.speed;vx=(Math.random()-.5)*6
   }
  }
 }
})
register([3,4,7,8],'Веди палец к цели и отпусти. Учитывай движение цели за время полёта.',a=>{
 let pins=a.id===7,golf=a.id===8,hoop=!pins&&!golf
 let x=0,y=0,flight=-1
 let goal=group(a.root,0,2.9,.24),targets=[]
 if(pins){
  for(let i=0;i<4;i++)for(let j=0;j<=i;j++){
   let p=group(goal,(j-i/2)*1.25,i*.82-1,.16)
   ball(p,white,0,0,0,.32,.56,.31);ball(p,red,0,.37,0,.17,.14,.17);targets.push(p)
  }
 }else{
  if(hoop)box(goal,white,0,.75,.05,2.6,.6,.18)
  let r=cyl(goal,hoop?red:navy,0,0,.13,1,.18);r.rotation.x=pi/2
  cyl(goal,hoop?white:ink,0,0,.24,.71,.12).rotation.x=pi/2
 }
 let b=ball(a.root,hoop?0xf77613:golf?white:navy,0,-3.55,.5,.5)
 let cue=a.tile(0,0,yellow,'+',.8,true);cue.visible=false
 let guide=Array.from({length:9},()=>ball(a.root,white,0,0,.4,.085))
 const aim=(u,v)=>{
  if(flight>=0)return
  x=clamp(u,-4.8,4.8);y=clamp(v,-4.8,4.8)
  cue.visible=true;cue.position.set(x,y,.9)
  guide.forEach((s,i)=>s.position.set(x*i/9,-3.55+(y+3.55)*i/9,.47))
 }
 a.move=a.down=aim
 a.up=(u,v)=>{if(flight<0){aim(u,v);flight=0;cue.visible=false;tone(220)}}
 a.update=dt=>{
  let p=goal.position
  if(!pins){p.x=3.35*Math.sin(clock*a.speed*(golf?.42:a.id===4?1.24:.68));p.y=a.id===4?2.36+1.4*Math.cos(clock*1.6):2.9}
  if(flight<0)return
  flight=Math.min(1,flight+dt/(hoop?.46:.34))
  b.position.set(x*flight,-3.55+(y+3.55)*flight,.51+(hoop?Math.sin(flight*pi)*2:0))
  if(flight===1){
   if(pins){
    let n=0
    for(let s of targets)if(s.visible&&Math.abs(s.position.x-x)<1.2&&y>1.1){s.visible=false;n++}
    if(n)a.good(n);else a.miss()
    if(!targets.some(s=>s.visible))targets.forEach(s=>s.visible=true)
   }else if(Math.hypot(p.x-x,p.y-y)<1.18-level*.12)a.good();else a.miss()
   b.position.set(0,-3.55,.5);flight=-1
  }
 }
})
// Tracks: each gate has an approach, a crossing and a recovery window.
const routes={
 11:'🦊',12:'🚲',13:'🛒',14:'🛴',15:'⛷️',16:'🏂',18:'🏊',20:'🛹',21:'🏎️',22:'🚙',23:'🚤',24:'🦖',25:'🐎',26:'🚀',27:'🤖',28:'☁️',29:'🛷',35:'🦊',36:'🦊',43:'🦊',61:'🦊',65:'🦊',66:'🏴‍☠️',75:'🦊',97:'🎵',103:'🍕',104:'🍰',108:'🐶',116:'⚽',125:'🏃'
}
for(let key in routes){
 let id=+key,dodge=[11,35,36,43,65,104].includes(id),lap=[12,21,125].includes(id),trick=[14,16,20,27].includes(id)
 let icon=({13:'📦',18:'💧',22:'⭕',23:'🚩',24:'🌿',25:'🥕',26:'🪐',28:'☁️',29:'🎁',61:'💎',66:'🪙',75:'🏝️',97:'🎵',103:'🏠',108:'🦴',116:'🥅'})[id]||'★'
 let help='Веди '+routes[id]+' по полосам. '+(dodge?'Избегай красных препятствий.':(trick?'Наезжай на звезду и делай свайп вверх перед ней.':'Собирай '+icon+'.')+(lap?' Пять звёзд дают один этап.':''))
 let kart=id===21
 if(kart)help='Веди карт влево и вправо. Звёзды ускоряют, конусы тормозят. Закончи два круга первым из шести.'
 register([id],help,a=>{
  // A perspective camera follows the road. World units are metres.
  const scene=a.stage
  scene.remove(a.root)
  a.root=group(scene)
  const s=a.root,sky=[0x72d9ff,0x68ceff,0x9de8e6,0xfac7ff,0xc0eaff,0x4e49a9][a.game.world]
  scene.background=new T.Color(sky);scene.fog=new T.Fog(sky,25,81)
  const cam=a.camera=new T.PerspectiveCamera(54,1,.1,120)
  a.layout=()=>{
   let w=a.w=innerWidth,h=a.h=innerHeight
   cam.aspect=w/h;cam.fov=Math.max(51,Math.atan(.46/cam.aspect)*360/pi)
   cam.position.set(0,5.9,9.3);cam.lookAt(0,1.3,-4);cam.updateProjectionMatrix()
   a.unit=Math.min(w/10.6,h/5.6);a.mid=h/2
  }
  let water=[18,23,66].includes(id),ice=[15,16,29].includes(id),space=[22,26,27].includes(id)
  let road=water?0x19bddd:ice?0xc0eaff:space?0x353594:[28,75].includes(id)?0xd397ee:[24,25,61].includes(id)?0xdf9057:0x555f88
  box(s,water?0x43dbff:ice?white:space?0x312576:0x75d74d,0,-.5,-29,115,.8,105)
  box(s,road,0,-.1,-28,9.4,.2,94)
  for(let i=0;i<18;i++){
   let x=Math.sin(30*i)*39,z=-39-i%5*4
   ball(s,ice?white:space?0x937df7:0x29b990,x,0,z,5,4+i%8,6)
   if(i%4===0)ball(s,white,x,10+i%6,z,6,1.4,2)
  }
  const verge=group(s)
  for(let j of [-1,1]){
   for(let i=0;i<24;i++){
    box(verge,i%2?white:space?mint:red,4.59*j,.074,9-i*3,.37,.17,3)
    box(verge,white,1.45*j,.015,9-i*3,.085,.025,1.35)
   }
  }
  const scenery=group(s)
  for(let j of [-1,1])for(let i=0;i<10;i++){
   let x=j*(6.55+(i+id)%3),z=10-i*7
   if(space){
    box(scenery,0x694cc7,x,3,z,2,7,2)
    for(let k=0;k<4;k++)box(scenery,mint,x,k*1.6,z,2.1,.22,2.1)
   }else if(water||ice){
    cyl(scenery,ice?white:0x32d496,x,1.65,z,2,3.8,.02,8)
    ball(scenery,ice?0x7fbcf6:0xffc15e,x,0,z,2,.75,2)
   }else{
    cyl(scenery,0x984f35,x,1.4,z,.24,2.8)
    ball(scenery,i%2?0x18b969:0x48ce48,x,2.38,z,1.39,1.78,1.39)
    ball(scenery,yellow,x-j*.9,2.76,z+.89,.24)
   }
  }
  // Batch repeated roadside geometry in each independently moving row.
  batch(verge,[]);batch(scenery,[])
  const finishLine=group(s)
  for(let i=0;i<16;i++)for(let row=0;row<2;row++)box(finishLine,(i+row)%2?white:ink,(i-7.5)*.57,.026,row*.55,.57,.035,.55)
  finishLine.visible=kart
  function vehicle(c,human){
   let car=group(s)
   ball(car,shade,0,.052,0,.98,.035,1.21)
   if(kart||id===22||id===13){
    box(car,c,0,.56,0,1.49,.52,1.95)
    box(car,navy,0,.45,1.02,1.55,.18,.12)
    box(car,c,0,1,.97,1.89,.13,.4)
    for(let j of [-1,1]){
     box(car,red,j*.52,.69,1.01,.32,.14,.12)
     for(let k of [-1,1])cyl(car,ink,j*.8,.37,k*.66,.373,.36).rotation.z=pi/2
    }
    ball(car,c,0,1.25,0,.54,.52,.52)
    ball(car,white,0,1.38,.26,.41,.13,.31)
    if(human)for(let j of [-1,1])cyl(car,orange,j*.32,1.7,0,.19,.38,.04)
   }else{
    ball(car,yellow,0,.38,0,.83,.3,.96)
    a.label(routes[id],0,1.37,.1,2.1,car)
   }
   return car
  }
  const hero=vehicle(kart?yellow:blue,true),ai=kart?Array.from({length:5},(_,i)=>({car:vehicle(palette[i],false),d:4+i*3,pace:9.25+i*.38+level*.6})):[],gates=[]
  const goalMarks=[-2.9,0,2.9].map(x=>{
   let g=group(s,x,0,-20)
   let cone=group(g),bonus=group(g)
   if([15,24,25].includes(id)){
    cyl(cone,0x8c5620,0,.46,0,.21,.9);cyl(cone,0x13b265,0,1.38,0,.8,2,.01)
   }else if(id===35||id===104){a.label(id===35?'📦':'🥄',0,1,0,1.86,cone)}
   else{
    box(cone,red,0,.14,0,1.39,.24,1.39)
    cyl(cone,red,0,.9,0,.68,1.52,.07)
    cyl(cone,white,0,.86,0,.43,.32,.66)
   }
   if(icon==='★')star(bonus,0,1,0,.82)
   else {ball(bonus,white,0,1,0,.77);a.label(icon,0,1.17,.77,1.46,bonus)}
   return {g,cone,bonus}
  })
  let lane,desired=0,lapCount=0,jumpTime=-10,dist=0,speed=11.7,gateDist=21,position=6
  function reset(){
   lane=rand(3)
   goalMarks.forEach(({cone,bonus},i)=>{cone.visible=i!==lane;bonus.visible=!dodge&&i===lane})
  }
  reset()
  a.down=a.move=x=>desired=clamp(x,-3.47,3.47)
  a.up=(x,y)=>{if(y-a.py>.7)jumpTime=clock}
  a.update=dt=>{
   let delta=dt*(kart?speed:11*a.speed)
   dist+=delta;verge.position.z=dist%6;scenery.position.z=dist%14
   let f=clamp((clock-jumpTime)*1.13,0,1)
   hero.position.x+=(desired-hero.position.x)*Math.min(1,dt*(ice?5.8:12))
   hero.rotation.y=(hero.position.x-desired)*.104
   if(trick){hero.position.y=Math.sin(pi*f)*2;hero.rotation.y+=f*2*pi}
   if(kart){
    speed+=(11.7-speed)*dt*.6
    finishLine.position.z=dist%240-240
    position=1
    ai.forEach(({car,pace},i)=>{
     ai[i].d+=dt*(pace+Math.sin(clock*1.2+i))
     car.position.z=dist-ai[i].d
     car.position.x=2.86*Math.sin(clock*.68+i*4)
     car.visible=car.position.z<2&&car.position.z> -56
     if(ai[i].d>dist)position++
    })
    let rounds=Math.floor(dist/240)
    a.hint('Место '+position+'/6 · Круг '+Math.min(rounds+1,2)+'/2 · '+Math.floor(speed*3.6)+' км/ч')
    if(rounds>hits){
     if(rounds===2&&position!==1){a.finish(false);return}
     a.good()
    }
   }
   for(let m of goalMarks){
    m.g.position.z=dist-gateDist
    m.bonus.position.y=.12*Math.sin(clock*5)
    if(icon==='★')m.bonus.rotation.y=Math.sin(clock*3)*.65
    if(id===35)m.cone.position.y=Math.max(0,(gateDist-dist)*.5)
   }
   if(dist>=gateDist){
    let same=Math.abs(hero.position.x-(lane-1)*2.9)<1.46
    if(kart){
     speed=same?17:7
     a.message(same?'Турбо!':'Конус!',same?'#fff16c':'#ffbaba');tone(same?740:147)
    }else if(same&&(!trick||clock-jumpTime<1)){
     if(lap&&++lapCount<5){a.message(lapCount+' / 5','#fff');tone(550)}
     else{a.good();lapCount=0}
    }else a.miss()
    gateDist+=kart?23:18+id%4;reset()
   }
  }
 })
}

// Free flight through gates
register([68],'Держи палец для подъёма, отпусти для снижения. Пролетай между колоннами.',a=>{
 let balloon=a.tile(-3,0,yellow,'🎈',1.5,true),v=0,x=4,y=1
 const pipes=[-1,1].map(s=>box(a.root,mint,4,6*s,.3,1,9,.6))
 a.update=dt=>{
  v=clamp(v+(a.held?10:-8)*dt,-4,4)
  let p=balloon.position;p.y=clamp(p.y+v*dt,-4.3,4.3)
  if(Math.abs(p.y)>=4.3)v=0
  x-=dt*3.7*a.speed
  pipes.forEach((b,i)=>b.position.set(x,y+(i?6.22:-6.22),.27))
  if(x<=-3){if(Math.abs(p.y-y)<1.42)a.good();else a.miss();x=4.6;y=Math.random()*5-2.5}
 }
})
// Precision, construction and launch timing.
const precision={10:'🏃',19:'🤸',40:'▼',55:'🧱',62:'💎',70:'🌿',86:'🏗️',111:'🛋️',117:'🧱',118:'🏃',124:'🤸'}
for(let k in precision){
 let id=+k,stack=[55,86,117].includes(id),hold=[19,62,111,124].includes(id)
 register([id],(hold?'Зажми и отпусти':'Коснись поля')+' над зелёной зоной.'+(stack?' Добавляй этажи без перекоса.':id===10?' За прыжок получишь до 6 м.':''),a=>{
  let track=stack?3.5:0,dx=0,cx=0,elapsed=0
  let zone=box(a.root,mint,0,track-.98,.25,2.28,.45,.24)
  box(a.root,navy,0,track-.98,.13,9.6,.65,.14)
  let mover=a.tile(0,track+.31,yellow,precision[id],1.66,!stack)
  let floors=stack?Array.from({length:a.goal},(_,i)=>{let b=box(a.root,palette[i%6],0,-4.22+i*6.2/a.goal,.42,2.4,5.9/a.goal,.75);b.visible=false;return b}):[]
  if(!stack){a.label(precision[id],0,-3,.5,2);a.label('★',0,3.15,.5,1.8)}
  function tap(){
   let error=Math.abs(dx-cx)
   if(error<=1.19){
    if(stack){floors[hits].visible=true;floors[hits].position.x=dx}
    a.good(id===10?Math.round(6-error*2):1)
    cx=stack?clamp(dx,-2.4,2.4):Math.random()*5-2.5
    zone.position.x=cx
   }else a.miss()
   elapsed=0;dx=-4;mover.position.x=dx
  }
  if(hold)a.up=tap;else a.down=tap
  a.update=dt=>{
   if(!hold||a.held)elapsed+=dt
   dx=-4*Math.cos(elapsed*a.speed*(1.9+id%4*.24))
   mover.position.x=dx
   if(id===70)mover.rotation.z=dx*.12
  }
 })
}

// Maze and crate puzzles
register([30,46,48], 'Шагай по соседним клеткам или делай свайпы. Дойди до флага. Ящик нужно затолкнуть на звезду. ↺ — сброс.',a=>{
 let crate=a.id===46,n=7,pos,pack,targetCell,walls
 let map=a.grid(n,n,(x,y,i,s)=>a.tile(x,y,white,'',s))
 function draw(){
  map.forEach((b,i)=>{
   b.paint(walls.has(i)?navy:i===targetCell?yellow:white)
   b.set(i===pos?(a.id===48?'🔵':'🦊'):i===pack?'📦':i===targetCell?(crate?'★':'🏁'):i===0?'↺':'')
  })
 }
 function reset(){
  pos=40;pack=crate?24:-1;targetCell=crate?[10,26,22,12][hits%4]:8
  walls=new Set()
  for(let i=1;i<49;i++)if(i<7||i>=42||i%7===0||i%7===6)walls.add(i)
  if(!crate){
   let gap=1+rand(5),gap2=1+rand(5)
   for(let j=1;j<=5;j++){if(j!==gap)walls.add(14+j);if(j!==gap2)walls.add(28+j)}
  }
  draw()
 }
 reset()
 a.up=(x,y)=>{
  let i=a.nearest(map,x,y,.95)
  if(i===0)return reset()
  let dx=x-a.px,dy=y-a.py,d=Math.abs(dx)>Math.abs(dy)?Math.sign(dx):-Math.sign(dy)*n
  if(Math.hypot(dx,dy)<.6)d=i-pos
  if(![1,-1,n,-n].includes(d)||walls.has(pos+d))return
  if(pos+d===pack){if(walls.has(pack+d))return;pack+=d}
  pos+=d;tone(310)
  if((crate?pack:pos)===targetCell){a.good();if(mode==='play')reset()}else draw()
 }
})
register([47,54,57,82],'Касайся деталей, чтобы повернуть их. Собери непрерывный путь от зелёного входа к красному выходу.',a=>{
 const n=a.id===54?4:3
 let grid=a.grid(n,n,(x,y,i,s)=>a.tile(x,y,white,'',s)),rots=[],path=[]
 const glyph=['━','┃','┏','┓','┛','┗']
 function draw(){
  let win=true
  grid.forEach((b,i)=>{
   let shape=path[i],v=shape<2?(shape+rots[i])%2:2+(shape-2+rots[i])%4
   b.set(glyph[v]);b.paint(i===0?mint:i===n*n-1?red:shape===v?yellow:white)
   if(v!==shape)win=false
  })
  return win
 }
 function reset(){
  for(let i=0;i<n*n;i++){
   let x=i%n,y=Math.floor(i/n),first=y%2?n-1:0
   path[i]=x===first&&y>0?(first?4:5):x===n-1-first&&y<n-1?(first?2:3):0
   rots[i]=rand(path[i]?4:2)
  }
  rots[0]=1;draw()
 }
 reset()
 a.down=(x,y)=>{let i=a.nearest(grid,x,y,6/n);if(i<0)return;rots[i]++;tone(427);if(draw()){a.good();reset()}}
})
register([58],'Зажги все девять ламп. Касание меняет выбранную лампу и соседние по горизонтали и вертикали.',a=>{
 let grid=a.grid(3,3,(x,y,i,s)=>a.tile(x,y,white,'',s*.91,true)),lit=[]
 function flip(i){
  grid.forEach((b,j)=>{
   if(Math.abs(i%3-j%3)+Math.abs(Math.floor(i/3)-Math.floor(j/3))<=1)lit[j]=!lit[j]
   b.paint(lit[j]?yellow:navy);b.set(lit[j]?'☀':'')
  })
 }
 function reset(){lit=grid.map(()=>true);for(let i of mix([0,1,2,3,4,5,6,7,8]).slice(0,2+level+hits))flip(i)}
 reset()
 a.down=(x,y)=>{let i=a.nearest(grid,x,y,1.52);if(i<0)return;flip(i);tone(439);if(lit.every(Boolean)){a.good();reset()}}
})
register([49,59,77],'Коснись двух плиток, чтобы поменять их местами. Расставь числа по порядку, начиная слева сверху.',a=>{
 let n=a.id===77?4:3,m=a.id===77?2:3
 let tiles=a.grid(n,m,(x,y,i,s)=>a.tile(x,y,white,'',s)),values=[],sel=-1
 function draw(){
  tiles.forEach((b,i)=>{b.set(values[i]);b.paint(sel===i?yellow:values[i]===i+1?mint:white)})
 }
 function reset(){values=mix(tiles.map((_,i)=>i+1));if(values.every((v,i)=>v===i+1))values.reverse();draw()}
 reset()
 a.down=(x,y)=>{
  let i=a.nearest(tiles,x,y,6/n);if(i<0)return
  if(sel<0){sel=i;draw();return}
  ;[values[sel],values[i]]=[values[i],values[sel]];sel=-1;draw();tone(500)
  if(values.every((v,i)=>v===i+1)){a.good(a.id===59?1:tiles.length);reset()}
 }
})
register([50,80],'Найди единственную отличающуюся деталь в каждом наборе.',a=>{
 let tiles=a.grid(4,4,(x,y,i,s)=>a.tile(x,y,white,'',s)),odd
 function reset(){
  let pair=mix(a.id===50?[['🍊','🍑'],['🦊','🐱'],['🌎','🌍'],['🍎','🍅'],['🐸','🐢']]:[['═','≠'],['🔨','⛏️'],['🪵','🧱']])[0]
  odd=rand(16);tiles.forEach((b,i)=>b.set(pair[+(i===odd)]))
 }
 reset()
 a.down=(x,y)=>{let i=a.nearest(tiles,x,y,1.45);if(i<0)return;if(i===odd){a.good();reset()}else a.miss()}
})
register([52,85,88],'Дополни равенство. Выбери две разные плитки, сумма которых равна верхнему числу.',a=>{
 let tiles=a.grid(3,2,(x,y,i,s)=>a.tile(x,y,white,'',s*.91),2.85,-1.45)
 let total=a.tile(0,3,yellow,'',2.55,true),nums=[],sel=-1,sum
 function reset(){
  nums=mix([1,2,3,4,5,6,7,8,9]).slice(0,6);let v=mix(nums.slice());sum=v[0]+v[1];total.set(sum)
  sel=-1;tiles.forEach((b,i)=>{b.paint(white);b.set(nums[i])})
 }
 reset()
 a.down=(x,y)=>{
  let i=a.nearest(tiles,x,y,1.55);if(i<0)return
  if(sel<0){sel=i;tiles[i].paint(mint);return}
  if(sel!==i&&nums[sel]+nums[i]===sum){a.good();reset()}
  else{if(sel!==i)a.miss();tiles[sel].paint(white);sel=-1}
 }
})
register([53],'Подбери код из трёх цифр. Касайся колёс, чтобы их вращать. ↑ увеличь, ↓ уменьши, ✓ верно.',a=>{
 let tiles=a.grid(3,1,(x,y,i,s)=>a.tile(x,y,white,'',s*.9)),hints=tiles.map(b=>a.label('',b.position.x,2.7,.5,1.6)),digits,secret
 function draw(){
  tiles.forEach((b,i)=>{b.set(digits[i]);b.paint(digits[i]===secret[i]?mint:white);hints[i].set(digits[i]<secret[i]?'↑':digits[i]>secret[i]?'↓':'✓')})
 }
 function reset(){digits=[4,4,4];secret=[rand(4),5+rand(5),rand(10)];mix(secret);draw()}
 reset()
 a.down=(x,y)=>{let i=a.nearest(tiles,x,y,1.8);if(i<0)return;digits[i]=(digits[i]+1)%10;draw();tone(430);if(digits.every((v,j)=>v===secret[j])){a.good();reset()}}
})
register([64,71],'Коснись клетки, чтобы найти тайник. Число показывает расстояние в шагах по горизонтали и вертикали.',a=>{
 let tiles=a.grid(5,5,(x,y,i,s)=>a.tile(x,y,white,'?',s)),secret
 function reset(){secret=rand(25);tiles.forEach(b=>{b.paint(white);b.set('?')})}
 reset()
 a.down=(x,y)=>{
  let i=a.nearest(tiles,x,y,1.17);if(i<0)return
  let d=Math.abs(i%5-secret%5)+Math.abs(Math.floor(i/5)-Math.floor(secret/5))
  if(!d){a.good();reset()}else{tiles[i].set(d);tiles[i].paint(palette[Math.min(4,d-1)]);tone(790-80*d)}
 }
})
register([74,78,79,121],'Открывай по две карточки и запоминай, где спрятаны одинаковые значки. Найди пары.',a=>{
 let items=Array.from(({74:'🔥🌊🍃🌞🌙⭐',78:'⚡🔧🔌🤖🔩🔋',79:'🚙🚲🚕🚂🚜🚀',121:'🍎🍊🍒🍇🍉🍋'})[a.id])
 let tiles=a.grid(4,3,(x,y,i,s)=>a.tile(x,y,white,'?',s)),values,first=-1,second=-1,delay=0
 function reset(){values=mix([...items,...items]);tiles.forEach(b=>{b.visible=true;b.set('?');b.paint(white)})}
 reset()
 a.down=(x,y)=>{
  if(second!==-1)return
  let i=a.nearest(tiles,x,y,1.36);if(i<0||i===first)return
  tiles[i].set(values[i]);tiles[i].paint(yellow);tone(590)
  if(first<0)first=i;else{second=i;delay=clock+.51}
 }
 a.update=()=>{
  if(second<0||clock<delay)return
  if(values[first]===values[second]){
   tiles[first].visible=tiles[second].visible=false;a.good()
   if(!tiles.some(b=>b.visible))reset()
  }else{
   a.miss()
   for(let i of [first,second]){tiles[i].paint(white);tiles[i].set('?')}
  }
  first=second=-1
 }
})
// Ordered gesture paths
register([17,92,112],'Веди пальцем через пронумерованные точки по порядку, начиная с 1. Не отпускай до конца фигуры.',a=>{
 let nodes=[],step=0,n=a.id===112?5:8
 function reset(){
  let angle=hits*pi/5
  for(let i=0;i<n;i++){
   let f=2*pi*i/n+angle+.17
   let x=3.75*Math.cos(f),y=3.64*Math.sin(f*(a.id===17?2:1))
   let b=nodes[i]??=a.tile(x,y,white,i+1,1.41,true)
   b.position.set(x,y,.23);b.paint(i===0?yellow:white)
  }
  step=0
 }
 reset()
 a.move=a.down=(x,y)=>{
  if(a.nearest(nodes,x,y,1.05)!==step)return
  nodes[step].paint(mint);tone(320+step*70)
  if(++step===n){a.good();reset()}else nodes[step].paint(yellow)
 }
 a.up=()=>{if(step){a.miss();reset()}}
 a.onCancel=reset
})

// Memory and rhythm
const seqTypes={34:'🍬🍭🍩🍫',37:'★✿▲◆',69:'🌙🌞🌊🔥',93:'♪♫♬♩',99:'←↑→↓',105:'👕👖👒👟',107:'🥕🍅🥬🥔'}
for(let key in seqTypes){
 let id=+key
 register([id],'Запомни порядок подсветки. После сигнала повтори всю цепочку касаниями.',a=>{
  let tiles=a.grid(2,2,(x,y,i,s)=>a.tile(x,y,palette[i],Array.from(seqTypes[id])[i],s*.93,true),3.64,-.66)
  let seq,idx,show,prev,at
  function reset(){
   seq=Array.from({length:3+level+Math.min(2,Math.floor(hits/2))},()=>rand(4))
   show=true;idx=0;prev=-1;at=Math.max(clock,0)+.38
   a.hint('Смотри · '+seq.length+' сигнала')
   tiles.forEach((b,i)=>{b.paint(palette[i]);b.scale.setScalar(1)})
  }
  reset()
  a.update=()=>{
   if(!show||clock<at)return
   let f=(clock-at)*a.speed/.76,i=Math.floor(f)
   if(i>=seq.length){show=false;a.hint('Твоя очередь · 0 / '+seq.length);tiles.forEach((b,j)=>{b.paint(palette[j]);b.scale.setScalar(1)});return}
   if(i!==prev){tone([330,392,494,660][seq[i]],.33);prev=i}
   tiles.forEach((b,j)=>{let lit=seq[i]===j&&f-i<.74;b.paint(lit?white:palette[j]);b.scale.setScalar(lit?1.13:.85)})
  }
  a.down=(x,y)=>{
   if(show)return
   let i=a.nearest(tiles,x,y,1.88);if(i<0)return
   if(i!==seq[idx]){a.miss();reset();return}
   tone([330,392,494,660][i],.25)
   if(++idx===seq.length){a.good();if(mode==='play')reset()}
   else a.hint('Твоя очередь · '+idx+' / '+seq.length)
  }
 })
}
for(let id of [38,45,91,95,96,98,123]){
 let icons=({38:'♪♫♬',45:'←↑→↓',91:'🥁🥁',95:'🎚🎛',96:'💡🌫✨',98:'🎺🎻🎸',123:'🤝🤝'})[id]
 register([id],'Нажимай нижнюю кнопку нужной дорожки, когда нота пересекает белую полосу.',a=>{
  let sym=Array.from(icons),n=sym.length,step=9/n,x=i=>(i-(n-1)/2)*step
  let keys=sym.map((s,i)=>{
   box(a.root,navy,x(i),0,.1,step-.12,9.78,.2)
   return a.tile(x(i),-3.39,palette[i],s,Math.min(step-.12,2.4),true)
  })
  box(a.root,white,0,-1.92,.23,9,.21,.08)
  let interval=[1,.75,.5][level],notes=Array.from({length:4},(_,i)=>({tile:a.tile(0,0,yellow,'♪',1.22,true),lane:rand(n),when:1.55+i*interval}))
  function recycle(q){q.when+=interval*4;q.lane=id===91?(q.lane+1)%n:rand(n);q.tile.visible=false}
  a.update=()=>{
   for(let q of notes){
    let y=-1.92+(q.when-clock)*4.4
    q.tile.position.set(x(q.lane),y,.57);q.tile.visible=y<4.42
    if(y< -3.32)recycle(q)
   }
  }
  a.down=(u,v)=>{
   let i=clamp(Math.floor(u/step+n/2),0,n-1)
   let q=notes.find(q=>q.lane===i&&Math.abs(q.when-clock)<.29)
   if(q){recycle(q);a.good();tone(320+i*112)}else a.miss()
  }
 })
}
register([100],'Держи ноту касанием и отпусти, когда шкала дойдёт до звезды. У каждой ноты своя длина.',a=>{
 let end,bar=box(a.root,mint,-4,0,.26,.1,1,.4),mark=a.tile(0,1.9,yellow,'★',1.5,true)
 box(a.root,navy,0,0,.13,8.6,1.4,.15)
 a.label('🎤',0,-2.5,.4,2.6)
 function reset(){end=2+Math.random()*5.6;mark.position.x=end-4;bar.scale.x=.01;bar.position.x=-4}
 reset()
 a.update=()=>{
  if(a.held){let f=clamp((clock-a.since)*4*a.speed,.01,8.5);bar.scale.x=f;bar.position.x=f/2-4}
 }
 a.up=()=>{if(Math.abs(bar.scale.x-end)<.74)a.good();else a.miss();reset()}
})
register([32,41],'Держи палец на поле. Как только появится знак остановки, отпусти. Не отпускай раньше!',a=>{
 let light=a.tile(0,0,mint,'▶',5,true),go=false,until=0
 function reset(){go=false;light.paint(mint);light.set('▶');a.hint('Зажми и жди знака остановки')}
 a.down=()=>{until=clock+(.45+Math.random()*1.41)/a.speed}
 a.update=()=>{
  if(!a.held)return
  if(clock>=until&&!go){go=true;light.paint(red);light.set('✋');tone(930)}
  if(go&&clock-until>1/a.speed){a.miss();a.cancel()}
 }
 a.onCancel=reset
 a.up=()=>{if(go)a.good();else a.miss();if(mode==='play')reset()}
})
register([44],'Посмотри на стрелку и сделай свайп в её сторону.',a=>{
 let i=rand(4),arrow=a.tile(0,0,yellow,'←↑→↓'[i],5,true)
 a.up=(x,y)=>{
  let dx=x-a.px,dy=y-a.py
  if(Math.max(Math.abs(dx),Math.abs(dy))<.6)return
  let j=Math.abs(dx)>Math.abs(dy)?(dx>0?2:0):(dy>0?1:3)
  if(i===j)a.good();else a.miss()
  i=(i+1+rand(3))%4;arrow.set('←↑→↓'[i])
 }
})
// Compare, aim, collect
const choose={31:'🛡',33:'⚡',39:'🐱🐶🐹🐰🦊🐼',42:'🎯',51:'★▲◆☀♣',60:'🗝💎🔍📜🔔🧭',94:'♪♫♩♬',101:'🔵🟡🟠🟢',106:'⛄',113:'🚩',115:'👒👗👞👕🎩👖',120:'🍐🍏🍎🍊🍋'}
for(let key in choose){
 let id=+key,items=Array.from(choose[id]),quick=items.length===1
 register([id],quick?'Касайся '+items[0]+' и избегай красных крестов.':'Найди внизу точную копию верхнего образца.',a=>{
  let n=id===31||id===60?5:4,m=quick?n:3
  let sample=quick?null:a.tile(0,3.58,yellow,'',2.16,true)
  let grid=a.grid(n,m,(x,y,i,s)=>a.tile(x,y,white,'',s*.94,id===101||id===42),9.35/n,quick?0:-1.22)
  let pos=-1,until=0
  function reset(){
   pos=(pos+1+rand(grid.length-1))%grid.length
   let item=rand(items.length)
   sample?.set(items[item])
   grid.forEach((b,i)=>{
    b.set(i===pos?items[item]:quick?'×':items[(item+1+rand(items.length-1))%items.length])
    b.paint(quick?(i===pos?mint:red):white)
   })
   until=Math.max(0,clock)+(quick?1.32:3.3)/a.speed
  }
  reset()
  a.update=()=>{if(clock>until)reset()}
  a.down=(x,y)=>{let i=a.nearest(grid,x,y,5.75/n);if(i<0)return;if(i===pos)a.good();else a.miss();reset()}
 })
}
register([63,119],'Защищай центр. Касайся бегущих роботов до того, как они дойдут до него. Три робота — волна.',a=>{
 a.tile(0,0,yellow,a.id===63?'🏠':'💎',2.12,true)
 let robots=Array.from({length:3},()=>a.tile(0,0,white,'🤖',1.63,true)),angle,count=0
 function reset(){
  angle=Math.random()*2*pi
  robots.forEach((b,i)=>{b.angle=angle+i*2*pi/3;b.radius=4.2;b.visible=true;b.position.set(4.2*Math.cos(b.angle),4.2*Math.sin(b.angle),.32)})
 }
 reset()
 a.update=dt=>{
  for(let b of robots)if(b.visible){
   b.radius-=dt*(.74+.12*hits)*a.speed;b.angle+=dt*.32
   b.position.set(b.radius*Math.cos(b.angle),b.radius*Math.sin(b.angle),.32)
   if(b.radius<1.26){a.miss();reset();break}
  }
 }
 a.down=(x,y)=>{let i=a.nearest(robots,x,y,1);if(i<0)return;robots[i].visible=false;tone(700);if(!robots.some(b=>b.visible)){count++;a.good();reset()}}
})
register([73,102,110],'Зажми и веди по движущейся цели. Держи её под пальцем, пока она не исчезнет.',a=>{
 let thing=a.tile(0,0,white,({73:'👻',102:'🍂',110:'🧦'})[a.id],2.08,true)
 let progress=0,u,v,phase=rand(8)
 a.move=a.down=(x,y)=>{u=x;v=y}
 a.update=dt=>{
  let p=thing.position,f=clock*a.speed+phase
  p.x=Math.sin(f)*3.36;p.y=Math.cos(f*1.35)*3.51
  progress=clamp(progress+(a.held&&Math.hypot(u-p.x,v-p.y)<1.53?dt*2:-dt*1.35),0,1)
  thing.scale.setScalar(1-progress*.52);thing.paint(progress?yellow:white)
  if(progress>=1){progress=0;phase+=3;a.good()}
 }
})
register([83],'Посади семя на пустой грядке. Полей росток, дождись помидора и собери его до увядания.',a=>{
 let plots=a.grid(3,3,(x,y,i,s)=>a.tile(x,y,0xd18d56,'+',s*.9)),phase=plots.map(()=>0),until=[]
 function set(i,k){
  phase[i]=k;plots[i].set(['+','🌱','💧','🍅'][k]);plots[i].paint([0xd18d56,white,blue,mint][k])
  until[i]=clock+([0,2.7,1.15,2.4][k]/a.speed)
 }
 a.down=(x,y)=>{
  let i=a.nearest(plots,x,y,1.66);if(i<0||phase[i]===2)return
  if(phase[i]===3)a.good();else tone(490)
  set(i,(phase[i]+1)%4)
 }
 a.update=()=>phase.forEach((k,i)=>{if(k&&until[i]<=clock)set(i,k===2?3:0)})
})
// Routing and assembly
const sorting={56:'●▲◆',67:'🐱🐶🐰',72:'🤖🚀🛸',76:'🪵🧱🏠',81:'🪑🛋🪴',84:'🔵🟢🟡',87:'🍕🍔🥗',89:'🎡🎢🎠',90:'🏺🗿🖼',109:'🧸🪀🪁',114:'🧴🥫📰'}
for(let key in sorting){
 let id=+key,items=Array.from(sorting[id])
 register([id],'Перетащи предмет снизу к такому же значку наверху, пока не закончилась полоска времени.',a=>{
  let bins=a.grid(3,1,(x,y,i,s)=>a.tile(x,y,palette[i],items[i],s*.9),3.1,3.12)
  let cargo=a.tile(0,-2.7,white,'',2.25,true),idx,started=false,until
  let bar=box(a.root,mint,0,-4.42,.25,8,.35,.32)
  function reset(){
   idx=rand(items.length);started=false;cargo.set(items[idx]);cargo.position.set(0,-2.7,.58)
   if(id%2)mix(items)
   bins.forEach((b,i)=>b.set(items[i]))
   idx=items.findIndex(v=>lettering(v)===cargo.face.material)
   until=Math.max(0,clock)+4/a.speed
  }
  reset()
  a.down=(x,y)=>{started=a.nearest([cargo],x,y,1.55)===0}
  a.move=(x,y)=>{if(started)cargo.position.set(clamp(x,-4,4),clamp(y,-4,4),.58)}
  a.up=(x,y)=>{if(!started)return;if(a.nearest(bins,x,y,1.79)===idx)a.good();else a.miss();reset()}
  a.onCancel=reset
  a.update=()=>{
   if(clock>=until){a.miss();reset()}
   bar.scale.x=(until-clock)*2*a.speed
   if(!started)cargo.position.x=Math.sin(clock*1.5)*([84,109,114].includes(id)?2.7:.6)
  }
 })
}
register([122],'Веди героя от дома к флагу и обратно. Обходи двух бегущих защитников.',a=>{
 const homeTile=a.tile(-3.7,-3.7,mint,'🏠',2),flag=a.tile(3.7,3.7,yellow,'🚩',2)
 let player=a.tile(-3.7,-3.7,white,'🦊',1.41,true),guards=[-1.6,1.6].map(y=>a.tile(0,y,red,'🤖',1.52,true))
 let x=-3.7,y=-3.7,p=player.position;p.z=.66
 a.move=a.down=(u,v)=>{x=clamp(u,-4.35,4.35);y=clamp(v,-4.35,4.35)}
 function reset(){flag.visible=true;player.set('🦊');p.x=x=-3.7;p.y=y=-3.7}
 a.update=dt=>{
  let f=Math.min(1,dt*7/(Math.hypot(x-p.x,y-p.y)||1))
  p.x+=(x-p.x)*f;p.y+=(y-p.y)*f
  guards.forEach((b,i)=>b.position.x=Math.sin(clock*1.6*a.speed+i*2)*4.12)
  if(a.nearest(guards,p.x,p.y,1.25)>=0){a.miss();reset()}
  if(Math.hypot(p.x-3.7,p.y-3.7)<1.22){flag.visible=false;player.set('🚩')}
  if(!flag.visible&&Math.hypot(p.x+3.7,p.y+3.7)<1.22){a.good();reset()}
 }
})
function openLink(){
 let id=Number(location.hash.match(/^#game-(\d+)$/)?.[1])
 if(catalog[id-1])prepare(catalog[id-1])
}
window.addEventListener('hashchange',openLink)
openLink()


