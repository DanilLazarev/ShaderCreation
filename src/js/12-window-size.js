// размер окна: на телефоне высота (по содержимому или вручную), на компьютере ширина
const mqM=window.matchMedia?matchMedia('(max-width:800px)'):{matches:false};
let manH=null,manW=null;
{const h=S.get('phf',null),w=S.get('pwf',null);if(typeof h=='number'&&h>.1&&h<1)manH=h;if(typeof w=='number'&&w>.15&&w<1)manW=w}
const minPanelH=()=>{const tc=document.getElementById('t-code'),cs=getComputedStyle(tc),pnEl=document.getElementById('pn');
 return Math.ceil(parseFloat(cs.paddingTop)+parseFloat(cs.paddingBottom)+56+8+logEl.offsetHeight+(parseFloat(getComputedStyle(pnEl).paddingBottom)||0))};
const hdrB=()=>document.querySelector('header').getBoundingClientRect().bottom||56;
function fitPanel(){const pnEl=document.getElementById('pn'),gr=document.getElementById('gr');if(!pnEl||!gr)return;
 if(mqM.matches){pnEl.style.removeProperty('--pw');
  const maxH=Math.max(160,Math.round(innerHeight-hdrB()-40));let h;
  if(manH!=null)h=Math.round(manH*innerHeight);
  else{const lines=ed.value.split('\n').length,nf=pnEl.classList.contains('nf'),
   need=Math.ceil(lines*efs*1.45)+logEl.offsetHeight+(nf?104:88)+(parseFloat(getComputedStyle(pnEl).paddingBottom)||0);h=Math.min(Math.round(innerHeight*.65),need)}
  h=Math.max(Math.min(maxH,minPanelH()),Math.min(maxH,h));pnEl.style.setProperty('--phx',h+'px');
  gr.setAttribute('aria-orientation','horizontal');gr.setAttribute('aria-valuenow',Math.round(h/innerHeight*100));
  gr.setAttribute('aria-valuetext',(manH!=null?'вручную, ':'авто, ')+Math.round(h/innerHeight*100)+'% высоты экрана')}
 else{pnEl.style.removeProperty('--phx');
  if(manW!=null)pnEl.style.setProperty('--pw',Math.max(260,Math.min(innerWidth-80,Math.round(manW*innerWidth)))+'px');else pnEl.style.removeProperty('--pw');
  const w=pnEl.getBoundingClientRect().width;gr.setAttribute('aria-orientation','vertical');gr.setAttribute('aria-valuenow',Math.round(w/innerWidth*100));
  gr.setAttribute('aria-valuetext',Math.round(w/innerWidth*100)+'% ширины экрана')}}
addEventListener('resize',()=>fitPanel());
if(mqM.addEventListener)mqM.addEventListener('change',()=>fitPanel());
// перетаскивание края окна (мышь и касание), двойное касание — автоподбор, стрелки — с клавиатуры
const gr=$('#gr');let grD=false,grMoved=false,grLast=0;
function grSet(e){if(mqM.matches)manH=cl(innerHeight-e.clientY,minPanelH(),Math.max(160,innerHeight-hdrB()-40))/innerHeight;else manW=cl(e.clientX,260,innerWidth-80)/innerWidth;fitPanel()}
function grSave(){S.set(mqM.matches?'phf':'pwf',mqM.matches?manH:manW)}
function grAuto(){if(mqM.matches){manH=null;S.set('phf',null)}else{manW=null;S.set('pwf',null)}fitPanel();note(mqM.matches?'Высота окна: авто':'Ширина окна: по умолчанию',2500)}
gr.addEventListener('pointerdown',e=>{e.preventDefault();gr.setPointerCapture(e.pointerId);grD=true;grMoved=false;gr.classList.add('on')});
gr.addEventListener('pointermove',e=>{if(!grD)return;grMoved=true;grSet(e)});
function grEnd(){if(!grD)return;grD=false;gr.classList.remove('on');
 if(grMoved)grSave();else{const t=performance.now();if(t-grLast<400)grAuto();grLast=t}}
gr.addEventListener('pointerup',grEnd);gr.addEventListener('pointercancel',grEnd);
gr.addEventListener('keydown',e=>{const m=mqM.matches,st=24,pnr=document.getElementById('pn').getBoundingClientRect();let ok=true;
 if(e.key=='Enter'){e.preventDefault();grAuto();return}
 if(m){if(e.key=='ArrowUp')manH=cl(pnr.height+st,minPanelH(),innerHeight-hdrB()-40)/innerHeight;else if(e.key=='ArrowDown')manH=cl(pnr.height-st,minPanelH(),innerHeight)/innerHeight;else ok=false}
 else{if(e.key=='ArrowRight')manW=cl(pnr.width+st,260,innerWidth-80)/innerWidth;else if(e.key=='ArrowLeft')manW=cl(pnr.width-st,260,innerWidth-80)/innerWidth;else ok=false}
 if(ok){e.preventDefault();fitPanel();grSave()}});
