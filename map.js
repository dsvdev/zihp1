$('.legend span:last-child').hidden=!goal
const map=$('#map'),viewport=$('#viewport'),route=$('#route')
let scale=1,x=0,y=0,selected=ids.at(-1),selectedStop=chapters[selected][2][0]
function pan(){
 x=Math.max(map.clientWidth*(1-scale),Math.min(x,0));y=Math.max(map.clientHeight*(1-scale),Math.min(y,0))
 viewport.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')'
 viewport.style.setProperty('--inv',1/scale)
 map.classList.toggle('zoomed',scale>1)
 route.style.setProperty('--u',2720/map.clientWidth/scale)
 all('.tools button')[1].disabled=scale===1
 all('.tools button')[0].disabled=scale===4
}
function zoom(n,cx=map.clientWidth/2,cy=map.clientHeight/2){
 let z=Math.min(4,Math.max(1,n))
 x=cx-(cx-x)*z/scale;y=cy-(cy-y)*z/scale;scale=z;pan()
}
all('.tools button').forEach((b,i)=>b.onclick=()=>{
 const dot=$('.dot.on').getBoundingClientRect(),box=map.getBoundingClientRect()
 const px=dot.x+dot.width/2-box.x,py=dot.y+dot.height/2-box.y
 if(px>0&&px<box.width&&py>0&&py<box.height)zoom([scale*1.5,scale/1.5,1][i],px,py)
 else zoom([scale*1.5,scale/1.5,1][i])
})
map.onwheel=e=>{
 if(!e.ctrlKey&&!e.metaKey)return
 e.preventDefault()
 const box=map.getBoundingClientRect()
 zoom(scale*Math.exp(-e.deltaY*.008),e.clientX-box.x,e.clientY-box.y)
}
function center(){
 const [,,,a,b]=places[selectedStop]
 x=map.clientWidth*(.5-scale*a/2720);y=map.clientHeight*(.5-scale*b/2160);pan()
}
new ResizeObserver(center).observe(map)
map.onkeydown=e=>{
 const dir={ArrowUp:[0,70],ArrowDown:[0,-70],ArrowLeft:[70,0],ArrowRight:[-70,0]}[e.key]
 if(dir&&scale>1){e.preventDefault();x+=dir[0];y+=dir[1];pan()}
 if(e.key==='+'||e.key==='=')zoom(scale*1.5)
 if(e.key==='-')zoom(scale/1.5)
 if(e.key==='0')zoom(1)
}
let pointers=new Map(),drag=false
const distance=()=>{let [a,b]=pointers.values();return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)}
map.onpointerdown=e=>{
 if(e.target.closest('.tools'))return
 if(!pointers.size)drag=false
 pointers.set(e.pointerId,e);e.target.setPointerCapture(e.pointerId)
}
map.onpointermove=e=>{
 let p=pointers.get(e.pointerId);if(!p)return
 let dx=e.clientX-p.clientX,dy=e.clientY-p.clientY
 if(!drag&&Math.hypot(dx,dy)<(e.pointerType==="touch"?9:4))return
 drag=true
 if(pointers.size===2){
  let d=distance(),r=map.getBoundingClientRect();pointers.set(e.pointerId,e)
  let [a,b]=pointers.values()
  zoom(scale*distance()/Math.max(1,d),(a.clientX+b.clientX)/2-r.left,(a.clientY+b.clientY)/2-r.top)
 }else{x+=dx;y+=dy;pan();pointers.set(e.pointerId,e)}
}
map.onpointerup=map.onpointercancel=e=>pointers.delete(e.pointerId)

// Both SVG endpoints and buttons use the same positions on the road.
const anchor=s=>places[s].slice(3,5)
function roadD(nodes){
 let d='M'+nodes[0]
 for(let i=1;i<nodes.length;i++){
  const a=nodes[i-2]||nodes[0],b=nodes[i-1],c=nodes[i],e=nodes[i+1]||c
  const control=b.map((v,k)=>v+(c[k]-a[k])/6)
  const end=c.map((v,k)=>v-(e[k]-b[k])/6)
  d+=' C'+control+' '+end+' '+c
 }
 return d
}
let paths=''
stops.forEach((s,i)=>{
 const [name,a,b,c,d,via]=places[s],last=!visited(s)
 if(i){
  const line=roadD([anchor(stops[i-1]),...via,[c,d]])
  paths+='<g id="leg-'+s+'" class="'+(last?'future':'past')+'"><path class="halo" d="'+line+'"/><path class="trail" d="'+line+'"/></g>'
 }
 const dist=Math.hypot(a-c,b-d),edge=s==='city'?130:last?285:Math.min(dist,26)
 if(dist>edge+8)paths+='<path class="leader" d="M'+[c,d]+' L'+[a+(c-a)*edge/dist,b+(d-b)*edge/dist]+'"/>'
 let dot=document.createElement('button')
 dot.className='dot';dot.title=name;dot.setAttribute('aria-label',name);dot.dataset.stop=s
 dot.style.cssText='left:'+c/27.2+'%;top:'+d/21.6+'%;--dot:'+(last?'#164a68':'#962918')
 dot.onfocus=()=>{if(scale>1&&dot.matches(':focus-visible')){
 x=map.clientWidth*(.5-scale*c/2720);y=map.clientHeight*(.5-scale*d/2160);pan()
 }}
 dot.onclick=e=>{if(!e.detail)visitStop(s)}
 viewport.append(dot)
})
function visitStop(s){
 choose(chapters[selected]?.[2].includes(s)?selected:ids.find(id=>chapters[id][2].includes(s)),s)
}
// On compact screens the outer edges of touch targets overlap.
// Pick the closest visible marker, independent of DOM order.
function hitStop(e){
 const box=viewport.getBoundingClientRect()
 const factor=box.width/2720
 let pick,nearest=Infinity
 for(const s of stops){
  const [,a,b,c,d]=places[s]
  const dx=e.clientX-box.left-c*factor,dy=e.clientY-box.top-d*factor
  const gap=Math.hypot(dx,dy)
  if(Math.abs(dx)<=22.5&&Math.abs(dy)<=22.5&&gap<nearest){
   nearest=gap;pick=s
  }
 }
 if(pick)return pick
 return stops.find(s=>{
  const [,a,b]=places[s],radius=({city:139,capital:285})[s]||46
  return Math.hypot(e.clientX-box.left-a*factor,e.clientY-box.top-b*factor)<=Math.max(14,radius*factor)
 })
}
function preview(s){
 map.classList.toggle('over-stop',!!s)
 $('#here').textContent=title(s||selectedStop)
 $('#here').classList.toggle('active',!!s)
}
map.addEventListener('pointermove',e=>{
 if(e.pointerType==='mouse')preview(e.buttons||e.target.closest('.tools')?null:hitStop(e))
})
map.onpointerleave=()=>preview(null)
map.onclick=e=>{
 if(!e.detail||drag||e.target.closest('.tools'))return
 const pick=hitStop(e)
 if(pick)visitStop(pick)
}
route.innerHTML=paths
const steps=$('#steps')
steps.insertAdjacentHTML('beforebegin','<select id="choice" aria-label="Выбрать главу">'+ids.map(k=>'<option value="'+k+'">'+label(k)+' · '+chapters[k][0]+'</option>').join('')+(goal?'<option value="'+goal+'">Цель · '+title(goal)+'</option>':'')+'</select>')
$('#choice').onchange=e=>e.target.value===goal?choose(undefined,goal):choose(e.target.value)
const legs=all('#route g').map(g=>{
 const line=g.querySelector('.trail'),length=line.getTotalLength()
 const mask=document.createElementNS(route.namespaceURI,'mask')
 mask.id='reveal-'+g.id
 mask.setAttribute('maskUnits','userSpaceOnUse')
 for(const [k,v] of Object.entries({x:0,y:0,width:2720,height:2160}))mask.setAttribute(k,v)
 const reveal=line.cloneNode()
 reveal.removeAttribute('class')
 reveal.setAttribute('stroke','white')
 reveal.setAttribute('stroke-width',100)
 mask.append(reveal);route.append(mask)
 const ink=line.cloneNode()
 ink.classList.add('ink');ink.setAttribute('mask','url(#'+mask.id+')')
 g.append(ink)
 return {reveal,length,ink}
})
let frame
function travel(from,to,animate){
 cancelAnimationFrame(frame)
 const start=stops.indexOf(from),end=stops.indexOf(to)
 const reverse=start>end
 const moving=legs.slice(Math.min(start,end),Math.max(start,end))
 if(reverse)moving.reverse()
 const total=moving.reduce((v,l)=>v+l.length,0)
 const duration=animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches?Math.min(900,total*.95):0
 const begin=performance.now()
 function paint(now){
  const t=duration?Math.min(1,Math.max(0,(now-begin)/duration)):1
  let distance=total*t
  for(const [i,l] of legs.entries()){
   l.ink.style.visibility=i<Math.min(start,end)?'visible':'hidden'
   l.reveal.removeAttribute('stroke-dasharray')
  }
  for(const l of moving){
   const covered=Math.max(0,Math.min(l.length,distance))
   const amount=reverse?l.length-covered:covered
   l.ink.style.visibility=amount>0?'visible':'hidden'
   if(amount>0&&amount<l.length)l.reveal.setAttribute('stroke-dasharray',amount+' '+(l.length+1))
   distance-=l.length
  }
  if(t<1)frame=requestAnimationFrame(paint)
 }
 paint(begin)
}
function choose(id,s=chapters[id][2][0],animate=true){
 const old=selectedStop
 $('#here').textContent=title(s)
 travel(old,s,animate)
 selected=id;selectedStop=s
 let group=ids.filter(k=>chapters[k][2].includes(s))
 all('.dot').forEach(b=>{b.classList.toggle('on',b.dataset.stop===s);b.setAttribute('aria-pressed',String(b.dataset.stop===s))})
 if(scale>1&&old!==s){
  const pos=$('.dot.on').getBoundingClientRect(),box=map.getBoundingClientRect()
  if(pos.left<box.left||pos.right>box.right||pos.top<box.top||pos.bottom>box.bottom)center()
 }
 let focused=document.activeElement.dataset.chapter
 steps.innerHTML=ids.map(k=>{
  let [name,date,pl,pic,body]=chapters[k]
  return '<div class="step '+(group.includes(k)?'current ':'')+(k===id?'active':'')+'"><button data-chapter="'+k+'" aria-expanded="'+group.includes(k)+'"><b>'+line(k)+'</b>'+name+'</button>'+(group.includes(k)?'<p>'+((k==='road')?(s==='farm'?chapters.road[5]:chapters.road[4]):minute[k])+'</p>'+link(k,'Открыть главу →'):'')+'</div>'
 }).join('')+(!id?'<div class="step active"><small>Цель пути</small><h3>'+title(s)+'</h3></div>':'')
 all('[data-chapter]').forEach(b=>{b.onclick=()=>{if(b.dataset.chapter!==selected)choose(b.dataset.chapter);else b.nextElementSibling?.nextElementSibling?.click()};if(focused===b.dataset.chapter)b.focus({preventScroll:true})})
 $('#choice').value=id||goal
 $('#prev').disabled=id===ids[0];$('#next').disabled=!id||id===ids.at(-1)
}
$('#prev').onclick=()=>choose(selected?ids[ids.indexOf(selected)-1]:ids.at(-1))
$('#next').onclick=()=>choose(ids[ids.indexOf(selected)+1])
if(goal && new URLSearchParams(location.search).get('stop')===goal)choose(undefined,goal,false)
else choose(selected,selectedStop,false)
