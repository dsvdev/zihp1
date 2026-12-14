const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const keys=Object.keys, ids=keys(chapters), stops=keys(places), persons=keys(people)
const roman=['','I','II','III','IV','V','VI','VII','VIII','IX','X']
const label=id=>id==='road'?'Интерлюдия':'Глава '+(roman[id.slice(1)]||id.slice(1))
const link=(id,text)=>'<a class="under" href="#'+id+'">'+text+'</a>'
const portrait=id=>people[id][1]?'<img class="portrait" loading="lazy" src="img/'+id+'.webp" alt="">':'<div class="portrait">'+people[id][0][0]+'</div>'
function card(id){
 const [name,,role,detail,,heard]=people[id]
 return '<a class="person" href="#'+id+'">'+portrait(id)+'<span>'+(heard?'<small>По рассказам и бумагам</small>':id==='burn'?'<small>Памяти воина</small>':id==='lis'?'<small>Попутчик</small>':'')+'<strong>'+name+'</strong>'+detail+'</span></a>'
}
const title=id=>places[id][0]
const locationOf=id=>chapters[id][2].map(title).join(' · ')
const line=id=>label(id)+' · '+chapters[id][1]
function entry(id,read=false){
 const [name,,,pic]=chapters[id]
 return '<a class="entry" href="#'+(read&&book[id]?'read-':'')+id+'"><img loading="lazy" src="img/'+pic+'.webp" alt=""><span><small>'+line(id)+'</small>'+(read&&book[id]?book[id][0].split('. ')[1]:name)+'</span></a>'
}
const note=([id,type,name,body])=>'<details><summary><small>'+type+' · '+label(id)+'</small>'+name+'</summary><p>'+body+'</p>'+link(id,chapters[id][0]+' →')+'</details>'
const dialog=$('dialog'),article=$('article')
const heading=t=>'<h2 id="heading">'+t+'</h2>'
const subtitle=t=>'<small>'+t+'</small>'
const related=id=>persons.filter(p=>people[p][4][id])
function eventLine(person,k,body){
 const companions=related(k).filter(p=>p!==person&&!heroes.includes(p))
 const links=companions.map(p=>'<a href="#'+p+'">'+people[p][0]+'</a>').join('')
 const group=links?'<details><summary>Имена этой главы</summary><div class="related">'+links+'</div></details>':''
 return '<div class="step active">'+subtitle(line(k))+'<br>'+link(k,chapters[k][0])+'<p>'+locationOf(k)+' · '+body+'</p>'+group+'</div>'
}
function render(id){
 if(id.startsWith('scene-')&&Object.hasOwn(scenes,id.slice(6)))return sceneDetail(id.slice(6))
 if(id==='minute')return subtitle('От Нижнего Брода до лесной стоянки')+heading('Вспомнить за минуту')+'<div class="story">'+ids.map(k=>'<p>'+minute[k]+' '+link(k,'→ '+label(k))+'</p>').join('')+'</div>'
 if(Object.hasOwn(chapters,id)){
  let [n,date,pl,pic,a,b]=chapters[id]
  return subtitle(line(id)+' · 87 год Согласия')+heading(n)+'<img class="scene" src="img/'+pic+'.webp" alt="">'+subtitle(locationOf(id))+'<p>'+(id==='road'?'<b>Утро. </b>':'')+a+'</p><p>'+(id==='road'?'<b>После полудня. </b>':'')+b+'</p>'+(book[id]?'<a class="btn red" href="journal.html?chapter='+id+'">Читать летопись Вендта →</a>':'')+threads.filter(t=>t[0]===id).map(note).join('')+'<h3>В этой главе</h3>'+related(id).map(card).join('')
 }
 if(id.startsWith('read-')&&Object.hasOwn(book,id.slice(5))){
  let k=id.slice(5),[name,...ps]=book[k],next=ids[ids.indexOf(k)+1]
  return subtitle('Ансельм Вендт · '+chapters[k][1])+heading(name)+'<div class="story">'+ps.map(p=>'<p>'+p+'</p>').join('')+'</div>'+link(k,'К событиям главы')+(next?entry(next,true):'')
 }
 if(Object.hasOwn(people,id)){
  let [n,,role,d,events,heard]=people[id]
  return portrait(id)+subtitle((id==='burn'?'Памяти героя · ':heard?'По рассказам и бумагам · ':'')+role)+heading(n)+'<p>'+d+'</p>'+(id==='burn'?'<img width="112" src="img/kettle.webp" alt="Медный чайник">':'')+keys(events).map(k=>eventLine(id,k,events[k])).join('')
 }
}
history.scrollRestoration='manual'
let depth=0,baseY=0,origin,stack=[]
const validRoute=id=>(id.startsWith('scene-')&&Object.hasOwn(scenes,id.slice(6)))||id==='minute'||Object.hasOwn(chapters,id)||Object.hasOwn(people,id)||(id.startsWith('read-')&&Object.hasOwn(book,id.slice(5)))
function picHeight(im){
 return im.src.endsWith('s5.webp')?1500:560
}
function show(){
 let id=location.hash.slice(1),html=render(id)
 if(!html){
  if(dialog.open){dialog.close();window.scrollTo({top:baseY,behavior:'instant'});origin?.focus({preventScroll:true});origin=null}
  all('.participated').forEach(button=>button.classList.remove('participated'))
  depth=0;return
 }
 if(!dialog.open){baseY=scrollY;origin=origin||document.activeElement;dialog.showModal()}
 depth=history.state?.depth||0
 article.innerHTML=html
 for(let im of all('article .scene')){
  im.width=1000;im.height=picHeight(im)
 }
 let saved=stack[depth]
 let participation=people[id]?.[4]
 all('#steps [data-chapter]').forEach(button=>button.classList.toggle('participated',!!participation?.[button.dataset.chapter]))
 if(saved?.id===id){
  all('article details').forEach((el,i)=>el.open=saved.open[i])
  all('article a')[saved.index]?.focus({preventScroll:true})
 }else $('#close').focus({preventScroll:true})
 dialog.scrollTop=saved?.id===id?saved.top:0
 $('#back').textContent=depth?'←　Назад':($('#recap')?'←　К сцене':'←　К атласу')
}
document.addEventListener('click',e=>{
 let a=e.target.closest('a')
 if(!a||a.pathname!==location.pathname||e.metaKey||e.ctrlKey||e.shiftKey||!validRoute(a.hash.slice(1)))return
 e.preventDefault()
 if(dialog.open)stack[depth]={id:location.hash.slice(1),top:dialog.scrollTop,index:all('article a').indexOf(a),open:all('article details').map(el=>el.open)}
 else {origin=a;stack=[]}
 stack.length=depth+1
 history.pushState({depth:depth+1},'',a.hash)
 show()
})
function leave(all=false){
 if(depth)history.go(all?-depth:-1)
 else{history.replaceState(null,'',location.pathname+location.search);show()}
}
$('#close').onclick=()=>leave(true)
$('#back').onclick=()=>leave()
dialog.oncancel=e=>{e.preventDefault();leave()}
dialog.onclick=e=>{if(e.target===dialog&&(!e.target.matches(':hover')||e.clientX<dialog.offsetLeft||e.clientX>dialog.offsetLeft+dialog.offsetWidth||e.clientY<dialog.offsetTop||e.clientY>dialog.offsetTop+dialog.offsetHeight))leave(true)}
window.addEventListener('popstate',show)
const sceneIds=keys(scenes)
function sceneDetail(slug){
 const [id,pic,title,body,cast,start,end]=scenes[slug]
 const paragraphs=typeof start==='string'?[start]:book[id].slice(start,end+1)
 return subtitle(line(id)+' · '+locationOf(id))+heading(title)+
 '<img class="scene" src="img/'+pic+'.webp" alt="">'+
 (book[id]?subtitle('Из летописи Ансельма Вендта'):'')+
 '<div class="story">'+paragraphs.map(p=>'<p>'+p+'</p>').join('')+'</div>'+
 '<a class="btn red" href="#'+id+'">Глава целиком →</a>'+cast.split(' ').map(card).join('')
}
