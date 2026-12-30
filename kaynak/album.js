// Telefona eklenen resimler. Yalnızca bu cihazda (IndexedDB) durur, hiçbir yere gönderilmez.
const rq=r=>new Promise((ok,no)=>{r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
let dbp;const db=()=>dbp??=new Promise((ok,no)=>{const r=indexedDB.open('cink',1);r.onupgradeneeded=()=>{r.result.createObjectStore('album',{keyPath:'id'});r.result.createObjectStore('gelen',{autoIncrement:true})};r.onsuccess=()=>ok(r.result);r.onerror=()=>{dbp=null;no(r.error)}});
const st=async(n,m='readonly')=>(await db()).transaction(n,m).objectStore(n);
export let ids=[];
export async function load(){ids=(await rq((await st('album')).getAllKeys())).sort((a,b)=>b-a);return ids}
export const get=async id=>rq((await st('album')).get(+id));
export const put=async x=>rq((await st('album','readwrite')).put(x));
export async function remove(id){await rq((await st('album','readwrite')).delete(+id));ids=ids.filter(i=>i!==+id)}
let last=0;
// Kenardaki tek renk boşluğu kırpar, küçültür ve kaydeder
export async function add(file){
  const bmp=await createImageBitmap(file),k=Math.min(1,900/bmp.width,2400/bmp.height),w=Math.max(1,Math.round(bmp.width*k)),h=Math.max(1,Math.round(bmp.height*k));
  const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d',{willReadFrequently:true});x.fillStyle='#fff';x.fillRect(0,0,w,h);x.drawImage(bmp,0,0,w,h);bmp.close();
  const d=x.getImageData(0,0,w,h).data,b=[d[0],d[1],d[2]];let l=w,t=h,r=-1,m=-1;
  for(let y=0;y<h;y++)for(let i=0;i<w;i++){const p=(y*w+i)*4;if(Math.abs(d[p]-b[0])+Math.abs(d[p+1]-b[1])+Math.abs(d[p+2]-b[2])>60){if(i<l)l=i;if(i>r)r=i;if(y<t)t=y;if(y>m)m=y}}
  let o=c;if(r-l>40&&m-t>40){const q=8;l=Math.max(0,l-q);t=Math.max(0,t-q);r=Math.min(w-1,r+q);m=Math.min(h-1,m+q);o=document.createElement('canvas');o.width=r-l+1;o.height=m-t+1;o.getContext('2d').drawImage(c,-l,-t)}
  const blob=await new Promise(ok=>o.toBlob(ok,'image/webp',.9));if(!blob)throw new Error('kayıt');
  last=Math.max(Date.now(),last+1);await put({id:last,blob,mode:'anime'});ids=[last,...ids];return last;
}
// "Paylaş > Cink" ile gelip bekleyenler
export async function takeShared(){const s=await st('gelen','readwrite'),a=await rq(s.getAll());if(a.length)await rq(s.clear());return a}
