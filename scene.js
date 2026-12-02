import {Workspace} from './space.js';
import {MonitorProgram} from './report.js';
const $=id=>document.getElementById(id);
const chapters=[...document.querySelectorAll('.chapter')];
const times=['09:00','11:30','14:10','16:45','19:20'];
document.querySelectorAll('#paper a').forEach(link=>{
 const action=link.cloneNode(true);action.className='';
 if(link.href.startsWith('tel:'))action.setAttribute('aria-label','Телефон и MAX '+link.textContent);
 $('contact-actions').append(action)
});
const copy=[
 'Агент изучает товарные новинки и готовит отчёт за 20–30 минут. Раньше аналогичное исследование вручную занимало от 10 часов, по моей оценке.',
 'В ASA я свёл данные о продажах и рекламе. Команда проверяла гипотезы о запасах и визуале карточки и выбирала, что изменить.',
 'Репрайсер автоматически рассчитывает и обновляет цены. Продавцу больше не нужно прогонять тысячи SKU через Excel и вручную загружать результат в личный кабинет.',
 'ИИ-агент отвечает на отзывы и вопросы покупателей. До запуска сервиса продавцы писали ответы вручную или подбирали шаблон.'
];
const pref=matchMedia('(prefers-reduced-motion: reduce)');
let motion=!pref.matches,world=null,progress=0,chapter=-1,service=0,prevTime=0,elapsed=0,frame=0,lastPaint=-1,forcePaint=true;
const report=new MonitorProgram();
try{world=new Workspace($('world'))}catch(error){
 console.error('Создание 3D-кабинета:',error);document.body.classList.add('flat');
 $('agent').after($('monitor'));$('contact').after($('paper'));$('contact').insertAdjacentHTML('beforeend','<img src="makar.jpg" width="100" alt="Макар Шамов">');
 $('asa').insertAdjacentHTML('beforeend','<button id="fallback-asa">Открыть ASA на мониторе</button>');$('fallback-asa').onclick=()=>{report.start(1);$('monitor').scrollIntoView()}
}
function selectService(index){service=index;document.querySelectorAll('[data-service]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===index)));$('service-copy').textContent=copy[index];forcePaint=true}
document.querySelectorAll('[data-service]').forEach(el=>el.onclick=()=>selectService(+el.dataset.service));selectService(0);
function switchChapter(index){if(index===chapter)return;chapter=index;
 chapters.forEach((s,i)=>{s.classList.toggle('active',i===index);s.inert=!!world&&i!==index;if(i!==index)s.querySelector('details')?.removeAttribute('open')});
 $('clock').textContent=times[index];$('next').href='#'+chapters[(index+1)%5].id;$('next').textContent=index===4?'↑':'↓';
 $('next').setAttribute('aria-label',index===4?'Вернуться к началу':'Следующая глава');
 if(index<=2&&world)report.start(index===2?1:0,index===2?report.hyp:0)
}
const span=()=>Math.max(1,document.documentElement.scrollHeight-innerHeight);
let travel=null;
function go(id,instant=false){const i=chapters.findIndex(c=>c.id===id);if(i<0)return;
 if(!world){switchChapter(i);if(i===1||i===2)report.start(i-1);chapters[i].scrollIntoView();return}
 travel=null;
 if(instant||!motion){scrollTo({top:span()*i/4,behavior:'instant'});progress=i}
 else{const start=scrollY/span();travel={start,end:i/4,time:performance.now(),duration:1250+Math.abs(i/4-start)*2600}}
 forcePaint=true
}
for(const event of ['wheel','touchstart','pointerdown','keydown'])addEventListener(event,()=>travel=null,{passive:true});
function navigate(hash){if(location.hash!==hash)history.pushState(null,'',hash);go(hash.slice(1))}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();navigate(a.getAttribute('href'))});
addEventListener('popstate',()=>go(location.hash.slice(1)||'top'));
function setMotion(value){motion=value;$('motion').setAttribute('aria-pressed',String(motion));$('motion').textContent=motion?'Ⅱ':'▶';$('motion').title=motion?'Уменьшить движение':'Включить движение';forcePaint=true}
$('motion').onclick=()=>setMotion(!motion);pref.addEventListener('change',()=>setMotion(!pref.matches));setMotion(motion);
function draw(now){frame=requestAnimationFrame(draw);const dt=prevTime?Math.min(.08,(now-prevTime)/1000):0;prevTime=now;elapsed+=dt;
 if(!world){report.tick(dt,motion);return}
 if(travel){const f=Math.min(1,(now-travel.time)/travel.duration),ease=f*f*(3-2*f);
 scrollTo({top:(travel.start+(travel.end-travel.start)*ease)*span(),behavior:'instant'});if(f===1)travel=null}
 const target=4*scrollY/span(),delta=(target-progress)*(1-Math.exp(-dt*6.4));
 progress+=motion?Math.max(-dt*1.25,Math.min(dt*1.25,delta)):target-progress;
 if(Math.abs(progress-target)<.0008)progress=target;
 const n=progress<.67?0:progress<1.53?1:progress<2.77?2:progress<3.56?3:4;switchChapter(n);
 report.tick(n<=2?dt:0,motion);
 if(world.texturesReady){forcePaint=true;world.texturesReady=false}
 if(!forcePaint&&!motion&&progress===lastPaint)return;
 // At rest outside the hardware close-up, the camera and shadows remain stationary.
 if(!forcePaint&&progress===lastPaint&&now-lastRenderTime<(progress>3.62?90:30))return;
 const shade=Math.max(0,1-progress/.65);document.querySelector('.stage').style.setProperty('--shade',shade);
 $('top').style.opacity=String(Math.max(0,1-progress/.64));
 $('services').style.opacity=String(Math.min(1,Math.max(0,(progress-2.77)/.16),Math.max(0,(3.56-progress)/.23)));
 world.render(progress,elapsed,Math.min(.15,(now-lastRenderTime)/1000),motion,service,report);lastPaint=progress;lastRenderTime=now;forcePaint=false
}
let lastRenderTime=0;
addEventListener('resize',()=>{world?.resize();forcePaint=true});
addEventListener('keydown',e=>{if(e.altKey||e.ctrlKey||e.metaKey||e.target.matches('button,a,summary,input,textarea'))return;
 const inc=(e.key==='ArrowRight')?1:e.key==='ArrowLeft'?-1:0;if(inc){e.preventDefault();navigate('#'+chapters[Math.max(0,Math.min(chapters.length-1,chapter+inc))].id)}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame)}else{prevTime=0;forcePaint=true;cancelAnimationFrame(frame);frame=requestAnimationFrame(draw)}});
switchChapter(0);history.scrollRestoration='manual';go(location.hash.slice(1)||'top',true);frame=requestAnimationFrame(draw);

