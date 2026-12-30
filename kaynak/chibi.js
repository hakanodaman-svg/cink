// Özgün "anime" karakter çizici. Aynı numara her zaman aynı karakteri verir.
function rng(seed){let a=(seed*2654435761)>>>0||1;return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const P=(d,x='')=>`<path d="${d}" ${x}/>`;
const mir=s=>`<g transform="translate(240 0) scale(-1 1)">${s}</g>`;
const both=s=>s+mir(s);
const K='fill="#000" stroke="none"',N='fill="none"',W='fill="#fff" stroke="none"';
const star=(x,y,r,f='')=>{let d='';for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,q=i%2?r*.48:r;d+=(i?'L':'M')+(x+Math.cos(a)*q).toFixed(1)+' '+(y+Math.sin(a)*q).toFixed(1)}return P(d+'Z',f)};
const heart=(x,y,s,f='')=>P(`M${x} ${y+s*.9}C${x-s*1.5} ${y-s*.1} ${x-s*.8} ${y-s*1.1} ${x} ${y-s*.35}C${x+s*.8} ${y-s*1.1} ${x+s*1.5} ${y-s*.1} ${x} ${y+s*.9}Z`,f);
const bow=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${P('M0 0C-8 -14 -26 -18 -27 -6C-28 6 -26 16 -18 13C-10 10 -4 5 0 0C8 -14 26 -18 27 -6C28 6 26 16 18 13C10 10 4 5 0 0Z')}<circle r="6"/></g>`;
const flower=(x,y,r=7)=>{let s='';for(let i=0;i<5;i++){const a=i*Math.PI*.4-Math.PI/2;s+=`<circle cx="${(x+Math.cos(a)*r).toFixed(1)}" cy="${(y+Math.sin(a)*r).toFixed(1)}" r="${r*.72}"/>`}return s+`<circle cx="${x}" cy="${y}" r="${r*.55}" fill="#000"/>`};

const back={
 uzun:P('M50 92C34 140 38 200 30 236C54 246 72 240 82 228L158 228C168 240 186 246 210 236C202 200 206 140 190 92Z')+both(P('M50 200C52 214 50 226 48 236',N)),
 ikiz:both(P('M58 74C20 66 4 104 12 150C16 180 8 200 2 212C26 214 46 196 48 166C50 134 48 112 64 100Z')+P('M24 110C20 140 28 160 22 188',N)),
 kut:P('M46 90C32 120 32 152 44 176C62 184 74 178 84 168L156 168C166 178 178 184 196 176C208 152 208 120 194 90Z'),
 topuz:both('<circle cx="62" cy="38" r="25"/>'+P('M50 36C54 26 68 24 74 32C78 42 66 50 60 42',N)),
 atkuyrugu:P('M150 44C186 6 232 30 228 86C226 126 236 150 224 178C204 172 192 150 194 118C196 88 184 72 158 70Z')+P('M196 50C214 74 206 110 214 146',N),
 dalgali:P('M52 80C24 96 40 118 28 134C16 152 36 164 26 182C18 202 36 222 56 216C70 226 82 214 90 204L150 204C158 214 170 226 184 216C204 222 222 202 214 182C204 164 224 152 212 134C200 118 216 96 188 80Z'),
 orgu:both([0,1,2,3].map(i=>`<ellipse cx="${46-i*3}" cy="${158+i*21}" rx="${15-i}" ry="13"/>`).join('')+P('M37 234L28 252L46 250Z')+bow(37,234,.5)),
 kisa:P('M48 96C40 116 42 134 52 146L188 146C198 134 200 116 192 96Z')
};
const skull='M47 116C36 56 72 22 120 22C168 22 204 56 193 116';
const bangs={
 duz:P(skull+'C190 104 188 98 184 92C150 98 90 98 56 92C52 98 50 104 47 116Z')+P('M92 62C90 74 90 84 92 93M120 58L120 95M148 62C150 74 150 84 148 93',N),
 yan:P(skull+'C190 100 180 86 164 72C140 92 96 102 60 98C54 102 50 108 47 116Z')+P('M150 44C140 66 116 82 92 88',N),
 ayrik:P(skull+'C188 96 172 82 150 76C138 72 128 64 122 52C114 66 102 74 90 78C70 84 54 96 47 116Z')+P('M120 24L122 52',N),
 dikenli:P('M47 116C40 98 42 82 48 70L36 62L56 54L50 36L72 38L78 18L98 28L116 10L128 26L150 14L158 32L182 30L180 48L202 54L192 70C198 86 200 100 193 116L182 88L168 100L156 78L140 100L124 78L108 100L94 78L76 100L60 88Z'),
 perde:P(skull+'C186 100 184 90 176 82C168 90 160 92 152 88C146 80 144 70 142 60C130 78 112 88 98 88C90 92 78 94 66 86C56 94 52 104 47 116Z')
};
const ear={
 kedi:both(P('M54 66C44 40 44 20 50 6C66 12 84 24 96 38Z')+P('M61 52C56 38 56 28 58 20C66 24 74 30 80 36',N)),
 tavsan:both(P('M76 40C56 10 50 -30 66 -42C86 -46 100 -4 102 32Z')+P('M82 26C70 0 66 -20 70 -28C78 -26 88 0 90 24',N)),
 ayi:both('<circle cx="62" cy="38" r="21"/><circle cx="62" cy="38" r="10"/>'),
 tilki:both(P('M52 70C36 42 34 14 38 -4C62 4 86 20 98 38Z')+P('M38 -4C44 4 50 10 58 12L42 20Z','fill="#000"')),
};
const acc={
 fiyonk:()=>bow(172,42,1), ortafiyonk:()=>bow(120,22,1.25),
 tac:()=>P('M84 28L78 -6L100 10L120 -14L140 10L162 -6L156 28C134 20 106 20 84 28Z')+'<circle cx="120" cy="8" r="5"/>',
 cicek:()=>flower(170,50,10)+flower(188,68,7), yildiz:()=>star(170,52,15), kalp:()=>heart(170,50,13),
 sapka:()=>P('M40 46C70 30 170 30 200 46C210 56 190 62 120 60C50 62 30 56 40 46Z')+P('M74 40C88 4 108 -28 148 -42C142 -24 150 0 166 40C140 34 100 34 74 40Z')+star(118,16,10),
 hale:()=>`<ellipse cx="120" cy="0" rx="34" ry="9" ${N}/>`,
 cicektac:()=>[62,84,108,132,156,178].map((x,i)=>flower(x,[56,40,31,31,40,56][i],8)).join(''),
};
const eyes={
 iri:x=>`<ellipse cx="${x}" cy="120" rx="14" ry="19" ${K}/><circle cx="${x-4}" cy="111" r="6" ${W}/><circle cx="${x+5}" cy="130" r="3.2" ${W}/>`,
 parlak:x=>`<ellipse cx="${x}" cy="120" rx="15" ry="19"/><ellipse cx="${x}" cy="121" rx="9" ry="13" ${K}/><circle cx="${x-4}" cy="112" r="5" ${W}/>`+P(`M${x-16} 110C${x-10} 98 ${x+10} 98 ${x+16} 110`,'fill="none" stroke-width="6"'),
 mutlu:x=>P(`M${x-14} 124C${x-9} 108 ${x+9} 108 ${x+14} 124`,'fill="none" stroke-width="6"'),
 yildiz:x=>`<ellipse cx="${x}" cy="120" rx="15" ry="19" ${K}/>`+star(x,119,11,W),
 kalp:x=>`<ellipse cx="${x}" cy="120" rx="15" ry="19" ${K}/>`+heart(x,119,9,W),
};
const mouths=[P('M111 144C114 151 126 151 129 144',N),P('M108 142C110 160 130 160 132 142Z')+P('M114 152C118 148 122 148 126 152',N),P('M106 143C110 151 118 151 120 144C122 151 130 151 134 143',N),`<ellipse cx="120" cy="147" rx="5" ry="6"/>`,P('M110 143C115 149 125 149 130 143',N)+P('M121 148C121 157 130 157 129 146')];
const legs=both(P('M100 246L100 276L114 276L114 246')+P('M96 274C94 288 98 290 116 289L116 274Z'));
const arms=both(P('M88 182C72 194 64 208 62 220C64 230 74 230 78 222C82 212 90 206 96 202Z'));
const fits={
 elbise:arms+P('M96 172C90 200 78 226 66 248C100 262 140 262 174 248C162 226 150 200 144 172Z')+P('M72 238C104 250 136 250 168 238',N)+bow(120,180,.55),
 denizci:arms+P('M94 172L90 216L150 216L146 172Z')+P('M90 214L72 250L168 250L150 214Z')+P('M104 216L96 250M120 216L120 250M136 216L144 250',N)+P('M98 170L120 196L142 170L152 184L120 206L88 184Z')+bow(120,200,.6),
 prenses:arms+P('M98 172C96 188 94 196 96 204C60 220 46 254 42 288C90 298 150 298 198 288C194 254 180 220 144 204C146 196 144 188 142 172Z')+P('M46 268C58 280 72 278 80 268C92 280 108 280 120 268C132 280 148 280 160 268C168 278 182 280 194 268',N)+heart(120,190,7),
 kapuson:arms+P('M92 172C86 196 84 220 84 240C108 248 132 248 156 240C156 220 154 196 148 172Z')+P('M100 218L140 218L146 236L94 236Z')+P('M110 176L109 194M130 176L131 194',N),
 tulum:arms+P('M94 172L92 200L148 200L146 172Z')+P('M96 194L88 250L116 252L120 236L124 252L152 250L144 194Z')+P('M100 172L104 196M140 172L136 196',N)+heart(120,210,8),
 kimono:both(P('M92 176C70 186 54 204 48 226L76 238L98 206Z'))+P('M94 172L84 262C108 268 132 268 156 262L146 172Z')+P('M100 170L128 206M140 170L112 200',N)+`<rect x="87" y="204" width="66" height="20"/>`+flower(100,244,6)+flower(138,248,5),
};
const hold={
 asa:P('M64 224L46 172','stroke-width="6"')+star(44,160,17), kalp:heart(50,208,16), balon:P('M66 222C60 200 34 190 32 160',N)+heart(28,132,24),
 cicek:P('M66 224L54 190','stroke-width="5"')+flower(52,180,10), dondurma:P('M56 206L66 236L78 206Z')+'<circle cx="67" cy="197" r="13"/>', yok:''
};
const pick=(r,o)=>{const k=Array.isArray(o)?o:Object.keys(o);return k[Math.floor(r()*k.length)]};
export function chibi(seed,kind){
 const r=rng(seed+1);
 const boy=kind==='anime'&&r()<.22;
 let b=boy?'kisa':pick(r,['uzun','ikiz','kut','topuz','atkuyrugu','dalgali','orgu']);
 let g=boy?pick(r,['dikenli','yan','perde']):pick(r,['duz','yan','ayrik','perde']);
 let f=boy?pick(r,['kapuson','tulum','kimono']):pick(r,['elbise','denizci','kapuson','tulum','kimono','elbise']);
 let e='',a='',h=r()<.45?pick(r,['kalp','balon','cicek','dondurma','asa']):'yok';
 if(kind==='kulakli'){e=pick(r,ear);if(b==='topuz')b='kut';if(r()<.4)a=pick(r,['fiyonk','cicek','kalp'])}
 else if(kind==='prenses'){f=r()<.75?'prenses':'elbise';a=pick(r,['tac','tac','sapka','hale','cicektac']);h=pick(r,['asa','asa','kalp','cicek','yok']);if(b==='topuz')b='dalgali'}
 else if(!boy&&r()<.7)a=pick(r,['fiyonk','ortafiyonk','cicek','yildiz','kalp']);
 const ek=pick(r,eyes),wink=r()<.15&&ek!=='mutlu',E=eyes[ek];
 const top=e==='tavsan'?-50:(e==='tilki'||a==='tac'||a==='hale')?-22:a==='sapka'?-48:b==='topuz'?4:-2;
 const wing=kind==='prenses'&&f==='elbise'?both(P('M96 190C60 150 20 160 18 186C18 206 50 212 92 200Z')+P('M88 204C60 208 40 224 50 238C64 248 84 226 96 210Z')):'';
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-4 ${top} 248 ${298-top}"><g fill="#fff" stroke="#000" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">`+
 back[b]+wing+(f==='prenses'?'':legs)+P('M110 158L110 176L130 176L130 158')+fits[f]+hold[h]+(e?ear[e]:'')+
 P('M50 106C50 60 82 38 120 38C158 38 190 60 190 106C190 144 156 166 120 166C84 166 50 144 50 106Z')+
 E(88)+(wink?eyes.mutlu(152):E(152))+both(P('M69 143L65 150M78 145L74 152','fill="none" stroke-width="3"'))+pick(r,mouths)+
 bangs[g]+(a?acc[a]():'')+'</g></svg>';
}
