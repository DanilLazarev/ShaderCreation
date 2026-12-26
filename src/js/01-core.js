const $=s=>document.querySelector(s),ed=$('#ed'),logEl=$('#log');
function setLog(t,c){logEl.classList.remove('ok','er');if(c)logEl.classList.add(c);logEl.textContent='';
 if(c=='ok'||c=='er'){const i=document.createElement('span');i.className='li2';i.innerHTML=c=='ok'?IC.ok:IC.warn;logEl.append(i)}
 if(c=='ok'&&t.startsWith('✓')){const sr=document.createElement('span');sr.className='sr';sr.textContent=t.replace(/^✓\s*/,'');logEl.append(sr);logEl.title='Шейдер скомпилирован'}
 else{logEl.append(document.createTextNode(t));logEl.title='Нажмите, чтобы развернуть или свернуть'}}
