const menu=$('#menu'),full=$('#full'), stage=$('#theatre')
// The stage is a stack of paper sets. One stride moves the camera to the next set.
const stageArt=$('#illustration')
const still=matchMedia('(prefers-reduced-motion: reduce)')
let visibleSet,journey,requestId=0,stageWidth=0
const scenery=new Map()
function loadSet(index){
 if(scenery.has(index))return scenery.get(index)
 const [,pic,title]=scenes[sceneIds[index]]
 const path='img/theatre/'+pic.slice(6)
 const set=document.createElement('div')
 set.className='paper-set'
 set.setAttribute('aria-hidden','true')
 set.innerHTML='<div class="backdrop west-panel"></div><div class="backdrop east-panel"></div>'+
  '<div class="puppets cast-a"></div><div class="puppets cast-b"></div><div class="portal"></div>'
 const [west,east,a,b,portal]=set.children
 function mount(plane,file){
  const img=new Image()
  img.alt=''
  img.draggable=false
  img.src=file
  plane.append(img)
  return img.decode()
 }
 const room={index,set,west,east,a,b,portal,title}
 room.loaded=Promise.all([mount(west,path+'-back.webp'),mount(east,path+'-back.webp'),
  mount(a,path+'-left.webp'),mount(b,path+'-right.webp')]).catch(()=>{
   // Keep the original flattened illustration available on slow or incomplete deployments.
   west.replaceChildren()
   east.replaceChildren()
   a.replaceChildren()
   b.replaceChildren()
   return Promise.all([mount(west,'img/'+pic+'.webp'),mount(east,'img/'+pic+'.webp')]).catch(()=>{})
 })
 scenery.set(index,room)
 return room
}
function settle(room){
 if(journey)cancelAnimationFrame(journey.frame)
 journey=null
 visibleSet=room
 room.set.style.removeProperty('--dim')
 stageArt.replaceChildren(room.set)
 stageArt.setAttribute('aria-label',room.title)
 pose(room,0,0)
 const next=(room.index+1)%sceneIds.length
 for(const key of scenery.keys()){
  if(key!==next&&key!==room.index&&key!==room.index-1)scenery.delete(key)
 }
 loadSet(next)
}
function pose(room,z,pass){
 const {set,west,east,a,b,portal}=room
 const distance=stageWidth
 set.style.transform='translateZ('+z*distance+'px)'
 // Offset each plane at rest so its projection matches the original painted frame.
 function plane(node,depth,shift,yaw){
  // Fit the frame to the far wall and extend puppet strings up to its rail.
  const fit=1-depth/(1-Math.min(0,z))
  const width=node===portal?fit:1-depth
  node.style.transform='translate3d('+shift+'%,0,'+depth*distance+'px) rotateY('+yaw+'deg) scale('+width+','+fit+')'
 }
 const open=Math.min(1,pass*1.55)
 plane(west,0,-open*59,-open*18)
 plane(east,0,open*59,open*18)
 plane(a,.16,-pass*57,pass*14)
 plane(b,.09,pass*56,-pass*13)
 plane(portal,.22,0,0)
}
function travelTo(index,backwards){
 const room=loadSet(index)
 const version=++requestId
 if(journey)settle(journey.target)
 if(!visibleSet||still.matches){settle(room);return}
 room.loaded.then(()=>{
  if(version!==requestId)return
  if(still.matches||visibleSet===room){settle(room);return}
  const near=backwards?room:visibleSet
  const far=backwards?visibleSet:room
  const tunnel=document.createElement('div')
  tunnel.className='corridor'
  tunnel.innerHTML='<div class="inner-arch"></div><div class="floor"></div><div class="ceiling"></div><div class="side-l"></div><div class="side-r"></div>'
  stageArt.replaceChildren(far.set,tunnel,near.set)
  stageArt.setAttribute('aria-label',room.title)
  near.set.style.removeProperty('--dim')
  const start=performance.now()
  journey={target:room,frame:0}
  function walk(now){
   const t=Math.max(0,Math.min(1,(now-start)/1150))
   const eased=t*t*(3-2*t)
   const p=backwards?1-eased:eased
   const stride=stageWidth*.88
   tunnel.style.transform='translateZ('+p*stride+'px)'
   far.set.style.setProperty('--dim',.48*(1-p))
   pose(far,(p-1)*.88,0)
   pose(near,p*.88,p)
   if(t<1)journey.frame=requestAnimationFrame(walk)
   else settle(room)
  }
  walk(start)
 })
}
function measureStage(){
 const w=stageWidth=stageArt.clientWidth
 stageArt.style.perspective=w+'px'
 stageArt.style.setProperty('--stride',w*.88+'px')
 if(!journey&&visibleSet)pose(visibleSet,0,0)
}
measureStage()
new ResizeObserver(measureStage).observe(stageArt)
still.addEventListener('change',()=>{if(journey)settle(journey.target)})

let currentScene=0
function turn(index,save=true){
 const slug=sceneIds[index]
 if(!slug)return
 const [id,,title,body]=scenes[slug]
 if(index===currentScene&&stageArt.children.length)return
 const backwards=index<currentScene && !(index===0 && currentScene===sceneIds.length-1)
 currentScene=index
 if(save)history.replaceState(null,'','?step='+slug)
 travelTo(index,backwards)
 $('#scene').innerHTML=subtitle('Сцена '+(index+1)+' из '+sceneIds.length+'　·　'+line(id))+
 '<h1>'+title+'</h1><p>'+body+'</p>'+link('scene-'+slug,'Подробнее о сцене →')
 all('#progress button').forEach((el,i)=>{
  el.classList.toggle('done',i<index)
  if(i===index)el.setAttribute('aria-current','step')
  else el.removeAttribute('aria-current')
 })
 $('#earlier').disabled=!index
 $('#later').textContent=index===sceneIds.length-1?'С начала ↺':'Дальше →'

 document.title=title+' · Рекап · Дорога в столицу'
}
$('#progress').innerHTML=sceneIds.map((slug,i)=>'<button aria-label="'+(i+1)+'. '+scenes[slug][2]+'" title="'+scenes[slug][2]+'"></button>').join('')
all('#progress button').forEach((b,i)=>b.onclick=()=>turn(i))
$('#earlier').onclick=()=>turn(currentScene-1)
$('#later').onclick=()=>turn((currentScene+1)%sceneIds.length)
$('#contents').onclick=()=>{
 $('#items').innerHTML=sceneIds.map((slug,i)=>{
  const [chapter,pic,title]=scenes[slug]
  return '<button class="entry '+(currentScene===i?'active':'')+'"><img loading="lazy" src="img/'+pic+'.webp" alt=""><span>'+subtitle((i+1)+' · '+label(chapter))+title+'</span></button>'
 }).join('')
 all('#items button').forEach((b,i)=>b.onclick=()=>{menu.close();turn(i)})
 menu.showModal()
 $('#items .active').scrollIntoView({block:'center',behavior:'instant'})
}
$('#menu .dbar button').onclick=()=>menu.close()
document.addEventListener('keydown',e=>{
 if(dialog.open||menu.open||e.altKey||e.ctrlKey||e.metaKey)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault()
  turn(currentScene+(e.key==='ArrowLeft'?-1:1))
 }
})
let start
stage.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null}
stage.ontouchend=e=>{
 if(!start)return
 const dx=e.changedTouches[0].clientX-start.clientX
 if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-start.clientY)*1.5)turn(currentScene+(dx<0?1:-1))
 start=null
}
full.hidden=!document.fullscreenEnabled
full.onclick=async()=>{
 try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}
 catch{full.hidden=true}
}
document.onfullscreenchange=()=>{
 full.title=document.fullscreenElement?'Выйти из полноэкранного режима':'Во весь экран'
 full.setAttribute('aria-label',full.title)
}
const initial=new URLSearchParams(location.search).get('step')||location.hash.slice(7)
turn(Math.max(0,sceneIds.indexOf(initial)),false)
show()
