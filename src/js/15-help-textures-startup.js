// памятка
const hp=$('#hp');$('#hb').onclick=()=>hp.showModal();$('#hx').onclick=()=>hp.close();
hp.onclick=e=>{if(e.target==hp)hp.close()};
hp.querySelectorAll('.ins').forEach(b=>b.onclick=()=>{const code=b.previousElementSibling.textContent;hp.close();ed.focus();document.execCommand('insertText',false,code+'\n')});
// текстуры
const chan=[null,null];let slot=0;
let cst=S.get('chans',null);if(!Array.isArray(cst)||cst.length!=2)cst=[{k:'bricks'},{k:'noise'}];
function fileState(c,name){const m=Math.min(1,1024/Math.max(c.width,c.height)),t=document.createElement('canvas');t.width=Math.max(1,c.width*m|0);t.height=Math.max(1,c.height*m|0);
 t.getContext('2d').drawImage(c,0,0,t.width,t.height);let u=t.toDataURL('image/png');if(u.length>1.5e6)u=t.toDataURL('image/jpeg',.85);
 return{k:'file',name,url:u.length<=1.5e6?u:null}}
function restoreChans(){cst.forEach((st,i)=>{const sel=$('#t'+i);
 if(st&&st.k=='file'&&typeof st.url=='string'){const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=im.naturalWidth;c.height=im.naturalHeight;c.getContext('2d').drawImage(im,0,0);
  setChan(i,c);sel.options[4].text='Файл: '+(st.name||'картинка');sel.value='file'};im.src=st.url}
 else{const k=st&&['bricks','checker','noise','none'].includes(st.k)?st.k:(i?'noise':'bricks');sel.value=k;setChan(i,k=='none'?null:genTex(k))}})}
function genTex(k){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');
 if(k=='checker'){for(let i=0;i<8;i++)for(let j=0;j<8;j++){x.fillStyle=(i+j)&1?'#e8e8e8':'#303030';x.fillRect(i*32,j*32,32,32)}}
 else if(k=='bricks'){x.fillStyle='#9a9a9a';x.fillRect(0,0,256,256);
  for(let r=0;r<8;r++)for(let q=0;q<4;q++){const ox=(r&1)*32;x.fillStyle='hsl('+(12+Math.random()*10)+','+(50+Math.random()*15)+'%,'+(35+Math.random()*12)+'%)';
   x.fillRect(q*64+ox+2,r*32+2,60,28);x.fillRect(q*64+ox-254,r*32+2,60,28)}}
 else{const d=x.createImageData(256,256);for(let i=0;i<d.data.length;i++)d.data[i]=i%4==3?255:Math.random()*256;x.putImageData(d,0,0)}
 return c}
function setChan(i,s){chan[i]=s;if(pv)pv.setTex(i,s)}
['t0','t1'].forEach((id,i)=>{$('#'+id).onchange=e=>{const v=e.target.value;if(v=='file'){slot=i;$('#tf').value='';$('#tf').click()}else{setChan(i,v=='none'?null:genTex(v));cst[i]={k:v};S.set('chans',cst)}}});
$('#tf').onchange=async e=>{const f=e.target.files[0];if(!f)return;
 try{const bm=await createImageBitmap(f),k=Math.min(1,2048/Math.max(bm.width,bm.height)),c=document.createElement('canvas');
  c.width=Math.max(1,bm.width*k|0);c.height=Math.max(1,bm.height*k|0);c.getContext('2d').drawImage(bm,0,0,c.width,c.height);
  setChan(slot,c);$('#t'+slot).options[4].text='Файл: '+f.name;cst[slot]=fileState(c,f.name);S.set('chans',cst);if(!cst[slot].url)note('Картинка слишком велика: после перезагрузки её нужно выбрать снова',4000)}
 catch(x){setLog('Не удалось загрузить изображение: '+x.message,'er')}};
restoreChans();
fillMine();
if(!LS)$('#wn').textContent='⚠ Память браузера недоступна в этом окне: «Мои шейдеры» и автосохранение работают только до закрытия вкладки. Откройте shader-lab.html напрямую в Chrome или Edge.';
{const L=S.get('last',null);
 if(L&&drafts[L.lang]!=null){setLang(L.lang);ed.value=drafts[L.lang];if([...$('#lib').options].some(o=>o.value==L.lib))$('#lib').value=L.lib;compile()}
 else loadEx(0)}
addEventListener('pagehide',saveDraft);document.addEventListener('visibilitychange',()=>{if(document.visibilityState=='hidden')saveDraft()});
showPanel(true);setBtn($('#hb'),[['ic',IC.doc]],'Памятка');applyNf(!!S.get('nf',false));applyHud(S.get('hud',true)!==false);setFs(efs);setTr(Math.min(.8,Math.max(0,+S.get('tr',0.2)||0)));fitPanel();
$('#fm').checked=!!S.get('frame',false);estimate();applyFrame();qLabel();
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches){playing=false;auto=false;plBtn()}
if(!S.get('seen',false)){S.set('seen',true);note('Тяните по изображению, чтобы вращать сцену. Щипок — зум. Размер окна: потяните полоску на его краю.',6000)}
requestAnimationFrame(loop);
