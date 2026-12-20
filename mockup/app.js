const paths={
inbox:'M3 4h18v13H9l-5 4v-4H3ZM7 9h10M7 13h6',
report:'M5 2h10l4 4v16H5ZM9 17v-3m3 3v-7m3 7v-5',
heart:'M12 21 3 12C-3 5 7 -1 12 6 17 -1 27 5 21 12Z',
home:'M3 10 12 2 21 10V21H15V14H9V21H3Z',
pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0q0 5-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0M16 16l6 6',
user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0Z',
down:'M6 9l6 6 6-6',right:'M9 5l7 7-7 7',left:'M15 5l-7 7 7 7',
filter:'M2 7h3m6 0h11M2 17h11m6 0h3M11 7a3 3 0 1 1-6 0 3 3 0 1 1 6 0M19 17a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
check:'M4 12l5 5 11-11',plus:'M4 12h16M12 4v16',close:'M5 5l14 14M19 5 5 19',
edit:'M3 21l1-5L17 3q1-1 2 0l2 2q1 1 0 2L8 20ZM14 6l4 4',
trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
male:'M15 14a6 6 0 1 1-12 0 6 6 0 1 1 12 0M13 10l8-8m-7 0h7v7',
female:'M18 8a6 6 0 1 1-12 0 6 6 0 1 1 12 0M12 14v8m-4-4h8',
sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
bolt:'M14 2 4 14h7l-1 8 10-12h-7Z',
health:'M12 22 3 13Q-2 7 4 3q4-2 8 3 4-5 8-3 6 4 1 10ZM2 12h6l2-3 3 6 2-3h7',
give:'M15 11l-5-5C8 2 13 0 15 3c2-3 7-1 5 3ZM2 12h4v9H2ZM6 13h5l4 3h4q4-3 3 0l-7 5H6m5-5h4',
camera:'M2 7h5l2-3h6l2 3h5v14H2ZM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0'
}
function icon(k){
return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${k==='paw'?'<g stroke="none" fill="currentColor"><ellipse cx="3" cy="10" rx="2.5" ry="3.3"/><ellipse cx="8.6" cy="5.3" rx="2.7" ry="3.7"/><ellipse cx="15.4" cy="5.3" rx="2.7" ry="3.7"/><ellipse cx="21" cy="10" rx="2.5" ry="3.3"/><path d="M4 18C4 15 9 10 12 10S20 15 20 18C20 24 15 21 12 21S4 24 4 18"/></g>':`<path d="${paths[k]}"/>`}</svg>`
}
const pets=[
['Ричи','1 год','Золотистый ретривер','Минск','24 кг','Ричи обожает долгие прогулки и игру в мяч. Дома он приносит любимую игрушку и кладёт голову на колени. Легко ладит с детьми и другими собаками.','Дружелюбный','Игривый','Ласковый'],
['Персик','2 года','Домашний кот','Минск','5 кг','Любит греться на подоконнике и наблюдать за птицами. Вечером устраивается рядом и мурлычет, пока его гладят за ушком.','Спокойный','Любопытный','Нежный'],
['Луна','3 года','Бордер-колли','Брест','17 кг','Луна ловит фрисби на лету и быстро учит новые команды. Ищет семью, которая возьмёт её с собой в походы.','Умная','Активная','Верная'],
['Дымка','4 года','Британская короткошёрстная','Минск','4 кг','Дымка любит тишину и мягкие пледы. Сначала присматривается к людям, а освоившись, встречает у двери.','Тихая','Независимая','Нежная'],
['Чип','2 года','Вельш-корги','Гродно','12 кг','Чип обожает носиться по траве и искать спрятанные лакомства. Рад каждому гостю и всегда готов к прогулке.','Общительный','Бодрый','Добрый'],
['Ириска','5 месяцев','Домашняя кошка','Минск','2 кг','Ириска охотится за шуршащими фантиками и засыпает на руках. Привыкла к лотку и когтеточке.','Смелая','Игривая','Ласковая']
].map(([name,age,breed,city,weight,story,...traits],id)=>({name,age,breed,city,weight,story,traits,id,dog:id%2===0,male:[0,1,4].includes(id)}))
for(const [name,age,breed,city,weight,story,traits,dog,male,image] of additionalPets){
  pets.push({id:pets.length,name,age,breed,city,weight,story,traits,dog,male,image})
}
const main=document.querySelector('main'),modal=document.querySelector('dialog'),liked=new Set()
const ownedPets=pets.slice(1,4)
let volunteer=false
let tab=0,index=0,kind='',city='',sex='',onlyLiked=false,query=''
const btn=(action,label,cls='')=>`<button type="button" class="${cls}" onclick="${action}">${label}</button>`
const round=(action,k,title,cls='')=>`<button aria-label="${title}" title="${title}" class="round ${cls}" onclick="${action}">${icon(k)}</button>`
const field=(label,value='',type='text')=>`<label>${label}<input type="${type}" value="${value}" autocomplete="off"></label>`
function select(label,id,values,value){
return `<label>${label}<select id="${id}">${values.map(v=>`<option ${v===value?'selected':''}>${v}</option>`).join('')}</select></label>`
}
const gender=p=>p.male?'Мальчик':'Девочка'
const species=p=>p.dog?'Собаки':'Кошки'
function list(){return matchingPets(pets,tab===1?query:'',liked,onlyLiked).filter(p=>(!kind||species(p)===kind)&&(!city||city===p.city)&&(!sex||gender(p)===sex))}
let responsePetId=null
function go(t,petId=null){
if(!volunteer&&[2,3,4,5,7].includes(t))return
if(t===7)responsePetId=petId
clearPhotos();tab=t;modal.close();render();scrollTo(0,0)}
function step(n){
const a=list()
index=a[(a.indexOf(pets[index])+n+a.length)%a.length].id
go(0)
}
function photo(p,small=false){
return `<div class="photo${p.image?' portrait':''}" style="--x:${p.id%3*50}%;--y:${p.id>2?100:0}%">
${p.image?`<img loading="${small?'lazy':'eager'}" alt="${p.name}" src="photos/${p.image}.jpg">`:''}
${small?'':round('toggleLike('+p.id+')','heart',liked.has(p.id)?'Убрать лайк':'Поставить лайк',liked.has(p.id)?'marked':'')}
<div class="caption"><strong>${p.name}<i class="${p.male?'blue':'pink'}">${icon(p.male?'male':'female')}</i></strong>
<div>${icon('pin')}${p.city} <b>·</b> ${p.age}</div></div></div>`
}
function toggleLike(id){if(liked.has(id))liked.delete(id);else liked.add(id);render()}
function careFor(p){
const end=p.male?'':'а'
return ['Привит'+end,p.id===5?'Осмотрена врачом':p.male?'Кастрирован':'Стерилизована',p.dog?'Приучен'+end+' к выгулу':'Знает лоток']
}
function profile(p){
return `<div class="profile">
${photo(p)}
<div class="details">
<section><h2>${icon('paw')}О питомце</h2>
<div class="facts">${[['Порода',p.breed],['Пол',gender(p)],['Вес',p.weight]].map(([k,v])=>`<div><small>${k}</small>${v}</div>`).join('')}</div>
<p>${p.story}</p></section>
<section><h2>${icon('sun')}Характер</h2><div class="tags">${p.traits.map((t,i)=>`<span>${icon(['sun','bolt','heart'][i])}${t}</span>`).join('')}</div></section>
<section><h2>${icon('health')}Здоровье и уход</h2><div class="care">${careFor(p).map(t=>`<span>${icon('check')}${t}</span>`).join('')}</div></section>
<div class="actions adopt">${btn('adopt()',icon('home')+'Забрать домой','primary')}</div>
</div></div>`
}
function catalog(a){
  if(!a.length&&tab!==2)return '<section>Питомцев не найдено. '+btn('resetFilters()','Показать всех','secondary')+'</section>'
  return '<div class="grid">'+(tab===2?ownedPets:a).map(p=>`<div>${btn('openPet('+p.id+')',photo(p,true),'tile')}${tab===2?'<footer>'+btn('go(7,'+p.id+')',icon('inbox')+'Отклики','primary petResponses')+btn('edit('+p.id+')',icon('edit')+'Изменить')+round('removePet('+p.id+')','trash','Удалить')+'</footer>':''}</div>`).join('')+'</div>'
}
function filterBar(){
  const chip=(label,clear,liked=false)=>label?
    `<button type="button" class="chip${liked?' liked':''}" aria-label="Снять фильтр «${label}»" onclick="${clear};render()">${liked?icon('heart'):''}${label}${icon('close')}</button>`:''
  return `<div class="filterBar">
    ${chip(city,"city=''")}
    ${chip(kind,"kind=''")}
    ${chip(sex,"sex=''")}
    ${chip(onlyLiked&&'Понравившиеся мне','onlyLiked=false',true)}
  </div>${btn('filters()',icon('filter')+'Фильтры','outline')}`
}
function pagination(items){
  const position=items.indexOf(pets[index])
  const start=Math.max(0,Math.min(position-3,items.length-7))
  const buttons=items.slice(start,start+7).map(p=>`<button aria-label="${p.name}" onclick="index=${p.id};go(0)" class="${p.id===index?'current':''}"></button>`)
  return `<div class="dots">${buttons.join('')}<small>${position+1} из ${items.length}</small></div>`
}
function render(){
let a=list()
if(!a.includes(pets[index])&&a.length)index=a[0].id
renderMenu()
if(tab===7)return renderResponses()
if(tab===5||tab===6){
  renderReport(tab===5)
  return
}
let tools=tab===3?btn('setRole(false)','Выйти','outline'):tab<2?filterBar():tab===2?btn('edit()',icon('plus')+'Добавить питомца','primary'):''
let title=['Подбор питомца','Поиск питомца','Питомцы','Аккаунт'][tab]
let html=`<div class="heading"><h1>${title}</h1>${tools}</div>`
if(tab===1)html+=`<label class="search">${icon('search')}<input type="search" aria-label="Поиск по кличке или породе" placeholder="Кличка или порода" oninput="searchPets(this.value)"></label>`
if(tab===4){
  main.innerHTML=editor(pets[editing])
  drawPhotos()
  return
}
if(tab===1)html+='<div id="results">'
if(!tab&&!a.length)html+=catalog(a)
else if(!tab)html+=`<article>${profile(pets[index])}${a.length>1?round('step(-1)','left','Предыдущий питомец','prev')+round('step(1)','right','Следующий питомец','next'):''}</article>${pagination(a)}`
else if(tab<3)html+=catalog(a)
else html+=`<section class="form"><h2>${icon('user')}Личные данные</h2>${field('ФИО','Ковалёва Анна Сергеевна')}${field('Логин','anna_k')}${field('Телефон','+375 (__) ___-__-__','tel')}${field('Электронная почта','anna@example.com','email')}<div class="actions">${btn('password()','Изменить пароль','secondary')}${btn('demo()','Сохранить','primary')}</div></section>`
if(tab===1)html+='</div><a class="credits" href="photos/credits.html" target="_blank" rel="noopener">Авторы фотографий</a>'
main.innerHTML=html
if(tab===1)main.querySelector("input").value=query
}
function openPet(id){
  if(tab===2)resetFilters()
  index=id
  go(0)
}
function searchPets(value){
  query=value
  main.querySelector('#results').innerHTML=catalog(list())
}
function resetFilters(){kind=city=sex=query='';onlyLiked=false;modal.close();render()}
function show(title,body,action='demo()',label='Сохранить'){
modal.innerHTML='<h2>'+title+round('modal.close()','close','Закрыть')+'</h2>'+body+btn(action,label,'primary wide')
if(!modal.open)modal.showModal()
}
function filters(locationOnly=false){
if(tab===4)return
show(locationOnly?'Город':'Фильтры',select('Город','city',['Все города','Минск','Брест','Гродно'],city)+(locationOnly?'':select('Вид питомца','kind',['Все','Собаки','Кошки'],kind)+select('Пол','sex',['Любой','Мальчик','Девочка'],sex)+`<label class="only"><input type="checkbox" id="only" ${onlyLiked?'checked':''}>${icon('heart')} Только понравившиеся мне</label>`+btn('resetFilters()','Сбросить фильтры','secondary')),'applyFilters()','Применить')
}
function applyFilters(){
const value=id=>{let s=modal.querySelector('#'+id);return s.selectedIndex?s.value:''}
city=value('city')
if(modal.querySelector('#kind')){kind=value('kind');sex=value('sex');onlyLiked=modal.querySelector('#only').checked}
go(tab)
}
let editing, current=0
const photos=[]
function clearPhotos(){
  for(const url of photos)if(url)URL.revokeObjectURL(url)
  photos.length=0
  current=0
}
function edit(id){
  if(!volunteer)return
  clearPhotos()
  editing=id
  if(id!==undefined)photos.push(null)
  tab=4
  render()
  scrollTo(0,0)
}
function editor(p){
  return `<div class="heading"><h1>${p?'Редактировать анкету':'Добавить питомца'}</h1>
  ${btn('go(2)',icon('left')+'Питомцы','outline')}</div>
  <div class="profile editor">
    <div class="photo">
      <div id="gallery"></div>
      <input hidden type="file" accept="image/*" id="files" onchange="pickPhotos(this)">
      <div class="caption">${field('Кличка',p?.name)}
        <div class="pair">${field('Город',p?.city)}${field('Возраст',p?.age)}</div>
      </div>
    </div>
    <div class="details">
      <section><h2>${icon('paw')}О питомце</h2>
      <div class="pair">${select('Вид','type',['Собака','Кошка'],p&&!p.dog?'Кошка':'Собака')}${field('Порода',p?.breed)}
      ${select('Пол','gender',['Мальчик','Девочка'],p&&gender(p))}${field('Вес',p?.weight)}</div>
      <label>История питомца<textarea placeholder="Расскажите о привычках питомца">${p?.story||''}</textarea></label></section>
      <section><h2>${icon('sun')}Характер</h2>${field('Черты характера',p?.traits.join(', '))}</section>
      <section><h2>${icon('health')}Здоровье и уход</h2>${field('Прививки и особенности ухода',p&&careFor(p).join(', '))}</section>
      <div class="actions">${btn('demo()',icon('check')+'Сохранить','primary')}${btn('go(2)','Отмена','secondary')}</div>
    </div>
  </div>`
}
function choosePhotos(multiple){
  const files=document.getElementById('files')
  files.multiple=multiple
  files.click()
}
function pickPhotos(input){
  const urls=Array.from(input.files).filter(file=>file.type.startsWith('image/')).map(file=>URL.createObjectURL(file))
  if(!urls.length)return
  if(input.multiple){
    current=photos.length
    photos.push(...urls)
  }else{
    if(photos[current])URL.revokeObjectURL(photos[current])
    photos[current]=urls[0]
  }
  input.value=''
  drawPhotos()
}
function deletePhoto(){
  if(photos[current])URL.revokeObjectURL(photos[current])
  photos.splice(current,1)
  current=Math.max(0,current-1)
  drawPhotos()
}
function drawPhotos(){
  const gallery=document.getElementById('gallery')
  if(!photos.length){
    gallery.innerHTML=btn('choosePhotos(true)',icon('camera')+'Добавить фото','empty')
    return
  }
  gallery.innerHTML=(photos[current]?`<img alt="Фото питомца" src="${photos[current]}">`:photo(pets[editing],true))+
    `<div class="photoTools">${round('choosePhotos(true)','plus','Добавить фото')}${round('choosePhotos(false)','camera','Заменить фото')}${round('deletePhoto()','trash','Удалить фото')}</div>`+
    (photos.length>1?`<div class="pager">${round('current--;drawPhotos()','left','Назад')}${current+1} / ${photos.length}${round('current++;drawPhotos()','right','Вперёд')}</div>`:'')
  if(photos.length>1){
    gallery.querySelector('.pager button:first-child').disabled=current===0
    gallery.querySelector('.pager button:last-child').disabled=current===photos.length-1
  }
}
function removePet(id){show('Удалить анкету?','Питомец «'+pets[id].name+'» исчезнет из каталога.','demo()','Удалить')}
function password(){show('Изменить пароль','<p>Макет. Используйте вымышленные данные.</p>'+['Текущий пароль','Новый пароль','Повторите пароль'].map(v=>field(v,'','password')).join(''))}
function renderMenu(){
  const account=volunteer?btn('go(3)','<i>АК</i> Анна','account'):btn('login()',icon('user')+'Войти','login')
  document.querySelector('header').innerHTML=`<div>
    ${btn('go(0)',icon('paw')+'Лапки','logo')}
    <div class="fund">
      ${btn('donate()',icon('give')+'Пожертвовать','primary')}
      ${btn('go(6)',icon('report')+'Отчётность',tab===6?'active':'')}
    </div>
    <aside>${tab<2?btn('filters(true)',icon('pin')+(city||'Все города')+icon('down'),'location'):''}${account}</aside>
  </div>`
  const tabs=[[0,'heart','Подбор'],[1,'search','Поиск']]
  if(volunteer)tabs.push([2,'paw','Питомцы'],[7,'inbox','Отклики'],[5,'report','Отчётность'],[3,'user','Аккаунт'])
  document.querySelector('nav').innerHTML=tabs.map(([id,k,v])=>
    btn('go('+id+')',icon(k)+v,id===(tab===4?2:tab)?'active':'')).join('')
}
function login(){
  show('Вход волонтёра','<p>Для демовхода поля можно оставить пустыми. Не вводите настоящий пароль.</p>'+
    field('Логин')+field('Пароль','','password'),'setRole(true)','Демовход')
}
function setRole(enabled){
  volunteer=enabled
  go(enabled?2:0)
}
const contactFields=()=>field('ФИО')+field('Телефон','','tel')+field('Telegram')+field('Электронная почта','','email')
const responses=[
  {id:3,petId:1,contacts:['Мария Соколова','','@maria_demo','maria@example.com']},
  {id:2,petId:2,contacts:['Алексей Орлов','','','alex@example.com']},
  {id:1,petId:3,contacts:['','','@dasha_demo','']}
]
let nextResponse=4
function adopt(){
  show('Забрать домой',`<p>Питомец — ${pets[index].name}. Заполните хотя бы одно поле. Волонтёр свяжется с вами, чтобы договориться о знакомстве.</p>
    ${contactFields()}
    <small>Демо. Используйте вымышленные контакты.</small>`,'submitContacts()','Отправить заявку')
}
function submitContacts(){
  const fields=[...modal.querySelectorAll('input')]
  const contacts=fields.map(el=>el.value.trim())
  if(!hasContact(contacts)){
    fields[0].setCustomValidity('Заполните хотя бы одно из четырёх полей')
    fields[0].reportValidity()
    fields.forEach(el=>el.oninput=()=>fields[0].setCustomValidity(''))
    return
  }
  responses.unshift({id:nextResponse++,petId:pets[index].id,contacts})
  show('Отклик добавлен','В макете отклик доступен волонтёру этого питомца до перезагрузки страницы. Данные никуда не отправлены.','modal.close()','Понятно')
}
function renderResponses(){
  if(!volunteer)return
  main.innerHTML=`<div class="heading"><h1>Отклики</h1>
    <select class="responseFilter" aria-label="Отклики по питомцу">
      <option value="">Все питомцы</option>
      ${ownedPets.map(p=>`<option value="${p.id}">${p.name}</option>`).join('')}
    </select>
  </div><section class="responses" aria-live="polite"></section>`
  const filter=main.querySelector('.responseFilter')
  filter.value=responsePetId??''
  filter.onchange=()=>{
    responsePetId=filter.value===''?null:Number(filter.value)
    renderResponseList()
  }
  renderResponseList()
}
function renderResponseList(){
  const items=responsesFor(responses,ownedPets,responsePetId)
  const empty=responsePetId===null?'На ваших питомцев пока нет откликов.':'На этого питомца пока нет откликов.'
  main.querySelector('.responses').innerHTML=items.length?items.map(({id,petId})=>{
      const pet=pets[petId]
      return `<div class="response">
        ${photo(pet,true)}
        <div><b>${pet.name}</b><small>${pet.dog?'Собака':'Кошка'}</small></div>
        ${btn('responseDetails('+id+')',icon('user')+'Данные откликнувшегося','primary')}
        ${btn('responseDetails('+id+',true)',icon('trash')+'Удалить','remove')}
      </div>`
    }).join(''):`<p>${empty}</p>`
}
function responseDetails(id,remove=false){
  if(!volunteer)return
  const item=responsesFor(responses,ownedPets).find(entry=>entry.id===id)
  if(!item)return
  const petName=pets[item.petId].name
  if(remove){
    show('Удалить отклик?',`Питомец — ${petName}. Остальные отклики сохранятся.`,'','Удалить')
    modal.querySelector('.wide').onclick=()=>{
      responses.splice(responses.indexOf(item),1)
      modal.close()
      renderResponses()
    }
    return
  }
  show('Данные откликнувшегося',`<p>Питомец — ${petName}</p>`+contactFields(),'modal.close()','Закрыть')
  modal.querySelectorAll('input').forEach((input,i)=>{
    input.readOnly=true
    input.value=item.contacts[i]
    input.placeholder='Не указано'
  })
}
function donate(){
  show('Пожертвовать','<p>Пожертвование в общий фонд на корм, лечение и уход за питомцами.</p>'+
    field('Сумма, BYN','15','number'),'demo()','Продолжить')
}
const expenses=[
  {name:'Корм для собак',description:'Сухой корм для пяти собак на месяц',amount:46250},
  {name:'Вакцинация',description:'Прививки и осмотр трёх кошек',amount:22500},
  {name:'Передержка',description:'Две недели ухода за щенками',amount:35000},
  {name:'Лекарства',description:'Средства от клещей и блох',amount:11850}
]
const money=cents=>(cents/100).toLocaleString('ru-RU',{minimumFractionDigits:2})+' BYN'
function renderReport(manage){
  const {raised,spent,balance}=totals(284000,expenses)
  main.innerHTML=`<div class="heading"><h1>${manage?'Отчётность':'Отчёт о пожертвованиях'}</h1>
    ${manage?btn('addExpense()',icon('plus')+'Добавить трату','primary'):''}</div>
    <div class="totals">${[['Собрано',raised],['Потрачено',spent],['Остаток',balance]].map(([label,value])=>
      `<section>${label}<strong>${money(value)}</strong></section>`).join('')}</div>
    <section class="ledger"><h2>${icon('report')}Все траты</h2>
      <div class="columns"><small>Название</small><small>Описание</small><small>Сумма</small></div>
      <div id="rows"></div>
    </section>
    <p class="note">Демонстрационные данные за всё время. Добавленные траты видны до перезагрузки страницы.</p>`
  const rows=main.querySelector('#rows')
  for(const item of expenses){
    const row=document.createElement('div')
    row.className='expense'
    for(const text of [item.name,item.description,money(item.amount)]){
      const cell=document.createElement('div')
      cell.textContent=text
      row.append(cell)
    }
    rows.append(row)
  }
}
function addExpense(){
  if(!volunteer)return
  show('Добавить трату',`<form id="expense">
    <label>Название<input name="title" required pattern=".*\\S.*"></label>
    <label>Описание<textarea name="description" required></textarea></label>
    <label>Сумма, BYN<input type="number" name="amount" min="0.01" max="999999999" step="0.01" required></label>
    <small>Трата появится в публичном отчёте макета.</small></form>`,'saveExpense()','Добавить трату')
  const form=modal.querySelector('form')
  form.onsubmit=e=>{e.preventDefault();saveExpense()}
}
function saveExpense(){
  const form=modal.querySelector('#expense')
  if(!volunteer||!form.reportValidity())return
  const {title,description,amount}=form.elements
  expenses.unshift({name:title.value.trim(),description:description.value.trim(),amount:Math.round(amount.valueAsNumber*100)})
  go(5)
}
function demo(){show('Демонстрационный режим','Данные не сохраняются. Заявки и платежи не отправляются.','modal.close()','Понятно')}
document.onkeydown=e=>{if(!tab&&!modal.open&&list().length&&['ArrowLeft','ArrowRight'].includes(e.key))step(e.key==='ArrowLeft'?-1:1)}
render()
