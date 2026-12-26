// приложение: полный экран, установка, офлайн
cv.oncontextmenu=e=>e.preventDefault();
const fsb=$('#fs');fsb.innerHTML=IC.fs;setBtn($('#rs'),[['ic',IC.reset],['tx',' Сброс']],'Сброс камеры и времени');plBtn();
const inApp=!!(window.matchMedia&&(matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches));
if(document.fullscreenEnabled&&!inApp)fsb.hidden=false;
fsb.onclick=()=>{if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{})};
document.addEventListener('fullscreenchange',()=>{const on=!!document.fullscreenElement;fsb.innerHTML=on?IC.fsx:IC.fs;fsb.title=on?'Выйти из полного экрана':'На весь экран';fsb.setAttribute('aria-label',fsb.title)});
let dip=null;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;$('#ins').hidden=false});
addEventListener('appinstalled',()=>{dip=null;$('#ins').hidden=true;ensurePersist()});
$('#ins').onclick=async()=>{if(!dip)return;dip.prompt();try{await dip.userChoice}catch(e){}dip=null;$('#ins').hidden=true};
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js').catch(()=>{});
// уведомление о новой версии: новый service worker взял управление уже открытой страницей
{const had=!!(navigator.serviceWorker&&navigator.serviceWorker.controller);
 if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)$('#upd').hidden=false});
 $('#updb').onclick=()=>location.reload();$('#updx').onclick=()=>{$('#upd').hidden=true}}
