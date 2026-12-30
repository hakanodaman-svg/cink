process.chdir(import.meta.dirname);
import fs from 'fs';import {optimize} from 'svgo';
const N='node_modules/',om=JSON.parse(fs.readFileSync(N+'openmoji/data/openmoji.json'));
const a=JSON.parse(fs.readFileSync(N+'cldr-annotations-modern/annotations/tr/annotations.json')).annotations.annotations;
const b=JSON.parse(fs.readFileSync(N+'cldr-annotations-derived-modern/annotationsDerived/tr/annotations.json')).annotationsDerived.annotations;
const tr=e=>a[e]||b[e]||a[e.replace(/\uFE0F/g,'')]||b[e.replace(/\uFE0F/g,'')];
const C={hayvan:/^animals-nature\/animal|cat-face|monkey-face/,cicek:/^animals-nature\/plant/,yiyecek:/^food-drink\//,yuz:/^smileys-emotion\/(face|heart|emotion)/,masal:/person-fantasy|activities\/(event|game|arts-crafts|award)/,insan:/people-body\/(person|family|hand|person-.*)$|people-body\/(person|person-gesture|person-role|person-activity|person-sport|person-resting|family|hand.*)$/,oyun:/activities\/sport|objects\/music/,giysi:/objects\/clothing/,gok:/sky-weather|place-geographic/,tasit:/transport-(ground|water|air)/,yer:/place-(building|other)|hotel/,esya:/objects\/(sound|phone|computer|light-video|book-paper|mail|writing|office|lock|tool|science|household|other-object)/};
const bad=/cigarette|smok|coffin|urn|headstone|pistol|knife|dagger|sword|bomb|drug|pill|syringe|blood|razor|beer|wine|cocktail|sake|champagne|tumbler|tropical drink|clinking|bottle with|skull|vomit|nauseat|curs|pile of poo|middle finger|kiss mark|slot machine|bikini|briefs|condom|mousetrap|cockroach|microbe|vampire|zombie|bow and arrow|crossed|anger|sweat drop|pregnant|breast|love hotel|bathroom|toilet|plunger|person in bed|cut of meat|crying cat|wilted|broken heart|derelict|goblin|ogre|devil|angry|horns|police|guard|detective|soldier|military|boxing|martial|wrestl|fencing|carpentry|axe|chains|nazar|moai|placard|card index|clamp|fax|pager|passport|customs|identity|wheelchair|crutch|white cane|facepalm|walking stick|cane|troll|bullet|ballot|prayer|troubled|head shaking|kiss|couple with heart|family|syringe|speak|busts|footprint|fingerprint|house with|hole|splatter|sweat|stop sign|construction\b(?! worker)|oil drum|fuel|police car|ambulance/i;
const out={},seen=new Set();let n=0,noTr=[];
for(const e of om){if(e.skintone)continue;const g=e.group+'/'+e.subgroups;const c=Object.keys(C).find(k=>C[k].test(g));if(!c||bad.test(e.annotation))continue;
 const t=tr(e.emoji);if(t?.tts&&/emzir|buhar odas|masaj|fare kapan|kadın giysisi|Fatıma|sarhoş|kadın: sakal|oje sür|kimlik kart|hakim|siluet|ok saplanmış|ağzında semboller|para ağızlı|dökülen|hayır hareketi/.test(t.tts[0]))continue;if(!t?.tts){noTr.push(e.annotation);continue}
 const f=N+'openmoji/black/svg/'+e.hexcode+'.svg';if(!fs.existsSync(f))continue;
 let s=optimize(fs.readFileSync(f,'utf8'),{multipass:true,floatPrecision:1,plugins:['preset-default',{name:'removeAttrs',params:{attrs:['id','xmlns:xlink','xml:space','version']}}]}).data.replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'');
 if(!s||seen.has(s))continue;seen.add(s);
 (out[c]??=[]).push([e.hexcode,t.tts[0],[...new Set(t.default||[])].join(' '),s]);n++}
fs.writeFileSync('pics.json',JSON.stringify(out));
console.log(n,Object.fromEntries(Object.entries(out).map(([k,v])=>[k,v.length])),fs.statSync('pics.json').size,'noTR',noTr.length,noTr.slice(0,10).join('; '));

const o={};
for(const s of ['lorelei','jonna-kids','bears','cats','dogs']){const j=JSON.parse(fs.readFileSync('node_modules/@dicebear/styles/dist/'+s+'.min.json'));
const strip=a=>a.filter(e=>!['scene','confetti'].includes(e.name)).map(e=>e.children&&Array.isArray(e.children)?{...e,children:strip(e.children)}:e);j.canvas.elements=strip(j.canvas.elements);delete j.components.scene;delete j.components.confetti;o[s]=j}
fs.writeFileSync('styles.json',JSON.stringify(o));
