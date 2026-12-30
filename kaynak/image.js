import {W} from './printer.js';
export const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const ctx2=c=>c.getContext('2d',{willReadFrequently:true});
export function loadSvg(svg){return new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>no(new Error('Resim açılamadı.'));i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)})}
// Renkli çizimi boyama kitabı çizgisine çevirir
export function outline(src,limit=26,dark=80){
  const w=src.width,h=src.height,d=ctx2(src).getImageData(0,0,w,h).data,m=new Uint8Array(w*h);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const p=(y*w+x)*4;if(d[p]*.3+d[p+1]*.59+d[p+2]*.11<dark){m[y*w+x]=1;continue}
    if(x>1&&y>1&&x<w-2&&y<h-2){let k=0;for(const q of [8,w*8,w*4+4,w*4-4]){const a=p-q,b=p+q;k=Math.max(k,Math.abs(d[a]-d[b]),Math.abs(d[a+1]-d[b+1]),Math.abs(d[a+2]-d[b+2]))}if(k>limit)m[y*w+x]=1}
  }return m;
}
export function threshold(src,t=150){const d=ctx2(src).getImageData(0,0,src.width,src.height).data,m=new Uint8Array(d.length/4);for(let i=0;i<m.length;i++)m[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11<t?1:0;return m}
export function dither(src,bright=0){
  const w=src.width,h=src.height,d=ctx2(src).getImageData(0,0,w,h).data,g=new Float32Array(w*h),hist=new Uint32Array(256);
  for(let i=0;i<g.length;i++){g[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;hist[g[i]|0]++}
  let lo=0,hi=255,s=0;const cut=g.length*.01;while(lo<254&&(s+=hist[lo])<cut)lo++;s=0;while(hi>lo+1&&(s+=hist[hi])<cut)hi--;
  const gam=Math.pow(2,-bright/2),m=new Uint8Array(w*h);
  for(let i=0;i<g.length;i++)g[i]=Math.pow(Math.min(1,Math.max(0,(g[i]-lo)/(hi-lo))),.75*gam)*255;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,b=g[i]<128,e=(g[i]-(b?0:255))/8;m[i]=b?1:0;
    if(x+1<w)g[i+1]+=e;if(x+2<w)g[i+2]+=e;if(y+1<h){if(x)g[i+w-1]+=e;g[i+w]+=e;if(x+1<w)g[i+w+1]+=e}if(y+2<h)g[i+2*w]+=e}
  return m;
}
const blur=(g,w,h,r)=>{ // kutu bulanıklığı, iki yönde
  const pass=(a,n,m,sn,sm)=>{const o=new Float32Array(a.length),k=2*r+1;for(let j=0;j<m;j++){let s=0;const at=i=>a[j*sm+Math.min(n-1,Math.max(0,i))*sn];for(let i=-r;i<=r;i++)s+=at(i);for(let i=0;i<n;i++){o[j*sm+i*sn]=s/k;s+=at(i+r+1)-at(i-r)}}return o};
  return pass(pass(g,w,h,1,w),h,w,w,1)};
// Anime: ince çizgiler tam siyah, gölgeler hafif noktalı
export function anime(src,bright=0){
  const w=src.width,h=src.height,d=ctx2(src).getImageData(0,0,w,h).data,g=new Float32Array(w*h),hist=new Uint32Array(256);
  for(let i=0;i<g.length;i++){g[i]=d[i*4]*.3+d[i*4+1]*.59+d[i*4+2]*.11;hist[g[i]|0]++}
  let lo=0,hi=255,s=0;while(lo<254&&(s+=hist[lo])<g.length*.005)lo++;s=0;while(hi>lo+1&&(s+=hist[hi])<g.length*.08)hi--;hi=Math.max(hi,lo+40);
  for(let i=0;i<g.length;i++)g[i]=Math.min(1,Math.max(0,(g[i]-lo)/(hi-lo)));
  const near=blur(g,w,h,4),m=new Uint8Array(w*h),t=new Float32Array(w*h),line=.13+bright*.06,black=.2-bright*.08;
  for(let i=0;i<g.length;i++){const ink=near[i]-g[i]>line||g[i]<black;const v=g[i]>.9?1:1-(1-g[i])*(.62-bright*.3);t[i]=ink?0:v;if(ink)m[i]=1}
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(m[i])continue;const b=t[i]<.5,e=(t[i]-(b?0:1))/8;if(b)m[i]=1;
    if(x+1<w)t[i+1]+=e;if(x+2<w)t[i+2]+=e;if(y+1<h){if(x)t[i+w-1]+=e;t[i+w]+=e;if(x+1<w)t[i+w+1]+=e}if(y+2<h)t[i+2*w]+=e}
  return m;
}
export const filter=(c,mode,b=0)=>mode==='anime'?anime(c,b):mode==='foto'?dither(c,b):mode==='boya'?outline(c,34-b*14,70):threshold(c,140-b*50);
export function toCanvas(m,w,h){const c=canvas(w,h),x=ctx2(c),im=x.createImageData(w,h);for(let i=0;i<m.length;i++){const v=m[i]?0:255;im.data[i*4]=im.data[i*4+1]=im.data[i*4+2]=v;im.data[i*4+3]=255}x.putImageData(im,0,0);return c}
export function drawn(img,w,h){const c=canvas(w,h),x=ctx2(c);x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(img,0,0,w,h);return c}
// Üstteki ve alttaki boşluğu atar: daha hızlı baskı, daha az kâğıt
export function trim(m,w,h,pad=6){let a=0,b=h-1;const has=y=>{for(let x=0;x<w;x++)if(m[y*w+x])return true};while(a<h&&!has(a))a++;if(a===h)return{m:new Uint8Array(0),h:0};while(!has(b))b--;a=Math.max(0,a-pad);b=Math.min(h-1,b+pad);return{m:m.slice(a*w,(b+1)*w),h:b-a+1}}
export const stack=(...p)=>{const h=p.reduce((s,q)=>s+q.h,0),m=new Uint8Array(h*W);let o=0;for(const q of p){m.set(q.m,o*W);o+=q.h}return{m,h}};
export function center(p,w){const o=(W-w)>>1,m=new Uint8Array(W*p.h);for(let y=0;y<p.h;y++)m.set(p.m.subarray(y*w,(y+1)*w),y*W+o);return{m,h:p.h}}
export function textMono(text,size,align='center',font='Baloo 2'){
  const c=canvas(8,8),x=ctx2(c),f=`700 ${size}px "${font}", sans-serif`;x.font=f;const max=W-8,lines=[];
  for(const par of text.replace(/\s+$/,'').split('\n')){let l='';
    for(let word of par.split(' ')){
      const t=l?l+' '+word:word;if(x.measureText(t).width<=max){l=t;continue}
      if(l){lines.push(l);l=''}
      while(x.measureText(word).width>max){let n=word.length;while(n>1&&x.measureText(word.slice(0,n)).width>max)n--;lines.push(word.slice(0,n));word=word.slice(n)}
      l=word}
    lines.push(l)}
  const lh=Math.round(size*1.25),h=lh*lines.length+Math.round(size*.4);c.width=W;c.height=h;x.fillStyle='#fff';x.fillRect(0,0,W,h);x.fillStyle='#000';x.font=f;x.textAlign=align;x.textBaseline='alphabetic';
  const px=align==='left'?4:align==='right'?W-4:W/2;lines.forEach((l,i)=>x.fillText(l,px,lh*i+size*1.05));
  return trim(threshold(c),W,h);
}
