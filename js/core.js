'use strict';
// ===== 基盤：数学・ピクセルバッファ・入力・UI =====
const W=384,H=216,T=16;
const clamp=(v,a,b)=>v<a?a:v>b?b:v, lerp=(a,b,t)=>a+(b-a)*t;
const rnd=n=>Math.floor(Math.random()*n), rr=(a,b)=>a+rnd(b-a+1), pick=a=>a[rnd(a.length)];
const TAU=Math.PI*2;
function hash(x,y,s=0){let h=(Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(s,1274126177))|0;h=Math.imul(h^(h>>>13),1274126177);return((h^(h>>>16))>>>0)/4294967296;}
function vnoise(x,y,s=0){const xi=Math.floor(x),yi=Math.floor(y);let fx=x-xi,fy=y-yi;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);
  const a=hash(xi,yi,s),b=hash(xi+1,yi,s),c=hash(xi,yi+1,s),d=hash(xi+1,yi+1,s);return a+(b-a)*fx+(c-a)*fy+(a-b-c+d)*fx*fy;}
const fbm=(x,y,s=0,o=3)=>{let v=0,a=.5,n=0;for(let i=0;i<o;i++){v+=vnoise(x,y,s+i)*a;n+=a;x*=2.03;y*=2.03;a*=.5;}return v/n;};
const hex=h=>{if(Array.isArray(h))return h;h=h.slice(1);if(h.length===3)h=[...h].map(c=>c+c).join('');return[0,2,4].map(i=>parseInt(h.substr(i,2),16));};
const css=(c,a=1)=>`rgba(${c[0]|0},${c[1]|0},${c[2]|0},${a})`;
const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
function toHsl([r,g,b]){r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2,d=M-m;if(!d)return[0,0,l];
  const s=l>.5?d/(2-M-m):d/(M+m);let h=M===r?(g-b)/d+(g<b?6:0):M===g?(b-r)/d+2:(r-g)/d+4;return[h*60,s,l];}
function toRgb(h,s,l){h=((h%360)+360)%360/360;s=clamp(s,0,1);l=clamp(l,0,1);if(!s)return[l*255,l*255,l*255];const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;
  const f=t=>{t=(t+1)%1;return(t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p)*255;};return[f(h+1/3),f(h),f(h-1/3)];}
const hueTo=(h,t,k)=>{const d=((t-h+540)%360)-180;return h+d*k;};
const _rc={};
// 色相をずらした階調（影は青紫、光は黄へ）
function ramp(base,n=6){const key=base+n;if(_rc[key])return _rc[key];const[h,s,l]=toHsl(hex(base));const r=[];
  for(let i=0;i<n;i++){const t=i/(n-1);const L=t<.5?lerp(l*.26,l,t*2):lerp(l,Math.min(.95,l*1.3+.16),t*2-1);
    r.push(toRgb(t<.5?hueTo(h,255,(.5-t)*.4):hueTo(h,55,(t-.5)*.3),s*(t<.5?1.05:1-(t-.5)*.3),L));}
  return _rc[key]=r;}
const BAYER=[[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]].map(r=>r.map(v=>(v+.5)/16));
function mkCanvas(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
class PB{
  constructor(w,h){this.w=w;this.h=h;this.d=new Uint8ClampedArray(w*h*4);}
  set(x,y,c,a=255){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=this.w||y>=this.h)return;const i=(y*this.w+x)*4,d=this.d;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=a;}
  mixp(x,y,c,t){x=Math.floor(x);y=Math.floor(y);if(x<0||y<0||x>=this.w||y>=this.h)return;const i=(y*this.w+x)*4,d=this.d;if(!d[i+3])return;for(let k=0;k<3;k++)d[i+k]=lerp(d[i+k],c[k],t);}
  a(x,y){return x<0||y<0||x>=this.w||y>=this.h?0:this.d[(y*this.w+x)*4+3];}
  rect(x,y,w,h,c,a){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.set(x+i,y+j,c,a);}
  shade(x,y,l,r){const n=r.length;this.set(x,y,r[clamp(Math.floor(l*n+(BAYER[Math.floor(y)&3][Math.floor(x)&3]-.5)*.9),0,n-1)]);}
  blit(s,x,y,flip){x=Math.round(x);y=Math.round(y);for(let j=0;j<s.h;j++)for(let i=0;i<s.w;i++){const k=(j*s.w+(flip?s.w-1-i:i))*4,a=s.d[k+3];if(a)a>250?this.set(x+i,y+j,[s.d[k],s.d[k+1],s.d[k+2]]):this.mixp(x+i,y+j,[s.d[k],s.d[k+1],s.d[k+2]],a/255);}}
  outline(c){const m=[];for(let y=0;y<this.h;y++)for(let x=0;x<this.w;x++)if(!this.a(x,y)&&(this.a(x-1,y)||this.a(x+1,y)||this.a(x,y-1)||this.a(x,y+1)))m.push(x,y);for(let i=0;i<m.length;i+=2)this.set(m[i],m[i+1],c);return this;}
  canvas(){const c=mkCanvas(this.w,this.h);c.getContext('2d').putImageData(new ImageData(this.d,this.w,this.h),0,0);return c;}
}
// ----- 画面 -----
let cv,C,S=3,FR=0;
let TOUCH=false;const PHONE=!!(window.matchMedia&&matchMedia('(pointer:coarse)').matches&&Math.min(screen.width,screen.height)<600);
function resize(){const d=window.devicePixelRatio||1,b=TOUCH?touchBox(innerWidth,innerHeight):{w:innerWidth,h:innerHeight},k=Math.min(b.w/W,b.h/H);S=clamp(Math.round(k*d),2,8);cv.width=W*S;cv.height=H*S;cv.style.width=Math.floor(W*k)+'px';cv.style.height=Math.floor(H*k)+'px';if(TOUCH){cv.style.left=b.left+'px';cv.style.top=b.top+'px';}}
// タッチ操作の時だけ差し替える案内文
const TT={'決定キー（J / Enter）を押してください':'画面にタッチしてスタート','移動:矢印/WASD　決定:J/Enter　キャンセル:K/Esc　メニュー:スペース　ダッシュ:Shift':'指で引いて移動（大きく引くとダッシュ）　軽くタッチで話す・調べる','決定:早送り　戻る:スキップ':'決定を押し続けて早送り　キャンセルでスキップ','決定: 着陸':'タッチで着陸','決定: 飛空艇に乗る':'タッチで飛空艇に乗る','← にげる　→ ぼうぎょ　Shift 交代':'','L/R 交代':'','Shift: 最強装備　L/R: 交代':'','←→ 全体/単体':'','←→で変更':'◀ ▶をタッチ・音量はなぞって変更','↑↓±1 ←→±10':'数を決めて画面をタッチ'};
function spr(img,x,y,o={}){if(!img)return;C.save();C.imageSmoothingEnabled=!!o.smooth;if(o.a!==undefined)C.globalAlpha=clamp(o.a,0,1);if(o.add)C.globalCompositeOperation='lighter';
  const s=o.s||1,w=iw(img),h=ih(img);if(img.lw){C.imageSmoothingEnabled=true;C.imageSmoothingQuality='medium';}C.translate(x+w/2*s,y+h/2*s);if(o.rot)C.rotate(o.rot);C.scale(o.flip?-s:s,s*(o.sy||1));C.drawImage(img,-w/2,-h/2,w,h);C.restore();}
const iw=i=>i.lw||i.width,ih=i=>i.lh||i.height;
const _tint=new Map();
function tinted(img,color,a=1){const k=color+a;let m=_tint.get(img);if(!m)_tint.set(img,m={});if(m[k])return m[k];const c=mkCanvas(img.width,img.height),x=c.getContext('2d');x.drawImage(img,0,0);x.globalCompositeOperation='source-atop';x.globalAlpha=a;x.fillStyle=color;x.fillRect(0,0,c.width,c.height);c.lw=img.lw;c.lh=img.lh;return m[k]=c;}
const FONT='"M PLUS Rounded 1c","Hiragino Maru Gothic ProN","Hiragino Kaku Gothic ProN","Yu Gothic",sans-serif';
function txt(s,x,y,o={}){if(TOUCH&&TT[s]!==undefined)s=TT[s];const z=o.s||10;const mw=tw(s)*z+.5;C.font=`500 ${z}px ${FONT}`;C.textAlign=o.al||'left';C.textBaseline='alphabetic';const b=y+z*.88;
  if(o.a!==undefined)C.globalAlpha=clamp(o.a,0,1);
  if(o.ol){C.strokeStyle=o.ol;C.lineWidth=2.2;C.lineJoin='round';C.strokeText(s,x,b,mw);}
  else{C.fillStyle='rgba(0,0,20,.75)';C.fillText(s,x+.6,b+.7,mw);}
  C.fillStyle=o.c||'#fff';C.fillText(s,x,b,mw);if(o.a!==undefined)C.globalAlpha=1;}
const tw=s=>{let n=0;for(const c of String(s))n+=c.charCodeAt(0)<256?.5:1;return n;};
const COL={dim:'#8890a8',gold:'#ffe08a',cyan:'#8fe6ff',red:'#ff8a80',green:'#9af5a0',yel:'#fff29a'};
const WINC=[['#2b45b8','#0a1248'],['#3a6b52','#0a2018'],['#7a3450','#24081a'],['#4a4a58','#101018']];
function rrect(x,y,w,h,r){C.beginPath();C.moveTo(x+r,y);C.arcTo(x+w,y,x+w,y+h,r);C.arcTo(x+w,y+h,x,y+h,r);C.arcTo(x,y+h,x,y,r);C.arcTo(x,y,x+w,y,r);C.closePath();}
function win(x,y,w,h,a=.94){const c=WINC[(G.cfg&&G.cfg.win)||0];const g=C.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c[0]);g.addColorStop(1,c[1]);
  C.save();C.globalAlpha=a;C.fillStyle=g;rrect(x+1,y+1,w-2,h-2,4);C.fill();C.globalAlpha=1;
  C.lineWidth=3;C.strokeStyle='#1a1c30';rrect(x+1.5,y+1.5,w-3,h-3,4);C.stroke();
  C.lineWidth=1.6;C.strokeStyle='#e8ecf8';C.stroke();C.lineWidth=.6;C.strokeStyle='#8a94c0';rrect(x+2.8,y+2.8,w-5.6,h-5.6,3);C.stroke();C.restore();}
function bar(x,y,w,h,r,c1,c2,bg='#0a0c20'){C.fillStyle='#d8dcf0';C.fillRect(x-.6,y-.6,w+1.2,h+1.2);C.fillStyle=bg;C.fillRect(x,y,w,h);if(r>0){const g=C.createLinearGradient(0,y,0,y+h);g.addColorStop(0,c1);g.addColorStop(1,c2);C.fillStyle=g;C.fillRect(x,y,w*clamp(r,0,1),h);}}
let _hand;
function hand(x,y,a=1){if(!_hand)_hand=obj(18,14,(k,g)=>(g.translate(18,0),g.scale(-1,1),k).r(12.4,3,5,8,'#5078e0',{q:1}).s('M13 3.6Q10 2.4 7.6 3.2L6.4 3.6L1.6 3.8Q.4 4 .4 5T1.6 6.2L6 6.4Q4.6 7 5 8.2Q4.6 9.6 6 10Q6.2 11.4 7.8 11.4Q10.6 11.8 13 10.8Z','#ffffff',{sd:.22,ol:.7}).l('M6 6.4H9M5.4 8.4H8.6M6 10.1H8.6','#8088b0',.5));
  spr(_hand,x-14+Math.sin(FR*.15)*.9,y-1,{a,s:.9});}
// ----- 入力 -----
const KEY={ArrowUp:'up',KeyW:'up',ArrowDown:'down',KeyS:'down',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',KeyZ:'ok',Enter:'ok',KeyJ:'ok',Space:'menu',KeyK:'cancel',KeyX:'cancel',Escape:'cancel',Backspace:'cancel',ShiftLeft:'dash',ShiftRight:'dash',KeyC:'dash',KeyQ:'L',KeyE:'R'};
const In={d:{},h:{},t:{},src:{},want:null,wt:0,alt:null,
  set(k,on,src='kb'){const s=In.src[k]||(In.src[k]={});if(on)s[src]=1;else delete s[src];const v=Object.keys(s).length>0;if(v&&!In.d[k]){In.h[k]=1;In.t[k]=0;if(k==='up'||k==='down'||k==='left'||k==='right'){In.want=k;In.wt=16;}}In.d[k]=v;},
  hit:k=>!!In.h[k],
  rep:k=>In.h[k]||(In.d[k]&&In.t[k]>16&&In.t[k]%4===0),
  post(){In.h={};for(const k in In.d)if(In.d[k])In.t[k]=(In.t[k]||0)+1;}};
function initInput(){
  addEventListener('keydown',e=>{Snd.unlock();if(e.target&&e.target.tagName==='INPUT'){if(e.key==='Escape'&&!e.isComposing)In.set('cancel',1);return;}const k=KEY[e.code];if(k){e.preventDefault();if(!e.repeat)In.set(k,1);}});
  addEventListener('keyup',e=>{const k=KEY[e.code];if(k)In.set(k,0);});
  addEventListener('blur',()=>{for(const k in In.d){In.src[k]={};In.d[k]=false;}});
  addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')Snd.unlock();});
}
function pollPad(){if(!navigator.getGamepads)return;for(const p of navigator.getGamepads()){if(!p)continue;const b=i=>p.buttons[i]&&p.buttons[i].pressed,ax=p.axes;
  const m={up:b(12)||ax[1]<-.5,down:b(13)||ax[1]>.5,left:b(14)||ax[0]<-.5,right:b(15)||ax[0]>.5,ok:b(0)||b(1)&&false,cancel:b(1),dash:b(2)||b(3),L:b(4),R:b(5)};
  for(const k in m)In.set(k,!!m[k],'gp');if(m.ok)Snd.unlock();break;}}
// ----- 状態・タイマー・UIレイヤー -----
let G={cfg:{win:0,spd:3,wait:1,msg:2,bgm:7,se:7,dash:0}};
const Tm=[];const wait=n=>new Promise(r=>Tm.push({n:Math.max(1,n),r}));
const Anim=[];// 毎フレーム処理 fn(t)->true で終了
const tween=(n,fn)=>new Promise(r=>{let t=0;Anim.push(()=>{t++;fn(Math.min(1,t/n));if(t>=n){r();return true;}});});
const ABORT={abort:1};
const UI={L:[],
  push(l){UI.L.push(l);return l;},remove(l){const i=UI.L.indexOf(l);if(i>=0)UI.L.splice(i,1);},
  get active(){for(let i=UI.L.length-1;i>=0;i--)if(UI.L[i].res)return UI.L[i];return null;},
  update(){const a=UI.active;for(const l of UI.L)if(l.tick)l.tick();if(a)a.update();},
  draw(){for(const l of UI.L)l.draw();}};
class Layer{constructor(o){Object.assign(this,o);}wait(){return new Promise((res,rej)=>{this.res=res;this.rej=rej;});}
  done(v){const r=this.res;this.res=this.rej=null;if(r)r(v);}abort(){UI.remove(this);const r=this.rej;this.res=this.rej=null;if(r)r(ABORT);}update(){}draw(){}}
class List extends Layer{
  constructor(o){super(Object.assign({x:0,y:0,w:90,cols:1,rows:0,rh:13,idx:0,top:0,items:[],pad:7,win:true,fs:10,cancel:true},o));if(!this.rows)this.rows=Math.ceil(this.items.length/this.cols);}
  get h(){return this.hh||this.rows*this.rh+this.pad*2-2+(this.title?13:0);}
  norm(){const n=this.items.length;this.idx=clamp(this.idx,0,Math.max(0,n-1));const r=Math.floor(this.idx/this.cols);if(r<this.top)this.top=r;if(r>=this.top+this.rows)this.top=r-this.rows+1;this.top=clamp(this.top,0,Math.max(0,Math.ceil(n/this.cols)-this.rows));}
  pick(){this.norm();if(this.onMove)this.onMove(this.idx);return this.wait();}
  close(){UI.remove(this);}
  update(){const n=this.items.length,o=this.idx;
    if(n){if(In.rep('down')){this.idx+=this.cols;if(this.idx>=n)this.idx=Math.floor(this.idx/this.cols)>Math.floor((n-1)/this.cols)?this.idx%this.cols:n-1;}
      if(In.rep('up')){this.idx-=this.cols;if(this.idx<0){this.idx+=Math.ceil(n/this.cols)*this.cols;if(this.idx>=n)this.idx-=this.cols;this.idx=clamp(this.idx,0,n-1);}}
      if(this.cols>1){if(In.rep('right'))this.idx=this.idx+1<n?this.idx+1:0;if(In.rep('left'))this.idx=this.idx>0?this.idx-1:n-1;}
      else if(this.page){if(In.rep('right'))this.idx=Math.min(n-1,this.idx+this.rows);if(In.rep('left'))this.idx=Math.max(0,this.idx-this.rows);}
      if(this.side&&(In.hit('left')||In.hit('right'))){const v=In.hit('left')?-1:1;return this.side(v,this);}
      if(o!==this.idx){Snd.se('cur');this.norm();if(this.onMove)this.onMove(this.idx);}
      if(In.hit('ok')){const it=this.items[this.idx];if(it.dis){Snd.se('buz');return;}Snd.se('ok');return this.done(this.idx);}}
    if(this.lr&&(In.hit('L')||In.hit('R'))){Snd.se('cur');return this.done(In.hit('L')?-2:-3);}
    if(this.alt&&In.hit('dash'))return this.done(-4);
    if(this.cancel&&In.hit('cancel')){Snd.se('can');this.done(-1);}}
  draw(){if(this.hide)return;const{x,y,w}=this;if(this.win)win(x,y,w,this.h,1);let ty=y+this.pad-1;if(this.title){txt(this.title,x+8,ty,{c:COL.gold});ty+=13;}
    const cw=(w-14)/this.cols,n=this.items.length;
    for(let r=0;r<this.rows;r++)for(let c=0;c<this.cols;c++){const i=(r+this.top)*this.cols+c;if(i>=n)break;const it=this.items[i],ix=x+15+c*cw,iy=ty+r*this.rh;
      if(this.render)this.render(it,ix,iy,cw-10,i);else{let ox=0;if(it.ic){icon(it.ic,ix,iy);ox=11;}txt(it.t,ix+ox,iy,{c:it.dis?COL.dim:it.c,s:this.fs});if(it.r!==undefined)txt(it.r,ix+cw-13,iy,{al:'right',c:it.dis?COL.dim:it.rc,s:this.fs});}
      if(i===this.idx&&(this.res||this.keep))hand(ix-3,iy+(this.hy||0),this.res?1:.5);}
    if(this.top>0)txt('▲',x+w-13,y+2,{s:7});if((this.top+this.rows)*this.cols<n)txt('▼',x+w-13,y+this.h-10,{s:7});
    if(!n&&this.empty)txt(this.empty,x+14,ty,{c:COL.dim});}
}
async function choose(o){const l=UI.push(new List(o));try{return await l.pick();}finally{l.close();}}
// 会話ウィンドウ
function wrapText(s,n){const out=[];for(const ln of String(s).split('\n')){let c='',k=0;for(const ch of ln){const v=ch.charCodeAt(0)<256?.5:1;if(k+v>n&&!'、。」！？…ーっゃゅょ'.includes(ch)){out.push(c);c='';k=0;}c+=ch;k+=v;}out.push(c);}return out;}
class Msg extends Layer{
  constructor(name,text,o={}){super(o);this.name=name;this.face=o.face;this.lines=wrapText(text,this.face?26:31);this.p=0;this.n=0;this.top=!!o.top;}
  update(){const pg=this.lines.slice(this.p,this.p+3),tot=pg.join('').length;if(this.n<tot){const sp=[.4,.8,1.6,99][(G.cfg.msg??2)];const o=Math.floor(this.n);this.n+=sp;if(In.hit('ok')||In.hit('cancel'))this.n=tot;if(Math.floor(this.n)>o&&FR%4===0)Snd.se('msg');return;}
    if(this.auto?--this.auto<=0:(In.hit('ok')||In.hit('cancel')||(In.d.cancel&&FR%8===0))){this.p+=3;this.n=0;if(this.p>=this.lines.length)this.done();}}
  draw(){const y=this.top?5:H-61,x=14,w=W-28;win(x,y,w,56);let tx=x+12;if(this.face){C.fillStyle='#0008';C.fillRect(x+7,y+8,40,40);C.save();C.beginPath();C.rect(x+7,y+8,40,40);C.clip();spr(this.face,x+7,y+8);C.restore();tx=x+55;}
    if(this.name){const nw=tw(this.name)*10+18;win(x+6,y-13,nw,17);txt(this.name,x+15,y-10,{c:COL.gold});}
    let k=Math.floor(this.n);this.lines.slice(this.p,this.p+3).forEach((l,i)=>{if(k>0)txt(l.slice(0,k),tx,y+9+i*14);k-=l.length;});
    const tot=this.lines.slice(this.p,this.p+3).join('').length;if(this.n>=tot&&FR%40<26)txt('▼',x+w-16,y+45,{s:8});}
}
async function say(name,text,o={}){if(text===undefined){text=name;name=null;}const id=name&&Object.keys(HERO).find(k=>HERO[k].n===name);if(id)o.face=faceOf(id);const m=UI.push(new Msg(name,text,o));try{await m.wait();}finally{UI.remove(m);}}
async function ask(text,opts=['はい','いいえ'],o={}){const m=UI.push(new Msg(o.name,text,{auto:0}));m.n=999;const w=Math.max(...opts.map(tw))*10+34;const r=await choose({x:W-w-16,y:H-66-opts.length*13-12,w,items:opts.map(t=>({t}))});UI.remove(m);return r;}
// 画面フェード
const Fd={a:0,c:'#000'};
const fade=(to,n=20,c)=>{if(c)Fd.c=c;const f=Fd.a;return tween(n,t=>{Fd.a=lerp(f,to,t);});};
// 汎用パーティクル
const PT={L:[],add(o){if(PT.L.length<900)PT.L.push(Object.assign({x:0,y:0,vx:0,vy:0,g:0,l:30,s:2,c:'#fff',add:1,t:0},o));},
  update(){let j=0;for(const p of PT.L){p.t++;if(p.t<0){PT.L[j++]=p;continue;}p.vy+=p.g;p.x+=p.vx;p.y+=p.vy;if(p.dr){p.vx*=p.dr;p.vy*=p.dr;}if(p.t<p.l)PT.L[j++]=p;}PT.L.length=j;},
  draw(ox=0,oy=0){C.save();for(const p of PT.L){if(p.t<0)continue;const k=1-p.t/p.l;C.globalAlpha=p.fade===0?1:Math.min(1,k*1.6);C.globalCompositeOperation=p.add?'lighter':'source-over';C.fillStyle=p.c;const s=p.s*(p.gr?1+p.t/p.l*p.gr:p.sh===0?1:.4+.6*k);
    if(p.r||!p.w&&!p.hh){C.beginPath();C.arc(p.x-ox,p.y-oy,p.r?s:s*.56,0,TAU);C.fill();}else C.fillRect(p.x-ox-s/2,p.y-oy-s/2,s*(p.w||1),s*(p.hh||1));}C.restore();}};
const _glow={};
function glow(x,y,r,c,a=1){if(!_glow[c]){const k=mkCanvas(64,64),g=k.getContext('2d'),q=hex(c),gr=g.createRadialGradient(32,32,0,32,32,32);gr.addColorStop(0,css(q,1));gr.addColorStop(.4,css(q,.4));gr.addColorStop(1,css(q,0));g.fillStyle=gr;g.fillRect(0,0,64,64);_glow[c]=k;}
  C.save();C.globalCompositeOperation='lighter';C.globalAlpha=clamp(a,0,1);C.imageSmoothingEnabled=true;C.drawImage(_glow[c],x-r,y-r,r*2,r*2);C.restore();}
let scene=null;
function step(){FR++;pollPad();if(In.wt>0)In.wt--;if(TOUCH)touchTick();
  for(let i=Tm.length-1;i>=0;i--)if(--Tm[i].n<=0){const t=Tm.splice(i,1)[0];t.r();}
  for(let i=Anim.length-1;i>=0;i--){const f=Anim[i];if(f()){const k=Anim.indexOf(f);if(k>=0)Anim.splice(k,1);}}
  PT.update();UI.update();if(scene)scene.update();In.post();}
function render(){C.setTransform(S,0,0,S,0,0);C.imageSmoothingEnabled=false;C.globalAlpha=1;C.fillStyle='#000';C.fillRect(0,0,W,H);
  if(scene)scene.draw();UI.draw();if(Fd.a>0){C.globalAlpha=Math.min(1,Fd.a);C.fillStyle=Fd.c;C.fillRect(0,0,W,H);C.globalAlpha=1;}}
