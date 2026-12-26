// ZIP (без сжатия)
function zip(files){const T=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0}
 const crc=d=>{let c=-1;for(let i=0;i<d.length;i++)c=T[(c^d[i])&255]^(c>>>8);return(c^-1)>>>0};
 const pk=(len,s)=>{const d=new DataView(new ArrayBuffer(len));for(const[o,z,v]of s)z==4?d.setUint32(o,v,true):d.setUint16(o,v,true);return new Uint8Array(d.buffer)};
 const E=new TextEncoder(),out=[],cd=[];let off=0;
 for(const f of files){const nm=E.encode(f.name),c=crc(f.data),n=f.data.length;
  out.push(pk(30,[[0,4,0x04034b50],[4,2,20],[6,2,0x800],[12,2,33],[14,4,c],[18,4,n],[22,4,n],[26,2,nm.length]]),nm,f.data);
  cd.push(pk(46,[[0,4,0x02014b50],[4,2,20],[6,2,20],[8,2,0x800],[14,2,33],[16,4,c],[20,4,n],[24,4,n],[28,2,nm.length],[42,4,off]]),nm);
  off+=30+nm.length+n}
 let cs=0;for(const x of cd)cs+=x.length;
 return new Blob([...out,...cd,pk(22,[[0,4,0x06054b50],[8,2,files.length],[10,2,files.length],[12,4,cs],[16,4,off]])],{type:'application/zip'})}

