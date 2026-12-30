// SC03h ve akrabaları için Web Bluetooth sürücüsü.
export const W=384;
const TBL=Uint8Array.from({length:256},(_,i)=>{for(let k=0;k<8;k++)i=i&128?(i<<1^7)&255:i<<1&255;return i});
const crc=b=>{let c=0;for(const x of b)c=TBL[c^x];return c};
const cmd=(op,p)=>[0x51,0x78,op,0,p.length&255,p.length>>8,...p,crc(p),0xff];
const LSTART=cmd(0xa6,[0xaa,0x55,0x17,0x38,0x44,0x5f,0x5f,0x5f,0x44,0x38,0x2c]);
const LEND=cmd(0xa6,[0xaa,0x55,0x17,0,0,0,0,0,0,0,0x17]);
const STATE=cmd(0xa3,[0]);
function rowCmd(m,y){
  const o=y*W,r=[];let v=m[o],n=0;
  const put=()=>{while(n>127){r.push(127|v<<7);n-=127}if(n)r.push(n|v<<7)};
  for(let x=0;x<W;x++){if(m[o+x]===v)n++;else{put();v=m[o+x];n=1}}put();
  if(r.length<=48)return cmd(0xbf,r);
  const b=new Array(48).fill(0);for(let x=0;x<W;x++)if(m[o+x])b[x>>3]|=1<<(x&7);
  return cmd(0xa2,b);
}
// m: her piksel için 1 (siyah) ya da 0
export function encode(m,h,{energy,speed,sharp}){
  const a=[];const add=c=>{for(const x of c)a.push(x)};
  add(STATE);add(cmd(0xa4,[0x32]));add(cmd(0xaf,[energy&255,energy>>8]));add(cmd(0xbe,[sharp?1:0]));
  add(cmd(0xbd,[speed]));add(cmd(0xa9,[0]));add(LSTART);
  for(let y=0;y<h;y++){if(y&&y%200===0)add(cmd(0xbd,[speed]));add(rowCmd(m,y))}
  add(cmd(0xbd,[25]));for(let i=0;i<3;i++)add(cmd(0xa1,[48,0]));add(LEND);add(STATE);
  return Uint8Array.from(a);
}
const SV=[0xae30,0xaf30,0xae00],NAMES=['SC03','SC04','FC02','GB0','GT01','MX','YT01','PD01'];
const sleep=t=>new Promise(r=>setTimeout(r,t));
const withTimeout=(p,t,msg)=>Promise.race([p,sleep(t).then(()=>{throw new Error(msg)})]);
export class Printer{
  dev=null;tx=null;state={};busy=false;want=false;size=177;waiters=[];on=()=>{};opening=null;
  get supported(){return !!navigator.bluetooth}
  get connected(){return !!(this.dev?.gatt.connected&&this.tx)}
  async choose(all){
    const d=await navigator.bluetooth.requestDevice(all?{acceptAllDevices:true,optionalServices:SV}:{filters:[...NAMES.map(namePrefix=>({namePrefix})),...SV.map(s=>({services:[s]}))],optionalServices:SV});
    await this.use(d);
  }
  async restore(){
    if(!navigator.bluetooth?.getDevices)return false;
    const d=(await navigator.bluetooth.getDevices()).find(d=>NAMES.some(n=>d.name?.startsWith(n)));
    if(!d)return false;await this.use(d);return true;
  }
  forget(){this.want=false;try{this.dev?.gatt.disconnect()}catch{}this.dev=this.tx=null;this.on()}
  known=new WeakSet();
  async use(d){
    if(!this.known.has(d)){this.known.add(d);d.addEventListener('gattserverdisconnected',()=>{if(this.dev!==d)return;this.tx=null;this.wake();this.on();this.retry()})}
    this.dev=d;this.want=true;await this.open();
  }
  open(){
    if(this.connected)return Promise.resolve();
    return this.opening??=(async()=>{await null;this.on();try{
      const g=await withTimeout(this.dev.gatt.connect(),12000,'Yazıcıya ulaşılamadı.');
      let s,t;for(const u of SV){try{s=await g.getPrimaryService(u);t=await s.getCharacteristic(0xae01);break}catch{t=null}}
      if(!t){this.want=false;this.dev.gatt.disconnect();throw new Error('Bu cihaz tanıdığımız bir yazıcı değil.')}
      const rx=await s.getCharacteristic(0xae02);
      if(this.rx!==rx){rx.addEventListener('characteristicvaluechanged',this.notify);this.rx=rx}
      await rx.startNotifications();this.tx=t;this.busy=false;await this.write(Uint8Array.from(STATE));
    }finally{this.opening=null;this.on()}})();
  }
  async retry(){
    if(this.retrying)return;this.retrying=true;
    for(const t of [500,2000,5000,15000]){if(!this.want||this.connected)break;await sleep(t);if(!this.want||this.connected||document.hidden)break;try{await this.open()}catch{}}
    this.retrying=false;
  }
  notify=e=>{
    const v=e.target.value,b=new Uint8Array(v.buffer,v.byteOffset,v.byteLength);
    if(b[0]!==0x51||b[1]!==0x78)return;
    if(b[2]===0xae){this.busy=b[6]===0x10;if(!this.busy)this.wake()}
    if(b[2]===0xa3){const f=b[6];this.state={noPaper:!!(f&1),open:!!(f&2),hot:!!(f&4),low:!!(f&8),battery:b[4]>1&&b[7]<=100?b[7]:undefined};this.gotState=true;this.on();this.wake()}
  };
  wake(){const w=this.waiters;this.waiters=[];w.forEach(f=>f())}
  async until(ok,ms){const end=Date.now()+ms;while(!ok()){const left=end-Date.now();if(left<=0)return false;await Promise.race([new Promise(r=>this.waiters.push(r)),sleep(Math.min(left,500))])}return true}
  async write(b){if(this.tx.writeValueWithoutResponse)await this.tx.writeValueWithoutResponse(b);else await this.tx.writeValue(b)}
  async ping(){if(this.connected&&!this.printing)try{await this.write(Uint8Array.from(STATE))}catch{}}
  async print(data,progress){
    if(this.printing)throw new Error('Önceki baskı sürüyor.');
    this.printing=true;
    try{
      await this.open();this.busy=false;
      let i=0;
      while(i<data.length){
        if(!await this.until(()=>!this.busy||!this.connected,30000))throw new Error('Yazıcı yanıt vermiyor. Kapatıp aç.');
        if(!this.connected)throw new Error('Bağlantı koptu. Yazıcı açık mı?');
        const n=Math.min(this.size,data.length-i);if(i+n>=data.length)this.gotState=false;
        try{await this.write(data.subarray(i,i+n))}catch(e){if(i||this.size===20)throw e;this.size=20;continue}
        i+=n;progress?.(i/data.length);await sleep(20);
      }
      await this.until(()=>this.gotState||!this.connected,20000);
      if(this.state.noPaper)throw new Error('Kâğıt bitmiş görünüyor.');
      if(this.state.open)throw new Error('Yazıcının kapağı açık.');
    }finally{this.printing=false}
  }
}
