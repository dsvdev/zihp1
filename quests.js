;(()=>{
 const quests=[
  {id:'capital',status:'active',place:'Тракт в Ортвинсбург',image:'road',
   title:'Добраться до Ортвинсбурга',
   text:'Неделя в дилижансе подходит к концу. До города ещё час пути, а над горизонтом уже высятся стены столицы.',
   steps:[['Покинуть Рейгерсфурт в дилижансе Призыва',true],['Въехать в Ортвинсбург вместе с колонной',false]],
   href:'path.html?stop=capital',action:'Показать на карте'},
  {id:'sigismund',status:'done',place:'Глава V · Рейгерсфурт',image:'stage-11',
   title:'Разыскать Сигизмунда',
   text:'Герои нашли резчика в мастерской и уговорили его укрыться в «Золотом петушке». Ночью Сигизмунд сам сел на козлы и выехал из города.',
   steps:[['Найти Сигизмунда в его мастерской',true]],
   href:'journal.html?chapter=s5&leaf=1'},
  {id:'bridge',status:'done',place:'Глава IV · Рейгерсфурт',image:'stage-08',
   title:'Разобраться с призраком на мосту',
   text:'Бурнослав, Лиорен, Каред и Нирра победили Дуулана. До следующего заката мост принадлежал живым.',
   steps:[['Освободить проход по мосту',true]],
   href:'journal.html?chapter=s4&leaf=3&side=2'},
  {id:'river',status:'done',place:'Глава II · Перевоз',image:'stage-04',
   title:'Перебраться через Чернаву',
   text:'К броду привели повозку. Густав и Лис забрали пятерых, и все вместе они тайком уехали из Перевоза.',
   steps:[['Расчистить брод от разбойников',true],['Переправиться через Чернаву',true]],
   href:'journal.html?chapter=s2&leaf=5'}
 ]
 const states={active:['◇','В процессе'],done:['✓','Выполнено'],failed:['×','Провалено']}
 const filters=all('.quest-filters button')
 const list=$('.quest-list'),page=$('.quest-page')
 const params=new URLSearchParams(location.search)
 const matches=status=>quests.filter(q=>status==='all'||q.status===status)
 let status=filters.find(b=>b.dataset.filter===params.get('status'))?.dataset.filter||'all'
 let selected=params.get('quest')
 function remember(){
  const url=new URL(location.href)
  url.searchParams.set('status',status)
  if(selected)url.searchParams.set('quest',selected)
  else url.searchParams.delete('quest')
  history.replaceState(history.state,'',url)
 }
 function showQuest(q){
  selected=q.id
  for(const button of list.children)button.setAttribute('aria-pressed',String(button.dataset.id===selected))
  page.dataset.status=q.status
  page.innerHTML=`
   <img class="quest-art" src="img/${q.image}.webp" alt="">
   <div class="quest-body">
    <div class="quest-meta"><small>${q.place}</small><strong>${states[q.status][1]}</strong></div>
    <h2>${q.title}</h2>
    <p>${q.text}</p>
    <h3>Цели</h3>
    <ul>${q.steps.map(([text,done])=>`<li class="${done?'checked':'pending'}"><span aria-label="${done?'Выполнено':'В процессе'}">${done?'✓':'◇'}</span>${text}</li>`).join('')}</ul>
    <a class="btn red" href="${q.href}">${q.action||'Читать в летописи'} →</a>
   </div>`
 }
 function render(){
  for(const b of filters)b.setAttribute('aria-pressed',String(b.dataset.filter===status))
  const visible=matches(status)
  list.replaceChildren()
  list.hidden=!visible.length
  if(!visible.length){
   selected=null
   page.innerHTML='<div class="no-quests"><img src="img/seal.webp" alt=""><h2>Проваленных квестов пока нет</h2></div>'
   return
  }
  for(const q of visible){
   const b=document.createElement('button')
   b.dataset.id=q.id
   b.dataset.status=q.status
   b.innerHTML=`<span aria-label="${states[q.status][1]}">${states[q.status][0]}</span>${q.title}`
   b.onclick=()=>{showQuest(q);remember()}
   list.append(b)
  }
  showQuest(visible.find(q=>q.id===selected)||visible[0])
 }
 for(const b of filters){
  const key=b.dataset.filter
  b.innerHTML+=' <b>'+matches(key).length+'</b>'
  b.onclick=()=>{status=key;render();remember()}
 }
 render()
})()
