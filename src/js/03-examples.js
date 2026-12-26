const LIB=[
{n:'Градиент UV (привет, шейдер)',l:'glsl',c:`// fragCoord (p) — пиксель, iResolution — размер, iTime — время
void mainImage(out vec4 o, in vec2 p){
  vec2 uv = p / iResolution.xy;
  o = vec4(uv, 0.5 + 0.5*sin(iTime), 1.0);
}`},
{n:'Круг (SDF)',l:'glsl',c:`// SDF — расстояние со знаком до фигуры
void mainImage(out vec4 o, in vec2 p){
  vec2 uv = (p - 0.5*iResolution.xy) / iResolution.y;
  float d = length(uv - 0.2*vec2(cos(iTime), sin(iTime))) - 0.25;
  vec3 c = mix(vec3(1.0,0.6,0.2), vec3(0.1,0.2,0.5), smoothstep(0.0, 0.01, d));
  o = vec4(c, 1.0);
}`},
{n:'Плазма',l:'glsl',c:`// Сумма синусов + палитра через sin
void mainImage(out vec4 o, in vec2 p){
  vec2 uv = p / iResolution.xy * 8.0;
  float v = sin(uv.x + iTime) + sin(uv.y + iTime*1.3)
          + sin((uv.x + uv.y)*0.7 + iTime) + sin(length(uv - 4.0)*1.5 - iTime);
  o = vec4(0.5 + 0.5*sin(vec3(v, v + 2.0, v + 4.0)), 1.0);
}`},
{n:'Вращающаяся шахматка',l:'glsl',c:`// Матрица поворота 2D и mod/floor
void mainImage(out vec4 o, in vec2 p){
  vec2 uv = (p - 0.5*iResolution.xy) / iResolution.y;
  float a = iTime*0.3;
  uv = mat2(cos(a), -sin(a), sin(a), cos(a)) * uv * (4.0 + 2.0*sin(iTime));
  float k = mod(floor(uv.x) + floor(uv.y), 2.0);
  o = vec4(vec3(mix(0.1, 0.9, k)), 1.0);
}`},
{n:'Множество Мандельброта',l:'glsl',c:`// Итерации комплексных чисел, зум по времени
void mainImage(out vec4 o, in vec2 p){
  float zoom = exp(-3.0*(0.5 + 0.5*sin(iTime*0.3)));
  vec2 c = (p - 0.5*iResolution.xy) / iResolution.y * 2.5 * zoom + vec2(-0.745, 0.115);
  vec2 z = vec2(0.0); float i = 0.0;
  for(int n = 0; n < 200; n++){
    z = vec2(z.x*z.x - z.y*z.y, 2.0*z.x*z.y) + c;
    if(dot(z,z) > 16.0) break;
    i++;
  }
  o = vec4(0.5 + 0.5*cos(3.0 + i*0.08 + vec3(0.0, 0.6, 1.0)), 1.0);
}`},
{n:'Raymarching: сфера со светом',l:'glsl',c:`// Sphere tracing: идём лучом на расстояние до ближайшей поверхности
vec3 C(){ return vec3(sin(iTime), 0.0, 0.0); }
void mainImage(out vec4 o, in vec2 f){
  vec2 uv = (f - 0.5*iResolution.xy) / iResolution.y;
  vec3 ro = vec3(0.0, 0.0, -3.0), rd = normalize(vec3(uv, 1.5));
  float t = 0.0;
  for(int i = 0; i < 64; i++){
    float d = length(ro + rd*t - C()) - 1.0;
    t += d;
    if(d < 0.001 || t > 10.0) break;
  }
  vec3 c = vec3(0.05);
  if(t < 10.0){
    vec3 n = normalize(ro + rd*t - C());
    c = vec3(0.9, 0.5, 0.3) * (0.2 + max(dot(n, normalize(vec3(1.0, 1.0, -1.0))), 0.0));
  }
  o = vec4(pow(c, vec3(0.4545)), 1.0);
}`},
{n:'Шум и fBm',l:'glsl',c:`// Value noise + несколько октав (fractal Brownian motion)
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), f.x), f.y);
}
void mainImage(out vec4 o, in vec2 p){
  vec2 uv = p / iResolution.y * 4.0; float v = 0.0, a = 0.5;
  for(int i = 0; i < 5; i++){ v += a*n(uv + iTime*0.3); uv *= 2.0; a *= 0.5; }
  o = vec4(v*1.3, v*v*1.5, v*0.6 + 0.2, 1.0);
}`},
{n:'Градиент UV (HLSL)',l:'hlsl',c:`// HLSL-режим: float4 mainImage(float2 fragCoord), начало координат сверху слева
float4 mainImage(float2 fragCoord) : SV_Target
{
    float2 uv = fragCoord / iResolution.xy;
    return float4(uv, 0.5 + 0.5 * sin(iTime), 1.0);
}`},
{n:'Плазма (HLSL: lerp, frac, saturate)',l:'hlsl',c:`float4 mainImage(float2 fragCoord) : SV_Target
{
    float2 uv = fragCoord / iResolution.xy * 8.0;
    float v = sin(uv.x + iTime) + sin(uv.y * 1.3 + iTime) + sin(length(uv - 4.0) * 1.5 - iTime);
    float3 c = 0.5 + 0.5 * sin(float3(v, v + 2.0, v + 4.0));
    return float4(lerp(c, c.zxy, saturate(frac(iTime * 0.2))), 1.0);
}`},
{n:'Шахматка (HLSL: mul, fmod)',l:'hlsl',c:`float4 mainImage(float2 fragCoord) : SV_Target
{
    float2 uv = (fragCoord - 0.5 * iResolution.xy) / iResolution.y;
    float a = iTime * 0.5, s = sin(a), c = cos(a);
    float2x2 R = float2x2(c, -s, s, c);
    uv = mul(uv, R) * 4.0;
    float k = fmod(floor(uv.x) + floor(uv.y), 2.0);
    return float4(float3(k, k, k) * 0.8 + 0.1, 1.0);
}`},
{n:'Raymarching (HLSL)',l:'hlsl',c:`float3 center() { return float3(sin(iTime), 0.0, 0.0); }

float4 mainImage(float2 fragCoord) : SV_Target
{
    float2 uv = (fragCoord - 0.5 * iResolution.xy) / iResolution.y;
    float3 ro = float3(0.0, 0.0, -3.0);
    float3 rd = normalize(float3(uv, 1.5));
    float t = 0.0;
    for (int i = 0; i < 64; i++)
    {
        float d = length(ro + rd * t - center()) - 1.0;
        t += d;
        if (d < 0.001 || t > 10.0) break;
    }
    float3 col = float3(0.05, 0.05, 0.05);
    if (t < 10.0)
    {
        float3 n = normalize(ro + rd * t - center());
        col = float3(0.3, 0.5, 0.9) * (0.2 + saturate(dot(n, normalize(float3(1.0, -1.0, -1.0)))));
    }
    return float4(pow(col, float3(0.4545, 0.4545, 0.4545)), 1.0);
}`}];
const NZ=`float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f*f*(3.0 - 2.0*f);
  return mix(mix(h(i), h(i + vec2(1,0)), f.x), mix(h(i + vec2(0,1)), h(i + vec2(1,1)), f.x), f.y);
}
float fbm(vec2 p){ float v = 0.0, a = 0.5; for(int i = 0; i < 5; i++){ v += a*n(p); p *= 2.0; a *= 0.5; } return v; }
`;
LIB.push(
{n:'VFX 3D: Алмаз (преломление + дисперсия)',l:'glsl',c:`// Кристалл (тяните мышью/пальцем — вращение): SDF октаэдра. Луч преломляется на входе, несколько раз
// отражается внутри (полное внутреннее отражение) и выходит наружу.
// Дисперсия: для R, G, B берём чуть разный показатель преломления.
// Тяжёлый шейдер: на слабых телефонах уменьшите разрешение превью.
mat2 R(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float map(vec3 p){
  p = abs(p);
  return (p.x + p.y + p.z - 1.2) * 0.57735027;   // октаэдр
}
vec3 nrm(vec3 p){
  vec2 e = vec2(0.001, 0.0);
  return normalize(vec3(map(p+e.xyy) - map(p-e.xyy), map(p+e.yxy) - map(p-e.yxy), map(p+e.yyx) - map(p-e.yyx)));
}
vec3 env(vec3 d){   // процедурное окружение вместо кубмапы
  vec3 c = mix(vec3(0.03, 0.04, 0.09), vec3(0.6, 0.75, 1.0), pow(d.y*0.5 + 0.5, 2.0));
  c += vec3(1.0, 0.9, 0.7) * pow(max(dot(d, normalize(vec3(1.0, 1.0, -0.5))), 0.0), 64.0) * 3.0;
  c += pow(abs(sin(d.x*6.0 + d.z*4.0)), 30.0) * 0.8;   // «софтбоксы»
  return c;
}
vec3 shade(vec3 ro, vec3 rd, float ior){
  float t = 0.0;
  for(int i = 0; i < 80; i++){ float dd = map(ro + rd*t); t += dd; if(dd < 0.001 || t > 8.0) break; }
  if(t > 8.0) return env(rd);
  vec3 p = ro + rd*t, n = nrm(p);
  float F = 0.04 + 0.9*pow(1.0 - max(dot(-rd, n), 0.0), 5.0);   // Френель (Шлик)
  vec3 d = refract(rd, n, 1.0/ior), q = p - n*0.02, col = vec3(0.0);
  for(int k = 0; k < 5; k++){
    float tt = 0.0;
    for(int i = 0; i < 40; i++){ float h = -map(q + d*tt); tt += max(h, 0.005); if(h < 0.001) break; }
    q += d*tt;
    vec3 nn = -nrm(q), r = refract(d, nn, ior);
    if(dot(r, r) > 0.0){ col = env(r); break; }     // вышли наружу
    d = reflect(d, nn); q += nn*0.02; col = env(d)*0.3;   // TIR
  }
  return mix(col, env(reflect(rd, n)), F);
}
void mainImage(out vec4 o, in vec2 f){
  vec2 uv = (f - 0.5*iResolution.xy) / iResolution.y;
  vec3 ro = camPos(4.0), rd = camMat(ro) * normalize(vec3(uv, 1.8));
  vec3 c = vec3(shade(ro, rd, 2.34).r, shade(ro, rd, 2.42).g, shade(ro, rd, 2.52).b);
  o = vec4(pow(c/(1.0 + c), vec3(0.4545)), 1.0);   // тон-маппинг + гамма
}`},
{n:'VFX: Бензиновая плёнка (thin-film)',l:'glsl',c:`// Интерференция в тонкой плёнке: цвет зависит от толщины и угла взгляда.
// Фаза = 2·n·d·cos(θ)/λ, считаем отдельно для R, G, B (λ в нанометрах).
`+NZ+`vec3 film(float d, float c){
  return 0.5 - 0.5*cos(6.2831853 * 2.0*1.33*d*c / vec3(650.0, 510.0, 475.0));
}
void mainImage(out vec4 o, in vec2 p){
  vec2 uv = (p - 0.5*iResolution.xy) / iResolution.y, q = uv*3.0;
  vec2 w = vec2(fbm(q + iTime*0.1), fbm(q + 5.0 - iTime*0.12));   // domain warping
  float th = 200.0 + 500.0*fbm(q + w*1.5);                           // толщина, нм
  float cosT = clamp(0.55 + 0.35*(1.0 - length(uv)) + 0.2*(w.x - 0.5), 0.0, 1.0);
  float cover = smoothstep(0.25, 0.6, fbm(q*0.7 + 9.0));             // где есть плёнка
  vec3 base = vec3(0.03, 0.03, 0.04);
  vec3 c = mix(base, film(th, cosT)*0.9 + 0.05, cover);
  c += vec3(0.5) * pow(max(1.0 - length(uv - vec2(-0.3, 0.25)), 0.0), 8.0) * 0.3;
  o = vec4(pow(c, vec3(0.4545)), 1.0);
}`},
{n:'VFX: Растворение (dissolve) со свечением края',l:'glsl',c:`// Классика геймдева: порог по шуму. Где шум < порога — пиксель «растворён»
// (в движке это discard / clip), у самой границы — эмиссия (HDR-цвет для bloom).
`+NZ+`void mainImage(out vec4 o, in vec2 f){
  vec2 uv = (f - 0.5*iResolution.xy) / iResolution.y;
  float prog = 0.5 + 0.5*sin(iTime*0.8);          // 0..1 — прогресс эффекта
  vec3 c = vec3(0.03, 0.03, 0.05);
  float r2 = dot(uv, uv), R = 0.35;
  if(r2 < R*R){
    vec3 n = vec3(uv, sqrt(R*R - r2)) / R;         // нормаль сферы
    float k = fbm(uv*7.0 + 3.0) - (1.1*prog - 0.05);
    if(k > 0.0){
      c = vec3(0.3, 0.5, 0.9) * (0.15 + max(dot(n, normalize(vec3(-0.5, 0.7, 0.6))), 0.0));
      c += vec3(3.0, 0.9, 0.15) * (1.0 - smoothstep(0.0, 0.12, k));   // светящийся край
    }
  }
  o = vec4(pow(c/(1.0 + c), vec3(0.4545)), 1.0);
}`},
{n:'VFX: Энергетический щит (hex + fresnel + импульс)',l:'glsl',c:`// Щит: сферическая нормаль, стереографическая проекция для гекс-сетки,
// fresnel по краю, бегущий импульс и мерцание отдельных ячеек.
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float hexE(vec2 g){ g = abs(g); return 0.5 - max(g.x, dot(g, vec2(0.5, 0.866))); }  // расстояние до края ячейки
void mainImage(out vec4 o, in vec2 f){
  vec2 uv = (f - 0.5*iResolution.xy) / iResolution.y;
  vec3 c = mix(vec3(0.01, 0.01, 0.03), vec3(0.03, 0.05, 0.1), f.y/iResolution.y);
  float r2 = dot(uv, uv), R = 0.42;
  if(r2 < R*R){
    vec3 n = vec3(uv, sqrt(R*R - r2)) / R;
    vec2 q = n.xy / (1.0 + n.z) * 5.0;
    vec2 r = vec2(1.0, 1.7320508), hf = r*0.5;
    vec2 a = mod(q, r) - hf, b = mod(q - hf, r) - hf;
    vec2 g = dot(a, a) < dot(b, b) ? a : b;
    float rnd = h(floor((q - g)*10.0));
    float line = 1.0 - smoothstep(0.0, 0.06, hexE(g));
    float fres = pow(1.0 - n.z, 3.0);
    float pulse = 1.0 - smoothstep(0.0, 0.35, abs(fract(iTime*0.35)*2.4 - 1.2 - n.y));
    float flick = 0.5 + 0.5*sin(iTime*2.0 + rnd*6.28);
    c += vec3(0.1, 0.7, 1.0) * (line*(0.4 + 2.0*pulse) + fres*1.2 + 0.15*flick*rnd);
  }
  o = vec4(pow(c/(1.0 + c), vec3(0.4545)), 1.0);
}`},
{n:'VFX: Голограмма (scanlines, glitch, fresnel)',l:'glsl',c:`// Голограмма: raymarching тора, fresnel, бегущие линии, мерцание,
// горизонтальный глитч — сдвиг строк по хешу от времени.
mat2 R(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
float h1(float x){ return fract(sin(x*127.1)*43758.5453); }
float map(vec3 p){
  p.xz *= R(iTime*0.6);
  return length(vec2(length(p.xz) - 0.7, p.y)) - 0.28;
}
void mainImage(out vec4 o, in vec2 f){
  vec2 uv = (f - 0.5*iResolution.xy) / iResolution.y;
  uv.x += step(0.985, h1(floor(uv.y*30.0) + floor(iTime*6.0)*17.0)) * 0.05;   // глитч
  vec3 ro = camPos(3.0), rd = camMat(ro) * normalize(vec3(uv, 1.6));
  float t = 0.0; bool hit = false;
  for(int i = 0; i < 64; i++){ float d = map(ro + rd*t); if(d < 0.001){ hit = true; break; } t += d; if(t > 8.0) break; }
  vec3 c = vec3(0.0, 0.02, 0.04);
  if(hit){
    vec3 p = ro + rd*t; vec2 e = vec2(0.001, 0.0);
    vec3 n = normalize(vec3(map(p+e.xyy) - map(p-e.xyy), map(p+e.yxy) - map(p-e.yxy), map(p+e.yyx) - map(p-e.yyx)));
    float fr = pow(1.0 - max(dot(n, -rd), 0.0), 2.5);
    float scan = 0.5 + 0.5*sin(p.y*60.0 - iTime*6.0);
    float flick = 0.85 + 0.15*sin(iTime*40.0)*sin(iTime*7.0);
    c += vec3(0.1, 0.8, 1.0) * (0.25 + fr*1.5) * (0.6 + 0.4*scan) * flick;
  }
  c *= 0.85 + 0.15*sin(f.y*1.5);   // строчная развёртка экрана
  o = vec4(pow(c/(1.0 + c), vec3(0.4545)), 1.0);
}`},
{n:'VFX: Огонь (domain warping)',l:'glsl',c:`// Пламя: fbm со смещением вверх по времени, маска-конус и цветовая рампа.
`+NZ+`void mainImage(out vec4 o, in vec2 f){
  vec2 uv = f / iResolution.xy;
  uv.x = (uv.x - 0.5) * iResolution.x / iResolution.y;
  vec2 q = vec2(uv.x*3.0, uv.y*2.0 - iTime*1.2);
  float nz = fbm(q + fbm(q*2.0 + iTime*0.5)*0.8);
  float v = nz*1.3 - (uv.y*1.6 + abs(uv.x)*2.5) + 0.55;   // >0 — внутри пламени
  vec3 c = vec3(0.02, 0.01, 0.01);
  c += vec3(1.5, 0.5, 0.1) * smoothstep(0.0, 0.4, v);
  c += vec3(1.0, 0.9, 0.4) * smoothstep(0.3, 0.8, v);
  o = vec4(pow(c/(1.0 + c), vec3(0.4545)), 1.0);
}`},
{n:'VFX: Ударная волна (screen-space distortion)',l:'glsl',c:`// Пост-эффект: кольцо смещает UV фона (в движке — чтение scene color
// со сдвигом) и добавляет подсветку.
void mainImage(out vec4 o, in vec2 f){
  vec2 uv = (f - 0.5*iResolution.xy) / iResolution.y;
  float t = fract(iTime*0.5), d = length(uv);
  float ring = (1.0 - smoothstep(0.0, 0.1, abs(d - t*0.8))) * (1.0 - t);
  vec2 s = (uv - normalize(uv + 1e-5)*ring*0.08) * 8.0;     // искажённые координаты
  float k = mod(floor(s.x) + floor(s.y), 2.0);
  vec3 c = mix(vec3(0.1, 0.12, 0.2), vec3(0.6, 0.7, 0.9), k) + vec3(0.9, 0.7, 0.3)*ring*0.6;
  o = vec4(c, 1.0);
}`},
{n:'VFX: Огонь (HLSL)',l:'hlsl',c:`// В HLSL fragCoord.y растёт вниз, поэтому y переворачиваем сами
float h(float2 p) { return frac(sin(dot(p, float2(127.1, 311.7))) * 43758.5453); }
float n(float2 p)
{
    float2 i = floor(p), f = frac(p);
    f = f * f * (3.0 - 2.0 * f);
    return lerp(lerp(h(i), h(i + float2(1.0, 0.0)), f.x), lerp(h(i + float2(0.0, 1.0)), h(i + float2(1.0, 1.0)), f.x), f.y);
}
float fbm(float2 p)
{
    float v = 0.0, a = 0.5;
    for (int i = 0; i < 5; i++) { v += a * n(p); p *= 2.0; a *= 0.5; }
    return v;
}
float4 mainImage(float2 fragCoord) : SV_Target
{
    float2 uv = fragCoord / iResolution.xy;
    uv.y = 1.0 - uv.y;
    uv.x = (uv.x - 0.5) * iResolution.x / iResolution.y;
    float2 q = float2(uv.x * 3.0, uv.y * 2.0 - iTime * 1.2);
    float nz = fbm(q + fbm(q * 2.0 + iTime * 0.5) * 0.8);
    float v = nz * 1.3 - (uv.y * 1.6 + abs(uv.x) * 2.5) + 0.55;
    float3 c = float3(0.02, 0.01, 0.01);
    c += float3(1.5, 0.5, 0.1) * smoothstep(0.0, 0.4, v);
    c += float3(1.0, 0.9, 0.4) * smoothstep(0.3, 0.8, v);
    return float4(pow(c / (1.0 + c), float3(0.4545, 0.4545, 0.4545)), 1.0);
}`},
{n:'VFX: Ударная волна (HLSL)',l:'hlsl',c:`float4 mainImage(float2 fragCoord) : SV_Target
{
    float2 uv = (fragCoord - 0.5 * iResolution.xy) / iResolution.y;
    float t = frac(iTime * 0.5), d = length(uv);
    float ring = (1.0 - smoothstep(0.0, 0.1, abs(d - t * 0.8))) * (1.0 - t);
    float2 s = (uv - normalize(uv + 0.00001) * ring * 0.08) * 8.0;
    float k = fmod(floor(s.x) + floor(s.y) + 64.0, 2.0);
    float3 c = lerp(float3(0.1, 0.12, 0.2), float3(0.6, 0.7, 0.9), k) + float3(0.9, 0.7, 0.3) * ring * 0.6;
    return float4(c, 1.0);
}`}
);
LIB.push(
{n:'Текстуры 3D: triplanar-проекция (iChannel0)',l:'glsl',c:`// Текстура на 3D-объекте без UV (вращайте мышью/пальцем): проецируем по трём осям и смешиваем по нормали.
// Выберите текстуру для iChannel0 под превью (кирпич, шахматка, шум или свой файл).
float map(vec3 p){
  float s = length(p) - 0.95;
  float b = length(max(abs(p) - vec3(0.6), 0.0)) - 0.15;
  return mix(s, b, 0.5 + 0.5*sin(iTime));     // морфинг сфера <-> скруглённый куб
}
vec3 tri(vec3 p, vec3 n){
  vec3 w = pow(abs(n), vec3(4.0)); w /= w.x + w.y + w.z;
  return texture(iChannel0, p.yz*0.5).rgb*w.x + texture(iChannel0, p.zx*0.5).rgb*w.y + texture(iChannel0, p.xy*0.5).rgb*w.z;
}
void mainImage(out vec4 o, in vec2 f){
  vec2 uv = (f - 0.5*iResolution.xy) / iResolution.y;
  vec3 ro = camPos(3.8), rd = camMat(ro) * normalize(vec3(uv, 1.6));
  float t = 0.0;
  for(int i = 0; i < 80; i++){ float d = map(ro + rd*t); t += d; if(d < 0.001 || t > 10.0) break; }
  vec3 c = mix(vec3(0.05, 0.06, 0.1), vec3(0.2, 0.25, 0.4), f.y/iResolution.y);
  if(t < 10.0){
    vec3 p = ro + rd*t; vec2 e = vec2(0.001, 0.0);
    vec3 n = normalize(vec3(map(p+e.xyy) - map(p-e.xyy), map(p+e.yxy) - map(p-e.yxy), map(p+e.yyx) - map(p-e.yyx)));
    vec3 l = normalize(vec3(0.6, 0.8, -0.5));
    float sp = pow(max(dot(reflect(rd, n), l), 0.0), 32.0);
    c = tri(p, n) * (0.2 + max(dot(n, l), 0.0)) + sp*0.4;
  }
  o = vec4(pow(c, vec3(0.4545)), 1.0);
}`},
{n:'Текстуры: волны на картинке (HLSL, tex2D)',l:'hlsl',c:`// tex2D(iChannel0, uv): выберите свою картинку для iChannel0.
// iChannel1 используется как маска затемнения (шум).
float4 mainImage(float2 fragCoord) : SV_Target
{
    float2 uv = fragCoord / iResolution.xy;
    uv += 0.02 * float2(sin(uv.y * 20.0 + iTime * 2.0), cos(uv.x * 20.0 + iTime * 2.0));
    float4 c = tex2D(iChannel0, uv);
    float m = tex2D(iChannel1, uv * 3.0 + iTime * 0.05).r;
    return float4(c.rgb * (0.7 + 0.3 * m), 1.0);
}`}
);
const N3=`float h3(vec3 p){ p = fract(p*0.3183099 + 0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x + p.y + p.z)); }
float n3(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f*f*(3.0 - 2.0*f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z);
}
float fbm3(vec3 p){ float v = 0.0, a = 0.5; for(int i = 0; i < 4; i++){ v += a*n3(p); p = p*2.02 + vec3(1.7, 9.2, 3.1); a *= 0.5; } return v; }
`;
LIB.push(
{n:'VFX 3D: Вода с каустикой (преломление, Френель)',l:'glsl',c:`// Вода: поверхность — сумма синусов, луч преломляется (закон Снеллиуса), на дне плитка.
// Каустика приближена кривизной волны: выпуклый участок фокусирует свет, вогнутый рассеивает.
// Вращайте камеру мышью/пальцем.
float hgt(vec2 p){
  float t = iTime;
  return 0.04*sin(p.x*3.0 + t*1.6 + sin(p.y*2.0 + t)) + 0.03*sin(p.y*4.0 - t*1.9 + p.x*1.5) + 0.02*sin((p.x + p.y)*7.0 + t*2.7);
}
vec3 wn(vec2 p){
  vec2 e = vec2(0.01, 0.0);
  return normalize(vec3(hgt(p - e.xy) - hgt(p + e.xy), 0.02, hgt(p - e.yx) - hgt(p + e.yx)));
}
vec3 sky(vec3 d){
  vec3 c = mix(vec3(0.7, 0.8, 0.95), vec3(0.25, 0.45, 0.8), clamp(d.y, 0.0, 1.0));
  return c + vec3(1.0, 0.9, 0.7) * pow(max(dot(d, normalize(vec3(0.5, 0.6, 0.3))), 0.0), 200.0) * 4.0;
}
void mainImage(out vec4 o, in vec2 f){
  vec2 uv = (f - 0.5*iResolution.xy) / iResolution.y;
  vec3 ro = camPos(3.0); ro.y = max(ro.y, 0.25);
  vec3 rd = camMat(ro) * normalize(vec3(uv, 1.5));
  vec3 c;
  if(rd.y >= 0.0) c = sky(rd);
  else {
    float t = -ro.y / rd.y;
    vec3 p = ro + rd*t, n = wn(p.xz);
    float F = 0.02 + 0.98*pow(1.0 - max(dot(-rd, n), 0.0), 5.0);   // Френель
    vec3 rf = reflect(rd, n);
    vec3 refl = sky(vec3(rf.x, abs(rf.y), rf.z));
    vec3 rr = refract(rd, n, 1.0/1.33);
    float tf = (-1.5 - p.y) / rr.y;                                  // путь до дна
    vec3 q = p + rr*tf;
    vec2 g = q.xz*1.5;
    float tile = mod(floor(g.x) + floor(g.y), 2.0);
    vec3 fl = mix(vec3(0.1, 0.3, 0.35), vec3(0.75, 0.85, 0.85), tile*0.8);
    vec2 sp = q.xz + vec2(0.4, 0.25), e = vec2(0.03, 0.0);
    float lap = (hgt(sp + e.xy) + hgt(sp - e.xy) + hgt(sp + e.yx) + hgt(sp - e.yx) - 4.0*hgt(sp)) / (e.x*e.x);
    float caus = 0.25 + 0.35*pow(clamp(1.0 - 0.3*lap, 0.0, 2.0), 3.0);
    vec3 under = fl*caus*exp(-vec3(0.5, 0.15, 0.1)*tf*1.2) + vec3(0.0, 0.1, 0.15);   // поглощение света водой
    c = mix(under, refl, F);
  }
  o = vec4(pow(c, vec3(0.4545)), 1.0);
}`},
{n:'VFX 3D: Toon-шейдинг с контуром',l:'glsl',c:`// Toon / cel shading: ступенчатый свет, цветные тени, блик-«пятно», rim light.
// Контур: если луч не попал в объект, но прошёл очень близко — рисуем линию.
// Вращайте мышью/пальцем.
float smin(float a, float b, float k){ float h = clamp(0.5 + 0.5*(b - a)/k, 0.0, 1.0); return mix(b, a, h) - k*h*(1.0 - h); }
float map(vec3 p){
  float a = length(p) - 0.8;
  float b = length(p - vec3(sin(iTime*1.3)*1.1, cos(iTime*0.9)*0.5, cos(iTime*1.3)*0.4)) - 0.35;
  return smin(a, b, 0.4);
}
void mainImage(out vec4 o, in vec2 f){
  vec2 uv = (f - 0.5*iResolution.xy) / iResolution.y;
  vec3 ro = camPos(4.0), rd = camMat(ro) * normalize(vec3(uv, 1.6));
  vec3 L = normalize(vec3(0.6, 0.8, 0.5));
  vec2 g = fract(f/12.0) - 0.5;      // полутоновые точки на фоне
  vec3 c = mix(vec3(0.95, 0.88, 0.75), vec3(0.85, 0.7, 0.55), (1.0 - smoothstep(0.26, 0.3, length(g))) * (f.y/iResolution.y));
  float t = 0.0, dmin = 1e3; bool hit = false;
  for(int i = 0; i < 80; i++){
    float d = map(ro + rd*t);
    dmin = min(dmin, d/(t + 0.5));
    if(d < 0.001){ hit = true; break; }
    t += d; if(t > 12.0) break;
  }
  if(hit){
    vec3 p = ro + rd*t; vec2 e = vec2(0.001, 0.0);
    vec3 n = normalize(vec3(map(p+e.xyy) - map(p-e.xyy), map(p+e.yxy) - map(p-e.yxy), map(p+e.yyx) - map(p-e.yyx)));
    float ndl = dot(n, L), ndv = max(dot(n, -rd), 0.0);
    float lit = 0.5*smoothstep(-0.05, 0.0, ndl) + 0.5*smoothstep(0.45, 0.5, ndl);   // 3 ступени света
    vec3 base = vec3(0.95, 0.45, 0.3);
    c = mix(base*vec3(0.35, 0.25, 0.55), base, lit);                                 // цветная тень
    c = mix(c, vec3(1.0), smoothstep(0.96, 0.97, dot(n, normalize(L - rd))));        // блик
    c += vec3(1.0, 0.8, 0.6) * smoothstep(0.55, 0.6, 1.0 - ndv) * smoothstep(0.0, 0.3, ndl) * 0.4;   // rim
    c *= smoothstep(0.1, 0.2, ndv);                                                  // тёмный край
  } else c = mix(c, vec3(0.08, 0.04, 0.1), 1.0 - smoothstep(0.008, 0.014, dmin));    // контур
  o = vec4(c, 1.0);
}`},
{n:'VFX 3D: Лава (Вороной + fbm, свечение трещин)',l:'glsl',c:`// Лава: ячейки Вороного — плиты застывшей корки, трещины между ними светятся.
// fbm смещает плиты и добавляет детали, у горизонта — дымка. Вращайте мышью/пальцем.
`+NZ+`vec2 voro(vec2 p){
  vec2 i = floor(p), f = fract(p); float d1 = 8.0, d2 = 8.0;
  for(int y = -1; y <= 1; y++) for(int x = -1; x <= 1; x++){
    vec2 g = vec2(float(x), float(y));
    vec2 r = vec2(h(i + g), h(i + g + 17.3));
    r = 0.5 + 0.5*sin(iTime*0.3 + 6.2831853*r);
    float d = length(g + r - f);
    if(d < d1){ d2 = d1; d1 = d; } else if(d < d2) d2 = d;
  }
  return vec2(d1, d2);
}
vec3 lava(vec2 p){
  p += vec2(iTime*0.05, 0.0) + 0.3*vec2(fbm(p + iTime*0.05), fbm(p + 7.0));
  vec2 v = voro(p*1.5);
  float crack = 1.0 - smoothstep(0.0, 0.2, v.y - v.x);
  float crust = 0.5 + fbm(p*5.0);
  vec3 hot = mix(vec3(0.9, 0.15, 0.0), vec3(1.0, 0.85, 0.3), crack*crack);
  vec3 c = vec3(0.05, 0.035, 0.03)*crust;
  c += vec3(0.35, 0.06, 0.0) * (1.0 - crack) * fbm(p*3.0 + iTime*0.2) * 0.5;   // тёплый отсвет корки
  return mix(c, hot*2.5, crack);
}
void mainImage(out vec4 o, in vec2 f){
  vec2 uv = (f - 0.5*iResolution.xy) / iResolution.y;
  vec3 ro = camPos(3.0); ro.y = max(ro.y, 0.3);
  vec3 rd = camMat(ro) * normalize(vec3(uv, 1.5));
  vec3 c = mix(vec3(0.25, 0.06, 0.02), vec3(0.02, 0.01, 0.02), clamp(rd.y*2.0, 0.0, 1.0));
  if(rd.y < 0.0){
    float t = -ro.y / rd.y;
    c = mix(lava((ro + rd*t).xz), c, 1.0 - exp(-t*0.12));
  }
  o = vec4(pow(c/(1.0 + c), vec3(0.4545)), 1.0);
}`},
{n:'VFX 3D: Дым + объёмный свет (god rays)',l:'glsl',c:`// Объёмный свет: ray marching сквозь 3D-дым (fbm), свет прожектора сверху — конус.
// Накапливаем рассеянный свет и считаем пропускание (закон Бера). Вращайте мышью/пальцем.
// N — число шагов: уменьшите на слабом GPU.
`+N3+`#define N 48
const vec3 LP = vec3(0.0, 3.0, 0.0);
float smoke(vec3 p){
  float d = fbm3(p*0.9 + vec3(0.0, -iTime*0.2, 0.0)) - 0.4;
  return clamp(d*2.5, 0.0, 1.0) * (1.0 - smoothstep(-0.5, 2.5, p.y)) * (1.0 - smoothstep(2.0, 4.5, length(p.xz)));
}
float spot(vec3 p){
  vec3 lv = p - LP; float dist = length(lv);
  return smoothstep(0.6, 0.9, dot(lv/dist, vec3(0.0, -1.0, 0.0))) / (1.0 + 0.12*dist*dist);
}
void mainImage(out vec4 o, in vec2 f){
  vec2 uv = (f - 0.5*iResolution.xy) / iResolution.y;
  vec3 ro = camPos(5.0); ro.y = max(ro.y, -0.8);
  vec3 rd = camMat(ro) * normalize(vec3(uv, 1.5));
  float tmax = 9.0;
  vec3 bg = vec3(0.01, 0.012, 0.02);
  if(rd.y < 0.0){
    tmax = min(tmax, (-1.0 - ro.y)/rd.y);
    bg += vec3(1.0, 0.85, 0.6) * spot(ro + rd*tmax) * 0.8;     // пятно света на полу
  }
  float dt = (tmax - 0.5)/float(N);
  float t = 0.5 + dt*fract(sin(dot(f, vec2(12.9898, 78.233)))*43758.5453);   // джиттер против полос
  vec3 acc = vec3(0.0); float T = 1.0;
  for(int i = 0; i < N; i++){
    vec3 p = ro + rd*t;
    float d = smoke(p);
    if(d > 0.005){
      acc += T * d * dt * spot(p) * vec3(1.0, 0.85, 0.6) * 6.0;
      T *= exp(-d*dt);
    }
    t += dt;
  }
  vec3 c = bg*T + acc;
  o = vec4(pow(c/(1.0 + c), vec3(0.4545)), 1.0);
}`},
{n:'VFX 3D: Volumetric clouds / дымовая граната (как в CS2)',l:'glsl',c:`// Объёмное облако: расширяется как дым гранаты (8 с цикл), потом рассеивается.
// Beer–Lambert (затухание), shadow march к свету, фаза Хеньи–Гринштейна (свет «просвечивает»).
// Вращайте мышью/пальцем. N — число шагов: уменьшите на слабом GPU.
`+N3+`#define N 40
float dens(vec3 p, bool full){
  float T = mod(iTime, 8.0);
  float R = 1.5*(1.0 - exp(-T*1.8));
  float fade = 1.0 - smoothstep(5.5, 8.0, T);
  float base = clamp((R - length(p*vec3(1.0, 1.25, 1.0))) / (R*0.6 + 0.001), 0.0, 1.0);
  vec3 q = p*1.8 + vec3(0.0, -iTime*0.15, 0.0);
  float f;
  if(full) f = fbm3(q); else f = n3(q)*0.65 + n3(q*2.0)*0.35;
  return clamp(base*1.4 - (1.0 - f)*0.55, 0.0, 1.0) * fade;
}
vec2 sph(vec3 ro, vec3 rd, float r){
  float b = dot(ro, rd), c = dot(ro, ro) - r*r, h = b*b - c;
  if(h < 0.0) return vec2(-1.0);
  h = sqrt(h); return vec2(-b - h, -b + h);
}
void mainImage(out vec4 o, in vec2 f){
  vec2 uv = (f - 0.5*iResolution.xy) / iResolution.y;
  vec3 ro = camPos(5.0); ro.y = max(ro.y, -0.8);
  vec3 rd = camMat(ro) * normalize(vec3(uv, 1.5));
  vec3 L = normalize(vec3(0.6, 0.8, 0.3));
  vec3 bg; float tf = 1e3;
  if(rd.y < 0.0){
    tf = (-1.2 - ro.y)/rd.y;
    vec3 q = ro + rd*tf;
    float ck = mod(floor(q.x) + floor(q.z), 2.0);
    bg = mix(vec3(0.25, 0.27, 0.3), vec3(0.4, 0.42, 0.45), ck) * exp(-tf*0.05);
  } else bg = mix(vec3(0.6, 0.7, 0.85), vec3(0.3, 0.5, 0.8), rd.y);
  vec3 S = vec3(0.0); float T = 1.0;
  vec2 b = sph(ro, rd, 1.8);
  float t0 = max(b.x, 0.0), t1 = min(b.y, tf);
  if(b.y > 0.0 && t1 > t0){
    float dt = (t1 - t0)/float(N);
    float t = t0 + dt*fract(sin(dot(f, vec2(12.9898, 78.233)))*43758.5453);
    float g = 0.35, cs = dot(rd, L);
    float ph = (1.0 - g*g) / pow(1.0 + g*g - 2.0*g*cs, 1.5);   // Хеньи–Гринштейн
    for(int i = 0; i < N; i++){
      if(t > t1) break;
      vec3 p = ro + rd*t;
      float d = dens(p, true);
      if(d > 0.01){
        float tl = 0.0;
        for(int j = 1; j <= 4; j++) tl += dens(p + L*float(j)*0.25, false);
        float sh = exp(-tl*0.9);
        vec3 amb = mix(vec3(0.25, 0.3, 0.4), vec3(0.55, 0.6, 0.7), clamp(p.y*0.4 + 0.5, 0.0, 1.0));
        vec3 li = vec3(1.0, 0.95, 0.85)*1.6*sh*ph + amb*0.8;
        float a = exp(-d*3.0*dt);
        S += T*(1.0 - a)*0.92*li; T *= a;
        if(T < 0.02) break;
      }
      t += dt;
    }
  }
  vec3 c = bg*T + S;
  o = vec4(pow(c/(1.0 + c), vec3(0.4545)), 1.0);
}`}
);
