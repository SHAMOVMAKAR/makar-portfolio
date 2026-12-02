const $=id=>document.getElementById(id);
const programs=[
 {file:'research.py',kicker:'ИИ-агент / поиск товаров',title:'Разведка рынка',intro:'Агент изучает новинки и готовит для продавца отчёт о товарах, которые стоит рассмотреть для ассортимента.',
 lines:['новинки = агент.найти("рабочий стол")','группы = новинки.сгруппировать()','отчёт = агент.сравнить(группы)'],
 steps:['Сбор новинок','Группировка по задаче','Сборка отчёта'],
 findings:['Отбираем новые товары для рабочего стола.','Связываем лотки, держатели и подставки с задачами покупателей.','Сравнить спрос и конкуренцию в группе держателей кабеля.']},
 {file:'diagnostics.py',kicker:'ASA / аналитика продаж',title:'Где теряем продажи?',intro:'В ASA я свёл данные о продажах и рекламе. При стабильной доле рекламных расходов проверяем, что ограничивает продажи.',
 lines:['срез = asa.свести(продажи, реклама)','срез.добавить(остатки)','проверить("товар закончился")'],
 steps:['Сведение данных','Проверка запасов','Гипотеза и действие'],
 findings:['Доля рекламных расходов стабильна.','Продажи снижаются вместе с доступным остатком.','Проверить наличие товара по складам и скорректировать поставку.']},
 {lines:['срез = asa.свести(продажи, реклама)','срез.добавить(просмотры, заказы)','проверить("визуал карточки")'],
 steps:['Сведение данных','Проверка конверсии','Гипотеза и действие'],
 findings:['Доля рекламных расходов стабильна.','Запас достаточен, но посетители реже делают заказ.','Проверить главное фото в эксперименте и сравнить конверсию.']}
];
export class MonitorProgram{
 constructor(){
 this.hyp=0;$('replay').onclick=()=>this.start(this.mode,this.hyp);
 const choose=e=>{const b=e.target.closest('[data-hyp]');if(b)this.start(1,+b.dataset.hyp)};
 $('results').addEventListener('click',choose);$('asa').addEventListener('click',choose);this.start(0)
 }
 start(mode,hyp=0){
 this.mode=mode;this.hyp=hyp;this.age=0;this.last=-1;this.typed=-1;
 const cfg=programs[mode];this.script=mode&&hyp?programs[2]:cfg;
 $('filename').textContent=cfg.file;$('case-kicker').textContent=cfg.kicker;$('case-title').textContent=cfg.title;$('case-intro').textContent=cfg.intro;
 $('code').replaceChildren();this.lines=this.script.lines.map((s,i)=>{const line=document.createElement('div'),num=document.createElement('small'),ink=document.createElement('span');num.textContent=String(i+1).padStart(2,'0');line.append(num,ink);$('code').append(line);return ink});
 this.tick(0,true)
 }
 tick(dt,motion){this.age=motion?Math.min(14,this.age+dt):14;
 const step=Math.min(2,Math.floor(this.age/3.2)),count=Math.min(this.script.lines[step].length,Math.floor((this.age-step*3.2)*18));
 if(step!==this.last||count!==this.typed){this.lines.forEach((el,i)=>{el.textContent=i<step?this.script.lines[i]:i===step?this.script.lines[i].slice(0,count):'';el.classList.toggle('cursor',motion&&i===step&&this.age<9)});this.typed=count}
 if(step!==this.last){this.draw(step);this.last=step}
 }
 draw(step){
 const target=$('results'),s=this.script,visual=this.hyp===1;
 const finding='<div class="finding"><small>'+s.steps[step]+'</small><p>'+s.findings[step]+'</p></div>';
 if(this.mode){
 const hyp='<div class="hyp"><button data-hyp="0" aria-pressed="'+!visual+'">Остатки</button><button data-hyp="1" aria-pressed="'+visual+'">Визуал карточки</button></div>';
 const vals=visual?[['ДРР','10% → 10%'],['В заказ','4% → 2%']]:[['ДРР','10% → 10%'],['Остаток','40 → 0 шт.']];
 target.innerHTML='<div class="chip"><small>Учебный пример</small>'+vals.map(v=>'<div class="measure"><span>'+v[0]+'</span><b>'+v[1]+'</b></div>').join('')+'</div>'+finding+hyp;
 $('mobile-hyp').innerHTML=hyp;$('mobile-finding').textContent=s.findings[step];$('program-status').textContent='ASA   /   продажи · реклама · остатки';
 }else{target.innerHTML='<div class="chip"><small>Время исследования</small><strong>20–30 <em>мин</em></strong><span>От 10 ч вручную, по моей оценке</span></div>'+finding;
 $('program-status').textContent='Отбор новинок   /   группировка   /   отчёт'}
 }
}
