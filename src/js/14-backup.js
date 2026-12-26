// резервная копия, восстановление и постоянное хранение
let persisted=false;
async function ensurePersist(){if(!(navigator.storage&&navigator.storage.persist))return false;
 try{persisted=await navigator.storage.persisted();if(!persisted)persisted=await navigator.storage.persist()}catch(e){}return !!persisted}
async function bkStatus(){const t=[];
 if(navigator.storage&&navigator.storage.persisted){try{t.push((await navigator.storage.persisted())?'Хранилище защищено от автоматической очистки.':'Браузер может очистить данные при нехватке места: делайте копии.')}catch(e){}}
 if(navigator.storage&&navigator.storage.estimate){try{const e=await navigator.storage.estimate();t.push('Занято '+fmtB(e.usage||0)+(e.quota?' из '+fmtB(e.quota):'')+'.')}catch(e){}}
 if(!LS)t.push('Память браузера недоступна: данные живут до закрытия вкладки.');
 if(dataTooNew)t.push('Данные созданы более новой версией приложения.');
 t.push('Сохранённых шейдеров: '+mine.length+'.');$('#bkst').textContent=t.join(' ')}
$('#obk').onclick=async()=>{await bkStatus();$('#db').showModal()};
function exportAll(){const data={};BK_KEYS.forEach(k=>{const v=S.get(k,undefined);if(v!==undefined)data[k]=v});
 const doc={app:'shader-lab',schema:SCHEMA,exported:new Date().toISOString(),data};
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(doc)],{type:'application/json'}));
 a.download='shader-lab-backup-'+doc.exported.slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
 note('Копия сохранена. Шейдеров: '+(Array.isArray(data.shaders)?data.shaders.length:0),4000)}
const validShader=m=>m&&typeof m.name=='string'&&typeof m.code=='string'&&m.name.length<200&&(m.lang=='glsl'||m.lang=='hlsl');
async function importAll(file){
 if(file.size>25*2**20){note('Файл слишком большой для резервной копии',5000);return}
 let doc;try{doc=JSON.parse(await file.text())}catch(e){note('Это не файл резервной копии: ошибка чтения JSON',5000);return}
 if(!doc||doc.app!=='shader-lab'||typeof doc.data!=='object'||doc.data===null||Array.isArray(doc.data)){note('Это не резервная копия Shader Lab',5000);return}
 if(+doc.schema>SCHEMA){note('Копия создана более новой версией приложения',5000);return}
 const d=doc.data,inc=Array.isArray(d.shaders)?d.shaders.filter(validShader):[],other=Object.keys(d).filter(k=>BK_KEYS.includes(k)&&k!='shaders').length;
 if(!await ask('В копии шейдеров: '+inc.length+', других записей: '+other+'. Шейдеры добавятся к текущим (с тем же названием и языком заменяются), настройки и черновики заменятся. Продолжить?',null,null,'Восстановить','Отмена'))return;
 for(const m of inc){const ex=mine.find(x=>x.name==m.name&&x.lang==m.lang);
  if(ex)ex.code=m.code;else mine.push({id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),name:m.name,lang:m.lang,code:m.code})}
 S.set('shaders',mine);BK_KEYS.forEach(k=>{if(k!='shaders'&&d[k]!==undefined)S.set(k,d[k])});
 ensurePersist();location.reload()}
$('#bke').onclick=exportAll;$('#bki').onclick=()=>{$('#bkf').value='';$('#bkf').click()};
$('#bkf').onchange=e=>{const f=e.target.files[0];if(f)importAll(f)};
