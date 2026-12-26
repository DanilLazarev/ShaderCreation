// библиотека
for(const l of['glsl','hlsl']){const g=document.createElement('optgroup');g.label=l.toUpperCase();LIB.forEach((x,i)=>{if(x.l==l)g.append(new Option(x.n,i))});$('#lib').append(g)}
const lastLib={glsl:LIB.findIndex(x=>x.l=='glsl'),hlsl:LIB.findIndex(x=>x.l=='hlsl')};
// хранилище: «Мои шейдеры» + автосохранение черновика по каждому языку
let LS=false;try{localStorage.setItem('_t','1');localStorage.removeItem('_t');LS=true}catch(e){}
const mem={};
const S={get(k,d){try{const r=LS?localStorage.getItem(k):mem[k];const v=r==null?null:JSON.parse(r);return v==null?d:v}catch(e){return d}},
 set(k,v){try{const r=JSON.stringify(v);if(LS)localStorage.setItem(k,r);else mem[k]=r;return LS}catch(e){return false}}};
// своё окно вопроса: prompt()/confirm() блокируются во встроенных просмотрщиках
function ask(msg,def,hint,ok,no){return new Promise(res=>{const d=$('#ad'),i=$('#ai');$('#am').textContent=msg;$('#ao').textContent=ok||'OK';$('#ac').textContent=no||'Отмена';i.hidden=def==null;i.value=def||'';
 const sh=()=>{$('#ah').textContent=hint?hint(i.value.trim()):''};sh();i.oninput=sh;
 const done=v=>{d.onclose=null;d.close();res(v)};
 $('#ao').onclick=()=>done(def==null?true:i.value.trim());$('#ac').onclick=()=>done(null);
 d.onclose=()=>res(null);i.onkeydown=e=>{if(e.key=='Enter'){e.preventDefault();$('#ao').click()}};
 d.showModal();if(def!=null){i.focus();i.select()}})}
// версия формата данных: ключ «schema»; для данных старых версий ключа нет (считается 0)
const SCHEMA=1,BK_KEYS=['shaders','drafts','last','chans','tr','nf','hud','efs','q','frame','phf','pwf','seen'];
const MIGRATIONS=[/* function(v0→v1){…} — сюда добавляются преобразования данных при смене формата */];
let dataTooNew=false;
(function migrate(){const v=+S.get('schema',0)||0;if(v>SCHEMA){dataTooNew=true;return}
 for(let i=v;i<SCHEMA;i++){if(MIGRATIONS[i])MIGRATIONS[i]()}
 if(v<SCHEMA)S.set('schema',SCHEMA)})();
let mine=S.get('shaders',[]),curLang='glsl';if(!Array.isArray(mine))mine=[];
mine=mine.filter(m=>m&&typeof m.id=='string'&&typeof m.name=='string'&&typeof m.code=='string'&&(m.lang=='glsl'||m.lang=='hlsl'));
const dr=S.get('drafts',{});const drafts=dr&&typeof dr=='object'&&!Array.isArray(dr)?dr:{};
function note(m,ms){const el=$('#sm'),pnEl=document.getElementById('pn');el.textContent=m;
 if(pnEl&&!pnEl.classList.contains('hid')){const r=pnEl.getBoundingClientRect();
  if(innerWidth<=800){el.style.left='50%';el.style.bottom=Math.round(innerHeight-r.top+10)+'px'}
  else{el.style.left=Math.round(r.right+(innerWidth-r.right)/2)+'px';el.style.bottom='16px'}}
 else{el.style.left='50%';el.style.bottom='calc(env(safe-area-inset-bottom,0px) + 16px)'}
 clearTimeout(note.t);note.t=setTimeout(()=>el.textContent='',ms||2500)}
function saveDraft(){drafts[curLang]=ed.value;S.set('drafts',drafts);S.set('last',{lang:curLang,lib:$('#lib').value})}
function upd(){$('#rm').disabled=!String($('#lib').value).startsWith('u:')}
function fillMine(){const old=$('#mg');if(old)old.remove();if(!mine.length)return;
 const g=document.createElement('optgroup');g.id='mg';g.label='Мои шейдеры';
 mine.forEach(m=>g.append(new Option(m.name+' ('+m.lang.toUpperCase()+')','u:'+m.id)));$('#lib').prepend(g)}
function setLang(l){curLang=l;$('#lang').value=l}
function loadEx(i){const x=LIB[i];lastLib[x.l]=i;setLang(x.l);$('#lib').value=i;ed.value=x.c;t=0;fr=0;compile()}
$('#lib').onchange=e=>{const v=e.target.value;
 if(v.startsWith('u:')){const m=mine.find(x=>'u:'+x.id==v);if(m){setLang(m.lang);ed.value=m.code;t=0;fr=0;compile()}}
 else loadEx(+v)};
$('#sv').onclick=async()=>{const o=$('#lib').selectedOptions[0],def=o?o.text.replace(/ \((GLSL|HLSL)\)$/,''):'Мой шейдер';
 const nm=await ask('Название шейдера:',def,v=>mine.some(x=>x.name==v&&x.lang==curLang)?'Шейдер с таким названием уже есть — он будет перезаписан.':'','Сохранить','Отмена');
 if(!nm)return;
 let m=mine.find(x=>x.name==nm&&x.lang==curLang);
 if(m)m.code=ed.value;else{m={id:Date.now().toString(36),name:nm,lang:curLang,code:ed.value};mine.push(m)}
 const ok=S.set('shaders',mine);if(ok)ensurePersist();fillMine();$('#lib').value='u:'+m.id;upd();saveDraft();
 note(ok?'Сохранено ✓':LS?'Не удалось записать в память браузера. Используйте «Скачать файл»':'Сохранено только до закрытия вкладки')};
$('#rm').onclick=async()=>{const v=$('#lib').value,m=mine.find(x=>'u:'+x.id==v);if(!m||!await ask('Удалить шейдер «'+m.name+'»? Это действие нельзя отменить.',null,null,'Удалить','Оставить'))return;
 mine=mine.filter(x=>x!=m);S.set('shaders',mine);fillMine();loadEx(lastLib[curLang]);note('Удалено')};
$('#dw').onclick=()=>{const o=$('#lib').selectedOptions[0],nm=(o?o.text.replace(/ \((GLSL|HLSL)\)$/,''):'shader').replace(/[^\w\u0400-\u04FF-]+/g,'_').replace(/^_+|_+$/g,'')||'shader';
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([ed.value],{type:'text/plain;charset=utf-8'}));a.download=nm+(curLang=='hlsl'?'.hlsl':'.glsl');
 document.body.append(a);a.click();a.remove();
 if(LS)note('Файл скачан');else{ed.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}ed.setSelectionRange(0,0);
  note(ok?'Скачивание может быть заблокировано в этом окне — код скопирован в буфер обмена':'Скачивание может быть заблокировано в этом окне — скопируйте код вручную')}};
$('#op').onclick=()=>{$('#of').value='';$('#of').click()};
$('#of').onchange=async e=>{const f=e.target.files[0];if(!f)return;const code=await f.text();
 const hl_=/\.(hlsl|fx)$/i.test(f.name)||(!/\.(glsl|frag)$/i.test(f.name)&&/\bfloat[234]\b|SV_Target/.test(code));
 setLang(hl_?'hlsl':'glsl');ed.value=code;$('#lib').value='';t=0;fr=0;compile();note('Открыт: '+f.name)};

