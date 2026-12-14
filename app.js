const visited=s=>ids.some(k=>chapters[k][2].includes(s))
const goal=stops.find(s=>!visited(s))

const icon={
 search:'M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0M16 16l6 6',
 book:'M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5q-5-2-10 1v15',
 map:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3zM9 2v17M15 5v17',
 fit:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 pin:'M12 22S4.5 14 4.5 9a7.5 7.5 0 1 1 15 0c0 5-7.5 13-7.5 13M15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0'
}
all('[data-icon]').forEach(e=>{
 let compass=e.dataset.icon==='compass'
 e.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="'+(compass?.42:1.55)+'">'+(compass?'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="9.5"/>'+Array.from({length:8},(_,i)=>'<g transform="rotate('+45*i+' 12 12)"><path d="M12 '+(i%2?4:0)+' 14 12H10Z"/><path fill="currentColor" d="M12 '+(i%2?4:0)+' 14 12H12Z"/></g>').join(''):'<path d="'+icon[e.dataset.icon]+'"/>')+'</svg>'
})
let seed=71,rand=()=> (seed=seed*16807%2147483647)/2147483647
document.body.insertAdjacentHTML('beforeend','<svg style="position:absolute;width:0;height:0"><clipPath id="tear" clipPathUnits="objectBoundingBox"><polygon points="0,1 '+Array.from({length:801},(_,i)=>i/800+','+(.32+.09*Math.sin(i/15)+rand()*.22+rand()*.15)).join(' ')+' 1,1"/></clipPath></svg>')
if($('#portraits')){
$('#portraits').innerHTML=heroes.slice(0,4).map(id=>'<a href="#'+id+'">'+portrait(id)+'<h3>'+people[id][0]+'</h3><span>'+people[id][2]+'</span></a>').join('')
$('#companions').innerHTML=card('burn')+card('lis')
}

if($('#notes'))$('#notes').innerHTML=threads.map(note).join('')
const [place,chapter]=all('select'), query=$('#met input'), quick=$('#quick input')
if(query){
query.value=quick.value=new URLSearchParams(location.search).get('q')||''
place.innerHTML='<option value="">Все остановки</option>'+stops.filter(visited).map(id=>'<option value="'+id+'">'+title(id)+'</option>').join('')
chapter.innerHTML='<option value="">Все главы</option>'+ids.map(id=>'<option value="'+id+'">'+label(id)+' · '+chapters[id][0]+'</option>').join('')
let page=0
const norm=s=>s.toLowerCase().replaceAll('ё','е').replace(/цапл[яюией]/g,'цапл')
function search(reset=true){
 if(reset)page=0
 let q=norm(query.value.trim()),match=s=>q.split(/\s+/).every(w=>norm(s).includes(w))
 const allowed=ids.filter(id=>(!chapter.value||chapter.value===id)&&(!place.value||chapters[id][2].includes(place.value)))
 const matches=persons.filter(id=>{
  let [n,,r,d,history]=people[id],events=keys(history).filter(c=>allowed.includes(c))
  return events.length&&(q||!heroes.includes(id))&&match([n,r,d,...events.map(c=>locationOf(c)+' '+history[c]+' '+chapters[c][0])].join(' '))
 }).sort((a,b)=>Number(norm(people[b][0]).includes(q))-Number(norm(people[a][0]).includes(q)))
 const named=q&&matches.filter(id=>norm(people[id][0]).includes(q))
 if(named.length)matches.splice(0,matches.length,...named)
 let found=q?allowed.filter(id=>match([locationOf(id),...chapters[id],minute[id],...(book[id]||[]),...threads.filter(t=>t[0]===id)].join(' '))):[]
 $('#results').innerHTML='<div class="grid">'+matches.slice(page*12,page*12+12).map(card).join('')+'</div>'+(!page?found.map(id=>entry(id)).join(''):'')+(!found.length&&!matches.length?'<p>Совпадений нет. <button class="under" id="clear">Сбросить поиск</button></p>':'')
 if($('#clear'))$('#clear').onclick=()=>{chapter.value=place.value=query.value=quick.value='';search()}
 let count=Math.ceil(matches.length/12)
 $('#pages').innerHTML=count>1?'<button '+(!page?'disabled':'')+'>← Назад</button>Лист '+(page+1)+' из '+count+'<button '+(page===count-1?'disabled':'')+'>Дальше →</button>':''
 all('#pages button').forEach((b,i)=>b.onclick=()=>{page+=i?1:-1;search(false);$('#met').scrollIntoView();query.focus({preventScroll:true})})
}
search()
for(let e of [place,chapter,query])e.oninput=()=>{quick.value=query.value;search()}
$('#quick').onsubmit=e=>{
 e.preventDefault()
 chapter.value=place.value='';query.value=quick.value;search()
 query.focus()
}
quick.oninput=()=>{query.value=quick.value;search()}
}
new ResizeObserver(()=>{quick.placeholder=quick.clientWidth<148?'Поиск':'Поиск по имени'}).observe(quick)
const old=location.hash.slice(1)
if(['path','recap','heroes','met','threads','journal'].includes(old))location.replace(old+'.html')
else if(old.startsWith('read-')&&Object.hasOwn(book,old.slice(5)))location.replace('journal.html?chapter='+old.slice(5))
else show()
