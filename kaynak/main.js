import {Printer,encode,W} from './printer.js';
import {cats,endless,keysOf,nameOf,search,randomKey,mono,needsLine,TOTAL,cinkUrl,cinkUrls,randomCink} from './lib.js';
import {toCanvas,textMono,center,stack,drawn,filter,trim} from './image.js';
import * as album from './album.js';
const $=s=>document.querySelector(s),store={get(k,d){try{return JSON.parse(localStorage.getItem('cink.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('cink.'+k,JSON.stringify(v))}catch{}}};
const set=store.get('set',{dark:3,speed:10}),pr=new Printer();
let favs=store.get('favs',[]),recent=store.get('recent',[]),label=store.get('label','');
const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
/* ---- mesaj ---- */
let toastT;function toast(t,ms=3500){const b=$('#toast');b.textContent=t;b.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>b.classList.remove('on'),ms)}
/* ---- yazıcı ---- */
function status(){const b=$('#status'),t=$('#status span');b.className=pr.connected?'ok':pr.opening?'wait':'';
  t.textContent=pr.opening?'Bağlanıyor':pr.connected?(pr.state.noPaper?'Kâğıt yok':'Hazır'+(pr.state.battery!=null?` · %${pr.state.battery}`:'')):'Yazıcıyı bağla'}
pr.on=status;
const say=e=>e.name==='NotFoundError'?'Yazıcı seçilmedi.':e.name==='NetworkError'||/GATT/i.test(e.message)?'Bağlanamadı. Yazıcı açık mı? Öteki yazıcı uygulaması kapalı mı?':e.message||'Bir sorun oldu.';
async function connect(all){
  if(!pr.supported){$('#noble').showModal();return false}
  try{if(pr.dev&&!all){try{await pr.open();return true}catch{pr.forget();toast('Yazıcı bulunamadı. Açık olduğuna bak, sonra bir daha dokun.');return false}}await pr.choose(all);toast('Yazıcı hazır!');return true}catch(e){toast(say(e));return false}
}
$('#status').onclick=()=>pr.connected?$('#settings').showModal():connect();
const ENERGY=[3500,5500,8000,12000,18000];
async function doPrint(job,btn,sharp){
  if(pr.printing||btn.disabled)return;
  if(!job||!job.h){toast('Basılacak bir şey yok.');return}
  btn.disabled=true;const old=btn.firstElementChild.textContent,fill=v=>btn.style.setProperty('--p',v);
  try{
    if(!pr.connected&&!await connect())return;
    btn.firstElementChild.textContent='Basılıyor';
    await pr.print(encode(job.m,job.h,{energy:ENERGY[set.dark-1],speed:set.speed,sharp}),v=>fill(v));
    navigator.vibrate?.(40);return true;
  }catch(e){toast(say(e),6000)}finally{btn.disabled=false;btn.firstElementChild.textContent=old;fill(0)}
}
/* ---- kütüphane ---- */
let cat='cink',list=null,shown=0,gen=0;const STEP=30,grid=$('#grid'),memo=new Map();
const isAlb=k=>k.startsWith('a:'),isCink=k=>k.startsWith('k:');
const kmode=store.get('kmode',{});
async function picture(k){if(isAlb(k))return album.get(k.slice(2));const r=await fetch(cinkUrl(k));if(!r.ok)throw new Error('Resim indirilemedi. İnternet var mı?');return{id:k,blob:await r.blob(),mode:kmode[k]||'anime'}}
const keyId=k=>isAlb(k)?+k.slice(2):k;
async function thumb(k,box){
  try{if(isCink(k)){const i=new Image();i.alt='';i.onerror=()=>box.remove();i.src=cinkUrl(k);box.replaceChildren(i);return}
    if(isAlb(k)){const a=await album.get(k.slice(2)),i=new Image();i.alt='';const u=URL.createObjectURL(a.blob);i.onload=i.onerror=()=>URL.revokeObjectURL(u);i.src=u;box.replaceChildren(i);return}
    let c=memo.get(k);if(!c){const w=needsLine(k)?384:192,p=await mono(k,w);c=toCanvas(p.m,w,p.h);memo.set(k,c);if(memo.size>300)memo.delete(memo.keys().next().value)}
    const v=document.createElement('canvas');v.width=c.width;v.height=c.height;v.getContext('2d').drawImage(c,0,0);box.replaceChildren(v)}catch{box.remove()}
}
const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){seen.unobserve(e.target);thumb(e.target.dataset.k,e.target)}}),{rootMargin:'500px'});
const more=new IntersectionObserver(es=>es.some(e=>e.isIntersecting)&&fillGrid(),{rootMargin:'900px'});
function fillGrid(){
  const ks=list?list.slice(shown,shown+STEP):keysOf(cat,shown,STEP);if(!ks.length)return;
  for(const k of ks){const b=el('button','pic');b.dataset.k=k;b.setAttribute('aria-label',nameOf(k)||'Resim');grid.append(b);seen.observe(b)}
  shown+=ks.length;more.unobserve($('#end'));more.observe($('#end'));
}
function open(c,l=null){cat=c;list=l;shown=0;seen.disconnect();grid.replaceChildren();
  document.querySelectorAll('#cats button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===c));
  $('#empty').hidden=!(l&&!l.length);$('#empty').textContent=c==='album'?'Sevdiğin resimleri buraya ekle. Yalnızca bu telefonda durur.':c==='fav'?'Beğendiğin resimde kalbe dokun, burada birikir.':c==='son'?'Bastığın resimler burada durur.':'Bu adla resim çıkmadı.';
  if(c==='album'){const b=el('button','pic plus','+');b.id='plus';b.setAttribute('aria-label','Resim ekle');grid.append(b)}
  fillGrid()}
for(const[k,n]of[['fav','♥'],['son','Son'],['album','Albümüm'],...cats]){const b=el('button','',n);b.dataset.c=k;if(k==='fav')b.setAttribute('aria-label','Favoriler');b.onclick=()=>{$('#q').value='';open(k,k==='fav'?[...favs]:k==='son'?[...recent]:k==='album'?album.ids.map(i=>'a:'+i):null);scrollTo(0,0)};$('#cats').append(b)}
grid.onclick=e=>{const b=e.target.closest('.pic');if(b)b.id==='plus'?$('#files').click():show(b.dataset.k)};
async function addAll(fs){let n=0,bad=0;for(const f of fs){try{await album.add(f);n++;toast(`Ekleniyor ${n} / ${fs.length}`)}catch{bad++}}
  if(n)navigator.storage?.persist?.();open('album',album.ids.map(i=>'a:'+i));$('[data-c=album]').scrollIntoView({inline:'center',block:'nearest'});toast(n?`${n} resim eklendi.`+(bad?` ${bad} dosya açılamadı.`:''):'Resimler eklenemedi. JPG ya da PNG dene.')}
$('#files').onchange=e=>{const fs=[...e.target.files];e.target.value='';if(fs.length)addAll(fs)};
$('#q').placeholder=`${TOTAL} resimde ara`;
let qT;$('#q').oninput=e=>{clearTimeout(qT);qT=setTimeout(()=>{const q=e.target.value;q.trim()?open('ara',search(q)):open('cink')},150)};
/* ---- önizleme ---- */
let curA,cur,size=store.get('size',384),job,ver=0;const dlg=$('#sheet');
async function draw(){const v=++ver,k=cur;try{
  let p;if(isAlb(k)||isCink(k)){const a=curA?.id===keyId(k)?curA:await picture(k);if(!a)throw new Error('Bu resim silinmiş.');if(v!==ver)return;curA=a;const i=await createImageBitmap(a.blob),h=Math.round(size*i.height/i.width),c=drawn(i,size,h);i.close();p=trim(filter(c,a.mode,0),size,h);press('#amodes',a.mode)}else p=await mono(k,size);if(size<W)p=center(p,size);
  const t=label.trim()?textMono(label.trim(),size<W?40:56):null;const j=t?stack(p,t):p;if(v!==ver)return;
  job=j;$('#paper').replaceChildren(toCanvas(job.m,W,job.h))}catch(e){toast(say(e))}}
function show(k){cur=k;job=null;$('#del').hidden=!isAlb(k);$('#amodes').hidden=!isAlb(k)&&!isCink(k);$('#fav').setAttribute('aria-pressed',favs.includes(k));$('#label').value=label;$('#title').textContent=isAlb(k)?'Albümüm':nameOf(k);sizes();draw();if(!dlg.open)dlg.showModal()}
function sizes(){document.querySelectorAll('#sizes button').forEach(b=>b.setAttribute('aria-pressed',+b.value===size))}
$('#sizes').onclick=e=>{const b=e.target.closest('button');if(!b)return;size=+b.value;store.set('size',size);sizes();draw()};
$('#label').oninput=e=>{label=e.target.value;store.set('label',label);draw()};
$('#fav').onclick=()=>{favs=favs.includes(cur)?favs.filter(k=>k!==cur):[cur,...favs];store.set('favs',favs);$('#fav').setAttribute('aria-pressed',favs.includes(cur))};
$('#print').onclick=async()=>{const k=cur;if(await doPrint(job,$('#print'),true)){recent=[k,...recent.filter(x=>x!==k)].slice(0,60);store.set('recent',recent)}};
const press=(s,v)=>document.querySelectorAll(s+' button').forEach(x=>x.setAttribute('aria-pressed',x.value===v));
const lucky=()=>Math.random()<.45?randomCink():album.ids.length&&Math.random()<.5?'a:'+album.ids[Math.floor(Math.random()*album.ids.length)]:randomKey();
$('#again').onclick=()=>show(lucky());
$('#amodes').onclick=async e=>{const b=e.target.closest('button');if(!b||!curA)return;curA.mode=b.value;press('#amodes',b.value);draw();if(isCink(cur)){kmode[cur]=b.value;store.set('kmode',kmode);return}try{await album.put(curA)}catch{}};
$('#del').onclick=async()=>{if(!confirm('Bu resim albümden silinsin mi?'))return;const k=cur;await album.remove(k.slice(2));favs=favs.filter(x=>x!==k);recent=recent.filter(x=>x!==k);store.set('favs',favs);store.set('recent',recent);dlg.close();if(cat==='album')open('album',album.ids.map(i=>'a:'+i))};
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()}));
/* ---- yazı ---- */
let align='center',tJob;const ta=$('#text');ta.value=store.get('text','');$('#tsize').value=store.get('tsize',56);
function drawText(){store.set('text',ta.value);store.set('tsize',+$('#tsize').value);tJob=ta.value.trim()?textMono(ta.value,+$('#tsize').value,align):null;$('#tpaper').replaceChildren(...(tJob?[toCanvas(tJob.m,W,tJob.h)]:[]))}
ta.oninput=$('#tsize').oninput=drawText;
$('#align').onclick=e=>{const b=e.target.closest('button');if(!b)return;align=b.value;document.querySelectorAll('#align button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawText()};
$('#tprint').onclick=()=>doPrint(tJob,$('#tprint'),true);
/* ---- fotoğraf ---- */
let photo,mode='anime',fJob;
function drawPhoto(){if(!photo)return;const h=Math.min(2400,Math.round(W*photo.height/photo.width)),c=drawn(photo,W,h),b=+$('#bright').value;
  const m=filter(c,mode,b);fJob={m,h};$('#fpaper').replaceChildren(toCanvas(m,W,h));$('#fopts').hidden=false;$('#pick').textContent='Başka fotoğraf seç'}
$('#pick').onclick=()=>$('#file').click();
$('#file').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;try{photo=await createImageBitmap(f);drawPhoto()}catch{toast('Bu dosya açılamadı. JPG ya da PNG dene.')}};
$('#bright').oninput=drawPhoto;
$('#modes').onclick=e=>{const b=e.target.closest('button');if(!b)return;mode=b.value;document.querySelectorAll('#modes button').forEach(x=>x.setAttribute('aria-pressed',x===b));drawPhoto()};
$('#fprint').onclick=()=>doPrint(fJob,$('#fprint'),mode!=='foto');
/* ---- sekmeler ---- */
$('nav').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.id==='surprise')return show(lucky());
  document.querySelectorAll('nav [data-t]').forEach(x=>x.setAttribute('aria-pressed',x===b));document.querySelectorAll('main>section').forEach(s=>s.hidden=s.id!==b.dataset.t);if(b.dataset.t==='yazi')drawText();scrollTo(0,0)};
/* ---- ayarlar ---- */
for(const k of['dark','speed']){const i=$('#'+k);i.value=k==='speed'?35-set.speed:set[k];i.oninput=()=>{set[k]=k==='speed'?35-+i.value:+i.value;store.set('set',set)}}
$('#all').onclick=async()=>{$('#settings').close();await connect(true)};
$('#gear').onclick=()=>$('#settings').showModal();
/* ---- açılış ---- */
document.fonts.load('700 40px "Baloo 2"','ağışçöüİ').then(()=>{if(dlg.open)draw()});
open('cink');status();
if(pr.supported){pr.restore().catch(()=>{});document.addEventListener('visibilitychange',()=>{if(!document.hidden&&pr.dev&&!pr.connected)pr.open().catch(()=>{})});setInterval(()=>document.hidden||pr.ping(),30000)}
album.load().then(async()=>{const s=await album.takeShared();if(s.length)await addAll(s);if(location.search)history.replaceState(null,'','./')}).catch(()=>{});
// Cink Anime resimlerini arkada indirir, sonra internetsiz de açılır
if('serviceWorker'in navigator)navigator.serviceWorker.ready.then(()=>setTimeout(async()=>{if(!navigator.serviceWorker.controller)return;for(const u of cinkUrls)try{if(!await caches.match(u))await fetch(u)}catch{break}},4000));
if('serviceWorker'in navigator&&location.protocol.startsWith('http')){const had=!!navigator.serviceWorker.controller;navigator.serviceWorker.register('sw.js').catch(()=>{});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!pr.connected&&!pr.opening&&!document.querySelector('dialog[open]')&&!location.search)location.reload()})}
