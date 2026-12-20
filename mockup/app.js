const paths={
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
save:'M5 21V5q0-2 2-2h10q2 0 2 2v16l-7-5Z',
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
const main=document.querySelector('main'),modal=document.querySelector('dialog'),saved=new Set()
let tab=0,index=0,kind='',city='',sex='',favorites=false
const btn=(action,label,cls='')=>`<button type="button" class="${cls}" onclick="${action}">${label}</button>`
const round=(action,k,title,cls='')=>`<button aria-label="${title}" title="${title}" class="round ${cls}" onclick="${action}">${icon(k)}</button>`
const field=(label,value='',type='text')=>`<label>${label}<input type="${type}" value="${value}" autocomplete="off"></label>`
function select(label,id,values,value){
return `<label>${label}<select id="${id}">${values.map(v=>`<option ${v===value?'selected':''}>${v}</option>`).join('')}</select></label>`
}
const gender=p=>p.male?'Мальчик':'Девочка'
const species=p=>p.dog?'Собаки':'Кошки'
function list(){return pets.filter(p=>(!kind||species(p)===kind)&&(!city||city===p.city)&&(!sex||gender(p)===sex)&&(!favorites||saved.has(p.id)))}
function go(t){tab=t;modal.close();render();scrollTo(0,0)}
function step(n){
const a=list()
index=a[(a.indexOf(pets[index])+n+a.length)%a.length].id
go(0)
}
function photo(p,small=false){
return `<div class="photo" style="--x:${p.id%3*50}%;--y:${p.id>2?100:0}%">
${small?'':round('toggleSave('+p.id+')','save',saved.has(p.id)?'Убрать из избранного':'В избранное',saved.has(p.id)?'marked':'')}
<div class="caption"><strong>${p.name}<i class="${p.male?'blue':'pink'}">${icon(p.male?'male':'female')}</i></strong>
<div>${icon('pin')}${p.city} <b>·</b> ${p.age}</div></div></div>`
}
function toggleSave(id){if(saved.has(id))saved.delete(id);else saved.add(id);render()}
function profile(p){
let end=p.male?'':'а'
return `<div class="profile">
${photo(p)}
<div class="details">
<section><h2>${icon('paw')}О питомце</h2>
<div class="facts">${[['Порода',p.breed],['Пол',gender(p)],['Вес',p.weight]].map(([k,v])=>`<div><small>${k}</small>${v}</div>`).join('')}</div>
<p>${p.story}</p></section>
<section><h2>${icon('sun')}Характер</h2><div class="tags">${p.traits.map((t,i)=>`<span>${icon(['sun','bolt','heart'][i])}${t}</span>`).join('')}</div></section>
<section><h2>${icon('health')}Здоровье и уход</h2><div class="care">${['Привит'+end,p.id===5?'Осмотрена врачом':p.male?'Кастрирован':'Стерилизована',p.dog?'Приучен'+end+' к выгулу':'Знает лоток'].map(t=>`<span>${icon('check')}${t}</span>`).join('')}</div></section>
<div class="actions">${btn('adopt()',icon('home')+'Забрать домой','primary')}${btn('donate()',icon('give')+'Пожертвовать','secondary')}</div>
</div></div>`
}
function render(){
let a=list()
if(!a.includes(pets[index])&&a.length)index=a[0].id
document.querySelector('header').innerHTML=`<div>${btn('go(0)',icon('paw')+'Лапки','logo')}<aside>${btn('filters(true)',icon('pin')+(city||'Все города')+icon('down'))}${btn('go(3)','<i>АК</i> Анна '+icon('down'),'account')}</aside></div>`
document.querySelector('nav').innerHTML=[['heart','Подбор'],['search','Поиск'],['paw','Мои питомцы'],['user','Аккаунт']].map(([k,v],i)=>btn('go('+i+')',icon(k)+v,i===tab?'active':'')).join('')
let tools=tab<2?btn('filters()',icon('filter')+'Фильтры'+(kind||city||sex?' •':''),'outline'):tab===2?btn('edit()',icon('plus')+'Добавить питомца','primary'):''
let title=['Подбор питомца','Поиск питомца','Мои питомцы','Аккаунт'][tab]
let html=`<div class="heading"><h1>${title}</h1>${tools}</div>`
if(tab===1)html+='<div class="switch">'+btn('favorites=false;render()','Все питомцы',favorites?'':'active')+btn('favorites=true;render()',icon('save')+'Избранное',favorites?'active':'')+'</div>'
if(tab<2&&!a.length)html+='<section>Здесь пока нет питомцев. '+btn('resetFilters()','Показать всех','secondary')+'</section>'
else if(!tab)html+=`<article>${profile(pets[index])}${a.length>1?round('step(-1)','left','Предыдущий питомец','prev')+round('step(1)','right','Следующий питомец','next'):''}</article><div class="dots">${a.map(p=>`<button aria-label="${p.name}" onclick="index=${p.id};go(0)" class="${p.id===index?'current':''}"></button>`).join('')}</div>`
else if(tab<3)html+='<div class="grid">'+(tab===2?pets.slice(1,4):a).map(p=>`<div>${btn('resetFilters('+p.id+')',photo(p,true),'tile')}${tab===2?'<footer>'+btn('edit('+p.id+')',icon('edit')+'Изменить')+round('removePet('+p.id+')','trash','Удалить')+'</footer>':''}</div>`).join('')+'</div>'
else html+=`<section class="form"><h2>${icon('user')}Личные данные</h2>${field('ФИО','Ковалёва Анна Сергеевна')}${field('Логин','anna_k')}${field('Телефон','+375 (__) ___-__-__','tel')}${field('Электронная почта','anna@example.com','email')}<div class="actions">${btn('password()','Изменить пароль','secondary')}${btn('demo()','Сохранить','primary')}</div></section>`
main.innerHTML=html
}
function resetFilters(id){kind=city=sex='';favorites=false;if(id!==undefined){index=id;go(0)}else{modal.close();render()}}
function show(title,body,action='demo()',label='Сохранить'){
modal.innerHTML='<h2>'+title+round('modal.close()','close','Закрыть')+'</h2>'+body+btn(action,label,'primary wide')
if(!modal.open)modal.showModal()
}
function filters(locationOnly=false){
show(locationOnly?'Город':'Фильтры',select('Город','city',['Все города','Минск','Брест','Гродно'],city)+(locationOnly?'':select('Вид питомца','kind',['Все','Собаки','Кошки'],kind)+select('Пол','sex',['Любой','Мальчик','Девочка'],sex)+btn('resetFilters()','Сбросить фильтры','secondary')),'applyFilters()','Применить')
}
function applyFilters(){
const value=id=>{let s=modal.querySelector('#'+id);return s.selectedIndex?s.value:''}
city=value('city')
if(modal.querySelector('#kind')){kind=value('kind');sex=value('sex')}
go(tab)
}
function edit(id){
let p=pets[id]
show(p?'Редактировать анкету':'Добавить питомца',`<label class="upload">${icon('camera')}${p?'Заменить':'Добавить'} фото<input type="file" accept="image/*"></label>
${field('Кличка',p?.name)}<div class="pair">${select('Вид','type',['Собака','Кошка'],p?.dog?'Собака':'Кошка')}${select('Пол','gender',['Мальчик','Девочка'],p&&gender(p))}</div>
${field('Порода',p?.breed)}<div class="pair">${field('Возраст',p?.age)}${field('Вес',p?.weight)}</div>${field('Город',p?.city)}${field('Характер',p?.traits.join(', '))}${field('Здоровье и уход',p?Array.from(new DOMParser().parseFromString(profile(p),'text/html').querySelectorAll('.care span'),s=>s.textContent).join(', '):'')}<label>О питомце<textarea>${p?.story||''}</textarea></label>`)
}
function removePet(id){show('Удалить анкету?','Питомец «'+pets[id].name+'» исчезнет из каталога.','demo()','Удалить')}
function password(){show('Изменить пароль','<p>Макет. Используйте вымышленные данные.</p>'+['Текущий пароль','Новый пароль','Повторите пароль'].map(v=>field(v,'','password')).join(''))}
function adopt(){show('Забрать домой','<p>Питомец — '+pets[index].name+'. Оставьте контакты для знакомства.</p>'+field('Ваше имя','Анна')+field('Телефон','','tel'),'demo()','Отправить заявку')}
function donate(){show('Пожертвовать','<p>На корм и уход за питомцем по имени '+pets[index].name+'</p>'+field('Сумма, BYN','15','number'),'demo()','Продолжить')}
function demo(){show('Демонстрационный режим','Данные не сохраняются. Заявки и платежи не отправляются.','modal.close()','Понятно')}
document.onkeydown=e=>{if(!tab&&!modal.open&&list().length&&['ArrowLeft','ArrowRight'].includes(e.key))step(e.key==='ArrowLeft'?-1:1)}
render()
