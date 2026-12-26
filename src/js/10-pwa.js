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
if('serviceWorker' in navigator&&/^https?:$/.test(location.protocol))navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).catch(()=>{});
// уведомление о новой версии: новый service worker взял управление уже открытой страницей
{const had=!!(navigator.serviceWorker&&navigator.serviceWorker.controller);
 if(navigator.serviceWorker)navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had)$('#upd').hidden=false});
 $('#updb').onclick=()=>location.reload();$('#updx').onclick=()=>{$('#upd').hidden=true}}

// Проверяем документ с сервера без подстановки офлайн-копии.
{
 const check=$('#checkUpdate'),status=$('#updateStatus');
 function report(text){
   status.textContent=text;
   if(!$('#mm').hidden)status.scrollIntoView({block:'nearest'});
 }
 check.onclick=async()=>{
   if(!/^https?:$/.test(location.protocol)){report('Для проверки откройте приложение на сайте.');return}
   check.disabled=true;
   report('Проверяем обновления…');
   const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),12000);
   try{
     if(!navigator.onLine){report('Нет подключения к интернету.');return}
     const response=await fetch('index.html',{cache:'no-store',signal:abort.signal});
     if(!response.ok)throw Error();
     const match=(await response.text()).match(/id="appVersion">(\d+\.\d+\.\d+)</);
     if(!match)throw Error();
     const current=$('#appVersion').textContent.split('.').map(Number);
     const delta=match[1].split('.').map((v,i)=>Number(v)-current[i]).find(n=>n!==0);
     if(delta<0){report('На сервере более старая версия. Повторите позже.');return}
     if(navigator.serviceWorker)navigator.serviceWorker.getRegistration().then(reg=>reg?.update()).catch(()=>{});
     if(delta>0){
       report('Доступна версия '+match[1]+'.');
       $('#upd span').textContent='Доступна версия '+match[1]+'.';
       $('#upd').hidden=false;
     }else report('Установлена последняя версия.');
   }catch{
     report(navigator.onLine?'Не удалось проверить обновления. Повторите позже.':'Нет подключения к интернету.');
   }finally{clearTimeout(timer);check.disabled=false}
 };
}
