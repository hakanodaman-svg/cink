import PICS from './pics.json';import STYLES from './styles.json';import CINK from './cinkanime.json';
import {Style,Avatar} from '@dicebear/core/lite';import {chibi} from './chibi.js';
import {loadSvg,outline,threshold,drawn,trim} from './image.js';
const G={
 anime:['Anime',s=>chibi(s,'anime')],kulakli:['Kulaklılar',s=>chibi(s,'kulakli')],prenses:['Prenses ve peri',s=>chibi(s,'prenses')],
 ayicik:['Ayıcık',s=>av('bears',s,{eyesVariant:['bright','closed','dots','happy','joy','lashes','round','smiling','sparkle','wink','oval'],mouthVariant:['bear','bigSmile','cheer','grin','laugh','open','smile','softSmile','tongue'],browsProbability:0,glassesProbability:0,headwearProbability:55,furColor:['#eadcc6','#c88d48','#b9785a'],hatColor:['#e3a43b','#4a9fe0','#d9567b'],clothingColor:['#8bb174','#4a9fe0','#e3a43b','#e46f55']}),1],
 kedi:['Kedicik',s=>av('cats',s,{eyesVariant:['dilated','happy','round','up','wide','wink'],mouthVariant:['blep','cat','grin','open','smile'],furColor:['#f0dcb1','#e9e4da','#c5cbd2']}),1],
 kopek:['Köpecik',s=>av('dogs',s,{eyesVariant:['button','happy','puppy','round','up','wink'],furColor:['#e9e4da','#ecddb9','#e0b771']}),1],
 cocuk:['Çocuklar',s=>av('jonna-kids',s,{skinColor:['#ffffff'],hairColor:['#fff3d0'],backgroundColor:['#ffffff'],clothesColor:['#ffffff'],mouthVariant:['beam','content','grin','laugh','open','smile','teeth','tongue'],eyebrowsProbability:0,hearingAidProbability:0,glassesProbability:0}),1],
 manga:['Manga yüz',s=>av('lorelei',s,{beardProbability:0,mouthVariant:Array.from({length:18},(_,i)=>'happy'+String(i+1).padStart(2,'0')),hairAccessoriesProbability:35})],
};
const cache={};
function av(n,s,o){cache[n]??=new Style(STYLES[n]);return new Avatar(cache[n],{seed:'p'+s,backgroundColor:['#ffffff'],...o}).toString()}
const NAMES={hayvan:'Hayvanlar',masal:'Masal ve parti',yiyecek:'Tatlı ve yemek',yuz:'Yüzler ve kalpler',cicek:'Çiçekler',gok:'Gökyüzü',insan:'İnsanlar',oyun:'Spor ve müzik',giysi:'Giysiler',tasit:'Taşıtlar',yer:'Yerler',esya:'Eşyalar'};
const byId={};for(const k in PICS)for(const p of PICS[k])byId[p[0]]=p;
export const TOTAL=Object.keys(byId).length+CINK.length;
export const cinkUrls=CINK.map(c=>`cink-anime/${c[0]}.webp`);export const cinkUrl=k=>`cink-anime/${k.slice(2)}.webp`;
export const randomCink=()=>'k:'+CINK[Math.floor(Math.random()*CINK.length)][0];
export const cats=[['cink','Cink Anime'],...Object.keys(G).slice(0,6).map(k=>[k,G[k][0]]),...Object.keys(NAMES).map(k=>[k,NAMES[k]]),...Object.keys(G).slice(6).map(k=>[k,G[k][0]])];
export const endless=k=>k in G;
export const keysOf=(c,from,n)=>c==='cink'?CINK.slice(from,from+n).map(x=>'k:'+x[0]):c in G?Array.from({length:n},(_,i)=>`${c}:${from+i}`):(PICS[c]||[]).slice(from,from+n).map(p=>'p:'+p[0]);
const low=s=>s.toLocaleLowerCase('tr');
export const nameOf=k=>{const[a,b]=k.split(':');return a==='k'?'Cink Anime':a==='p'?byId[b]?.[1]??'':G[a]?.[0]??''};
export function search(q){const w=low(q).trim().split(/\s+/),hit=[];for(const id in byId){const p=byId[id],n=low(p[1]),t=n+' '+low(p[2]);if(w.every(x=>t.includes(x)))hit.push([w.every(x=>(' '+n).includes(' '+x))?0:1,id])}return[...CINK.filter(c=>w.every(x=>('cink anime '+c[1]).split(' ').some(y=>y.startsWith(x)))).map(c=>'k:'+c[0]),...hit.sort((a,b)=>a[0]-b[0]).map(h=>'p:'+h[1])]}
export function randomKey(){const r=Math.random(),g=Object.keys(G);if(r<.55){return`${g[Math.floor(Math.random()*6)]}:${Math.floor(Math.random()*1e5)}`}const c=['hayvan','masal','yiyecek','cicek','gok'],l=PICS[c[Math.floor(Math.random()*5)]];return'p:'+l[Math.floor(Math.random()*l.length)][0]}
export const svgOf=k=>{const[a,b]=k.split(':');if(a==='p'){const p=byId[b];return p&&`<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 4 64 64">${p[3]}</svg>`}return G[a]?.[1](+b)};
export const needsLine=k=>!!G[k.split(':')[0]]?.[2];
// Anahtarı, istenen genişlikte siyah-beyaz baskı verisine çevirir
export async function mono(k,w){
  const svg=svgOf(k);if(!svg)throw new Error('Resim bulunamadı.');
  const vb=svg.match(/viewBox="([^"]+)"/)[1].split(/\s+/).map(Number),h=Math.round(w*vb[3]/vb[2]);
  const sized=svg.replace(/^<svg[^>]*>/,t=>t.replace(/\s(width|height)="[^"]*"/g,'').replace('<svg',`<svg width="${w}" height="${h}"`));
  const c=drawn(await loadSvg(sized),w,h),m=needsLine(k)?outline(c):threshold(c);
  return{...trim(m,w,h),w};
}
