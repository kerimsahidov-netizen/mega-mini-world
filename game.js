const ui=document.querySelector('#ui'),veil=document.querySelector('#veil')
const icons={
map:'<path fill="#64de6d" d="M3 11 16 5 31 11 45 5V37L31 43 16 37 3 43Z"/><path fill="#ffdb54" d="M16 5 31 11V43L16 37Z"/><path fill="#ff4954" d="M26 30Q6 10 26 3Q46 10 26 30Z"/><circle cx="26" cy="13" r="4" fill="white"/>',
hero:'<path fill="#a771ff" d="M4 13 16 5Q24 15 32 5L44 13 39 24 34 21V42H14V21L9 24Z"/><path fill="#ffdd36" d="m24 17 3 6 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1Z"/>',
shop:'<path fill="#ffc447" d="M7 17H41V42H7Z"/><path fill="#49ceff" d="M17 29H31V42H17Z"/><path fill="#ff4566" d="M4 17 9 5H39L44 17Q44 28 34 21Q29 28 24 21Q19 28 14 21Q4 28 4 17Z"/><path stroke="white" stroke-width="6" d="M18 8 15 19M30 8 33 19"/>',
tasks:'<rect x="7" y="6" width="34" height="38" rx="6" fill="#42aeff"/><rect x="12" y="11" width="24" height="28" rx="3" fill="white"/><rect x="16" y="3" width="16" height="10" rx="4" fill="#ffbf27"/><path d="m17 25 5 5 10-10" fill="none" stroke="#1bbb67" stroke-width="5"/>',
play:'<path d="M10 7Q10 1 16 4L43 21Q47 24 43 27L16 44Q10 47 10 41Z" fill="white" stroke="#a95713" stroke-width="4"/>',
coin:'<circle cx="24" cy="24" r="21" fill="#ffba00" stroke="#fff390" stroke-width="4"/><path fill="#fff486" stroke="none" d="m24 8 5 10 11 2-8 8 2 11-10-6-10 6 2-11-8-8 11-2Z"/>',
gem:'<path fill="#eb64ff" stroke="#fdd5ff" d="M2 17 12 6H36L46 17 24 42Z"/><path fill="#ac3cff" stroke="#ffbfff" d="M2 17H46M24 42 15 17 24 6 33 17Z"/>',
settings:'<path fill="#6ba6ee" stroke-width="4" d="m19 4 10 0 2 6 6 1 5 9-4 5 3 6-6 8-6-1-4 6-10-3-1-6-7-2-2-10 5-4-1-7 8-4Z"/><circle cx="24" cy="24" r="8" fill="white"/>'
}
function icon(k){return '<svg viewBox="0 0 48 48" stroke="#22396a" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">'+icons[k]+'</svg>'}
let data={coins:50,gems:0,xp:0,colors:[0],look:0,best:[0,0,0],wins:0,games:0,sound:true,music:true,fx:true,low:false}
try{Object.assign(data,JSON.parse(localStorage.mmworld||'{}'))}catch{}
let offline=false
function save(){try{localStorage.mmworld=JSON.stringify(data)}catch{offline=true}}
let mode='home',level=0,t=0,last=0,clock=0,score=0,streak=0,shot=null,bot=false,rival=0,nextBot=0,attempts=0,hits=0
const colors=[0x187dfa,0xee275e,0x04b671,0x9135ed],names=['Океан','Малина','Мята','Космос'],levels=['Легко','Обычно','Сложно'],goals=[500,800,1100]
const btn=(a,label,c='')=>'<button class="'+c+'" data-a="'+a+'">'+label+'</button>'
var arcade=null
function home(){
 if(arcade){arcade.dispose();arcade=null}
 mode='home';city.visible=true;pitch.visible=false;veil.innerHTML='';burstTime=-10
 cloth.color.setHex(colors[data.look]);resize()
 ui.innerHTML='<header>'+btn('profile','<span class="face">🦊</span><span>Финн · Ур. '+(1+Math.floor(data.xp/100))+'<progress max="100" value="'+data.xp%100+'"></progress></span>','pill profile')+'<div class="row">'+btn('shop',icon('coin')+data.coins,'pill')+btn('tasks',icon('gem')+data.gems,'pill')+btn('settings',icon('settings'),'round')+'</div></header><div class="logo">MEGA MINI<b>WORLD</b></div><nav>'+btn('map',icon('map')+'Карта')+btn('hero',icon('hero')+'Герой')+btn('library',icon('play')+'ИГРАТЬ','play')+btn('tasks',icon('tasks')+'Задания')+btn('shop',icon('shop')+'Магазин')+'</nav>'
 ui.querySelector('.round').ariaLabel='Настройки'
}
function resize(){
 let w=innerWidth,h=innerHeight,a=w/h,hub=city.visible
 renderer.setPixelRatio(Math.min(devicePixelRatio,data.low?1:1.75));renderer.setSize(w,h)
 camera.aspect=a;camera.fov=hub?Math.max(51,Math.min(64,31/a)):Math.max(50,Math.atan(.52/a)*360/pi)
 camera.position.set(0,hub?2.45:3.4,hub?10:11.35)
 camera.lookAt(0,hub?1.05:1.53,0);camera.updateProjectionMatrix()
}
window.onresize=resize
home()
function frame(now){
 requestAnimationFrame(frame)
 if(data.low&&now-last<32)return
 let dt=Math.min(.5,(now-last)/1000);last=now;t+=dt
 if(arcade){arcade.frame(dt);return}
 if(city.visible){cityTick(t);walk(dt)}else match(dt)
 particles(t,dt);renderer.render(scene,camera)
}
requestAnimationFrame(frame)

let audioCtx
function tone(f,d=.12,m=false){
 if(!audioCtx||!(m?data.music:data.sound))return
 let a=audioCtx,o=a.createOscillator(),v=a.createGain()
 o.frequency.value=f;o.type=m?'sine':'triangle';o.connect(v);v.connect(a.destination)
 v.gain.value=m?.034:.105;v.gain.exponentialRampToValueAtTime(.0001,a.currentTime+d)
 o.start();o.stop(a.currentTime+d)
}
function modal(title,html,close='home'){
 veil.innerHTML='<article>'+(close?btn(close,'×','close'):'')+'<h2>'+title+'</h2>'+html+'</article>'
}
const day=()=>new Date().toDateString()
function tasks(){
 modal('Задания','<p>Подарок дня · 20 монет</p>'+(data.day===day()?'✓ Получено':btn('daily','Забрать','gold'))+'<p>Первая победа · 1 кристалл</p>'+(data.quest?'✓ Получено':data.wins?btn('claim','Забрать','gold'):btn('rules','На стадион'))+'<small>Матчей сыграно · '+data.games+'</small>')
}
function wardrobe(store){
 modal(store?'Магазин':'Гардероб Финна',data.coins+' монет<div class="list">'+colors.map((c,i)=>{
 let own=data.colors.includes(i)
 return !own&&!store?'':btn('color'+i,'<span style="display:block;color:#'+c.toString(16).padStart(6,'0')+';font-size:35px">●</span>'+names[i]+'<br>'+(data.look===i?'Надето':own?'Надеть':'60 монет'),data.look===i?'active':'')
 }).join('')+'</div><small>Цвет худи не влияет на результат.</small>'+btn(store?'hero':'shop',store?'Мой гардероб':'Все цвета'))
}
function rules(){
 modal('Футбольный удар','⚽ 30 секунд · '+goals[level]+' очков<p>Коснись цели в воротах. Мяч летит 0,32 с, поэтому целься чуть впереди круга.</p><small>Попадание +100, центр +50, серия до +50. Промах обнуляет серию.</small>'+levels.map((n,i)=>btn('level'+i,n,level===i?'active':'')).join('')+'<p>'+btn('solo','Один',bot?'':'active')+btn('bot','С ботом',bot?'active':'')+'</p><small>'+(bot?'Набери цель и обгони бота. Ничья не даёт победы.<br>':'')+'За матч 10 монет и 15 XP. Победа даёт ещё 20 монет и 25 XP.</small>'+btn('start','Начать','gold'))
}
const islands=['Город','Спорт','Приключения','Фантазия','Зима','Будущее'],places=['Фонтан, гардероб, задания и магазин','Стадион · Футбольный удар','Руины, бухта и храм загадок','Облачный замок и долина радуги','Ледяная крепость и спуск на санях','Неоновая арена и космопорт']
function mapView(i=1){
 modal('Карта мира','<div style="background:linear-gradient(#8ee6ff,#36adf9);border-radius:24px;position:relative;height:245px">'+islands.map((n,j)=>{
 let a=j*2*pi/5-pi*.9
 return '<button style="position:absolute;left:'+(50+(j?34*Math.cos(a):0))+'%;top:'+(50+(j?34*Math.sin(a):0))+'%;transform:translate(-50%,-50%);margin:0;padding:5px;font-size:12px" class="'+(i===j?'active':'')+'" data-a="isle'+j+'"><span style="display:block;font-size:26px">'+['🏰','⚽','🌴','🌈','❄️','🚀'][j]+'</span>'+n+'</button>'
 }).join('')+'</div><p>'+places[i]+'</p>'+btn('world'+i,'Игры · '+catalog.filter(g=>g.world===i).length,'gold')+(i===1?btn('rules','На стадион'):''))
}
function settings(){
 modal('Настройки',['Звуки','Музыка матча','Конфетти','Экономия · 30 FPS'].map((n,i)=>{let k=['sound','music','fx','low'][i];return btn('opt'+k,n+' · '+(data[k]?'Вкл':'Выкл'),data[k]?'active':'')}).join('<br>')+'<small>Коснись площади для прыжка. Веди пальцем, чтобы двигаться. На компьютере работают стрелки и пробел.</small>')
}
document.addEventListener('click',e=>{
 let a=e.target.closest('button')?.dataset.a;if(!a)return
 if(window.AudioContext){audioCtx??=new AudioContext();audioCtx.resume()}
 tone(550,.065)
 if(arcadeAction(a))return
 if(a.startsWith('level')){level=+a.at(-1);rules();return}
 if(a.startsWith('opt')){let k=a.slice(3);data[k]=!data[k];save();resize();settings();return}
 if(a.startsWith('isle'))return mapView(+a.at(-1))
 if(a.startsWith('color')){
 let i=+a.at(-1)
 if(!data.colors.includes(i)){
 if(data.coins<60)return modal('Не хватает монет','Нужно ещё '+(60-data.coins)+' монет.<p>'+btn('rules','Сыграть матч','gold')+btn('tasks','Задания')+'</p>')
 data.coins-=60;data.colors.push(i)
 }
 data.look=i;save();return home()
 }
 switch(a){
 case 'profile':modal('Финн · Ур. '+(1+Math.floor(data.xp/100)),'Опыт · '+data.xp+' XP<p>Победы · '+data.wins+' из '+data.games+'</p>Рекорды · Футбольный удар'+levels.map((n,i)=>'<p>'+n+' · '+data.best[i]+'</p>').join('')+btn('hero','Сменить худи'));break
 case 'daily':if(data.day!==day()){data.coins+=20;data.day=day();save()}home();tasks();break
 case 'claim':if(data.wins&&!data.quest){data.gems++;data.quest=true;save()}home();tasks();break
 case 'shop':case 'hero':wardrobe(a==='shop');break
 case 'solo':case 'bot':bot=a==='bot';rules();break
 case 'map':mapView();break
 case 'rules':home();rules();break
 default:({home,settings,tasks,start,pause,resume})[a]?.()
 }
})
let before,beat,noticeUntil
function hud(){
 ui.innerHTML='<header><div class="pill" id="points"></div><div class="pill" id="timer"></div>'+btn('pause','Ⅱ','round')+'</header><div id="prompt"></div><div id="count"></div>'
 ui.querySelector('button').ariaLabel='Пауза'
}
const el=id=>document.getElementById(id)
function start(){
 if(arcade)return launch(arcade.game)
 mode='ready';city.visible=false;pitch.visible=true;veil.innerHTML='';resize();hud()
 clock=-3;beat=-20;score=streak=rival=hits=attempts=noticeUntil=0;nextBot=2;shot=null
 target.scale.setScalar([.87,.69,.52][level]);moveTarget(0)
 football.position.set(0,.43,6);marker.position.set(0,.025,6)
}
function pause(){
 if(!['play','ready'].includes(mode))return
 arcade?.cancel();before=mode;mode='pause';modal('Пауза',btn('resume','Продолжить','gold')+'<p>'+btn('start','Заново')+btn('library','Все игры')+btn('home','В город')+'</p><small>При выходе награда за матч не начисляется.</small>','resume')
}
function resume(){last=performance.now();mode=before;veil.innerHTML=''}
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()})
function moveTarget(u){
 let v=u*[.72,1.05,1.37][level]
 target.position.set(3.77*Math.sin(v),2+(.89+.18*level)*Math.sin(1.59*v),0)
}
let drag=null,jump=-5,keys=new Set()
const canvas=renderer.domElement
canvas.onpointerdown=e=>{
 if(arcade)return
 if(mode==='home'){drag={x:e.clientX,y:e.clientY,id:e.pointerId};canvas.setPointerCapture(e.pointerId);return}
 if(mode!=='play'||shot||clock>=30)return
 let ray=new T.Raycaster();ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},camera)
 let v=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,0,1),0),new T.Vector3())
 if(!v)return
 shot={x:v.x,y:v.y,time:clock};attempts++;tone(135)
}
canvas.onpointermove=e=>{if(drag?.id===e.pointerId){drag.dx=e.clientX-drag.x;drag.dy=e.clientY-drag.y}}
canvas.onpointerup=e=>{if(drag&&Math.hypot(drag.dx||0,drag.dy||0)<7)jump=t;drag=null}
canvas.onpointercancel=()=>drag=null
window.onkeydown=e=>{keys.add(e.code);if(e.code==='Escape')mode==='pause'?resume():pause();if(e.code==='Space'&&!veil.innerHTML){jump=t;e.preventDefault()}}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{keys.clear();drag=null;pause()}
function walk(dt){
 let x=(drag?.dx||0)/48+keys.has('ArrowRight')-keys.has('ArrowLeft'),z=(drag?.dy||0)/48+keys.has('ArrowDown')-keys.has('ArrowUp')
 if(veil.innerHTML)x=z=0
 let step=Math.min(.08,dt)*3/Math.max(1,Math.hypot(x,z)),limit=Math.min(2.4,innerWidth/innerHeight*3.1)
 fox.position.x=T.MathUtils.clamp(fox.position.x+x*step,-limit,limit)
 fox.position.z=T.MathUtils.clamp(fox.position.z+z*step,-1,3.35)
 fox.position.y=Math.max(0,(t-jump)*(.63-t+jump)*8)+Math.min(1,Math.hypot(x,z))*.09*Math.abs(Math.sin(t*12))
 fox.rotation.y=T.MathUtils.clamp(x,-1,1)*.7
 ground.position.set(fox.position.x,.025,fox.position.z)
}
function match(dt){
 if(mode==='pause'||mode==='end')return
 clock+=dt
 let u=Math.max(0,clock),tick=Math.floor(clock*4)
 if(beat!==tick){
 beat=tick
 if(clock<0&&tick%4===0)tone(350)
 if(clock>=0&&tick%2===0)tone([330,392,494,587,494,440,392,294][tick/2%8],.29,true)
 if(tick>=100&&tick%4===0)tone(880)
 }
 if(clock>=0&&mode==='ready'){mode='play';tone(700,.28)}
 moveTarget(u)
 if(bot&&u>=nextBot&&u<=30){
 let error=Math.random()**.7*[1.8,1.12,.74][level],r=target.scale.x
 if(error<r)rival+=100+(error<r*.42?50:0)
 nextBot+=1.3+Math.random()*1.04
 }
 if(shot){
 let f=Math.min(1,(u-shot.time)/.32)
 football.position.set(f*shot.x,.43*(1-f)+f*shot.y+3*f*(1-f),6*(1-f));football.rotation.x=-f*6
 marker.position.set(football.position.x,.025,football.position.z)
 if(f===1){
 moveTarget(shot.time+.32)
 let dist=Math.hypot(target.position.x-shot.x,target.position.y-shot.y)/target.scale.x
 if(dist<=1){
 let pts=100+(dist<=.42?50:0)+Math.min(5,streak)*10
 hits++;score+=pts;streak++;tone(dist<=.42?1047:784)
 el('prompt').textContent=(dist<=.42?'В центр! ':'')+'+'+pts+' · Серия '+streak
 if(data.fx)burst(t,shot.x,shot.y,.3)
 }else{streak=0;tone(108);el('prompt').textContent='Мимо! Бей на опережение'}
 noticeUntil=u+1.1;shot=null;football.position.set(0,.43,6);marker.position.set(0,.025,6)
 }
 }
 el('points').textContent='★ '+score+' / '+goals[level]+(bot?' · Бот '+rival:'')
 el('timer').textContent='◷ '+Math.max(0,Math.ceil(30-u))+' с'
 el('count').textContent=clock<0?Math.ceil(-clock):clock<.48?'Старт!':''
 if(u>=noticeUntil)el('prompt').textContent=u<4?'Коснись движущейся мишени':''
 if(clock>=30&&!shot)finish()
}
function finish(){
 if(mode!=='play')return
 mode='end';ui.innerHTML=''
 let won=score>=goals[level]&&(!bot||score>rival),record=score>data.best[level],coins=won?30:10,xp=won?40:15
 if(won){data.cleared??={};data.cleared[1]=true}
 data.best[level]=Math.max(data.best[level],score);data.games++;data.wins+=Number(won);data.coins+=coins;data.xp+=xp;save()
 tone(won?988:293,.45)
 if(won&&data.fx)burst(t,0,3,5)
 modal(won?'Победа!':'Время вышло','<big>'+score+' / '+goals[level]+'</big>'+(bot?'Бот · '+rival:'')+'<p>Попадания · '+hits+' из '+attempts+(record?'<br>Новый рекорд!':'')+'</p>'+(won?'':score>=goals[level]?'Для победы нужно обойти бота.':'Бей чуть впереди мишени и сохраняй серию.')+'<p>+'+coins+' монет · +'+xp+' XP</p>'+btn('start','Ещё раз','gold')+'<p>'+btn('rules','Сложность')+btn('next1','Следующая')+btn('library','Все игры')+btn('home','В город')+'</p>'+(offline?'Прогресс доступен только до закрытия страницы.':''),'')
}



