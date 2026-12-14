const menu=$('#menu'),full=$('#full'), stage=$('#theatre')
let currentScene=0
function turn(index,save=true){
 const slug=sceneIds[index]
 if(!slug)return
 const [id,pic,title,body,cast]=scenes[slug]
 currentScene=index
 if(save)history.replaceState(null,'','?step='+slug)
 const art=new Image()
 art.src='img/'+pic+'.webp'
 art.alt=title
 art.draggable=false
 $('#illustration').replaceChildren(art)
 $('#scene').innerHTML=subtitle('Сцена '+(index+1)+' из '+sceneIds.length+'　·　'+line(id))+
 '<h1>'+title+'</h1><p>'+body+'</p>'+link('scene-'+slug,'Подробнее о сцене →')
 all('#progress button').forEach((el,i)=>{
  el.classList.toggle('done',i<index)
  if(i===index)el.setAttribute('aria-current','step')
  else el.removeAttribute('aria-current')
 })
 $('#earlier').disabled=!index
 $('#later').textContent=index===sceneIds.length-1?'С начала ↺':'Дальше →'
 if(index+1<sceneIds.length)new Image().src='img/'+scenes[sceneIds[index+1]][1]+'.webp'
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
