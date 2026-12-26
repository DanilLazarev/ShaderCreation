const VS=`#version 300 es
void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const PRE=`#version 300 es
precision highp float;precision highp int;
uniform vec3 iResolution;uniform float iTime;uniform vec4 iMouse;uniform int iFrame;uniform sampler2D iChannel0,iChannel1;uniform vec3 iCam;out vec4 _o;
vec3 camPos(float d){return d*iCam.z*vec3(sin(iCam.x)*cos(iCam.y),sin(iCam.y),cos(iCam.x)*cos(iCam.y));}
mat3 camMat(vec3 ro){vec3 w=normalize(-ro),u=normalize(cross(w,vec3(0,1,0)));return mat3(u,cross(u,w),w);}`;
const HLP=`
float saturate(float x){return clamp(x,0.,1.);}vec2 saturate(vec2 x){return clamp(x,0.,1.);}vec3 saturate(vec3 x){return clamp(x,0.,1.);}vec4 saturate(vec4 x){return clamp(x,0.,1.);}
float fmod(float x,float y){return x-y*trunc(x/y);}vec2 fmod(vec2 x,vec2 y){return x-y*trunc(x/y);}vec3 fmod(vec3 x,vec3 y){return x-y*trunc(x/y);}vec4 fmod(vec4 x,vec4 y){return x-y*trunc(x/y);}
float rcp(float x){return 1./x;}
float mad(float a,float b,float c){return a*b+c;}vec2 mad(vec2 a,vec2 b,vec2 c){return a*b+c;}vec3 mad(vec3 a,vec3 b,vec3 c){return a*b+c;}vec4 mad(vec4 a,vec4 b,vec4 c){return a*b+c;}
float log10(float x){return log(x)*0.4342944819;}vec2 log10(vec2 x){return log(x)*0.4342944819;}vec3 log10(vec3 x){return log(x)*0.4342944819;}vec4 log10(vec4 x){return log(x)*0.4342944819;}
float exp10(float x){return exp(x*2.302585093);}vec2 exp10(vec2 x){return exp(x*2.302585093);}vec3 exp10(vec3 x){return exp(x*2.302585093);}vec4 exp10(vec4 x){return exp(x*2.302585093);}
void sincos(float x,out float s,out float c){s=sin(x);c=cos(x);}void sincos(vec2 x,out vec2 s,out vec2 c){s=sin(x);c=cos(x);}void sincos(vec3 x,out vec3 s,out vec3 c){s=sin(x);c=cos(x);}void sincos(vec4 x,out vec4 s,out vec4 c){s=sin(x);c=cos(x);}
void clip(float x){if(x<0.)discard;}void clip(vec2 x){if(any(lessThan(x,vec2(0))))discard;}void clip(vec3 x){if(any(lessThan(x,vec3(0))))discard;}void clip(vec4 x){if(any(lessThan(x,vec4(0))))discard;}
bool isfinite(float x){return !(isnan(x)||isinf(x));}
vec4 tex2D_(sampler2D s,vec2 u){return texture(s,vec2(u.x,1.-u.y));}`;
function mulFix(s){let r;while((r=/\bmul\s*\(/.exec(s))){let st=r.index+r[0].length,d=1,a=[],j=st,b=st;for(;j<s.length;j++){const c=s[j];if(c=='(')d++;else if(c==')'){if(!--d)break}else if(c==','&&d==1){a.push(s.slice(b,j));b=j+1}}a.push(s.slice(b,j));if(j>=s.length)throw new Error('HLSL: не закрыта скобка в вызове mul(');if(a.length!=2)throw new Error('HLSL: mul() принимает ровно два аргумента');s=s.slice(0,r.index)+'(('+a[1]+')*('+a[0]+'))'+s.slice(j+1)}return s}
function hl(s){s=s.replace(/\/\*[\s\S]*?\*\//g,m=>m.replace(/[^\n]/g,' ')).replace(/\/\/.*/g,'');const bad=/\b(cbuffer|tbuffer|Texture[123]D\w*|TextureCube\w*|SamplerState|SamplerComparisonState|RWTexture\w*|StructuredBuffer|RWStructuredBuffer|ByteAddressBuffer|groupshared|numthreads)\b/.exec(s);
 if(bad)throw new Error('HLSL: «'+bad[1]+'» не поддерживается. Текстуры читайте через tex2D(iChannel0, uv), а параметры задавайте константами в коде.');
 if(/\.\s*Sample(?:Level|Grad|Bias|Cmp)?\s*\(/.test(s))throw new Error('HLSL: метод .Sample() не поддерживается, используйте tex2D(iChannel0, uv).');
 s=mulFix(s);
 s=s.replace(/\bfloat([234])x([234])\b/g,(m,r,c)=>r==c?'mat'+r:'mat'+c+'x'+r).replace(/\bfloat([234])\b/g,'vec$1').replace(/\b(u?int|bool)([234])\b/g,(m,t,n)=>({int:'ivec',uint:'uvec',bool:'bvec'}[t])+n)
  .replace(/\b(half|double|min16float|min10float)\b/g,'float').replace(/\bmin1[26]int\b/g,'int').replace(/\bmin16uint\b/g,'uint').replace(/\bstatic\s+/g,'').replace(/\[\s*(unroll|loop|branch)[^\]]*\]/g,'')
  .replace(/\btex2D\s*\(/g,'tex2D_(').replace(/\blerp\b/g,'mix').replace(/\bfrac\b/g,'fract').replace(/\batan2\b/g,'atan').replace(/\brsqrt\b/g,'inversesqrt').replace(/\bddx\b/g,'dFdx').replace(/\bddy\b/g,'dFdy')
  .replace(/\s*:\s*(SV_\w+|TEXCOORD\d*|COLOR\d*|POSITION\d*|NORMAL\d*)\b/g,'').replace(/vec4\s+mainImage\s*\(\s*vec2\s+(\w+)\s*\)/,'vec4 mainImage_(vec2 $1)');
 return s}
function build(){const h=$('#lang').value=='hlsl',code=h?hl(ed.value):ed.value;
 if(h&&!/\bmainImage_\(/.test(code))throw new Error('HLSL: не найдена функция float4 mainImage(float2 fragCoord) : SV_Target');
 return PRE+(h?HLP:'')+'\n#line 1\n'+code+'\n'+(h?'void main(){_o=mainImage_(vec2(gl_FragCoord.x,iResolution.y-gl_FragCoord.y));}':'void main(){mainImage(_o,gl_FragCoord.xy);_o.a=1.;}')}

