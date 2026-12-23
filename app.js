// Исходные данные из задания. Все остальные цифры считаются из них.
const MONTHS=[{n:'Июнь',warm:92,hot:9},{n:'Июль',warm:127,hot:14},{n:'Август',warm:176,hot:18}];
const EVENING=.64, HOURS=48, SHIFT=7, BASE=176;           // 48 часов работы соответствуют потоку августа
const FUNNEL={
  warm:{h:'Из 100 тёплых контактов полностью платят 7',rows:[100,64,18,7],per:176,rate:.18},
  hot:{h:'Горячая заявка доходит до полной оплаты в 6 раз чаще',rows:[100,82,61,43],per:18,rate:.61}
};
const STEPS=['Обратились','Начали диалог','Оформили заказ или внесли деньги','Полностью оплатили за 14 дней'];
const $=id=>document.getElementById(id);
const f1=x=>x.toLocaleString('ru-RU',{maximumFractionDigits:1});
const plural=(n,a,b,c)=>{const d=n%10,h=n%100;return d===1&&h!==11?a:d>1&&d<5&&(h<12||h>14)?b:c};
const press=(box,key,val)=>[...box.children].forEach(b=>b.setAttribute('aria-pressed',b.dataset[key]===String(val)));

// Точки суток: 113 из 176 в вечернем окне
(()=>{let s=7;const rnd=()=>(s=(s*16807)%2147483647)/2147483647;
const inWin=Math.round(BASE*EVENING);let h='';
for(let i=0;i<BASE;i++){let t;if(i<inWin)t=18.55+3.9*(i+rnd())/inWin;else{const r=rnd();t=r<.85?8+10.3*rnd():r<.95?22.6+1.3*rnd():.3+7*rnd()}
h+=`<i class="${i<inWin?'e':''}" style="left:${(t/24*100).toFixed(2)}%;top:${(6+rnd()*88).toFixed(1)}%"></i>`}
$('dots').innerHTML=h})();

// Период
let month=2;
$('bars').innerHTML=[...MONTHS.map((m,i)=>({l:m.n,v:m.warm,i})),{l:'Запуск',v:420},{l:'Пик',v:690}]
 .map(b=>`<${b.i==null?'div':'button type="button"'} class="bar${b.i==null?' launch':''}"${b.i==null?'':` data-m="${b.i}"`}><b>${b.v}</b><i style="height:${b.v/690*100}%"></i><span>${b.l}</span></${b.i==null?'div':'button'}>`).join('');
function setMonth(i){month=i;const m=MONTHS[i],p=MONTHS[i-1],need=HOURS*m.warm/BASE;
  press($('period'),'m',i);
  document.querySelectorAll('#bars [data-m]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===String(i)));
  $('k1').textContent=m.warm;$('k2').textContent=m.hot;
  $('k1n').textContent=p?`+${Math.round((m.warm/p.warm-1)*100)}% к прошлому месяцу`:'начало наблюдений';
  $('k2n').textContent=`одна на ${f1(m.warm/m.hot)} контакта`;
  $('k3').textContent=Math.round(m.warm*EVENING);
  $('k4').textContent=Math.ceil(need/SHIFT);
  $('k4n').textContent=i===2?'48 часов работы в день':`около ${Math.round(need)} ч, оценка по потоку`}
[$('period'),$('bars')].forEach(x=>x.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(b)setMonth(+b.dataset.m)}));

// Воронка
$('fun').innerHTML=STEPS.map((s,i)=>`<div class="step"><div class="bar2"><i></i></div><b></b><span>${s}</span><small></small></div>`).join('');
function setFunnel(k){const f=FUNNEL[k];press($('ftype'),'f',k);$('fh').textContent=f.h;$('fun').dataset.k=k;
  [...$('fun').children].forEach((el,i)=>{const v=f.rows[i];el.querySelector('i').style.width=v+'%';el.querySelector('b').textContent=v;
    el.querySelector('small').textContent=i?`дошли ${Math.round(v/f.rows[i-1]*100)}% с прошлого шага`:'за точку отсчёта взято 100'});
  const orders=Math.round(f.per*f.rate);
  $('fnote').textContent=k==='warm'?`При потоке августа это около ${orders} заказов в день. Больше всего людей теряется после начала диалога: до заказа доходит 18 из 64.`
   :`При потоке августа это около ${orders} заказов в день. Поэтому горячие заявки первыми передаём своей вечерней смене.`}
$('ftype').addEventListener('click',e=>{const b=e.target.closest('[data-f]');if(b)setFunnel(b.dataset.f)});

// Сценарий смены
let day=176;const R=$('n');
function sim(){const n=+R.value,need=HOURS*day/BASE,load=need/n,pct=load/SHIFT,min=Math.ceil(need/SHIFT-1e-9);
  const st=pct>1?'bad':pct>=.85?'ok':'free';
  $('nout').textContent=n;$('res').dataset.s=st;press($('day'),'d',day);
  R.style.setProperty('--p',(n-R.min)/(R.max-R.min)*100+'%');R.setAttribute('aria-valuetext',`${n} ${plural(n,'менеджер','менеджера','менеджеров')}`);
  $('minus').disabled=n<=+R.min;$('plus').disabled=n>=+R.max;
  $('st').textContent={bad:'Дефицит',ok:'Баланс',free:'Резерв'}[st];
  $('stt').textContent=st==='bad'?`не хватает ${min-n} ${plural(min-n,'человека','человек','человек')}, нужно ${min}`:st==='ok'?'команда успевает, запас небольшой':`свободно ${f1(n*SHIFT-need)} ч в день`;
  $('r1').textContent=f1(load);$('r2').textContent=Math.round(day/n);$('r3').textContent=Math.round(pct*100)+'%';
  const lost=Math.max(0,Math.round(day*(1-1/pct)));
  $('r4t').textContent='контактов не успеют обработать';$('r4').textContent=lost;
  $('people').innerHTML=Array.from({length:Math.max(n,min)},(_,i)=>`<i class="${i<n?'':'miss'}"><u style="height:${i<n?Math.min(1,pct)*100:0}%"></u></i>`).join('')}
R.value=7;R.addEventListener('input',sim);
$('minus').onclick=()=>{R.value=+R.value-1;sim()};$('plus').onclick=()=>{R.value=+R.value+1;sim()};
$('day').addEventListener('click',e=>{const b=e.target.closest('[data-d]');if(b){day=+b.dataset.d;sim()}});

// Скорость ответа: 100 обращений
$('cells').innerHTML=Array.from({length:100},(_,i)=>`<i class="${i<6?'c1':i<34?'c2':'c3'}"></i>`).join('');

// Рекомендация
const D=$('rec');
document.querySelectorAll('[data-rec]').forEach(b=>b.addEventListener('click',()=>D.showModal()));
D.addEventListener('click',e=>{if(e.target===D||e.target.closest('[data-close]'))D.close()});

setMonth(2);setFunnel('warm');sim();
