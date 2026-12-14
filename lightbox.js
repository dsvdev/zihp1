// A continuous stack of open paper silhouettes. The lens stays aligned with the
// opening, so every following set remains visible through the ones ahead.
const stageArt=document.querySelector('#illustration')
const still=matchMedia('(prefers-reduced-motion: reduce)')
const scenery=new Map()
let visibleSet,journey,requestId=0,stageWidth=0
const count=sceneIds.length
const setCount=4
const slot=i=>(i+count)%count
const distance=2.04
// Registration offsets in percent for the two sets of puppets. Keep the
// wagon on the bridge, the kettle on its stone and the actors on their rods.
const register=[
 [4,1],[-4,0],[4,2],[-2,-2],[-4,1],[1,1],[-3,4],[-1,4],
 [0,0],[0,3],[-1,0],[1,0],[-5,-5],[1,-1],[0,0]
]
function layer(parent,cls){
 const plane=document.createElement('div')
 plane.className='sheet3d '+cls
 parent.append(plane)
 return plane
}
function loadSet(index){
 if(scenery.has(index))return scenery.get(index)
 const [,pic,title]=scenes[sceneIds[index]]
 const path='img/theatre/'+(stageWidth<=640?'mobile/':'')+pic.slice(6)
 const set=document.createElement('div')
 set.className='paper-set'
 set.setAttribute('aria-hidden','true')
 const night=[3,10,11,12,13,14].includes(index)
 const town=[5,7,10,11,12,13].includes(index)
 set.dataset.light=night?'night':'day'
 const rear=layer(set,'paper-cut horizon '+(town?'town-cut':'wood-cut'))
 const b=layer(set,'puppets cast-b')
 const a=layer(set,'puppets cast-a')
 const rail=layer(set,'paper-cut footlights')
 const arch=layer(set,'paper-cut canopy')
 const veil=layer(set,'gauze')
 const room={index,set,title,rear,b,a,rail,arch,veil}
 function puppet(parent,side){
  const image=new Image()
  image.alt=''
  image.draggable=false
  image.decoding='async'
  image.fetchPriority=index===currentScene?'high':'low'
  image.src=path+'-'+side+'.webp?v=6'
  parent.append(image)
  return image.decode()
 }
 room.loaded=Promise.all([puppet(a,'left'),puppet(b,'right')]).catch(()=>{
  // The original illustration is the fallback if a layer cannot be loaded.
  b.replaceChildren()
  const image=new Image()
  image.alt=''
  image.src='img/'+pic+'.webp'
  a.replaceChildren(image)
  return image.decode().catch(()=>{})
 })
 scenery.set(index,room)
 return room
}
function project(room,level){
 // Equal increments in log distance yield a steady perceived camera speed.
 // Each actual Z plane crosses the lens independently.
 const z=level<0?1+level*Math.log(distance)-.24*level*level:Math.pow(distance,level)
 const pass=Math.max(0,-level)
 const [left,right]=register[room.index]
 const put=(node,scale,dx=0,dy=0)=>{
  const size=scale/z
  node.style.visibility=size>6?'hidden':'visible'
  node.style.transform='translate3d('+dx+'%,'+dy+'%,'+stageWidth*(1-1/size)+'px)'
 }
 put(room.rear,.86)
 const linked=[8,10,12].includes(room.index)
 const sweep=pass*pass*54
 const lift=room.index===14?-5:0
 put(room.b,linked?1:.94,right+sweep,linked?0:1)
 put(room.a,1,left+(linked?sweep:-sweep),lift)
 put(room.rail,1.065)
 put(room.arch,1.16)
 put(room.veil,1.17)
 room.veil.style.opacity=Math.min(.84,Math.max(0,level)*.4)
}
function renderStack(stack,position){
 for(let i=0;i<stack.length;i++)project(stack[i],i-position)
}
function placeStack(stack){
 stageArt.replaceChildren(...stack.map(room=>room.set).reverse())
}
function settle(room){
 if(journey)cancelAnimationFrame(journey.frame)
 journey=null
 visibleSet=room
 const stack=Array.from({length:setCount},(_,i)=>loadSet(slot(room.index+i)))
 placeStack(stack)
 renderStack(stack,0)
 stageArt.setAttribute('aria-label',room.title)
 for(const [key,value] of scenery){
  if(!stack.includes(value)&&key!==slot(room.index-1))scenery.delete(key)
 }
}
function travelTo(index,backwards){
 const room=loadSet(index)
 const version=++requestId
 if(journey)settle(journey.target)
 if(!visibleSet||still.matches){settle(room);return}
 // Adjacent steps reuse exactly the planes already seen in the distance.
 const front=backwards?room:visibleSet
 const next=backwards?visibleSet:room
 const stack=[front,...Array.from({length:setCount},(_,i)=>loadSet(slot(next.index+i)))]
 // A jump via the scene index can put the same set at both ends.
 if(stack.lastIndexOf(front)>0)stack.splice(stack.lastIndexOf(front))
 room.loaded.then(()=>{
  if(version!==requestId)return
  if(still.matches||visibleSet===room){settle(room);return}
  placeStack(stack)
  stageArt.setAttribute('aria-label',room.title)
  const start=performance.now()
  journey={target:room,frame:0}
  function walk(now){
   const t=Math.max(0,Math.min(1,(now-start)/1350))
   const eased=t*t*(3-2*t)
   renderStack(stack,backwards?1-eased:eased)
   if(t<1)journey.frame=requestAnimationFrame(walk)
   else settle(room)
  }
  walk(start)
 })
}
function measureStage(){
 stageWidth=stageArt.clientWidth
 stageArt.style.perspective=stageWidth+'px'
 if(!journey&&visibleSet)settle(visibleSet)
}
measureStage()
new ResizeObserver(measureStage).observe(stageArt)
still.addEventListener('change',()=>{if(journey)settle(journey.target)})
