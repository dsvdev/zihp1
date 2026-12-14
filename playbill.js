;(()=>{
 const el=id=>document.getElementById(id)
 const scene=document.querySelector('.square')
 const motion=matchMedia('(prefers-reduced-motion: reduce)')
 const mobile=matchMedia('(max-aspect-ratio:11/10), (max-width:1000px)')
 let x=0,y=0,aimX=0,aimY=0,last=0,frame,clock=0
 let tracking=false
 const view=scene.parentElement
 const clamp=n=>Math.max(-1,Math.min(1,n))
 const move=e=>{
  const box=view.getBoundingClientRect()
  if(mobile.matches&&!tracking&&!view.contains(e.target))return
  tracking=true
  aimX=clamp((e.clientX-box.left)/box.width*2-1)
  aimY=clamp((e.clientY-box.top)/box.height*2-1)
 }
 function reset(){tracking=false;aimX=aimY=0}
 view.addEventListener('pointerdown',move,{passive:true})
 view.addEventListener('pointerleave',()=>{if(mobile.matches)reset()})
 window.addEventListener('pointermove',move,{passive:true})
 document.documentElement.addEventListener('pointerleave',reset)
 window.addEventListener('pointerup',e=>{if(e.pointerType!=='mouse')reset()})
 window.addEventListener('pointercancel',reset)
 window.addEventListener('blur',reset)
 function paint(now){
  const dt=Math.min(.06,(now-last)/1000)
  last=now
  clock+=dt
  const ease=1-Math.exp(-dt*6)
  const compact=mobile.matches
  const idle=compact&&!tracking&&!motion.matches
  const targetX=idle ? .8*Math.sin(clock*.75) : aimX
  const targetY=idle ? .52*Math.sin(clock*.53) : aimY
  x+=(targetX-x)*ease
  y+=(targetY-y)*ease
  // Poster coordinates are in the original 1672 by 941 frame.
  scene.style.transform='scale(1.013) rotateY('+(.45*x)+'deg) rotateX('+(-.5*y)+'deg)'
  el('town').style.transform='translate('+(-38+(compact?14:6)*x)+'px,'+(-27-5*y)+'px) scale(1.075,1.045)'
  el('audience').style.transform='translate('+((compact?-13:-6)*x)+'px,'+(-2*y)+'px)'
  el('portico').style.transform='translate(-1px,'+(-15-12*y)+'px) scale('+(1.19-(compact ? .13 : .08)*x)+',1.035)'
  el('inscription').style.transform='translate('+(-16-(compact?25:15)*x)+'px,'+(-4-4*y)+'px) scale(.99,1.015)'
  const drift=Math.sin(clock*.16)*180+x*55
  const light=.22+.68*Math.abs(drift)/235+.09*Math.sin(clock*.83)+.1*y
  scene.parentElement.style.setProperty('--shade',.23*(1-light))
  el('vapor').style.transform='translate('+drift+'px,'+(8*Math.sin(clock*.29)-10*y)+'px)'
  el('daylight').style.opacity=Math.min(1,light)
  el('shafts').style.transform='rotate('+(drift*.025+3*y)+'deg)'
  if(!motion.matches&&!document.hidden)frame=requestAnimationFrame(paint)
 }
 function start(){
  cancelAnimationFrame(frame)
  reset()
  if(motion.matches){reset();x=y=clock=0}
  last=performance.now()
  paint(last)
 }
 motion.addEventListener('change',start)
 mobile.addEventListener('change',start)
 document.addEventListener('visibilitychange',start)
 start()
})()
