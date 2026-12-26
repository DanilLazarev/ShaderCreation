// панель: вкладки, скрытие, прозрачность, высота
const pn=$('#pn'),root=document.documentElement;
function showPanel(v){pn.classList.toggle('hid',!v);const t=v?'Скрыть панель':'Показать панель';setBtn($('#tg'),[['ic',v?IC.eyeoff:IC.eye]],t);$('#tg').title=t;$('#tg').classList.toggle('p',!v)}
$('#tg').onclick=()=>showPanel(pn.classList.contains('hid'));
function setTr(v){root.style.setProperty('--op',(1-v).toFixed(2));$('#opc').value=v;pn.classList.toggle('hi',v>.5);$('#trh').hidden=!(v>.5);document.querySelector('#mm .lt').textContent='Прозрачность '+Math.round(v*100)+'%';S.set('tr',v)}
$('#opc').oninput=e=>setTr(+e.target.value);setTr(Math.min(.8,Math.max(0,+S.get('tr',0.2)||0)));
// размер текста: щипок двумя пальцами, Ctrl + колесо, кнопки A− / A+ в меню
let efs=Math.max(9,Math.min(30,+S.get('efs',13)||13));
function setFs(v,save){const old=efs;efs=Math.max(9,Math.min(30,Math.round(v*10)/10));root.style.setProperty('--efs',efs+'px');
 const k=efs/old;ed.scrollTop=ed.scrollTop*k;ed.scrollLeft=ed.scrollLeft*k;hlEl.scrollTop=ed.scrollTop;hlEl.scrollLeft=ed.scrollLeft;
 $('#fsl').textContent='Размер текста: '+Math.round(efs);fitPanel();if(save)S.set('efs',efs)}
{const ew=document.querySelector('.ew');let pc=null;const dist=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
 ew.addEventListener('touchstart',e=>{if(e.touches.length==2){pc={d:dist(e.touches)||1,fs:efs};e.preventDefault()}},{passive:false});
 ew.addEventListener('touchmove',e=>{if(pc&&e.touches.length==2){e.preventDefault();setFs(pc.fs*dist(e.touches)/pc.d)}},{passive:false});
 const end=e=>{if(pc&&e.touches.length<2){pc=null;S.set('efs',efs)}};ew.addEventListener('touchend',end);ew.addEventListener('touchcancel',end);
 ew.addEventListener('wheel',e=>{if(e.ctrlKey){e.preventDefault();setFs(efs*Math.exp(-e.deltaY*.0015),true)}},{passive:false})}
$('#fsm').onclick=()=>setFs(efs-1,true);$('#fsp').onclick=()=>setFs(efs+1,true);
// прокручиваемые таблицы в справке доступны с клавиатуры
document.querySelectorAll('.tw').forEach((e,i)=>{let h=e.previousElementSibling;while(h&&h.tagName!='H3')h=h.previousElementSibling;e.tabIndex=0;e.setAttribute('role','region');e.setAttribute('aria-label',(h?h.textContent:'Таблица '+(i+1))+': таблица, прокручивается по горизонтали')});
document.querySelectorAll('.sn pre').forEach((e,i)=>{e.tabIndex=0;e.setAttribute('role','region');e.setAttribute('aria-label','Пример кода '+(i+1))});
// диалоги «Текстуры» и «Рендер»
document.querySelectorAll('dialog.dlg').forEach(d=>{d.querySelector('.dx').onclick=()=>d.close();d.onclick=e=>{if(e.target==d)d.close()}});
$('#otx').onclick=()=>$('#dt').showModal();
$('#orn').onclick=()=>{estimate();$('#dr').showModal()};
