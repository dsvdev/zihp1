// Each pair ends the left and right leaves at these paragraph numbers.
const leaves={
 s1:[[1,3,'С чего начать? С мешка зерна у дома Ханны.'],[5,6,'Клюв цел! Вот на что надо было смотреть.'],[8,10,'Первый сноп. И так каждую осень.'],[11,14,'Ключ у Йорма. А Лис уехал с ними.']],
 road:[[1,2,'Часы ещё можно починить. А чем бы они заменили эту ось?']],
 s2:[[1,5,'Здесь другая Ханна. Певица. Прозвали Синицей.'],[9,13,'В песнях об этом отступлении забывают.'],[15,20,'Записку нёс отцу. В первый раз я записал иначе.'],[25,29,'Хорст уже сдался. Порядок этих двух строк важен.'],[33,37,'Где теперь Ульф?'],[42,48,'Повернули домой? Только на бумаге.']],
 s3:[[1,3,'Четырнадцать лет прошло. Память любит всё упростить.'],[6,10,'Один раз или два. Вот и весь разговор.'],[14,17,'Стоило спросить Грету.'],[21,26,'За трактир ручались двое. Каред и Ирма.'],[30,35,'Колодец деревне. Трактир Магде.'],[39,44,'Цаплю взяла Ирма. Запомнить.']],
 s4:[[1,5,'Надо отдать должное Густаву. Всё-таки довёз.'],[10,13,'Достать груз. Именно так мне передали их слова.'],[18,21,'Ирма уже знала о переходе.'],[25,31,'Всё это видели четверо.'],[35,41,'Три бочки. Двадцать пять золотых.'],[45,49,'Здесь дороги пятерых разошлись.'],[51,55,'А город для Нирры только начинался.']],
 s5:[[1,4,'Книга выплат перешла из рук в руки.'],[7,9,'У ворот стояли Ирма и Лиорен.'],[12,15,'Чайник поднял Каред.'],[17,20,'Это имя уже было в книжке Штиля.']],
 s6:[[1,7,'«Крепко стоят на ногах». Теперь-то ясно, почему.'],[11,17,'Даздраперма. Я и правда переспросил.'],[21,24,'Нирра, королева попойки. Так и оставлю.']]
}
const volume={...book,road:['Интерлюдия. Привалы на тракте',chapters.road[4],chapters.road[5]]}
const spreads=[]
for(const id of ids){
 const content=volume[id]
 if(!content)continue
 let start=1
 const pairs=leaves[id]||Array.from({length:Math.ceil((content.length-1)/2)},(_,i)=>[i*2+1,i*2+2,''])
 for(const [left,right,memo] of pairs){
  spreads.push({id,start,left:content.slice(start,left+1),right:content.slice(left+1,right+1),memo})
  start=right+1
 }
}
const codex=$('#codex'),list=$('#chapters'),scriptButton=$('#script')
const shortTitle=id=>volume[id][0].split('. ')[1]
const mark=(id,page)=>'journal.html?chapter='+id+'&leaf='+page
const opening=id=>spreads.findIndex(s=>s.id===id)
const saved=new URLSearchParams(location.search)
let leaf=Math.max(0,spreads.findIndex((s,i)=>s.id===saved.get('chapter')&&i===opening(s.id)+Number(saved.get('leaf'))))
let side=saved.get('side')==='2'?1:0
let printMode=false
try{printMode=localStorage.getItem('wendt-type')==='print'}catch{}
function type(){
 codex.classList.toggle('print',printMode)
 scriptButton.setAttribute('aria-pressed',String(printMode))
 scriptButton.textContent=printMode?'Рукопись':'Печатный текст'
}
scriptButton.onclick=()=>{
 finishTurn();printMode=!printMode;type();measure()
 try{localStorage.setItem('wendt-type',printMode?'print':'ink')}catch{}
}
type()
const contents=ids.filter(id=>volume[id])
list.innerHTML=contents.map(id=>'<option value="'+id+'">'+label(id)+' · '+shortTitle(id)+'</option>').join('')
list.onchange=()=>openLeaf(opening(list.value))
function words(paras){
 return paras.map(t=>'<p>'+t.replace(/(первый сноп|сделать всё возможное|до Рейгерсфурта не допустить|медного чайника|королевы попойки)/i,'<span class="stroke">$1</span>')+'</p>').join('')
}
function sheets(n){
 const {id,start,left,right,memo}=spreads[n],first=start===1
 const chapterPage=n-opening(id)
 const [chapter,name]=volume[id][0].split('. ')
 const front=first?'<div class="front"><div class="rubric">'+chapter+'</div><h1>'+name+'</h1>'+sketch(id)+'</div>':''
 const date=chapters[id][1]+' · 87 г. С.'
 const doodles={s1:['grain','heron'],s2:[null,null,'letter'],s3:[null,null,null,'cup',null,'heron'],s4:[null,null,null,null,'cask'],s5:[null,null,'kettle'],s6:['letter',null,'cup']}
 const prop=doodles[id]?.[chapterPage]
 const margin=memo?'<aside><svg viewBox="0 0 90 44" aria-hidden="true"><path d="M81 39Q32 47 10 8M9 22L8 5 27 13"/></svg>'+(prop?marginalia(prop):'')+memo+'</aside>':''
 const gloss=(right.join('').length<540?' beside':' below')+(prop?' illustrated':'')
 const top='<div class="running">'+(id==='road'?'Привалы на тракте':name)+'</div>'
 const bottom=i=>'<span class="number">'+(n*2+i)+'</span>'
 const signature=first&&n===0?'<div class="autograph">Ансельм Вендт<span>101 год Согласия</span></div>':''
 return '<div class="sheet verso '+(first?'opener':'')+'">'+(front||'<div class="running">'+date+'</div>')+'<div class="pen">'+words(left)+'</div>'+signature+bottom(1)+'</div>'+
 '<div class="sheet recto'+gloss+'">'+(first?'<div class="running">'+date+'</div>':top)+'<div class="pen">'+words(right)+'</div>'+margin+bottom(2)+'</div>'

}
const pages=spreads.map((_,n)=>sheets(n))

const compact=matchMedia('(max-width:850px)')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let measuredWidth=0,resizeFrame,flipping
// Measure all leaves in a single layout pass. Keep the same spine height for the entire volume.
function measure(){
 finishTurn()
 const width=codex.getBoundingClientRect().width
 if(!width)return
 if(compact.matches){
  measuredWidth=width
  return
 }
 const ruler=document.createElement('div')
 ruler.className='ruler'+(printMode?' print':'')
 ruler.style.width=width+'px'
 ruler.innerHTML=pages.join('')
 ruler.inert=true
 ruler.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'))
 document.body.append(ruler)
 const sizes=getComputedStyle(ruler).gridTemplateRows.split(' ')
 codex.style.setProperty('--first',Math.ceil(parseFloat(sizes[0]))+'px')
 ruler.remove()
 measuredWidth=width
}
new ResizeObserver(()=>{
 if(codex.getBoundingClientRect().width===measuredWidth)return
 cancelAnimationFrame(resizeFrame)
 resizeFrame=requestAnimationFrame(measure)
}).observe(codex)
compact.addEventListener('change',()=>{openLeaf(leaf,true,side);measure()})
function finishTurn(){
 if(!flipping)return
 const {layer,animation}=flipping
 flipping=null
 animation.cancel()
 layer.remove()
 codex.classList.remove('in-motion')
}
function flip(previous,forward){
 const single=compact.matches
 const layer=document.createElement('div')
 layer.className='turn-layer '+(forward?'to-left':'to-right')
 layer.inert=true
 layer.setAttribute('aria-hidden','true')
 const moving=document.createElement('div')
 moving.className='paper-turn'
 const face=(cls,node)=>{
  const panel=document.createElement('div')
  panel.className=cls
  panel.append(node)
  return panel
 }
 if(single){
  if(!forward)layer.append(face('stationary',previous[0]))
  moving.append(face('face obverse',forward?previous[0]:codex.children[0].cloneNode(true)))
 }else{
  const side=forward?1:0
  layer.append(face('stationary',previous[1-side]))
  moving.append(face('face obverse',previous[side]),face('face reverse',codex.children[1-side].cloneNode(true)))
 }
 layer.append(moving)
 layer.querySelectorAll('[id]').forEach(node=>node.removeAttribute('id'))
 codex.append(layer)
 codex.classList.add('in-motion')
 const sign=forward?-1:1
 const duration=single?480:850
 const timing={duration,easing:'cubic-bezier(.42,.04,.22,1)',fill:'both'}
 const frames=[0,32,89.9,143,180].map((deg,i)=>({
  offset:[0,.22,.5,.78,1][i],
  transform:'rotateY('+sign*deg+'deg) skewY('+sign*[0,-1.7,0,1.5,0][i]+'deg)'
 }))
 const singleFrames=[{transform:'rotateY(0)'},{transform:'rotateY(-100deg)'}]
 const animation=moving.animate(single?(forward?singleFrames:singleFrames.reverse()):frames,timing)
 flipping={layer,animation}
 animation.onfinish=()=>{if(flipping?.layer===layer)finishTurn()}
}
function openLeaf(n,initial=false,nextSide=0){
 if(!spreads[n]||(!initial&&n===leaf&&nextSide===side))return
 finishTurn()
 const single=compact.matches
 const forward=n>leaf||(n===leaf&&nextSide>side)
 const previous=[...codex.children]
 leaf=n
 side=nextSide
 const {id}=spreads[n]
 list.value=id
 if(!initial)history.replaceState(null,'',mark(id,n-opening(id))+(side?'&side=2':''))
 codex.innerHTML=pages[n]
 if(single)codex.children[1-side].remove()
 const total=spreads.length*2
 $('#folio-count').textContent=single?(n*2+side+1)+' из '+total:'Страницы '+(n*2+1)+'–'+(n*2+2)+' из '+total
 $('#turnLeft').disabled=$('#earlier').disabled=!n&&(!single||!side)
 $('#turnRight').disabled=$('#later').disabled=n===spreads.length-1&&(!single||side===1)
 $('#facts').href='#'+id
 if(!initial){
  if(single&&codex.getBoundingClientRect().top<0){
   window.scrollTo({top:window.scrollY+codex.getBoundingClientRect().top-68,behavior:'instant'})
  }
  if(!reduced.matches)flip(previous,forward)
 }
}
function stepPage(delta){
 if(!compact.matches)return openLeaf(leaf+delta)
 const page=leaf*2+side+delta
 openLeaf(Math.floor(page/2),false,page%2)
}
$('#turnLeft').onclick=$('#earlier').onclick=()=>stepPage(-1)
$('#turnRight').onclick=$('#later').onclick=()=>stepPage(1)
document.addEventListener('keydown',e=>{
 if(dialog.open||e.altKey||e.ctrlKey||e.metaKey||e.target.matches('input,select'))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();stepPage(e.key==='ArrowLeft'?-1:1)}
})
let touch
codex.ontouchstart=e=>{touch=e.touches.length===1?e.touches[0]:null}
codex.ontouchend=e=>{
 if(!touch)return
 const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
 if(Math.abs(dx)>65&&Math.abs(dx)>2*Math.abs(dy))stepPage(dx<0?1:-1)
 touch=null
}
openLeaf(leaf,true,side)

Promise.all(['Quill','A','Wendt','C','Note'].map(name=>document.fonts.load('22px '+name,'Вендт 101'))).then(measure,measure)
window.addEventListener('pageshow',()=>{if(document.fonts.status==='loaded')measure()})
