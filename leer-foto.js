// Lee un código de barras en una foto. Prueba la foto en varios tamaños, giros y recortes.
// No realza la imagen: con una foto real, el realce deformó las barras y dio un número equivocado que pasaba el control.
self.leerFoto=async function(b,op,avance){
 const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true}),t0=performance.now();let n=0;
 const W=b.width,H=b.height,M=Math.max(W,H),TOPE=4000/M;
 const probar=async(w,h,pinta)=>{c.width=Math.round(w);c.height=Math.round(h);x.imageSmoothingQuality='high';x.save();pinta();x.restore();n++;
  const r=(await ZXingWASM.readBarcodes(x.getImageData(0,0,c.width,c.height),op)).find(r=>r.isValid&&r.text);if(avance)avance(n);return r&&{text:r.text,format:r.format}};
 const entera=(k,g=0)=>{const w=W*k,h=H*k,a=g*Math.PI/180,C=Math.abs(Math.cos(a)),S=Math.abs(Math.sin(a)),w2=w*C+h*S,h2=w*S+h*C;return probar(w2,h2,()=>{x.fillStyle='#888';x.fillRect(0,0,w2,h2);x.translate(w2/2,h2/2);x.rotate(a);x.drawImage(b,-w/2,-h/2,w,h)})};
 // Cada paso usa una imagen distinta: si no, dos lecturas iguales no prueban nada.
 const esc=[1,1.5,2,.7,.5,.35,1.25].map(k=>Math.min(k,TOPE)).filter((k,i,a)=>a.findIndex(q=>Math.abs(q-k)<.08)===i);
 const pasos=esc.map(k=>()=>entera(k));
 const rec=[];for(let i=0;i<3;i++)for(let j=0;j<4;j++)rec.push([i,j]);rec.sort((p,q)=>Math.hypot(p[0]-1,p[1]-1.5)-Math.hypot(q[0]-1,q[1]-1.5));
 const [nx,ny]=W<H?[3,4]:[4,3];
 for(const [i,j] of rec){const u=W<H?i:j,v=W<H?j:i,w=W*.5,h=H*.4,k=Math.min(2,2000/Math.max(w,h)),sx=(W-w)*u/(nx-1),sy=(H-h)*v/(ny-1);pasos.push(()=>probar(w*k,h*k,()=>x.drawImage(b,sx,sy,w,h,0,0,w*k,h*k)))}
 for(const g of[12,-12,25,-25,40,-40])pasos.push(()=>entera(Math.min(1,1800/M),g));
 // Se acepta con 3 lecturas iguales y ninguna distinta. Si hubo alguna distinta, tiene que ganar por 3.
 const votos=new Map();
 for(const p of pasos){const r=await p();if(r){const v=votos.get(r.text)||{...r,n:0};v.n++;votos.set(r.text,v);const otras=Math.max(0,...[...votos.values()].filter(o=>o!==v).map(o=>o.n));if(v.n-otras>=3)return{text:v.text,format:v.format,paso:n,ms:Math.round(performance.now()-t0)}}if(performance.now()-t0>15000)break}
 const l=[...votos.values()];return l.length===1?{text:l[0].text,format:l[0].format,dudoso:true,paso:n,ms:Math.round(performance.now()-t0)}:null;
};
