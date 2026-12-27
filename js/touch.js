'use strict';
// ===== スマホのタッチ操作 =====
// 移動中：画面のどこでも指を置いて引くとスティック（大きく引くとダッシュ）、軽く触れると調べる・話す
// 一覧：触れた行が選ばれ、離すと決定（説明が出る一覧は、選んでからもう一度触れると決定）
const Tc={g:null,key:'',safe:{t:0,r:0,b:0,l:0}};
const $id=i=>document.getElementById(i),tcPort=()=>innerHeight>innerWidth;
function touchBox(w,h){const s=getComputedStyle($id('safe')),n=k=>parseFloat(s[k])||0,a=Tc.safe={t:n('paddingTop'),r:n('paddingRight'),b:n('paddingBottom'),l:n('paddingLeft')};
  document.body.classList.toggle('port',tcPort());
  if(tcPort()){const k=w/W,ch=H*k,top=a.t+Math.max(6,Math.min(60,(h-a.t-a.b-ch-330)*.4));document.body.style.setProperty('--ry',Math.round(top+ch+10)+'px');return{w,h:ch,left:0,top};}
  // 横持ち：右に決定・キャンセルの列を確保し、残りいっぱいに画面を出す
  const R=a.r+82,k=Math.min((w-R-a.l)/W,h/H),cw=W*k,mid=(w-cw)/2,left=w-mid-cw>=R?mid:Math.max(a.l,w-R-cw);document.body.style.setProperty('--cr',Math.round(a.r+Math.max(5,Math.min(28,(w-a.r-left-cw-72)/2)))+'px');return{w:cw,h,left,top:(h-H*k)/2};}
const tcPos=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)/r.width*W,(e.clientY-r.top)/r.height*H];};
function tcMode(){const a=UI.active;if(a)return a.nm?'none':a instanceof List?'list':a instanceof TargetL?'target':'v'in a?'qty':'ok';return scene===F&&!F.ev?'field':'none';}
// 一覧の何番目に触れているか（はみ出しは -1）
function tcRow(l,x,y){if(x<l.x-4||x>l.x+l.w+4)return-1;const t=l.y+l.pad-1+(l.title?13:0)-2,r=Math.floor((y-t)/l.rh),n=l.items.length;if(y<l.y-3||y>l.y+l.h+3)return-1;
  const c=clamp(Math.floor((x-l.x-9)/((l.w-14)/l.cols)),0,l.cols-1),i=(clamp(r,0,l.rows-1)+l.top)*l.cols+c;return i<n?i:-1;}
function tcSel(l,i){if(i===l.idx)return;l.idx=i;Snd.se('cur');l.norm();if(l.onMove)l.onMove(l.idx);}
function tcTarget(l,x,y){let b=null,d=46;for(const s of['e','p'])for(const u of s==='e'?l.e:l.p){const q=Math.max(0,Math.abs(u.cx-x)-(s==='e'?u.ww/2-6:0))+Math.max(0,Math.abs(u.cy-y)-(s==='e'?u.hh/2-6:4));if(q<d){d=q;b=[s,u];}}
  if(!b)return false;const i=(b[0]==='e'?l.e:l.p).indexOf(b[1]);if(l.side!==b[0]||l.i!==i){l.side=b[0];l.i=i;Snd.se('cur');}return true;}
function tcDown(e){if(Tc.g)return;const[x,y]=tcPos(e),m=tcMode(),a=UI.active,g=Tc.g={id:e.pointerId,m,a,x,y,sx:e.clientX,sy:e.clientY,cx:e.clientX,cy:e.clientY,t:performance.now(),far:0};
  if(m==='ok')In.set('ok',1,'tc');else if(m==='list'){g.i0=a.idx;g.y0=y;g.t0=a.top;const r=tcRow(a,x,y);g.in=r>=0;if(g.in)tcSel(a,r);if(g.in&&a.sl&&SL.on(a.items[r])&&x-a.x>SL.x-14){g.sl=a.items[r];SL.set(g.sl,x-a.x);}}else if(m==='target'&&!a.fix&&!a.all)g.in=tcTarget(a,x,y);}
function tcMove(e){const g=Tc.g;if(!g||g.id!==e.pointerId)return;g.cx=e.clientX;g.cy=e.clientY;[g.x,g.y]=tcPos(e);const gx=g.cx-g.sx,gy=g.cy-g.sy,gm=Math.hypot(gx,gy);g.far=Math.max(g.far,gm);if(g.m==='field'&&gm>52){g.sx=g.cx-gx/gm*52;g.sy=g.cy-gy/gm*52;}if(UI.active!==g.a)return;if(g.sl){SL.set(g.sl,g.x-g.a.x);return;}
  if(g.m==='list'&&g.a.items.length>g.a.rows*g.a.cols){// 長い一覧は、なぞるとスクロール
    const l=g.a,dy=g.y-g.y0;if(!g.scr&&Math.abs(dy)>7&&g.far>12)g.scr=1;if(g.scr){g.in=false;const mx=Math.ceil(l.items.length/l.cols)-l.rows,t=clamp(g.t0-Math.round(dy/Math.min(l.rh,16)),0,mx);if(t!==l.top){const row=Math.floor(l.idx/l.cols),c=l.idx%l.cols;l.top=t;tcSel(l,Math.min(l.items.length-1,clamp(row,t,t+l.rows-1)*l.cols+c));}}return;}
  if(g.m==='list'){const r=tcRow(g.a,g.x,g.y);g.in=r>=0;if(g.in)tcSel(g.a,r);}else if(g.m==='target'&&!g.a.fix&&!g.a.all)g.in=tcTarget(g.a,g.x,g.y);}
function tcUp(e,cancel){const g=Tc.g;if(!g||g.id!==e.pointerId)return;Tc.g=null;In.set('ok',0,'tc');tcStick(0,0,false);if(cancel||UI.active!==g.a&&g.m!=='field')return;const l=g.a;
  if(g.m==='field'){if(tcMode()==='field'&&g.far<12&&performance.now()-g.t<350){tcFace(g.x,g.y);In.h.ok=1;}}
  else if(g.m==='list'){if(!g.in||g.sl)return;if(l.side&&!l.bt){if(l.mid&&g.x-l.x>120&&!(l.sl&&SL.on(l.items[l.idx])))In.h[g.x-l.x<l.mid?'left':'right']=1;return;}if(!l.onMove||g.i0===l.idx)In.h.ok=1;}
  else if(g.m==='target'){if(l.all||l.fix||g.in)In.h.ok=1;}
  else if(g.m==='qty')In.h.ok=1;}
// 隣の人や宝箱に触れたら、そちらを向く
function tcFace(x,y){if(G.veh)return;const[cx,cy]=F.cam(),p=F.p,m=F.m;for(const d in DV){let X=p.x+DV[d][0],Y=p.y+DV[d][1];if(m.at(X,Y)==='C'){X+=DV[d][0];Y+=DV[d][1];}const has=m.npcs.some(n=>n.x===X&&n.y===Y&&n.talk)||m.chests.some(c=>c.x===X&&c.y===Y);if(has&&Math.abs(X*16+8-cx-x)<12&&y>Y*16-cy-24&&y<Y*16-cy+20){p.dir=d;return;}}}
// 指の向きを4方向に直す。斜め付近でぶれないよう、今の向きから変えるには少し余分な傾きを必要とする
function tcDir(x,y,dead,prev){const ax=Math.abs(x),ay=Math.abs(y);if(Math.hypot(x,y)<=dead)return[null,null];const pv=prev==='up'||prev==='down',bias=!prev?1:pv?.72:1.38,h=ax*bias>ay,H=x<0?'left':'right',V=y<0?'up':'down';
  return h?[H,ay>ax*.35?V:null]:[V,ax>ay*.35?H:null];}
function tcHold(d,alt,src){for(const k in DV)if(k!==d)In.set(k,0,src);if(d)In.set(d,1,src);In.alt=d?alt:null;Tc.dir=d;}
function tcStick(x,y,on){const[d,a]=on?tcDir(x,y,12,Tc.dir):[null,null];tcHold(d,a,'tc');In.set('dash',!!d&&(Math.hypot(x,y)>40)!==!!G.cfg.dash,'tc');}
// 画面の状態に合わせて右側のボタンを出し分ける
function tcExtras(){const a=UI.active,m=tcMode();if(m==='list'&&a.bt)return[['left','逃げる'],['right','防御'],['dash','交代']];if(m==='target')return a.can&&!a.fix?[['L',a.all?'単体':'全体']]:[];if(m==='qty')return[['right','+10'],['up','+1'],['down','−1'],['left','−10']];
  const r=[];if(a&&a.lr)r.push(['L','前の人'],['R','次の人']);if(m==='list'&&a.alt)r.push(['dash','最強']);if(m==='field'&&F.m.id==='world'&&!G.veh)r.push(['R','地図']);if(m==='field')r.push(['vol','音量']);return r;}
// 余白や画面サイズは読み込み後や回転後に遅れて確定するので、変わったら並べ直す
function tcWatch(){const c=getComputedStyle($id('safe')).padding+innerWidth+'x'+innerHeight;if(c!==Tc.lay){Tc.lay=c;resize();}}
function touchTick(){if(!TOUCH)return;if(FR%20===0)tcWatch();if(Tc.vol&&!F.mv){Tc.vol=0;if(tcMode()==='field'){Snd.se('ok');F.run(volMenu);}}const g=Tc.g,m=tcMode(),st=$id('st');
  if(g&&g.m==='field'){tcStick(g.cx-g.sx,g.cy-g.sy,m==='field');const on=m==='field'&&(g.far>=12);st.style.display=on?'block':'none';if(on){st.style.transform=`translate(${g.sx-55}px,${g.sy-55}px)`;const x=g.cx-g.sx,y=g.cy-g.sy,q=Math.min(1,46/(Math.hypot(x,y)||1));st.firstElementChild.style.transform=`translate(${x*q}px,${y*q}px)`;}}
  else st.style.display='none';
  // キャンセルは常に出し、効かない場面では薄くする
  const a0=UI.active,ex=tcExtras(),c=m==='field'?'メニュー':'キャンセル',dim=a0&&a0.cancel===false||scene===Title&&!(a0&&a0.cancel)||m==='none'&&scene===F&&!a0,fd=scene===F&&!a0,key=[c,dim,fd,m,ex.join()].join('|');if(key===Tc.key)return;Tc.key=key;
  const b=$id('bc');b.textContent=c;b.classList.toggle('dim',!!dim);document.body.classList.toggle('fd',fd);document.body.classList.toggle('qty',m==='qty');
  const R=$id('rail');R.textContent='';for(const[k,t]of ex){const e=document.createElement('div');e.className='b';e.textContent=t;e.addEventListener('pointerdown',v=>{v.preventDefault();v.stopPropagation();if(k==='vol'){if(tcMode()==='field'&&!F.mv){Snd.se('ok');F.run(volMenu);}else if(tcMode()==='field')Tc.vol=1;}else In.h[k]=1;e.classList.add('on');setTimeout(()=>e.classList.remove('on'),120);});R.appendChild(e);}}
function initTouch(){const wrap=$id('wrap');
  const use=()=>{if(TOUCH)return;TOUCH=true;document.body.classList.add('touch');resize();};if(window.matchMedia&&matchMedia('(pointer:coarse)').matches)use();
  addEventListener('pointerdown',e=>{if(e.pointerType==='touch')use();},true);
  wrap.addEventListener('pointerdown',e=>{if(!TOUCH)return;e.preventDefault();try{wrap.setPointerCapture(e.pointerId);}catch(_){}tcDown(e);});wrap.addEventListener('pointermove',tcMove);wrap.addEventListener('pointerup',e=>tcUp(e));wrap.addEventListener('pointercancel',e=>tcUp(e,1));
  for(const[id,k]of[['bo','ok'],['bc','cancel']]){const b=$id(id);b.addEventListener('pointerdown',e=>{e.preventDefault();b.classList.add('on');In.set(k,1,'t');});for(const n of['pointerup','pointercancel','pointerleave'])b.addEventListener(n,()=>{b.classList.remove('on');In.set(k,0,'t');});}
  // 十字キー：押した場所の向きへ走る。指を離さず滑らせて向きを変えられる
  const dp=$id('dp');let pid=null;const show=()=>{for(const e of dp.children)e.classList.toggle('on',e.dataset.d===Tc.dir&&pid!==null);};
  const mv=e=>{const r=dp.getBoundingClientRect(),[d,a]=tcDir(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,r.width*.07,Tc.dir);tcHold(d,a,'t');In.set('dash',tcMode()==='field'&&!!d,'t');show();};
  dp.addEventListener('pointerdown',e=>{e.preventDefault();pid=e.pointerId;Tc.dir=null;try{dp.setPointerCapture(pid);}catch(_){}mv(e);});dp.addEventListener('pointermove',e=>{if(e.pointerId===pid)mv(e);});for(const n of['pointerup','pointercancel'])dp.addEventListener(n,e=>{if(e.pointerId!==pid)return;pid=null;tcHold(null,null,'t');In.set('dash',0,'t');show();});
  // iOSは指を離した時にしか音を出す許可をくれない
  for(const n of['touchend','pointerup','click'])addEventListener(n,()=>Snd.unlock());for(const n of['contextmenu','gesturestart','dblclick'])addEventListener(n,e=>{if(!(e.target&&e.target.closest&&e.target.closest('#nm')))e.preventDefault();});const inForm=e=>e.target&&e.target.closest&&e.target.closest('#nm');addEventListener('touchmove',e=>e.preventDefault(),{passive:false});
  // 名前の入力欄以外では、長押しや2度押しによる文字選択・ペーストのメニューを出させない
  for(const n of['touchstart','selectstart'])document.addEventListener(n,e=>{if(!inForm(e)&&e.cancelable)e.preventDefault();},{passive:false});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){Tc.g=null;for(const k in In.d){In.src[k]={};In.d[k]=false;}In.alt=null;In.wt=0;Tc.dir=null;if(!UI.active){F.sv=1;F.auto();}if(Snd.el)Snd.el.pause();if(Snd.ac)Snd.ac.suspend();}else Snd.wake();});
  addEventListener('orientationchange',()=>setTimeout(resize,250));
  if('serviceWorker'in navigator&&(location.protocol==='https:'))navigator.serviceWorker.register('sw.js').catch(()=>{});}
