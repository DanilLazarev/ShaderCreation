const cv=$('#cv'),pv=mk(cv);let t=0,fr=0,playing=true,last=performance.now(),mouse=[0,0,0,0],showG=false,tmr;
if(!pv)setLog('WebGL2 недоступен в этом браузере.','er');
const GLMAX=pv?Math.min(4096,pv.max()):4096,MAXF=100000;
cv.addEventListener('webglcontextlost',e=>{e.preventDefault();setLog('Видеокарта сбросила контекст WebGL (возможно, шейдер слишком тяжёлый). Пробую восстановить. Если повторится, понизьте качество превью в меню «⋯».','er')});
cv.addEventListener('webglcontextrestored',()=>{pv.reset();chan.forEach((s,i)=>s&&pv.setTex(i,s));qs=Math.min(qs,.5);compile()});
function compile(){saveDraft();upd();if(!pv)return;let src;try{src=build()}catch(x){setLog(x.message,'er');return}
 let e=pv.compile(src);if(e&&curLang=='hlsl')e+='\n(HLSL транслируется в GLSL: меню «⋯» → «Показать итоговый GLSL» покажет получившийся код.)';
 setLog(e||'✓ Шейдер скомпилирован',e?'er':'ok')}
ed.oninput=()=>{clearTimeout(tmr);tmr=setTimeout(compile,450)};
let tabFree=false,kbd=false;
addEventListener('keydown',e=>{if(e.key=='Tab'){kbd=true;document.documentElement.classList.add('kb')}},true);addEventListener('pointerdown',()=>{kbd=false;document.documentElement.classList.remove('kb')},true);
ed.onfocus=()=>{tabFree=false;if(kbd)note('Esc, затем Tab — выйти из редактора',4500)};
ed.onkeydown=e=>{
 if(e.key=='Escape'){tabFree=true;note('Tab теперь переводит фокус дальше');return}
 if(e.key=='Tab'&&!e.shiftKey&&!tabFree){e.preventDefault();
  if(!(typeof document.execCommand=='function'&&document.execCommand('insertText',false,'  '))){const a=ed.selectionStart;ed.setRangeText('  ',a,ed.selectionEnd,'end');ed.dispatchEvent(new Event('input'))}return}
 if(e.key!='Tab'&&e.key!='Shift')tabFree=false;
 if(e.key=='Enter'&&e.ctrlKey){e.preventDefault();compile()}};
$('#lang').onchange=e=>{drafts[curLang]=ed.value;const nl=e.target.value;curLang=nl;
 if(drafts[nl]!=null){ed.value=drafts[nl];$('#lib').value=lastLib[nl];t=0;fr=0;compile()}else loadEx(lastLib[nl])};
$('#sg').onclick=()=>{showG=!showG;if(showG){let g;try{g=build()}catch(x){g=x.message}setLog(g,'');logEl.classList.add('open')}else{logEl.classList.remove('open');compile()}$('#sg').textContent=showG?'К сообщениям компилятора':'Показать итоговый GLSL'};
function plBtn(){setBtn($('#pl'),[['ic',playing?IC.pause:IC.play],['tx',playing?' Пауза':' Старт']],playing?'Пауза':'Старт')}
$('#pl').onclick=()=>{playing=!playing;plBtn()};
$('#rs').onclick=()=>{t=0;fr=0;cam[0]=0;cam[1]=.3;cam[2]=1;auto=true};
const cam=[0,.3,1],ptr=new Map(),cl=(v,a,b)=>Math.max(a,Math.min(b,v));let auto=true,pd=0,rs=false;
const pdist=()=>{const a=[...ptr.values()];return Math.hypot(a[0][0]-a[1][0],a[0][1]-a[1][1])};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);mv(e,true);rs=false;pd=ptr.size==2?pdist():0};
cv.onpointermove=e=>{const o=ptr.get(e.pointerId);if(!o)return;if(rs){rs=false;ptr.set(e.pointerId,[e.clientX,e.clientY]);return}
 if(ptr.size==1){auto=false;cam[0]-=(e.clientX-o[0])*.008;cam[1]=cl(cam[1]+(e.clientY-o[1])*.008,-1.4,1.4);mv(e,false)}
 ptr.set(e.pointerId,[e.clientX,e.clientY]);
 if(ptr.size==2){const d=pdist();if(pd)cam[2]=cl(cam[2]*pd/d,.4,3);pd=d}};
cv.onpointerup=cv.onpointercancel=e=>{ptr.delete(e.pointerId);pd=0;rs=ptr.size>0};
cv.onwheel=e=>{e.preventDefault();cam[2]=cl(cam[2]*Math.exp(e.deltaY*.001),.4,3)};
cv.tabIndex=0;cv.setAttribute('role','application');cv.setAttribute('aria-label','Превью шейдера. Стрелки — вращение камеры, плюс и минус — масштаб, 0 — сброс камеры');
cv.onkeydown=e=>{const k=e.key;let ok=true;
 if(k=='ArrowLeft')cam[0]+=.1;else if(k=='ArrowRight')cam[0]-=.1;else if(k=='ArrowUp')cam[1]=cl(cam[1]-.08,-1.4,1.4);else if(k=='ArrowDown')cam[1]=cl(cam[1]+.08,-1.4,1.4);
 else if(k=='+'||k=='=')cam[2]=cl(cam[2]/1.1,.4,3);else if(k=='-'||k=='_')cam[2]=cl(cam[2]*1.1,.4,3);else if(k=='0'){cam[0]=0;cam[1]=.3;cam[2]=1}else ok=false;
 if(ok){auto=false;e.preventDefault()}};
function mv(e,d){const r=cv.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*cv.width,y=(1-(e.clientY-r.top)/r.height)*cv.height;mouse[0]=x;mouse[1]=y;if(d){mouse[2]=x;mouse[3]=y}}
const QM=['auto',1,.75,.5,.25];let qi=Math.max(0,Math.min(QM.length-1,+S.get('q',0)||0)),qs=1,good=0,fc=0,ft=0,hudW=0;
function qName(){return QM[qi]=='auto'?'авто':Math.round(QM[qi]*100)+'%'}
function qLabel(){$('#qb').textContent='Качество превью: '+qName()}
$('#qb').onclick=()=>{qi=(qi+1)%QM.length;S.set('q',qi);qs=1;good=0;qLabel();note('Качество превью: '+qName())};
function loop(now){const raw=(now-last)/1000,dt=Math.min(raw,.1);last=now;
 if(playing){t+=dt;fr++;if(auto)cam[0]+=dt*.4}
 const q=QM[qi]=='auto'?qs:QM[qi],d=Math.min(devicePixelRatio||1,1.5)*q;
 if(pv&&!busy)pv.draw(t,fr,Math.max(2,Math.round(cv.clientWidth*d)),Math.max(2,Math.round(cv.clientHeight*d)),mouse,cam);
 $('#tm').textContent=t.toFixed(2)+' c';fc++;ft+=raw;
 if(ft>=1){const f=fc/ft;
  if(QM[qi]=='auto'&&ft<2&&!busy&&document.visibilityState=='visible'){
   if(f<28){good=0;if(qs>.3)qs=Math.max(.3,qs*.8)}else if(f>=55){if(++good>=3&&qs<1){qs=Math.min(1,qs*1.1);good=0}}else good=0}
  $('#fp').textContent=Math.round(f)+' fps'+(q<1?' · '+Math.round(q*100)+'%':'');fc=0;ft=0;const hw=($('#hud').offsetWidth||0)+26;if(hw!==hudW){hudW=hw;document.documentElement.style.setProperty('--hudw',hw+'px')}}
 requestAnimationFrame(loop)}

