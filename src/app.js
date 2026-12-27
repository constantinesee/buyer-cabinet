(()=>{
const C=JSON.parse(document.getElementById('content').textContent),$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const store={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
// Аналитика: события уходят в dataLayer (GTM) и в Яндекс Метрику, если задан window.YM_ID
const track=(event,data={})=>{(window.dataLayer=window.dataLayer||[]).push({event,...data});if(window.ym&&window.YM_ID)ym(YM_ID,'reachGoal',event,data)};
// UTM: запоминаем первое касание
const q=new URLSearchParams(location.search),utm={};for(const[k,v]of q)if(/^(utm_\w+|yclid|gclid)$/.test(k))utm[k]=v.slice(0,200);
if(Object.keys(utm).length&&!store.get('utm'))store.set('utm',{...utm,page:location.pathname,date:new Date().toISOString()});
const saved=()=>store.get('utm')||utm;
// меню
const nav=$('#menu'),bg=$('.burger'),menu=o=>{nav.classList.toggle('open',o);bg.setAttribute('aria-expanded',o);bg.textContent=o?'Закрыть':'Меню'};
bg.onclick=()=>menu(!nav.classList.contains('open'));nav.onclick=e=>e.target.closest('a')&&menu(false);addEventListener('keydown',e=>e.key==='Escape'&&menu(false));
$$('[data-cta]').forEach(a=>a.addEventListener('click',()=>track('cta_click',{place:a.dataset.cta})));
// видео
const v=$('video'),pb=$('.pause');let stop=matchMedia('(prefers-reduced-motion:reduce)').matches;const lab=()=>pb.textContent=stop?'Включить видео':'Остановить видео';lab();
new IntersectionObserver(([e])=>{e.isIntersecting&&!stop?v.play().catch(()=>{}):v.pause()},{threshold:.15}).observe(v);
pb.onclick=()=>{stop=!stop;stop?v.pause():v.play();lab()};
// участники
const seats=$$('.seats button'),card=$('.card');let cur=0;const at=p=>p.split('.').reduce((o,k)=>o[k],C);
const show=(i,scroll)=>{cur=(i+seats.length)%seats.length;const b=seats[cur],d=at(b.dataset.p);seats.forEach(x=>x.setAttribute('aria-pressed',x===b));$('h3',card).textContent=d[0];const dd=$$('dd',card);dd[0].textContent=d[1];dd[1].textContent=d[2];
 if(scroll){const s=$('.mem-s');s.scrollTo({left:b.offsetLeft-s.clientWidth/2,behavior:'smooth'})}};
seats.forEach((b,i)=>b.onclick=()=>{show(i,true);track('member_view',{seat:i+1})});$$('.nav button').forEach(b=>b.onclick=()=>show(cur+ +b.dataset.d,true));show(1);
// форма
const form=$('form'),chair=$('.t-form .chair'),need=['name','contact','company','role','city','goal'],t0=Date.now();let started=false;
const ok={contact:x=>/^\S+@\S+\.\S{2,}$/.test(x)||/^@?[a-z]\w{4,}$/i.test(x)||x.replace(/\D/g,'').length>=10};
const good=k=>{const x=form[k].value.trim();return x.length>1&&(!ok[k]||ok[k](x))};
const msg={name:'Напишите имя, чтобы мы знали, как обращаться',contact:'Укажите телефон, почту или @ник в Telegram',company:'Укажите компанию или «частный инвестор»',role:'Выберите роль',city:'Укажите город',goal:'Напишите хотя бы одно предложение'};
const move=()=>chair.style.setProperty('--out',1-.8*need.filter(good).length/need.length);
const mark=(el,t)=>{const l=el.closest('label');l.classList.toggle('bad',!!t);$('.err',l).textContent=t||'';el.setAttribute('aria-invalid',!!t)};
form.addEventListener('input',e=>{if(!started){started=true;track('form_start')}move();const k=e.target.name;if(e.target.closest('.bad')&&(k==='consent'?e.target.checked:good(k)))mark(e.target)});
form.addEventListener('submit',async e=>{e.preventDefault();let first;for(const k of need){const g=good(k);mark(form[k],g?'':msg[k]);if(!g)first??=form[k]}
 const c=form.consent;mark(c,c.checked?'':'Без согласия мы не сможем ответить');if(!c.checked)first??=c;if(first){first.focus();track('form_error',{field:first.name});return}
 const b=$('[type=submit]',form);b.disabled=true;b.textContent='Отправляем';$('.fail').textContent='';
 const body={...Object.fromEntries(need.map(k=>[k,form[k].value.trim()])),consent:true,website:form.website.value,elapsed:Date.now()-t0,utm:saved()};
 try{const r=await fetch('api/lead',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body)});if(!r.ok)throw await r.json().catch(()=>({}));
  const j=await r.json();chair.style.setProperty('--out',0);track('form_success',{role:body.role});form.hidden=true;form.style.display='none';const d=$('.done');$('.demo',d).hidden=!j.demo;d.hidden=false;$('.apply-h').style.visibility='hidden';$('#zayavka').scrollIntoView();d.focus({preventScroll:true})}
 catch(x){$('.fail').textContent=x.error||'Заявка не ушла: нет связи с сервером. Проверьте интернет и нажмите кнопку ещё раз, ответы сохранены.';track('form_fail');b.disabled=false;b.textContent=C.cta}});
// правка текстов прямо на странице: добавьте к адресу ?edit
if(q.has('edit')){document.body.classList.add('edit');$$('details').forEach(d=>d.open=true);$$('[data-k]').forEach(el=>{el.contentEditable='plaintext-only';el.addEventListener('click',e=>e.preventDefault());el.addEventListener('input',()=>{const p=el.dataset.k.split('.'),l=p.pop();p.reduce((o,k)=>o[k],C)[l]=el.textContent.replace(/\u00a0/g,' ').trim()})});
 const bar=document.createElement('div');bar.className='bar';bar.innerHTML='<span>Нажмите на текст и правьте</span><button class="btn small">Скачать правки</button>';$('button',bar).onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(C,null,1)],{type:'application/json'}));a.download='content.json';a.click()};document.body.append(bar)}
})();
