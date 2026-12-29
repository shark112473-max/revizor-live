
(() => {
'use strict'
const {entries,packTitles,deck}=ArenaData, site='https://shark112473-max.github.io/revizor-live/', $=q=>document.querySelector(q),app=$('#app'), find=id=>entries.find(g=>g.id===id), esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;'), seed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
let clean=new AbortController(),observer,timeout;
const r=window.RV={app,esc,$,seed,site,find,deck,get signal(){return clean.signal},clear,route,observe,showcase,links,copy,open,joinForm,notify,go,share};
function clear(){
 clean.abort();clean=new AbortController();observer?.disconnect();window.RVSfx?.stop();
 document.body.classList.remove('in-match','cinema');
}
function notify(msg){const n=$('#toast');n.textContent=msg;n.classList.add('show');clearTimeout(timeout);timeout=setTimeout(()=>n.classList.remove('show'),2600)}
async function copy(value){
 try{await navigator.clipboard.writeText(value);notify('Ссылка скопирована')}catch{prompt('Скопируй ссылку',value)}
}
const chain='<svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="m9 15 6-6m-5 0 3-3a4 4 0 0 1 6 6l-3 3m-2 0-3 3a4 4 0 0 1-6-6l3-3"/></svg>';
function share(url,name){return `<button class="rv-share" data-rvlink="${esc(url)}" title="Скопировать ссылку" aria-label="Скопировать ссылку — ${esc(name)}">${chain}</button>`}
function url(g,m=''){return site+'#play/'+g.id+(m?'/'+m:'')}
function go(hash){if(location.hash===hash){clear();route(...hash.slice(1).split('/'));observe()}else location.hash=hash}
function joinForm(){return `<form class="rv-join"><input type="text" aria-label="Код комнаты" autocomplete="off" inputmode="numeric" required minlength="7" maxlength="7" pattern="[0-9]{7}" placeholder="Код комнаты"><button class="btn small" type="submit">Войти</button></form>`}
document.addEventListener('submit',e=>{if(e.target.matches('.rv-join')){e.preventDefault();const v=e.target.querySelector('input').value.trim();if(/^\d{7}$/.test(v))go('#join/'+v)}})
document.addEventListener('click',e=>{
 if(e.target.closest('#rv-copyset'))return copy(entries.map(g=>g.title+' — '+url(g)).join('\n'));
 const b=e.target.closest('[data-rvlink],[data-clip]');if(!b)return;
 if(b.dataset.rvlink)return copy(b.dataset.rvlink);
 const v=b.parentElement.querySelector('video');v.dataset.manual=v.paused?'play':'stop';if(v.paused)v.play().catch(()=>{});else v.pause()
});
function observe(){
 observer?.disconnect();
 observer=new IntersectionObserver(es=>es.forEach(x=>{
 const v=x.target;
 if(x.isIntersecting&&v.dataset.manual!=='stop'&&(v.dataset.manual==='play'||!matchMedia('(prefers-reduced-motion: reduce)').matches)){
   v.muted=true;v.play().catch(()=>{})
 }else v.pause()
 }),{threshold:.12});
 document.querySelectorAll('video.rv-film').forEach(v=>{
 const label=()=>{const b=v.closest('.rv-trailer')?.querySelector('[data-clip]');if(!b)return;b.textContent=v.paused?'▶':'Ⅱ';b.setAttribute('aria-label',v.paused?'Смотреть тизер':'Приостановить тизер')};
 v.onplay=v.onpause=label;label();observer.observe(v)
 })
}
function film(g,href=''){return `<div class="rv-trailer">${href?`<a href="${href}" aria-label="Открыть ${g.title}">`:''}<video class="rv-film" width="640" height="360" poster="arc/${g.id}.webp" muted loop playsinline preload="none" src="arc/${g.id}.mp4" aria-label="${g.short}"></video>${href?'</a>':''}<button data-clip>▶</button></div>`}
function cards(list,m=''){return `<div class="rv-shelf">${list.map(g=>{
 const mode=g.quiz?'':m,ref='#play/'+g.id+(mode?'/'+mode:'');
 return `<article class="rv-tile rv-${g.id}">${film(g,ref)}<div class="rv-note"><div><a href="${ref}"><h3>${g.title}</h3></a>${share(url(g,mode),g.title)}</div><p>${g.short}</p><a class="rv-start" href="${ref}">${g.quiz?'Открыть квиз':m?'Создать игру':'Играть'} <span>→</span></a></div></article>`
}).join('')}</div>`}
function tabs(m){return `<div class="rv-tabs">${[['arcade','Все аркады'],['duo','Для двоих'],['group','Мини-группы']].map(([id,n])=>`<a href="#${id}" ${m===id?'aria-current="page"':''}>${n}</a>`).join('')}<a href="#quiz">Квизы</a></div>`}
function showcase(m=''){
 const list=entries.filter(g=>!g.quiz&&(m!=='group'||g.id!=='fleet'));
 return `<section class="rv-show ${m?'':'rv-home'}"><div class="rv-title"><h2>${m==='duo'?'Игры для двоих':m==='group'?'Игры для мини-групп':'Аркады'}</h2>${tabs(m||'arcade')}</div>${m?`<div class="rv-roomrow"><p>${m==='duo'?'Пригласи учителя или друга по ссылке. В морской бой можно играть и на одном экране.':m==='group'?'От 2 до 6 игроков. Выбери игру и отправь участникам ссылку или код.':'Выбери игру или войди в комнату по коду.'}</p>${joinForm()}</div>`:''}${cards(list,m==='arcade'?'':m)}</section>`
}
function links(){return `<details class="rv-list" open><summary>Аркады и живые викторины <span>11 игр</span></summary><div><button id="rv-copyset">Скопировать все аркады и квизы</button>${entries.map(g=>`<button data-rvlink="${url(g)}">${chain} ${g.title}</button>`).join('')}</div></details>`}
function quizHome(all=false){
 app.innerHTML=`<section class="rv-jumbo"><div><small>РЕВИЗОР &nbsp; / &nbsp; РУССКИЙ ЯЗЫК</small><h1>${all?'Аркады и квизы':'Квиз на весь класс'}</h1><p>${all?'Выбери игру или введи код, чтобы присоединиться к группе.':'Введи код учителя или выбери викторину и стань ведущим.'}</p>${joinForm()}</div></section><div class="rv-title"><h2>Живые викторины</h2><span>47 тем ЕГЭ</span></div>${cards(entries.filter(g=>g.quiz))}
 ${all?showcase():''}<div class="rv-how"><h2>Как провести викторину</h2><ol><li>Выберите формат и тему. Откройте комнату на общем экране.</li><li>Покажите QR-код или отправьте ссылку. Ученики отвечают со своих устройств.</li><li>Начните раунд. Обсудите правильный ответ и разбор перед следующим вопросом.</li></ol></div>`;
}
function open(g,mode='',pack='mix'){
 const isFleet=g.id==='fleet',opts=g.quiz?[['host','Ведущий'],...(g.id==='team'?[]:[['practice','Тренировка']])]:[['solo','Один'],['duo','Вдвоём'],isFleet?['local','Один экран']:['group','В группе']];
 if(!opts.some(o=>o[0]===mode))mode=opts[0][0];
 const packs={...packTitles};if((g.quiz&&g.id!=='quick')||isFleet)for(const t of topics)packs[t.id]=`№ ${t.n} · ${t.title}`;
 if(!Object.hasOwn(packs,pack))pack='mix';
 app.innerHTML=`<div class="rv-crumb"><a href="${g.quiz?'#quiz':mode==='group'?'#group':mode==='duo'?'#duo':'#arcade'}">← ${g.quiz?'К викторинам':'К аркадам'}</a><div id="rv-share"></div></div>
 <section class="rv-intro"><div>${film(g)}<p class="rv-instruct">${g.help}</p></div><div class="rv-config"><h1>${g.title}</h1><div class="rv-select">${opts.map(([k,name])=>`<button data-m="${k}">${name}</button>`).join('')}</div>
 <label>Задания<select id="rv-pack">${Object.entries(packs).map(([k,n])=>`<option value="${k}">${esc(n)}</option>`).join('')}</select></label><p id="rv-modeinfo"></p><button id="rv-begin" class="btn">Начать</button></div></section>
 <div class="rv-roomrow"><strong>Есть приглашение?</strong>${joinForm()}</div>`;
 const sel=$('#rv-pack'),b=$('#rv-begin');sel.value=pack;
 function update(){
   const local=['solo','local','practice'].includes(mode);
   document.querySelectorAll('[data-m]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.m===mode));
   $('#rv-modeinfo').textContent=({solo:isFleet?'Сражение с компьютером.':'10 раундов. Стрелки или WASD, пробел для действия. На телефоне нажимай на экран.',duo:'Два устройства. Один игрок создаёт комнату и отправляет второму приглашение.',group:'От 2 до 6 участников на разных устройствах. У всех одинаковые вопросы.',local:'Передавайте устройство по очереди. Флот соперника скрыт.',host:`Ведущий и ${g.id==='team'?'2–12':'1–12'} участников. Код и QR появятся после создания комнаты.`,practice:'Тренировка на одном устройстве. Отвечай на вопросы и следи за счётом.'})[mode];
   b.textContent=local?'Начать игру':'Создать комнату';
   $('#rv-share').innerHTML=share(url(g,mode)+'/'+sel.value,g.title);
   if(location.hash.startsWith('#play/'))history.replaceState(null,'','#play/'+g.id+'/'+mode+'/'+sel.value)
 }
 document.querySelectorAll('[data-m]').forEach(e=>e.onclick=()=>{mode=e.dataset.m;update()});sel.onchange=update;update();
 b.onclick=()=>{r.start({id:g.id,mode,pack:sel.value,seed:seed()})}
}
function route(page,id,m,pack=location.hash.split('/')[3]){
 const g=page==='play'?find(id):null;
 const isShelf=['arcade','duo','group'].includes(page);
 if(page==='join'&&/^\d{7}$/.test(id))r.join(id,m==='legacy');
 else if(g)open(g,m,pack);
 else if(isShelf)app.innerHTML=showcase(page);
 else if(page==='links')app.innerHTML='<div class="rv-title"><h1>Ссылки на игры</h1></div>'+links();
 else quizHome(page!=='quiz');
 document.title=(g?.title|| (page==='quiz'?'Квизы ЕГЭ':isShelf?'Аркады ЕГЭ':page==='links'?'Ссылки на игры':'Аркады и квизы ЕГЭ'))+' · Ревизор Live';
 const active=g?(g.quiz?'quiz':'arcade'):isShelf?'arcade':page;
 document.querySelectorAll('.rv-main a').forEach(a=>{if(a.hash==='#'+active)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')});
 scrollTo(0,0);
}
{
 const bg=$('#track'),b=$('#music');bg.volume=.24;
 b.onclick=()=>bg.paused?bg.play().catch(()=>notify('Не удалось включить музыку')):bg.pause();
 bg.onplay=bg.onpause=()=>{b.setAttribute('aria-checked',!bg.paused);document.body.classList.toggle('music-on',!bg.paused)};
 const render=()=>{clear();route(...location.hash.slice(1).split('/'));observe()};addEventListener('hashchange',render);addEventListener('DOMContentLoaded',render)
}
})();

