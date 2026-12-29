'use strict';
const EXP_RATE=5,ABP_RATE=5,GOLD_RATE=10;
// ===== ATB戦闘 =====
let B=null;
const EPOS={1:[[112,136]],2:[[74,112],[146,140]],3:[[52,104],[128,116],[76,146]],4:[[48,102],[122,102],[70,144],[148,144]]};
class Unit{
  constructor(o){Object.assign(this,{st:{},atb:0,dx:0,dy:0,pose:null,fl:0,a:1,blade:null},o);}
  get alive(){return this.hp>0;}get can(){return this.alive&&!this.st.sleep&&!this.st.para&&!this.st.stop;}get tgt(){return this.alive&&!this.air;}
  get cx(){return this.x+this.dx;}get cy(){return this.y+this.dy-this.hh/2;}
}
class TargetL extends Layer{
  constructor(b,o){super(o);this.b=b;this.e=b.es.filter(u=>u.tgt).sort((p,q)=>p.y-q.y);this.p=b.ps;if(this.side==='e'&&!this.e.length)this.side='p';this.i=0;if(this.me&&this.side==='p')this.i=this.p.indexOf(this.me);}
  get L(){return this.side==='e'?this.e:this.p;}
  tick(){this.e=this.e.filter(u=>u.tgt);if(!this.e.length&&this.side==='e')this.side='p';this.i=clamp(this.i,0,this.L.length-1);}
  update(){if(!this.fix){const n=this.L.length;if(!this.all){if(In.rep('down')){this.i=(this.i+1)%n;Snd.se('cur');}if(In.rep('up')){this.i=(this.i+n-1)%n;Snd.se('cur');}}
      if(In.hit('left')){if(this.side==='p'){if(this.all&&this.can)this.all=false;else{this.side='e';this.i=0;}Snd.se('cur');}else if(this.can&&!this.all){this.all=true;Snd.se('cur');}}
      if(In.hit('right')){if(this.side==='e'){if(this.all)this.all=false;else{this.side='p';this.i=0;}Snd.se('cur');}else if(this.can&&!this.all){this.all=true;Snd.se('cur');}}
      if((In.hit('L')||In.hit('R'))&&this.can){this.all=!this.all;Snd.se('cur');}}
    if(In.hit('ok')){Snd.se('ok');return this.done({t:this.all?this.L.filter(u=>this.side==='e'||u.alive||this.dead):[this.L[this.i]],all:!!this.all});}if(In.hit('cancel')){Snd.se('can');this.done(null);}}
  draw(){const T=this.all?this.L:[this.L[this.i]];for(const u of T){if(!u||(this.all&&FR%8<3))continue;hand(u.cx-(u.side==='e'?u.ww/2+2:14),u.cy-6);}
    const u=T[0];if(u){const s=this.all?(this.side==='e'?'敵全体':'味方全体'):u.n;const w=tw(s)*10+24;win(W/2-w/2,4,w,20);txt(s,W/2,8,{al:'center'});}if(this.can&&!this.fix)txt('←→ 全体/単体',W-8,8,{s:8,al:'right',c:COL.cyan});}
}
async function battle(ids,o={}){
  F.ev++;const ps=party();if(!o.keep){Snd.se('enc');await encEffect();}Snd.bgm(o.mus||'battle');
  const b=B=new Battle(ids,o);const prev=scene;scene=b;Fd.a=1;Fd.c=o.keep?'#fff':'#000';fade(0,18).then(()=>Fd.c='#000');let r;
  try{r=await b.run();}finally{b.over=true;}
  for(const u of b.ps){u.c.hp=Math.max(0,u.hp);u.c.mp=u.mp;}
  if(r==='lose'){await gameOver();F.ev--;return'lose';}
  if(!o.cont||r!=='win')await fade(1,16);for(const c of ps)if(c.hp<=0&&!o.cont)c.hp=1;B=null;PT.L=[];scene=F;F.ev--;if(!o.cont){F.music();await fade(0,14);}else Fd.a=0;return r;}
async function encEffect(){const s=mkCanvas(cv.width/2,cv.height/2);s.getContext('2d').drawImage(cv,0,0,s.width,s.height);const l=UI.push(new Layer({t:0,draw(){const t=this.t;C.fillStyle='#000';C.fillRect(0,0,W,H);C.save();C.imageSmoothingEnabled=true;for(let i=0;i<5;i++){C.save();C.translate(W/2,H/2);const k=1+t*t*(1.2+i*.5);C.scale(k,k);C.rotate(t*t*(i-2)*.35);C.globalAlpha=i?.3:1;C.drawImage(s,-W/2,-H/2,W,H);C.restore();}C.globalAlpha=1;if(t<.3&&FR%6<3){C.globalCompositeOperation='lighter';C.fillStyle='rgba(255,255,255,.45)';C.fillRect(0,0,W,H);}C.restore();C.fillStyle=`rgba(0,0,0,${t>.6?(t-.6)*2.5:0})`;C.fillRect(0,0,W,H);}}));await tween(42,t=>l.t=t);Fd.a=1;UI.remove(l);}
class Battle{
  constructor(ids,o){this.o=o;this.bg=battleBG(o.bg||'plain');this.q=[];this.pops=[];this.t=0;this.lay=[];this.ready=[];this.shake=0;this.dark=0;this.learned=[];this.stolen=[];
    const cnt={};ids.forEach(i=>cnt[i]=(cnt[i]||0)+1);const nn={};
    this.es=ids.map((id,i)=>{const m=MON[id],im=monSprite(m.art,m.c1,m.c2),sc=m.big||1,[x,y]=(EPOS[ids.length]||EPOS[4])[i];nn[id]=(nn[id]||0)+1;return new Unit({side:'e',m,id,n:m.n+(cnt[id]>1?'ABCDE'[nn[id]-1]:''),im,sc,x:m.boss?116:x,y:(m.boss?150:y),fy:m.fly?-6:0,ww:iw(im)*sc,hh:ih(im)*sc,lv:m.lv,hp:m.hp,mhp:m.hp,mp:999,spd:m.spd,acts:m.acts,phI:0,boss:m.boss,atb:rnd(450)});});
    this.ps=party().map((c,i)=>{const s=stats(c);return new Unit({side:'p',c,s,n:HERO[c.id].n,x:290+i*14+(c.back?16:0),y:87+i*21,ww:22,hh:32,lv:c.lv,hp:c.hp,mhp:s.mhp,mp:c.mp,mmp:s.mmp,spd:s.spd,L:sprOf(c),wt:s.wt,atb:300+rnd(500)});});}
  has(u,p){return u.side==='p'&&u.s.P.has(p);}
  live(s){return(s==='e'?this.es:this.ps).filter(u=>u.tgt);}
  foes(u){return this.live(u.side==='e'?'p':'e');}
  async run(){const all=this.ps.filter(u=>u.alive);
    for(const u of this.ps){u.dx=90;}tween(26,t=>{for(const u of this.ps)u.dx=90*(1-t)**2;});await wait(28);
    if(!this.o.boss){const pre=all.some(u=>this.has(u,'preempt'))?.28:.08,r=Math.random();if(r<pre){this.info='先制攻撃！';for(const u of this.ps)u.atb=1000;for(const e of this.es)e.atb=0;}else if(r<pre+.07&&!all.some(u=>this.has(u,'caution'))){this.info='不意をつかれた！';for(const u of this.ps)u.atb=0;for(const e of this.es)e.atb=900;}if(this.info){await wait(55);this.info=null;}}
    this.on=true;return new Promise(r=>this.end=r);}
  finish(r){if(!this.on)return;this.on=false;this.abortMenus();if(r==='win')this.victory().then(()=>this.end('win'));else if(r==='lose'){Snd.bgm('over');wait(70).then(()=>this.end('lose'));}else this.end(r);}
  check(){if(!this.on)return true;if(!this.ps.some(u=>u.alive)){this.finish('lose');return true;}if(!this.es.some(u=>u.alive)){this.finish('win');return true;}return false;}
  abortMenus(){for(const l of this.lay.slice())l.abort();this.lay=[];this.cur=null;this.sub=0;}
  update(){this.t++;if(this.shake>0)this.shake--;for(const u of[...this.es,...this.ps]){if(u.fl>0)u.fl--;if(u.hurt>0)u.hurt--;if(u.dying)u.dying++;}
    this.pops=this.pops.filter(p=>++p.t<52);if(!this.on)return;
    const paused=G.cfg.wait&&this.sub;if(!paused){const base=(.62+G.cfg.spd*.21)*(this.acting?.4:1);
      for(const u of[...this.ps,...this.es]){if(!u.alive)continue;const s=u.st;
        for(const k in s){if(typeof s[k]==='number'&&s[k]>1&&--s[k]<=1){delete s[k];}}
        if(s.stop)continue;u.tk=(u.tk||0)+1;if(s.poison&&u.tk%240===0&&!this.acting){const d=Math.max(1,Math.min(Math.floor(u.mhp/(u.boss?120:16)),900));if(u.hp>1||u.side==='e'){u.hp=Math.max(u.side==='p'?1:0,u.hp-d);this.pop(u,d,'#d080ff');if(u.hp<=0){this.kill(u);this.check();}}}
        if(s.regen&&u.tk%200===0){const d=Math.floor(u.mhp/14);u.hp=Math.min(u.mhp,u.hp+d);this.pop(u,d,COL.green);}
        if(!u.can||u.air||u.busy)continue;if(u.atb<1000){u.atb+=(u.spd+22)*.105*base*(s.haste?1.6:1)*(s.slow?.55:1);if(u.atb>=1000){u.atb=1000;if(u.side==='p')this.ready.push(u);}}
        else if(u.side==='e'&&!u.busy){u.busy=1;this.q.push(this.ai(u));}
        else if(u.side==='p'&&!u.busy&&this.cur!==u&&!this.ready.includes(u))this.ready.push(u);}}
    this.ready=this.ready.filter(u=>u.can&&!u.busy);if(this.cur&&!this.cur.can)this.abortMenus();
    if(!this.cur&&this.ready.length){const u=this.ready.shift();this.cur=u;this.menu(u);}
    if(!this.acting&&this.q.length){this.acting=1;this.exec(this.q.shift()).then(()=>{this.acting=0;});}}
  // ---- コマンド選択 ----
  async pk(l){UI.push(l);this.lay.push(l);try{return l.pick?await l.pick():await l.wait();}finally{UI.remove(l);const i=this.lay.indexOf(l);if(i>=0)this.lay.splice(i,1);}}
  async target(u,o){this.sub++;try{return await this.pk(new TargetL(this,Object.assign({side:'e',me:u},o)));}finally{this.sub=Math.max(0,this.sub-1);}}
  async list(u,o){this.sub++;try{return await this.pk(new List(Object.assign({x:0,y:H-62,w:W,cols:3,rows:4,pad:6},o)));}finally{this.sub=Math.max(0,this.sub-1);}}
  spTarget(u,s){if(s.tg==='all')return this.target(u,{side:'e',all:true,fix:true});if(s.tg==='allies')return this.target(u,{side:'p',all:true,fix:true});if(s.tg==='self')return{t:[u]};return this.target(u,{side:s.tg==='ally'?'p':'e',can:['dmg','heal','st','cure'].includes(s.k),dead:s.k==='raise'});}
  async menu(u){Snd.se('cur');let idx=u.ci||0;try{while(this.cur===u){const cm=cmdsOf(u.c);const l=new List({x:0,y:H-62,hh:62,w:126,idx,items:cm.map(k=>({t:k==='fight'?'たたかう':k==='item'?'アイテム':ABI[k].n,dis:u.st.silence&&ABI[k]&&ABI[k].m&&k!=='blade'})),cancel:false,alt:true,bt:1,side:(v,s)=>s.done(v<0?-5:-6)});
        l.hint='←にげる →ぼうぎょ';const r=await this.pk(l);
        if(r===-4){this.ready.push(u);if(this.ready.length>1){Snd.se('cur');this.cur=null;return;}this.ready.pop();continue;}
        let a=null;if(r===-5){const k=await this.pk(new List({x:60,y:H-50,w:70,items:[{t:'にげる',dis:this.o.boss||this.o.noflee}]}));if(k===0)a={k:'run'};}else if(r===-6){const k=await this.pk(new List({x:180,y:H-50,w:78,items:[{t:'ぼうぎょ'}]}));if(k===0)a={k:'def'};}
        else{idx=u.ci=r;a=await this.build(u,cm[r]);}
        if(a){a.u=u;u.busy=1;this.cur=null;this.q.push(a);return;}}}catch(e){if(e!==ABORT)throw e;}}
  async spell(u,k){for(;;){const ls=spellsFor(u.c,k);const r=await this.list(u,{idx:(u.si||{})[k]||0,items:ls.map(s=>({s,t:s.n,r:s.mp,dis:u.mp<s.mp||s.fldo})),empty:'使える魔法がない（魔法屋で購入）',onMove:i=>this.desc=ls[i]&&ls[i].d}).finally(()=>this.desc=null);if(r<0)return null;(u.si=u.si||{})[k]=r;const s=ls[r],t=await this.spTarget(u,s);if(t)return{s,...t};}}
  async build(u,k){const one=async(kk,o)=>{const t=await this.target(u,o);return t&&{k:kk,...t};},all=kk=>one(kk,{side:'e',all:true,fix:true});
    const A=ABI[k];if(A&&A.m){const s=await this.spell(u,k);return s&&{k:'spell',...s};}
    switch(k){case'fight':case'steal':case'mug':case'scan':case'mine':case'aim':case'jump':case'drain':case'charm':return one(k,{side:'e'});
      case'kick':case'coin':case'iai':return all(k);case'rapid':case'dance':case'animal':case'guard':case'image':case'flee':case'smoke':case'treat':case'revive':return{k};
      case'call':return{k};case'double':{const a=await this.spell(u,'red');if(!a)return null;u.mp-=a.s.mp;let b;try{b=await this.spell(u,'red');}finally{u.mp+=a.s.mp;}return b&&{k:'double',a,b};}
      case'throw':{const L=Object.keys(G.items).filter(i=>IT[i].thr||WPN.includes(IT[i].t));const r=await this.list(u,{items:L.map(i=>({t:IT[i].n,r:G.items[i]})),empty:'投げられる物がない'});if(r<0)return null;const t=await this.target(u,{side:'e'});return t&&{k:'throw',i:L[r],...t};}
      case'mix':{const L=MIX;const have=m=>m[0]===m[1]?G.items[m[0]]>1:G.items[m[0]]&&G.items[m[1]];const r=await this.list(u,{cols:2,items:L.map(m=>({t:m[2],dis:!have(m)})),onMove:i=>this.desc=IT[L[i][0]].n+' ＋ '+IT[L[i][1]].n}).finally(()=>this.desc=null);return r<0?null:{k:'mix',m:L[r]};}
      case'item':{const L=Object.keys(G.items).filter(i=>IT[i].t==='use'&&!IT[i].fo&&IT[i].e!=='none');const r=await this.list(u,{idx:this.ii||0,items:L.map(i=>({t:IT[i].n,r:G.items[i]})),empty:'使える道具がない',onMove:i=>this.desc=L[i]&&IT[L[i]].d}).finally(()=>this.desc=null);if(r<0)return null;this.ii=r;const t=await this.target(u,{side:'p',dead:1});return t&&{k:'item',i:L[r],...t};}}return null;}
  // ---- 敵の思考 ----
  ai(u){if(u.chg){const k=u.chg;u.chg=null;return this.eact(u,k);}let tot=0;const L=u.acts.filter(a=>!(u.st.silence&&SP[a[0]]&&['white','black','time'].includes(SP[a[0]].sc)));for(const a of L)tot+=a[1];let r=Math.random()*tot;let k='atk';for(const a of L){r-=a[1];if(r<=0){k=a[0];break;}}
    if(k.startsWith('charge>')){u.chg=k.slice(7);k='charge';}return this.eact(u,k);}
  eact(u,k){const T=this.live('p');const one=()=>{const w=T.map(p=>p.c.back?.6:1);let r=Math.random()*w.reduce((a,b)=>a+b,0);for(let i=0;i<T.length;i++){r-=w[i];if(r<=0)return T[i];}return T[0];};if(k==='atk')return{u,k:'fight',t:[one()].filter(Boolean)};const s=SP[k];const t=(s.tg==='all'?T:s.tg==='self'?[u]:s.tg==='allies'||s.tg==='ally'?this.live('e'):[one()]).filter(Boolean);return{u,k:'spell',s,t,all:s.tg==='all'};}
  // ---- 実行 ----
  retarget(a){if(!a.t||!a.t[0])return;const u=a.u,dead=a.s&&a.s.k==='raise'||a.k==='item'&&['raise','full'].includes(IT[a.i].e);if(a.all||(a.s&&['all','allies'].includes(a.s.tg))){const sd=a.t[0].side;a.t=dead?this.ps:this.live(sd);return;}if(!dead&&!a.t[0].tgt){const L=this.live(a.t[0].side);a.t=L.length?[pick(L)]:[];}}
  async exec(a){const u=a.u;if(!this.on)return;if(a.k!=='land'&&!u.can){u.busy=0;u.atb=Math.min(u.atb,300);return;}if(u.st.guard&&!a.counter)delete u.st.guard;
    this.retarget(a);if(a.t&&!a.t.length){u.busy=0;u.atb=0;this.check();return;}
    if(u.side==='p'){if(!a.counter&&a.k!=='land'){u.pose='walk';await tween(8,t=>u.dx=-14*t);u.pose=null;}}else{if(a.k!=='spell'||a.s.id!=='charge'){for(let i=0;i<2;i++){u.wh=1;await wait(3);u.wh=0;await wait(3);}}}
    await this.act(a);u.pose=null;this.name=null;if(u.side==='p'&&u.dx)await tween(7,t=>u.dx=-14*(1-t));
    if(!a.counter){u.busy=0;if(!u.air)u.atb=0;}
    if(this.check())return;
    for(const e of this.es)if(e.alive&&e.m.ph){const p=e.m.ph[e.phI];if(p&&e.hp<e.mhp*p.hp){e.phI++;e.acts=p.acts;e.st.haste=e.phI>1?1:e.st.haste;delete e.st.sleep;Snd.se('dark');this.shake=30;e.fl=20;const id=this.info=p.say;await wait(95);if(this.info===id)this.info=null;}}}
  cast(u,n){this.name=n;if(u.side==='p')u.pose='cast';}
  async act(a){const u=a.u,T=a.t||[];
    switch(a.k){
      case'fight':await this.attack(u,T[0],{counter:a.counter});break;
      case'def':u.st.guard=1;u.half=1;this.name='ぼうぎょ';await wait(20);break;
      case'guard':u.st.guard=2e6;u.half=0;this.name='まもる';this.fxAt('buff',u);Snd.se('buff');await wait(28);break;
      case'run':this.name='にげる';Snd.se('miss');await wait(16);if(Math.random()<.65){await tween(24,t=>{for(const p of this.ps)if(p.alive)p.dx=t*110;});this.finish('flee');}else{this.info='逃げられない！';await wait(34);this.info=null;}break;
      case'flee':case'smoke':this.name=ABI[a.k].n;if(this.o.boss||this.o.noflee){this.info='しかし 逃げられない！';await wait(40);this.info=null;break;}if(a.k==='smoke')for(let i=0;i<50;i++)PT.add({x:300+rnd(50)-25,y:120+rnd(40)-20,vx:Math.random()-.5,vy:-Math.random(),l:40,s:12,r:1,c:'#8888a0',add:0});Snd.se('wind');await tween(24,t=>{for(const p of this.ps)p.dx=t*110;});this.finish('flee');break;
      case'kick':this.name='まわしげり';u.pose='atk1';await wait(8);await this.fx('punch',T);u.pose='atk2';for(const t of T)this.phys(u,t,{mul:.6});await wait(26);break;
      case'steal':case'mug':{const t=T[0];if(a.k==='mug')await this.attack(u,t,{});else{this.name='ぬすむ';await tween(8,k=>u.dx=-14-50*k);Snd.se('steal');}if(!t.m)break;if(!t.m.steal||t.stolen)this.info='何も持っていない。';else if(Math.random()<.6){t.stolen=1;addItem(t.m.steal,1);Snd.se('chest');this.info=IT[t.m.steal].n+' を盗んだ！';}else this.info='盗みそこねた！';await wait(42);this.info=null;if(a.k==='steal')await tween(8,k=>u.dx=-64+50*k);break;}
      case'spell':await this.magic(u,a.s,T,a.all);break;
      case'double':for(const s of[a.a,a.b]){const b={u,k:'spell',s:s.s,t:s.t,all:s.all};this.retarget(b);if(b.t.length&&u.mp>=s.s.mp&&this.es.some(e=>e.alive))await this.magic(u,s.s,b.t,s.all);}break;
      case'call':{const L=Object.values(SP).filter(s=>s.sc==='summon'&&s.lv<=4&&(s.lv<=2||G.spells.includes(s.id)));await this.magic(u,pick(L),this.live('e'),true,1);break;}
      case'scan':{const m=T[0].m;this.name='みやぶる';if(!m)break;Snd.se('buff');this.info=`${m.n} Lv${m.lv} HP ${T[0].hp}/${T[0].mhp}　弱点:${m.wk.map(w=>ELN[w]).join('')||'なし'}`;await wait(130);this.info=null;break;}
      case'mine':await this.attack(u,T[0],{mul:.8,st:['para',.6]});break;
      case'aim':await this.attack(u,T[0],{mul:1.5,sure:1});break;
      case'rapid':this.name='みだれうち';for(let i=0;i<4;i++){const L=this.live('e');if(!L.length)break;await this.attack(u,pick(L),{mul:.6,sure:1,fast:1});}break;
      case'iai':{this.name='いあいぬき';u.pose='atk1';await wait(30);Snd.se('crit');this.flash=14;u.pose='atk2';for(const t of T){this.fxAt('slash',t);if(!t.boss&&Math.random()<.8)this.deal(t,t.hp,{phys:1});else this.phys(u,t,{mul:t.boss?2:1,sure:1});}await wait(36);break;}
      case'coin':{const c=u.lv*12*T.length;this.name='ぜになげ';if(G.gold<c){this.info='お金が足りない！';await wait(34);this.info=null;break;}G.gold-=c;u.pose='atk2';for(let i=0;i<40;i++)PT.add({x:u.cx,y:u.cy,vx:-3-Math.random()*4,vy:-3+Math.random()*3,g:.16,l:50,s:3,c:'#ffd850'});Snd.se('gold');await wait(26);Snd.se('hit');for(const t of T)this.deal(t,Math.floor((40+u.lv*15)*(.9+Math.random()*.2)-this.dfOf(t)),{phys:1});await wait(30);break;}
      case'throw':{const i=IT[a.i];addItem(a.i,-1);this.name=i.n;u.pose='atk2';Snd.se('miss');const t=T[0];const im=weaponSpr(i.thr?'knife':i.t,i.tier||2);const l={x:u.cx,y:u.cy,im};this.proj=l;await tween(14,k=>{l.x=lerp(u.cx,t.cx,k);l.y=lerp(u.cy,t.cy,k)-Math.sin(k*3.14)*18;l.r=k*20;});this.proj=null;Snd.se('crit');this.fxAt('slash',t);this.deal(t,Math.floor((i.v*1.35-this.dfOf(t))*(2+u.lv*u.s.str/128)*1.25*(.95+Math.random()*.1)),{phys:1});await wait(26);break;}
      case'jump':this.name='ジャンプ';Snd.se('jump');await tween(16,t=>u.dy=-200*t*t);u.air=1;u.a=0;u.busy=1;wait(100).then(()=>{if(this.on){this.q.push({u,k:'land',t:[T[0]]});}else{u.air=0;u.a=1;u.dy=0;}});break;
      case'land':{u.air=0;let t=T[0];const x0=u.x;if(!t.tgt||!T.length){const L=this.live('e');if(!L.length){u.a=1;u.dy=0;break;}t=pick(L);}u.a=1;u.pose='atk2';const tx=t.cx+t.ww/3-u.x;await tween(12,k=>{u.dy=-200*(1-k);u.dx=tx;});Snd.se('crit');this.shake=10;this.fxAt('slash',t);this.phys(u,t,{mul:u.wt==='spear'?2.6:2,sure:1});await wait(18);await tween(12,k=>{u.dx=tx*(1-k);u.dy=-Math.sin(k*3.14)*30;});u.dx=u.dy=0;break;}
      case'drain':{const t=T[0];this.name='竜剣';u.pose='cast';Snd.se('dark');await this.fx('drain',[t],{to:u});const d=Math.min(t.hp,Math.floor(u.lv*9*(.9+Math.random()*.2)));this.deal(t,d);this.heal(u,d);u.mp=Math.min(u.mmp,u.mp+Math.floor(u.lv*.8));await wait(26);break;}
      case'image':this.name='ぶんしん';Snd.se('buff');u.st.image=1;u.img=2;this.fxAt('buff',u);await wait(26);break;
      case'charm':{const t=T[0];this.name='いろめ';Snd.se('holy');this.fxAt('heart',t);await wait(20);this.addSt(t,['para',.75]);await wait(24);break;}
      case'treat':this.name='ちりょう';u.pose='cast';Snd.se('heal');for(const p of this.live('p')){for(const s of BADST)delete p.st[s];this.heal(p,Math.floor(p.mhp*.12));this.fxAt('heal',p);}await wait(36);break;
      case'revive':this.name='そせい';u.pose='cast';Snd.se('holy');for(const p of this.ps)if(!p.alive){this.raise(p,.3);this.fxAt('holy',p);}await wait(40);break;
      case'dance':{const r=rnd(3);u.pose='cast';for(let i=0;i<3;i++){await tween(8,k=>u.dy=-Math.sin(k*3.14)*7);}const L=this.live('e');if(!L.length)break;const t=pick(L);if(r===0)await this.attack(u,t,{mul:3,sure:1,nm:'剣の舞'});else if(r===1){this.name='吸血の舞';await this.fx('drain',[t],{to:u});const d=Math.min(t.hp,40+u.lv*12);this.deal(t,d);this.heal(u,d);await wait(24);}else{this.name='魅惑の舞';Snd.se('holy');for(const e of L){this.fxAt('heart',e);this.addSt(e,['para',.6]);}await wait(30);}break;}
      case'animal':{const r=rnd(3);u.pose='cast';const L=this.live('e');if(r===0){this.name='小鳥のさえずり';Snd.se('heal');for(const p of this.live('p')){this.heal(p,30+u.lv*9);this.fxAt('heal',p);}}else if(r===1){this.name='オオカミの群れ';await this.fx('slash',L);for(const t of L)this.deal(t,30+u.lv*10,{phys:1});}else{this.name='ハチの大群';await this.fx('needle',L);for(const t of L){this.deal(t,20+u.lv*6,{phys:1});this.addSt(t,['poison',.6]);}}await wait(32);break;}
      case'mix':{const m=a.m;addItem(m[0],-1);addItem(m[1],-1);this.name=m[2];u.pose='cast';const e=m[3],L=e.tg==='all'?this.live('e'):e.k==='raise'?this.ps:this.live('p');await this.fx(e.fx,L);for(const t of L){if(e.k==='dmg')this.mag(u,t,e,1);else if(e.k==='heal'||e.k==='healf')this.heal(t,e.pow*(this.has(u,'medic')?2:1));else if(e.k==='mpf'){t.mp=Math.min(t.mmp,t.mp+e.pow);this.pop(t,e.pow,COL.cyan);}else if(e.k==='raise'){if(!t.alive)this.raise(t,e.pow);}else e.st.forEach(s=>this.addSt(t,[s,1]));}await wait(30);break;}
      case'item':{const i=IT[a.i],t=T[0],md=this.has(u,'medic')?2:1;this.name=i.n;if(!G.items[a.i]){this.info='もう持っていない。';await wait(30);this.info=null;break;}addItem(a.i,-1);u.pose='cast';Snd.se(i.e==='raise'?'holy':'heal');this.fxAt(i.e==='raise'?'holy':'heal',t);await wait(20);
        if(t.side==='e'){if(i.e==='hp')this.heal(t,i.v);}else if(i.e==='raise'){if(!t.alive)this.raise(t,i.v*md);}else if(t.alive){if(i.e==='hp')this.heal(t,i.v*md);if(i.e==='mp'){t.mp=Math.min(t.mmp,t.mp+i.v*md);this.pop(t,i.v*md,COL.cyan);}if(i.e==='full'){this.heal(t,9999);t.mp=t.mmp;}if(i.e==='cure')for(const s of i.st==='all'?BADST:i.st)delete t.st[s];}await wait(24);break;}
    }}
  // ---- 物理 ----
  async attack(u,t,o){if(o.nm)this.name=o.nm;if(o.counter)this.name='カウンター';if(u.side==='e'){Snd.se('miss');const x=u.dx;await tween(5,k=>u.dx=x+10*k);this.fxAt('claw',this.cover(t));Snd.se('hit');this.phys(u,t,o);await tween(6,k=>u.dx=x+10*(1-k));await wait(18);return;}
    const n=u.s.wt2?2:1,bow=u.wt==='bow',base=u.dx;for(let i=0;i<n;i++){if(!t.tgt){const L=this.live('e');if(!L.length)break;t=pick(L);}u.pose='atk1';u.wsw=0;await tween(o.fast?4:7,k=>{if(!bow&&!i)u.dx=lerp(base,base-26,k);u.wsw=k*.3;});u.pose='atk2';Snd.se(bow?'miss':u.wt?'slash':'hit');if(bow){const l={x:u.cx,y:u.cy,ar:1};this.proj=l;await tween(8,k=>{l.x=lerp(u.cx-8,t.cx,k);l.y=lerp(u.cy,t.cy,k);});this.proj=null;}else await tween(o.fast?3:5,k=>u.wsw=.3+k*.7);
      this.fxAt(u.wt&&!bow?'slash':'punch',t);const hit=this.phys(u,t,{...o,off:i===1});if(hit)Snd.se(hit>1?'crit':'hit');await wait(o.fast?9:14);}await wait(o.fast?2:8);u.pose=null;await tween(6,k=>u.dx=lerp(base-26,base,k));u.dx=base;}
  dfOf(t){return t.m?t.m.def:t.s.def;}
  cover(t){if(t.side!=='p'||t.hp>t.mhp*.25)return t;const c=this.ps.find(p=>p!==t&&p.can&&!p.air&&this.has(p,'cover'));return c||t;}
  phys(u,t,o={}){if(!t.alive)return 0;const hero=u.side==='p';if(!hero&&t.side==='p'){const c=this.cover(t);if(c!==t){this.info=c.n+'が かばった！';wait(40).then(()=>this.info=null);t=c;}}
    let atk,M,el=o.el||null,cr=.03,mul=o.mul||1;if(hero){atk=o.off?u.s.atk2:u.s.atk;M=2+u.lv*u.s.str/128;el=el||u.s.el;cr=u.s.cr;if(u.wt==='knife'||u.wt==='bow')M=2+u.lv*(u.s.str+u.s.spd)/250;if(u.blade){el=u.blade.el;mul*=u.blade.pow;}if(u.c.back&&u.wt!=='bow'&&u.wt!=='rod')mul*=.55;}else{atk=u.m.atk;M=1.4+u.lv*.15;}
    let hit=u.st.blind?.45:.96;if(t.side==='p'){hit-=t.s.eva/100;if(this.has(t,'evade'))hit-=.25;}if(!o.sure&&t.can&&Math.random()>hit){this.pop(t,'ミス','#c8d0e8');Snd.se('miss');return 0;}
    if(t.st.image){t.img--;if(t.img<=0)delete t.st.image;this.pop(t,'分身','#c8d0e8');return 0;}
    if(t.st.guard&&!t.half){this.pop(t,'ガード','#8fe6ff');Snd.se('miss');this.counter(u,t,o);return 0;}
    const df=t.side==='p'?t.s.def:t.m.def,crit=Math.random()<cr+(o.cr||0);let d=(atk*(1+Math.random()*.125)-(crit?0:df));d=Math.max(d,atk*.18)*M*mul*(crit?2:1);
    if(t.side==='p'&&t.c.back)d*=.55;if(t.st.wall)d*=.55;if(t.st.guard)d*=.5;if(t.st.sleep||t.st.para)d*=1.2;
    if(el){const r=this.elem(t,el,u.blade&&hero?1.7:1.5);if(r<0){this.heal(t,Math.floor(d));return 1;}d*=r;}
    this.deal(t,Math.floor(d),{phys:1,crit});if(crit){this.flash=8;}
    if(o.st)this.addSt(t,o.st);if(hero&&u.s.ps&&!o.off)this.addSt(t,u.s.ps);if(hero&&u.blade){if(u.blade.id==='bdrain')this.heal(u,Math.floor(d/3));if(u.blade.id==='bpoi')this.addSt(t,['poison',.8]);}this.counter(u,t,o);return crit?2:1;}
  counter(u,t,o){if(!o.counter&&t.alive&&t.can&&!t.air&&this.has(t,'counter')&&u.alive&&u.side==='e'&&Math.random()<.5)this.q.unshift({u:t,k:'fight',t:[u],counter:1});}
  elem(t,el,w=2){if(t.side==='e'){if((t.m.abs||[]).includes(el))return-1;return t.m.wk.includes(el)?w:1;}return t.s.res.has(el)?.5:1;}
  mag(u,t,s,n){if(!t.alive)return;const hero=u.side==='p',M=hero?3+u.lv*u.s.mag/256:1.5+u.lv*.11,md=s.ig?0:t.side==='p'?t.s.mdef:t.m.md;let d=Math.max(s.pow*.25,s.pow*(1+Math.random()*.125)-md*.7)*M;if(n>1&&!s.nh)d*=.6;if(t.st.veil)d*=.55;if(t.st.guard&&t.half)d*=.7;if(hero&&u.s.boost&&(u.s.boost==='all'||u.s.boost===s.el)&&s.el)d*=1.3;
    if(s.el){const r=this.elem(t,s.el);if(r<0){this.heal(t,Math.floor(d));return 0;}d*=r;}d=Math.floor(d);this.deal(t,d);if(s.st&&s.k==='dmg')this.addSt(t,s.st);return d;}
  deal(t,d,o={}){if(!t.alive)return;d=clamp(Math.floor(d),1,9999);t.hp=Math.max(0,t.hp-d);t.fl=10;t.hurt=16;this.pop(t,d,o.crit?COL.yel:'#fff',o.crit);if(o.phys)delete t.st.sleep;if(t.hp<=0)this.kill(t);else if(t.side==='p'&&this.has(t,'barrier')&&t.hp<t.mhp*.25&&!t.st.veil){t.st.veil=1;this.fxAt('buff',t);}}
  kill(t){t.hp=0;t.st={};t.atb=0;t.busy=0;t.blade=null;t.chg=null;if(t.side==='e'){t.dying=1;Snd.se('die');if(t.boss){this.shake=70;for(let i=0;i<5;i++)wait(i*14).then(()=>{Snd.se('die');this.fxAt('nova',t);});}}else Snd.se('down');}
  heal(t,d){if(!t.alive)return;d=clamp(Math.floor(d),1,9999);if(t.side==='e')d=Math.min(d,Math.floor(t.mhp*.12)+1);t.hp=Math.min(t.mhp,t.hp+d);this.pop(t,d,COL.green);}
  raise(t,r){t.hp=Math.max(1,Math.floor(t.mhp*Math.min(1,r)));t.st={};t.atb=0;t.busy=0;this.pop(t,t.hp,COL.green);}
  addSt(t,[s,r]){if(!t.alive)return;const bad=BADST.includes(s);if(bad){if(t.side==='p'&&(t.s.im.has(s)||(this.has(t,'stguard')&&Math.random()<.75)))return this.pop(t,'無効','#c8d0e8');if(t.boss&&!['poison','slow'].includes(s))return this.pop(t,'無効','#c8d0e8');if(Math.random()>r)return r>=.5?this.pop(t,'ミス','#c8d0e8'):0;}
    const du={sleep:420,para:260,stop:240,regen:1500,wall:2400,veil:2400};t.st[s]=du[s]||1;if(s==='haste')delete t.st.slow;if(s==='slow'){if(t.st.haste){delete t.st.haste;delete t.st.slow;}}this.pop(t,STN[s],bad?'#d0a0ff':'#a0e8ff');}
  // ---- 魔法 ----
  async magic(u,s,T,all,free){if(s.id==='charge'){this.info=u.n.replace(/[A-E]$/,'')+'は '+s.n;Snd.se('dark');for(let i=0;i<24;i++){const an=Math.random()*TAU;PT.add({x:u.cx+Math.cos(an)*70,y:u.cy+Math.sin(an)*60,vx:-Math.cos(an)*2.6,vy:-Math.sin(an)*2.2,l:26,t:-rnd(20),s:3,c:'#ff70c0'});}await wait(60);this.info=null;return;}
    if(u.side==='p'){if(!free){if(u.mp<s.mp){this.info='MPが足りない！';await wait(34);this.info=null;return;}u.mp-=s.mp;}}
    if(s.k==='phys'){this.name=s.n;await this.fx(s.fx,T);for(const t of T)this.phys(u,t,{mul:s.pow,el:s.el||null,st:s.st,sure:s.id==='sweep'?0:0});this.learn(s,T);await wait(26);return;}
    this.cast(u,s.n);const col={white:'#fff8c0',black:'#a080ff',time:'#80c0ff',summon:'#80ffc0',blue:'#60a0ff',blade:'#ffa0e0'}[s.sc]||'#ff80a0';for(let i=0;i<16;i++){const an=i/16*TAU;PT.add({x:u.cx+Math.cos(an)*18,y:u.y+u.dy+Math.sin(an)*5,vy:-.9,l:26,t:-i,s:2,c:col});}if(u.side==='p'){Snd.se('buff');await wait(22);}
    if(s.spr)await this.summon(s);
    if(s.k==='blade'){u.blade=s;await this.fx({fire:'fire',ice:'ice',bolt:'bolt',holy:'holy',poison:'poison',dark:'dark'}[s.el],[u]);await wait(10);return;}
    if(s.rand){for(let i=0;i<s.rand;i++){const L=this.foes(u);if(!L.length)break;const t=pick(L);await this.fx(s.fx,[t]);this.mag(u,t,s,1);await wait(8);}await wait(20);return;}
    await this.fx(s.fx||'dark',T,{z:s.z,to:u});const n=T.length;
    for(const t of T){switch(s.k){
      case'dmg':this.mag(u,t,s,n);break;
      case'heal':if(t.m&&t.m.und&&u.side==='p')this.mag(u,t,{...s,el:0},n);else this.heal(t,s.pow*(1+Math.random()*.125)*(u.side==='p'?3+u.lv*u.s.mag/256:3)*(n>1?.6:1));break;
      case'windheal':this.heal(t,u.side==='p'?u.hp:t.mhp*.1);break;
      case'cure':for(const k of s.st==='all'?BADST:s.st)delete t.st[k];this.pop(t,'回復',COL.green);break;
      case'raise':if(!t.alive)this.raise(t,s.pow);else if(t.m&&t.m.und&&!t.boss)this.deal(t,t.hp);break;
      case'buff':s.st.forEach(k=>this.addSt(t,[k,1]));break;case'st':this.addSt(t,s.st);break;
      case'frac':if(t.boss)this.pop(t,'無効','#c8d0e8');else this.deal(t,Math.max(1,t.hp*s.pow));break;
      case'fixed':this.deal(t,u.side==='p'?s.pow:Math.min(s.pow,Math.floor(t.mhp*.5)));break;case'fixmiss':this.deal(t,Math.max(1,u.mhp-u.hp)*(u.side==='e'?.6:1));break;
      case'drain':{const d0=t.hp;this.mag(u,t,s,n);if(t.m&&t.m.und){}else this.heal(u,d0-t.hp);break;}
      case'dispel':for(const k of['haste','wall','veil','regen','image'])delete t.st[k];t.blade=null;this.pop(t,'解除','#d0a0ff');break;}}
    if(s.also)for(const p of this.live(u.side))this.heal(p,s.also[1]*(3+u.lv*(u.s?u.s.mag:20)/256));if(s.raise)for(const p of this.ps)if(!p.alive)this.raise(p,s.raise);
    this.learn(s,T);await wait(30);}
  learn(s,T){if(s.sc==='blue'&&T[0]&&T[0].side==='p'&&!G.spells.includes(s.id)&&!this.learned.includes(s))for(const t of T)if(t.alive&&this.has(t,'learn')){this.learned.push(s);Snd.se('learn');this.pop(t,'ひらめき！',COL.cyan);break;}
    if(s.sc==='blue'&&T[0]&&T[0].side==='e'&&!G.spells.includes(s.id)&&!this.learned.includes(s)&&this.ps.some(p=>p.alive&&this.has(p,'learn'))&&['self','allies'].includes(s.tg)){this.learned.push(s);Snd.se('learn');const p=this.ps.find(p=>p.alive&&this.has(p,'learn'));this.pop(p,'ひらめき！',COL.cyan);}}
  async summon(s){Snd.se('summon');const im=monSprite(...s.spr),sc=iw(im)>100?1.05:1.9;await tween(16,t=>this.dark=.78*t);const o=this.sum={im,sc,x:W+40,a:0,n:s.n};await tween(26,t=>{o.x=lerp(W-20,W/2+30,1-(1-t)**3);o.a=t;});for(let i=0;i<30;i++)PT.add({x:o.x+rnd(120)-60,y:150-rnd(100),vy:-1-Math.random(),l:50,s:2,c:s.spr[2]});await wait(34);this.flash=12;await tween(12,t=>{o.x-=6;o.a=1-t;});this.sum=null;tween(20,t=>this.dark=.78*(1-t));}
  // ---- 演出 ----
  pop(u,v,c='#fff',big){this.pops.push({u,x:u.cx+(this.pops.filter(p=>p.u===u&&p.t<12).length*10),y:u.y+u.dy-u.hh*.35,v:String(v),c,t:0,big});}
  fxAt(k,u,o={}){const x=u.cx,y=u.cy,w=u.ww,h=u.hh,R=Math.random,z=o.z||0,A=q=>PT.add(q),N=1+z*.7;
    switch(k){
      case'slash':for(let i=0;i<14;i++)A({x:x+16-i*2.4,y:y-16+i*2.4,l:12,t:-i*.4,s:4-Math.abs(i-7)*.4,c:'#e8f4ff',vx:-.4,vy:.4});for(let i=0;i<7;i++)A({x,y,vx:(R()-.5)*4,vy:(R()-.5)*4,l:16,s:2,c:'#ffe8a0'});break;
      case'claw':for(let j=0;j<3;j++)for(let i=0;i<9;i++)A({x:x-10+i*2+j*5,y:y-10+i*2.4,l:12,t:-i*.5,s:2.4,c:'#ffd0d0'});break;
      case'punch':for(let i=0;i<14;i++){const a=i/14*TAU;A({x,y,vx:Math.cos(a)*2.6,vy:Math.sin(a)*2.6,l:14,s:3,c:i%2?'#fff0a0':'#ff9040'});}break;
      case'needle':for(let i=0;i<22;i++)A({x:x+60+R()*30,y:y+(R()-.5)*h,vx:-5,l:20,t:-R()*16,s:1.6,w:5,c:'#fffbd0'});break;
      case'fire':for(let i=0;i<34*N;i++)A({x:x+(R()-.5)*w*1.1,y:u.y+u.dy-R()*6,vx:(R()-.5)*.8,vy:-1-R()*2.6*N,l:26+R()*16,t:-R()*22,s:5+z*2,c:['#ff4010','#ff8a20','#ffd860'][rnd(3)],r:1});break;
      case'ice':for(let i=0;i<16*N;i++)A({x:x+(R()-.5)*w*1.2,y:y-60-R()*30,vy:5,l:15,t:-R()*20,s:3,hh:3,c:'#c8f0ff'});for(let i=0;i<18*N;i++)A({x:x+(R()-.5)*w,y:y+(R()-.4)*h*.8,vx:(R()-.5)*1.6,vy:-R()*1.4,l:28,t:-20-R()*10,s:4,c:i%2?'#a0e0ff':'#ffffff',sh:1});break;
      case'bolt':(this.bolts=this.bolts||[]).push({x,y:u.y+u.dy-4,t:0,n:2+z,s:rnd(999)});for(let i=0;i<14*N;i++)A({x,y:y+h*.3,vx:(R()-.5)*6,vy:-R()*4,g:.2,l:22,t:-6,s:2,c:'#fff8a0'});this.flash=6;break;
      case'water':for(let i=0;i<34;i++)A({x:x-w*.7+R()*w*1.4,y:u.y+4,vx:(R()-.5)*1.4,vy:-3-R()*3,g:.17,l:42,t:-R()*18,s:4,c:['#3a80ff','#80c8ff','#e0f4ff'][rnd(3)],r:1});break;
      case'wind':for(let i=0;i<34;i++){const a=R()*TAU,r=w*.6;A({x:x+Math.cos(a)*r,y:y+Math.sin(a)*h*.3+(i/34-.5)*h,vx:-Math.sin(a)*3.2,vy:Math.cos(a)*.8-.5,l:22,t:-i*.6,s:2,w:3,c:i%2?'#c0ffd8':'#ffffff'});}break;
      case'quake':for(let i=0;i<24;i++)A({x:x+(R()-.5)*w*1.3,y:u.y+3,vx:(R()-.5)*2,vy:-2-R()*3.4,g:.18,l:36,t:-R()*18,s:4,c:['#a07848','#705030','#c8a878'][rnd(3)],add:0,fade:0});break;
      case'holy':for(let i=0;i<40;i++){const a=i/40*TAU*3;A({x:x+Math.cos(a)*(30-i*.6),y:y+h*.5-i*1.5,vy:-.6,l:32,t:-i*.6,s:3,c:i%3?'#fffbd0':'#a0e8ff'});}A({x,y,l:30,t:-14,s:10,gr:4,r:1,c:'#fff8c0'});break;
      case'dark':for(let i=0;i<34;i++){const a=R()*TAU,r=40+R()*20;A({x:x+Math.cos(a)*r,y:y+Math.sin(a)*r*.8,vx:-Math.cos(a)*r/24,vy:-Math.sin(a)*r*.8/24,l:24,t:-R()*16,s:4,c:i%2?'#8020c0':'#ff40c0',r:1});}break;
      case'poison':for(let i=0;i<22;i++)A({x:x+(R()-.5)*w,y:y+R()*h*.4,vy:-.4-R()*.6,l:38,t:-R()*18,s:3+R()*3,c:i%2?'#a040d0':'#60d040',r:1});break;
      case'heal':for(let i=0;i<24;i++)A({x:x+(R()-.5)*24,y:u.y+u.dy-R()*8,vy:-.7-R()*.8,l:36,t:-R()*16,s:2.4,c:i%2?'#a0ffb0':'#ffffff'});break;
      case'buff':for(let i=0;i<20;i++){const a=i/20*TAU;A({x:x+Math.cos(a)*15,y:u.y+u.dy-3+Math.sin(a)*4,vy:-1.1,l:28,t:-i*.5,s:2.2,c:i%2?'#80d0ff':'#fff0a0'});}break;
      case'debuff':for(let i=0;i<18;i++){const a=i/18*TAU;A({x:x+Math.cos(a)*w*.5,y:y-h*.5+Math.sin(a)*5,vy:1,l:28,t:-i*.6,s:2.4,c:i%2?'#a070e0':'#6080c0'});}break;
      case'heart':for(let i=0;i<10;i++)A({x:x+(R()-.5)*w,y:y+R()*10,vy:-.8,l:40,t:-i*2,s:4,r:1,c:'#ff70a0'});break;
      case'drain':for(let i=0;i<22;i++){const e=o.to||u,q=30;A({x:x+(R()-.5)*w*.6,y:y+(R()-.5)*h*.6,vx:(e.cx-x)/q,vy:(e.cy-y)/q,l:q,t:-R()*14,s:3,c:i%2?'#ff4060':'#a0ffb0',r:1});}break;
      case'meteor':for(let i=0;i<20;i++)A({x:x+90-i*1.5,y:y-120+i*2,vx:-6,vy:8,l:15,t:-i*.5,s:9-i*.35,c:i<6?'#fff0c0':'#ff7030',r:1});for(let i=0;i<26;i++){const a=R()*TAU;A({x,y,vx:Math.cos(a)*R()*4,vy:Math.sin(a)*R()*4,l:28,t:-15,s:5,c:['#ff6020','#ffd060','#888'][rnd(3)],r:1});}break;
      case'nova':for(let i=0;i<44;i++){const a=R()*TAU,v=1+R()*3;A({x:x+Math.cos(a)*50,y:y+Math.sin(a)*50,vx:-Math.cos(a)*2.4,vy:-Math.sin(a)*2.4,l:20,s:3,c:'#ffb0f0'});A({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:34,t:-20,s:7,c:['#ff40a0','#ffa040','#ffffff'][rnd(3)],r:1});}A({x,y,l:26,t:-18,s:14,gr:4,r:1,c:'#ffffff'});break;
    }}
  async fx(k,T,o={}){const se={punch:'hit',needle:'slash',poison:'dark',drain:'dark',nova:'meteor',claw:'hit'}[k]||k;Snd.se(se);if(['quake','meteor','nova'].includes(k)||o.z>1)this.shake=36;for(const t of T)this.fxAt(k,t,o);await wait({slash:8,punch:8,heal:22,buff:18,debuff:20,needle:22,bolt:16}[k]||30);}
  // ---- 勝利 ----（難易度を下げるため、経験値・ABP・お金に倍率をかける）
  async victory(){for(const u of this.ps){u.air=0;u.a=1;u.dy=0;u.st={};}await wait(this.es.some(e=>e.boss)?120:40);if(this.o.cont)return;Snd.bgm('win');this.winp=1;let ex=0,g=0,ab=0;const dr=[];for(const e of this.es){ex+=e.m.exp*EXP_RATE;g+=Math.floor(e.m.g*1.6)*GOLD_RATE;ab+=e.m.abp*ABP_RATE;if(e.m.drop&&Math.random()<(e.boss?1:.22))dr.push(e.m.drop);}
    G.gold=Math.min(9999999,G.gold+g);const S=(t)=>say(null,t,{top:1,auto:0});if(ex)await S(`${ex}の経験値と ${ab}ABP、${g}ゴルドを 手に入れた！`);for(const i of dr){addItem(i,1);await S(`${IT[i].n} を 手に入れた！`);}
    for(const u of this.ps)if(u.alive){const c=u.c;c.exp+=ex;const l0=c.lv;while(c.lv<99&&c.exp>=expAt(c.lv+1))c.lv++;if(c.lv>l0){const o=u.mhp,om=u.mmp,s=stats(c);u.mhp=s.mhp;u.mmp=s.mmp;u.hp=Math.min(s.mhp,u.hp+s.mhp-o);u.mp=Math.min(s.mmp,u.mp+s.mmp-om);Snd.se('lvl');await S(`${u.n}は レベル${c.lv}に上がった！\n最大HP +${s.mhp-o}　最大MP +${s.mmp-om}`);}
        if(c.job!=='free'){const j=c.jobs[c.job]||(c.jobs[c.job]={abp:0,lv:0}),A=JOBS[c.job].ab;j.abp+=ab;while(j.lv<A.length&&j.abp>=A[j.lv][1]){j.abp-=A[j.lv][1];const k=A[j.lv][0];j.lv++;if(!c.learned.includes(k))c.learned.push(k);Snd.se('learn');await S(`${u.n}は アビリティ「${ABI[k].n}」を 習得した！`+(j.lv>=A.length?`\n★ ${JOBS[c.job].n}を 極めた！`:''));}}}
    for(const s of this.learned){G.spells.push(s.id);Snd.se('learn');await S(`青魔法「${s.n}」を ラーニングした！`);}}
  // ---- 描画 ----
  draw(){let sx=0,sy=0;if(this.shake>0){sx=Math.sin(this.shake*2.3)*Math.min(4,this.shake*.2);sy=Math.cos(this.shake*2.9)*Math.min(3,this.shake*.15);}C.save();C.translate(sx,sy);C.imageSmoothingEnabled=true;C.drawImage(this.bg,-6,-2,W+12,160);C.imageSmoothingEnabled=false;
    const U=[...this.es,...this.ps].sort((a,b)=>a.y-b.y);if(this.dark>0){C.fillStyle=`rgba(4,2,20,${this.dark})`;C.fillRect(-8,-8,W+16,H);}
    for(const u of U)u.side==='e'?this.drawE(u):this.drawP(u);
    if(this.sum){const o=this.sum;glow(o.x,96,100,'#ffffff',.2*o.a);spr(o.im,o.x-iw(o.im)*o.sc/2,150-ih(o.im)*o.sc,{s:o.sc,a:o.a});}
    if(this.proj){const l=this.proj;if(l.ar){C.fillStyle='#f0e8d0';C.fillRect(l.x,l.y,14,1.4);C.fillStyle='#c0d0e8';C.fillRect(l.x-2,l.y-.6,3,2.6);}else if(l.im)spr(l.im,l.x-8,l.y-16,{rot:l.r||0});}
    PT.draw();if(this.bolts){C.save();C.globalCompositeOperation='lighter';this.bolts=this.bolts.filter(b=>++b.t<18);for(const b of this.bolts)for(let k=0;k<b.n;k++){const sd=b.s+k*7+(b.t>>2)*13;C.strokeStyle=k%2?'#a0b0ff':'#fffbd0';C.lineWidth=2.4-k*.5;C.globalAlpha=1-b.t/18;C.beginPath();let x=b.x+(hash(sd,0)-.5)*50;C.moveTo(x,-5);for(let i=1;i<=8;i++){const y=b.y*i/8;x=lerp(x,b.x,i/8)+(i<8?(hash(sd,i)-.5)*24:0);C.lineTo(x,y);}C.stroke();}C.restore();}
    if(this.flash>0){C.fillStyle=`rgba(255,255,255,${this.flash/18})`;C.fillRect(-8,-8,W+16,H);this.flash--;}
    for(const p of this.pops){const b=p.t<20?Math.abs(Math.sin(p.t/20*Math.PI*1.5))*10*(1-p.t/24):0;txt(p.v,p.x,p.y-b-6,{al:'center',c:p.c,s:p.big?14:11,ol:'#10102a',a:p.t>42?(52-p.t)/10:1});}
    C.restore();this.hud();}
  drawE(u){if(u.dying>44+(u.boss?60:0))return;const s=u.sc,w=iw(u.im),h=ih(u.im),bob=u.alive&&!u.st.stop?Math.sin(this.t*.05+u.x)*(u.m.fly?3:.5):0,x=u.x+u.dx-w*s/2,y=u.y+u.dy-h*s+(u.fy||0)*1.5+bob;C.fillStyle='rgba(0,0,20,.32)';C.globalAlpha=u.dying?.4:1;C.beginPath();C.ellipse(u.x+u.dx,u.y-1,w*s*.4,w*s*.09,0,0,TAU);C.fill();C.globalAlpha=1;
    if(u.dying){const L=u.boss?104:44,k=u.dying/L;spr(tinted(u.im,'#a020d0',.7),x+(u.boss?Math.sin(u.dying)*2:0),y+(u.boss?k*20:0),{s,a:1-k});return;}
    const br=u.alive?1+Math.sin(this.t*.045+u.y)*.008:1;const im=u.wh?tinted(u.im,'#ffffff',.85):u.fl>5?tinted(u.im,'#ffffff',.6):u.st.stop||u.st.para?tinted(u.im,'#5060a0',.45):u.st.poison?tinted(u.im,'#60b030',.22):u.im;spr(im,x+(u.fl>0?Math.sin(u.fl*2)*2:0),y+h*s*(1-br),{s,sy:br});if(u.chg)glow(u.cx,u.cy,w*.55+Math.sin(this.t*.2)*5,'#ff40a0',.4);if(u.st.sleep)txt('Z',u.cx+8+Math.sin(this.t*.06)*3,y-4-(this.t%60)*.1,{s:9,c:'#b0c8ff'});}
  drawP(u){if(!u.a)return;const KS=1.22,x=u.x+u.dx-16*KS,y=u.y+u.dy-36.4*KS,L=u.L;if(!u.alive){C.save();C.translate(u.x+u.dx,u.y-6);C.rotate(-Math.PI/2);C.imageSmoothingEnabled=true;C.drawImage(L.s[0],-16*KS,-22*KS,CW*KS,CH*KS);C.restore();return;}
    if(u.dy>-60){C.fillStyle='rgba(0,0,20,.32)';C.beginPath();C.ellipse(u.x+u.dx,u.y-1,8,2.6,0,0,TAU);C.fill();}
    let im=L.s[0];const low=u.hp<u.mhp*.25||u.st.poison||u.st.sleep||u.st.para;if(u.pose==='walk')im=L.s[1+(this.t>>2)%2];else if(u.pose&&L[u.pose])im=L[u.pose];else if(this.winp)im=(this.t>>4)%2?L.win:L.s[0];else if(u.hurt>0)im=L.s[2];else if(low)im=L.kneel;else if(this.cur===u)im=L.s[(this.t>>4)%2?1:0];
    if(u.st.image){spr(im,x-10,y,{s:KS,a:.35});spr(im,x+10,y,{s:KS,a:.35});}if(u.fl>5)im=tinted(im,'#ff6060',.6);else if(u.st.stop)im=tinted(im,'#6070b0',.6);
    if(u.blade&&u.alive)glow(u.x+u.dx-4,u.y-16,17+Math.sin(this.t*.12)*2,{fire:'#ff5020',ice:'#60c0ff',bolt:'#ffe050',holy:'#fff8c0',poison:'#80e040',dark:'#a040ff'}[u.blade.el],.5);
    if(u.st.haste&&this.t%5===0)PT.add({x:u.x+6,y:u.y-rnd(22),vx:1,l:14,s:1.6,w:3,c:'#ff9060'});
    const hx=u.hurt>0?Math.sin(u.hurt*1.6)*1.6+2:0;if((u.pose==='atk1'||u.pose==='atk2')&&u.wt){const ws=weaponSpr(u.wt,u.s.tier),t=u.wsw||0;if(u.wt==='bow')spr(ws,x+1,y+10,{s:1.1,flip:true});else{const an=lerp(1.0,-2.0,clamp(t,0,1)),hd=u.pose==='atk1';C.save();C.translate(x+(hd?19:7.6)*KS,y+(hd?19.5:24.9)*KS);C.rotate(an);C.imageSmoothingEnabled=true;C.scale(KS,KS);C.drawImage(ws,-8,-27,16,32);C.restore();}}
    spr(im,x+hx,y,{s:KS});if(u.st.guard){C.save();C.globalCompositeOperation='lighter';C.strokeStyle='rgba(120,200,255,.6)';C.lineWidth=1.4;C.beginPath();C.arc(u.x+u.dx,u.y-13,16+Math.sin(this.t*.1),0,TAU);C.stroke();C.restore();}
    if(u.st.sleep)txt('Z',u.x+8,y+3,{s:8,c:'#b0c8ff'});if(this.cur===u){const b=Math.sin(this.t*.15)*2;C.fillStyle='#fff29a';C.beginPath();C.moveTo(u.x+u.dx-4,y+b);C.lineTo(u.x+u.dx+4,y+b);C.lineTo(u.x+u.dx,y+5+b);C.fill();}}
  hud(){const Y=H-62;win(0,Y,126,62);win(126,Y,W-126,62);const g=[];for(const e of this.es)if(e.alive){const n=e.m.n,k=g.find(q=>q[0]===n);k?k[1]++:g.push([n,1,e]);}g.slice(0,4).forEach(([n,c],i)=>{txt(n,9,Y+7+i*13,{s:tw(n)>9?8.5:10});if(c>1)txt('×'+c,118,Y+7+i*13,{al:'right'});});
    this.ps.forEach((u,i)=>{const y=Y+6+i*13.2,c=!u.alive?COL.red:u.hp<u.mhp*.25?COL.yel:'#fff';if(this.cur===u){C.fillStyle='rgba(255,255,255,.13)';C.fillRect(131,y-1,W-137,12.5);}txt(u.n,135,y,{c:this.cur===u?COL.gold:c});
      const st=Object.keys(u.st).filter(k=>STN[k]&&k!=='guard');if(st.length&&u.alive)txt(STN[st[(this.t>>6)%st.length]],172,y+1.5,{s:7,c:BADST.includes(st[(this.t>>6)%st.length])?'#e0a0ff':COL.cyan});
      txt(u.hp,236,y,{al:'right',c});txt('/'+u.mhp,238,y+1.5,{s:8,c:'#b8c0e0'});txt(u.mp,290,y,{al:'right',c:COL.cyan});const r=u.atb/1000;bar(300,y+4,72,4,r,r>=1?'#fff6b0':'#e0f0ff',r>=1?'#ffb030':'#5088e0');});
    if(this.name&&!this.info){const w=tw(this.name)*10+36;win(W/2-w/2,4,w,20);txt(this.name,W/2,8,{al:'center'});}
    if(this.info){const w=Math.min(W-10,tw(this.info)*10+28);win(W/2-w/2,4,w,20);txt(this.info,W/2,8,{al:'center',c:COL.gold});}
    if(this.desc){win(0,Y-19,W,20);txt(this.desc,12,Y-15);}
    else if(this.cur&&this.lay.length===1&&this.lay[0].hint){txt('← にげる　→ ぼうぎょ　Shift 交代',132,Y-11,{s:7.5,c:'#dfe6ff'});}}
}
