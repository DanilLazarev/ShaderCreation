let cancel=false,busy=false;
$('#cn').onclick=()=>cancel=true;
// ядро рендера: кадры копятся в ZIP-часть, при достижении лимита часть отдаётся и память освобождается
async function runRender(o){let files=[],bytes=0,parts=0,i=0;
 const flush=final=>{if(!files.length)return;const single=final&&!parts;parts++;
  o.emit(zip(files),single?'shader_frames.zip':'shader_frames_part'+String(parts).padStart(2,'0')+'.zip');files=[];bytes=0};
 for(;i<o.n&&!o.cancelled();i++){const data=await o.frame(i);
  files.push({name:'frame_'+String(i).padStart(5,'0')+'.'+o.ext,data});bytes+=data.length;o.progress(i+1,parts);
  if(bytes>=o.partLimit||files.length>=60000)flush(false)}
 const done=i>=o.n&&!o.cancelled();if(done)flush(true);return{parts,done}}
const PL=()=>Math.min(256*2**20,(navigator.deviceMemory||4)*48*2**20);
const fmtB=b=>b>=2**30?(b/2**30).toFixed(1)+' ГБ':Math.max(1,Math.round(b/2**20))+' МБ';
function renderParams(){const w=cl(Math.round(+$('#W').value)||1280,16,GLMAX),h=cl(Math.round(+$('#H').value)||720,16,GLMAX),fps=cl(Math.round(+$('#F').value)||30,1,120),
 n=Math.max(1,Math.round(fps*Math.max(.1,+$('#D').value||3))),fm=$('#FM').value;return{w,h,fps,n,fm,ext:fm=='png'?'png':'jpg',bpp:fm=='png'?2:.4}}
function estimate(){const p=renderParams(),b=p.n*p.w*p.h*p.bpp;
 $('#est').textContent='≈ '+p.n+' кадров, около '+fmtB(b)+(p.n>MAXF?'. Слишком много кадров (максимум '+MAXF+')':b>PL()?'. Будет скачано несколькими файлами':'');return p}
function applyFrame(){const on=$('#fm').checked,st=cv.style;S.set('frame',on);document.body.style.background=on?'var(--cvbg)':'';
 ['left','top','width','height','transform','right','bottom'].forEach(k=>st[k]='');
 if(!on)return;
 const p=renderParams(),a=p.w/p.h;let w=innerWidth,h=w/a;if(h>innerHeight){h=innerHeight;w=h*a}
 st.right=st.bottom='auto';st.left=st.top='50%';st.width=Math.round(w)+'px';st.height=Math.round(h)+'px';st.transform='translate(-50%,-50%)'}
addEventListener('resize',applyFrame);$('#fm').onchange=applyFrame;
['W','H','F','D','FM'].forEach(id=>$('#'+id).addEventListener('input',()=>{estimate();applyFrame()}));
$('#FM').addEventListener('change',estimate);
$('#rn').onclick=async()=>{
 const p=estimate(),st=$('#st');$('#W').value=p.w;$('#H').value=p.h;$('#F').value=p.fps;
 if(p.n>MAXF){st.textContent='Слишком много кадров: '+p.n+' (максимум '+MAXF+'). Уменьшите FPS или длительность.';return}
 const oc=document.createElement('canvas'),r=mk(oc);
 if(!r){st.textContent='WebGL2 недоступен';return}
 let src;try{src=build()}catch(x){setLog(x.message,'er');logEl.classList.add('open');r.dispose();return}
 chan.forEach((s,i)=>s&&r.setTex(i,s));
 const e=r.compile(src);if(e){setLog(e,'er');logEl.classList.add('open');r.dispose();return}
 const total=p.n*p.w*p.h*p.bpp;
 if(total>2**31&&!await ask('Итоговый размер около '+fmtB(total)+'. Он будет скачан несколькими ZIP-частями. Продолжить?',null,null,'Продолжить','Отмена')){r.dispose();return}
 cancel=false;busy=true;$('#rn').hidden=true;$('#cn').hidden=false;const pg=$('#pg');pg.hidden=false;pg.max=p.n;pg.value=0;
 const partLimit=PL();
 try{const res=await runRender({n:p.n,ext:p.ext,partLimit,cancelled:()=>cancel,
   frame:async i=>{r.draw(i/p.fps,i,p.w,p.h,[0,0,0,0],cam);const b=await new Promise(ok=>oc.toBlob(ok,'image/'+p.fm,0.95));
    if(!b)throw new Error('не удалось закодировать кадр (не хватает памяти или слишком большой размер)');return new Uint8Array(await b.arrayBuffer())},
   progress:(k,pt)=>{pg.value=k;st.textContent='Кадр '+k+' / '+p.n+(pt?' · скачано частей: '+pt:'')},
   emit:(blob,name)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}});
  st.textContent=res.done?'Готово: '+p.n+' кадров'+(res.parts>1?', ZIP-частей: '+res.parts:' в ZIP'):'Рендер остановлен.'+(res.parts?' Уже скачано частей: '+res.parts+', их можно удалить.':'')}
 catch(x){st.textContent='Ошибка: '+x.message}
 if(!$('#dr').open)note(st.textContent,6000);
 busy=false;r.dispose();$('#rn').hidden=false;$('#cn').hidden=true;pg.hidden=true};

function setThemeColor(){const dk=document.documentElement.dataset.theme?document.documentElement.dataset.theme=='dark':!!(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches);$('#tc').content=getComputedStyle(document.documentElement).getPropertyValue('--bg').trim()||(dk?'#121216':'#f4f4f6')}
if(window.matchMedia)matchMedia('(prefers-color-scheme: dark)').addEventListener('change',setThemeColor);
const TH=['auto','light','dark'],TN={auto:'авто',light:'светлая',dark:'тёмная'};let ti=0;
try{ti=Math.max(0,TH.indexOf(localStorage.getItem('theme')))}catch(e){}
function applyTheme(){const m=TH[ti],r=document.documentElement;m=='auto'?r.removeAttribute('data-theme'):r.dataset.theme=m;setBtn($('#th'),[['ic',IC.theme],['tx',' Тема: '+TN[m]]],'Тема: '+TN[m]);setThemeColor();try{localStorage.setItem('theme',m)}catch(e){}}
$('#th').onclick=()=>{ti=(ti+1)%3;applyTheme()};applyTheme();
