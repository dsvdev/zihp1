;(()=>{
 const cast=heroes.slice(0,4)
 const stage=$('.stage')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 $('#players').innerHTML=cast.map(id=>{
  const [name,,role]=people[id]
  return '<a class="actor" href="#'+id+'" aria-haspopup="dialog"><div class="figure"><img src="img/cast-'+id+'.webp" alt=""></div><strong>'+name+'</strong><span>'+role+'</span></a>'
 }).join('')
 $('#company-notes').innerHTML=['burn','lis'].map(id=>
  '<a href="#'+id+'">'+portrait(id)+'<span><small>'+(id==='burn'?'Памяти воина':'Попутчик')+'</small>'+people[id][0]+'</span></a>'
 ).join('<i aria-hidden="true">✦</i>')
 stage.onpointermove=e=>{
  if(reduced.matches||e.pointerType==='touch')return
  const r=stage.getBoundingClientRect()
  stage.style.setProperty('--shift',((e.clientX-r.left)/r.width-.5)*18+'px')
 }
 stage.onpointerleave=()=>stage.style.setProperty('--shift','0px')

 const switcher=document.createElement('div')
 switcher.className='turn-file'
 switcher.innerHTML='<button aria-label="Предыдущее дело">←</button><span></span><button aria-label="Следующее дело">→</button>'
 $('.dbar').insertBefore(switcher,$('#close'))
 const files=[...cast,'burn','lis']
 function move(step){
  const pos=files.indexOf(location.hash.slice(1))
  const id=files[(pos+step+files.length)%files.length]
  history.replaceState(history.state,'','#'+id)
  show()
 }
 switcher.firstChild.onclick=()=>move(-1)
 switcher.lastChild.onclick=()=>move(1)
 dialog.addEventListener('keydown',e=>{
  if(!dialog.classList.contains('file')||e.altKey||e.ctrlKey||e.metaKey)return
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
   e.preventDefault()
   move(e.key==='ArrowRight'?1:-1)
  }
 })
 dialog.addEventListener('reader:show',({detail:id})=>{
  const index=files.indexOf(id)
  const actor=$('.actor[href="#'+id+'"] img')
  dialog.classList.toggle('file',index>=0)
  dialog.classList.toggle('solo',!!actor)
  if(index<0)return
  if(depth<=1)$('#back').textContent='←　К сцене'
  switcher.querySelector('span').textContent=(index+1)+' / '+files.length
  article.insertAdjacentHTML('afterbegin','<div class="record">Личное дело　№ 0'+(index+1)+'</div>')
  if(!actor)return
  const art=actor.cloneNode()
  art.className='standee'
  article.querySelector('.portrait').replaceWith(art)
  if(reduced.matches)return
  const start=actor.getBoundingClientRect(),end=art.getBoundingClientRect()
  const x=start.left+start.width/2-end.left-end.width/2
  const y=start.top+start.height/2-end.top-end.height/2
  art.animate([{transform:'translate('+x+'px,'+y+'px) scale('+start.height/end.height+')'},{transform:'none'}],{duration:570,easing:'cubic-bezier(.2,.8,.2,1)'})
 })
})()
