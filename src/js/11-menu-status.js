// строка состояния: клик/Enter разворачивает полный текст
logEl.onclick=()=>{logEl.classList.toggle('open');fitPanel()};
logEl.onkeydown=e=>{if(e.key=='Enter'||e.key==' '){e.preventDefault();logEl.classList.toggle('open')}};
// меню «⋯»
const mm=$('#mm'),mn=$('#mn');
function closeMenu(){mm.hidden=true;mn.setAttribute('aria-expanded','false')}
mn.onclick=e=>{e.stopPropagation();if(!mm.hidden){closeMenu();return}
 const r=mn.getBoundingClientRect();mm.hidden=false;mm.style.top=(r.bottom+4)+'px';mm.style.right=Math.max(8,innerWidth-r.right)+'px';
 mm.style.maxHeight=Math.max(120,innerHeight-r.bottom-12)+'px';mn.setAttribute('aria-expanded','true');$('#lang').focus()};
mm.addEventListener('click',e=>{if(e.target.closest('button')&&!e.target.closest('[data-keep]'))closeMenu()});
mm.addEventListener('change',e=>{if(e.target.id=='lang'||e.target.id=='lib')closeMenu()});
document.addEventListener('click',e=>{if(!mm.hidden&&!mm.contains(e.target))closeMenu()});
document.addEventListener('keydown',e=>{if(e.key=='Escape'&&!mm.hidden){closeMenu();mn.focus()}});
// режим «без рамок» и показ времени/FPS
function applyNf(on){$('#pn').classList.toggle('nf',on);setTimeout(fitPanel,0);$('#nfb').textContent='Окно без рамок: '+(on?'вкл':'выкл');S.set('nf',on)}
function applyHud(on){document.documentElement.classList.toggle('hud',on);$('#hud').classList.toggle('off',!on);$('#hdb').textContent='Время и FPS: '+(on?'вкл':'выкл');S.set('hud',on)}
$('#nfb').onclick=()=>applyNf(!$('#pn').classList.contains('nf'));
$('#hdb').onclick=()=>applyHud($('#hud').classList.contains('off'));
{const hd=document.querySelector('header'),setHb=()=>document.documentElement.style.setProperty('--hb',Math.round(hd.getBoundingClientRect().bottom)+'px');
 setHb();if(window.ResizeObserver)new ResizeObserver(setHb).observe(hd);addEventListener('resize',setHb)}
