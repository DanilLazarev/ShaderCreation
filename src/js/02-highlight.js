// подсветка синтаксиса GLSL/HLSL
const HK=new Set('if else for while do break continue return discard switch case default struct const in out inout uniform varying attribute layout precision highp mediump lowp flat smooth centroid true false static cbuffer register typedef namespace class volatile shared groupshared'.split(' '));
const HT=/^(?:void|float|int|uint|bool|double|half|vec[234]|[iub]vec[234]|mat[234](?:x[234])?|(?:float|int|uint|bool|half|double)[1-4](?:x[1-4])?|matrix|vector|sampler\w*|(?:RW)?Texture\w*|SamplerState|SamplerComparisonState)$/;
const HBV=/^(?:iResolution|iTime|iMouse|iFrame|iCam|iChannel\d|gl_\w+)$/;
const HBF=new Set('radians degrees sin cos tan asin acos atan sinh cosh tanh asinh acosh atanh pow exp log exp2 log2 sqrt inversesqrt abs sign floor ceil fract mod modf min max clamp mix step smoothstep length distance dot cross normalize reflect refract faceforward matrixCompMult outerProduct transpose determinant inverse texture textureLod textureGrad textureOffset texelFetch textureSize textureProj dFdx dFdy fwidth trunc round roundEven isnan isinf floatBitsToInt intBitsToFloat any all not lessThan lessThanEqual greaterThan greaterThanEqual equal notEqual lerp frac saturate mul fmod atan2 rsqrt ddx ddy tex2D tex2Dlod rcp clip sincos mad camPos camMat'.split(' '));
const HRE=/(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|(?![\s\S])))|(^[ \t]*#[^\n]*)|("(?:[^"\\\n]|\\.)*")|(0[xX][0-9a-fA-F]+[uU]?|(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?[fFuUlL]*)|([A-Za-z_]\w*)/gm;
const hesc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
function hlCode(src){
 const ut=new Set([...src.matchAll(/\bstruct\s+(\w+)/g)].map(x=>x[1]));
 let out='',last=0,m;HRE.lastIndex=0;
 while((m=HRE.exec(src))){
  out+=hesc(src.slice(last,m.index));last=HRE.lastIndex;const w=m[0];let c;
  if(m[1]!==undefined)c='hc';else if(m[2]!==undefined)c='hp';else if(m[3]!==undefined)c='hs';else if(m[4]!==undefined)c='hn';
  else if(HK.has(w))c='hk';else if(HT.test(w)||ut.has(w))c='ht';else if(HBV.test(w))c='hb';
  else if(src[m.index-1]=='.')c='hm';
  else if(/^\s*\(/.test(src.slice(last,last+40)))c=HBF.has(w)?'hf':'hu';
  else c='hv';
  out+='<span class="'+c+'">'+hesc(w)+'</span>'}
 return out+hesc(src.slice(last))}
const hlEl=$('#hl');
let hq=0;
function hlNow(){const v=ed.value;hlEl.innerHTML=(v.length>150000?hesc(v):hlCode(v))+'\n';hlEl.scrollTop=ed.scrollTop;hlEl.scrollLeft=ed.scrollLeft;fitPanel()}
function hlEd(){if(hq)return;hq=requestAnimationFrame(()=>{hq=0;hlNow()})}
{const d=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value');
 Object.defineProperty(ed,'value',{get(){return d.get.call(this)},set(v){d.set.call(this,v);hlNow()},configurable:true})}
ed.addEventListener('input',hlEd);
ed.addEventListener('input',()=>saveDraft());
ed.addEventListener('scroll',()=>{hlEl.scrollTop=ed.scrollTop;hlEl.scrollLeft=ed.scrollLeft});
const svg=d=>'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="vertical-align:-3px;fill:currentColor;stroke:none">'+d+'</svg>';
const sv2=d=>'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" style="vertical-align:-3px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round">'+d+'</svg>';
const IC={eye:sv2('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>'),
 eyeoff:sv2('<path d="M10.6 5.1A9.7 9.7 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17 17 0 0 0 2 12s3.6 7 10 7c1.6 0 3-.4 4.2-1M9.9 9.9a3 3 0 0 0 4.2 4.2"/><path d="M3 3l18 18"/>'),
 doc:sv2('<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>'),
 ok:sv2('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.7 2.7L16 9.5"/>'),
 warn:sv2('<path d="M12 3l10 18H2z"/><path d="M12 10v4.5M12 17.5v.01"/>'),pause:svg('<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>'),play:svg('<path d="M8 5v14l11-7z"/>'),
 reset:sv2('<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v4.5h4.5"/>'),theme:sv2('<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 0 0 17z" fill="currentColor"/>'),
 fs:sv2('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),fsx:sv2('<path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/>')};
function setBtn(b,parts,label){b.textContent='';parts.forEach(([c,t])=>{const e=document.createElement('span');e.className=c;if(t.startsWith('<svg'))e.innerHTML=t;else e.textContent=t;b.append(e)});if(label)b.setAttribute('aria-label',label)}
