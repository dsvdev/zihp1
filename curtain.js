// Native cross-document transitions include history navigation.
// Use the same two wings on local files and older browsers.
;(()=>{
 if(location.protocol!=='file:'&&'onpagereveal' in window&&'ViewTransition' in window)return
 const html=document.documentElement
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const key='atlas:curtain'
 let pending=false
 function reveal(){
  pending=false
  html.classList.remove('closing')
  try{
   const mark=JSON.parse(sessionStorage.getItem(key))
   sessionStorage.removeItem(key)
   if(mark?.path===location.pathname&&Date.now()-mark.time<4000&&!reduced.matches){
    html.classList.add('opening')
    setTimeout(()=>html.classList.remove('opening'),530)
   }
  }catch{}
 }
 reveal()
 window.addEventListener('pageshow',e=>{if(e.persisted)reveal()})
 function depart(event,url){
  if(reduced.matches||url.pathname===location.pathname||url.origin!==location.origin)return
  event.preventDefault()
  if(pending)return
  pending=true
  html.classList.remove('opening')
  html.classList.add('closing')
  setTimeout(()=>{
   for(const a of document.querySelector('.wings').getAnimations({subtree:true})){a.pause();a.currentTime=420}
   try{sessionStorage.setItem(key,JSON.stringify({path:url.pathname,time:Date.now()}))}catch{}
   location.assign(url.href)
  },360)
  setTimeout(()=>{if(pending)reveal()},3500)
 }
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href]')
  if(a&&!e.defaultPrevented&&!e.button&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&!e.shiftKey&&!a.target&&!a.hasAttribute('download'))depart(e,new URL(a.href))
 })
 document.addEventListener('submit',e=>{
  if(e.target.id!=='quick'||e.defaultPrevented)return
  const url=new URL(e.target.action)
  url.search=new URLSearchParams(new FormData(e.target))
  depart(e,url)
 })
})()

// Shared section navigation, including the theatre header.
document.addEventListener('DOMContentLoaded',()=>{
 const toggle=document.querySelector('.sections-toggle')
 const header=toggle.parentElement
 const setOpen=open=>{
  toggle.setAttribute('aria-expanded',String(open))
  header.classList.toggle('sections-open',open)
 }
 toggle.onclick=()=>setOpen(!header.classList.contains('sections-open'))
 document.addEventListener('click',e=>{
  if(!header.contains(e.target)||e.target.closest('a,.options'))setOpen(false)
 })
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&header.classList.contains('sections-open')){
   setOpen(false)
   toggle.focus()
  }
 })
 window.addEventListener('pageshow',()=>setOpen(false))
})
