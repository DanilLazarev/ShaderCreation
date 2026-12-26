function mk(cv){const gl=cv.getContext('webgl2',{preserveDrawingBuffer:true,antialias:false});if(!gl)return null;let pr=null,u={};const tx=[null,null];
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return[o,gl.getShaderInfoLog(o)||'',gl.getShaderParameter(o,gl.COMPILE_STATUS)]};
 return{reset(){pr=null;u={};tx[0]=tx[1]=null},dispose(){const x=gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()},
 max(){return Math.min(gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),gl.getParameter(gl.MAX_TEXTURE_SIZE),gl.getParameter(gl.MAX_VIEWPORT_DIMS)[0])},
 setTex(i,s){if(gl.isContextLost())return;if(!s){if(tx[i])gl.deleteTexture(tx[i]);tx[i]=null;return}
  if(!tx[i])tx[i]=gl.createTexture();gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tx[i]);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s);gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT)},
 compile(fs){if(gl.isContextLost())return'Контекст WebGL потерян, жду восстановления…';const[v]=sh(gl.VERTEX_SHADER,VS),[f,lf,ok]=sh(gl.FRAGMENT_SHADER,fs);if(!ok)return lf||'Ошибка компиляции';
  const p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))return gl.getProgramInfoLog(p);
  if(pr)gl.deleteProgram(pr);pr=p;u={};for(const k of['iResolution','iTime','iMouse','iFrame','iChannel0','iChannel1','iCam'])u[k]=gl.getUniformLocation(p,k);return''},
 draw(t,f,w,h,m,cm){if(!pr||gl.isContextLost())return;if(cv.width!=w||cv.height!=h){cv.width=w;cv.height=h}gl.viewport(0,0,w,h);gl.useProgram(pr);
  gl.uniform3f(u.iResolution,w,h,1);gl.uniform1f(u.iTime,t);gl.uniform4fv(u.iMouse,m);gl.uniform3fv(u.iCam,cm||[0,.3,1]);gl.uniform1i(u.iFrame,f);for(let i=0;i<2;i++){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tx[i]);gl.uniform1i(u['iChannel'+i],i)}gl.drawArrays(gl.TRIANGLES,0,3)}}}

