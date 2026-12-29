'use strict';
// ===== フィールド（町・ダンジョン・ワールド） =====
const DV={up:[0,-1],down:[0,1],left:[-1,0],right:[1,0]},OPP={up:'down',down:'up',left:'right',right:'left'};
let _lc,_world,_mini;
const _mapc=new Map();
const F={ev:0,shake:0,flash:0,flashC:'#fff',wx:[],p:{x:0,y:0,dir:'down',ox:0,oy:0},fr:0,
  build(id){const d=MAPS[id],m=new MapB(id,d);const key=id+'|'+m.g.map(r=>r.join('')).join('')+m.stamps.map(s=>(s.n||'h')+s.x+','+s.y).join();let im=_mapc.get(key);if(!im){im=paintMap(m);if(_mapc.size>(PHONE?2:5))_mapc.delete(_mapc.keys().next().value);}_mapc.delete(key);_mapc.set(key,im);m.im=im;if(id==='world')_mini=null;return m;},
  setPos(x,y){F.p.x=x;F.p.y=y;F.p.ox=F.p.oy=0;F.mv=null;},
  reload(){F.m=F.build(F.m.id);},
  music(){Snd.bgm(F.m.id==='world'?(G.veh==='air'?'sky':G.veh==='ship'?'sea':'field'):F.m.mus);},
  async go(map,x,y,dir,nofade){F.ev++;if(!nofade)await fade(1,12);const old=F.m&&F.m.n;F.m=F.build(map);F.setPos(x,y);F.p.dir=dir||F.p.dir;F.wx=[];PT.L=[];G.map=map;F.steps=F.newSteps();scene=F;F.music();if(F.m.n!==old)F.banner={t:0,s:F.m.n};F.sv=1;if(!nofade)await fade(0,12);F.ev--;},
  newSteps(){return rr(Math.floor(F.m.rate*.6),Math.floor(F.m.rate*1.7));},
  npc:id=>F.m.npcs.find(n=>n.id===id),addNpc(o){F.m.npc(o);},delNpc(id){F.m.npcs=F.m.npcs.filter(n=>n.id!==id);},
  face(id,d){(id==='player'?F.p:F.npc(id)).dir=d;},
  async walk(id,path,sp=15){const a=id==='player'?F.p:F.npc(id);for(const c of path){const d={u:'up',d:'down',l:'left',r:'right'}[c],[dx,dy]=DV[d];a.dir=d;a.wk=1;a.x+=dx;a.y+=dy;a.ox=-dx*16;a.oy=-dy*16;await tween(sp,t=>{a.ox=-dx*16*(1-t);a.oy=-dy*16*(1-t);});a.ox=a.oy=0;a.wk=0;}},
  async run(fn){F.ev++;try{await fn();}catch(e){if(e!==ABORT)console.error(e);}F.ev--;F.sv=1;},
  // オートセーブ：イベントの途中では記録せず、操作できる状態に戻った時に行う（途中の状態を残すと話が進まなくなる）
  auto(){if(!F.sv||F.ev||scene!==F||!F.m||!G.party.length||!G.prog)return;F.sv=0;if(!saveGame(0,1)&&!F.svNG){F.svNG=1;F.banner={t:0,s:'記録できません'};}},
  pass(x,y,npcs=true){const m=F.m;if(x<0||y<0||x>=m.w||y>=m.h)return false;if(m.solid(x,y))return false;if(npcs)for(const n of m.npcs)if(!n.hid&&n.x===x&&n.y===y)return false;return true;},
  update(){F.fr++;if(F.shake>0)F.shake--;if(F.flash>0)F.flash--;if(F.banner&&++F.banner.t>150)F.banner=null;F.weather();
    for(const n of F.m.npcs){n.t++;if(n.wander&&!F.ev&&!n.wk&&n.t>90&&rnd(70)===0){if(n.hx===undefined){n.hx=n.x;n.hy=n.y;}const d=pick(Object.keys(DV)),x=n.x+DV[d][0],y=n.y+DV[d][1];n.dir=d;if(Math.abs(x-n.hx)<3&&Math.abs(y-n.hy)<3&&F.pass(x,y)&&!(F.p.x===x&&F.p.y===y)&&!F.m.warps[x+','+y]&&!(F.mv&&F.mv.x===x&&F.mv.y===y)){n.x=x;n.y=y;n.wk=1;n.ox=-DV[d][0]*16;n.oy=-DV[d][1]*16;tween(22,t=>{n.ox=-DV[d][0]*16*(1-t);n.oy=-DV[d][1]*16*(1-t);}).then(()=>n.wk=0);}}}
    const p=F.p;
    if(F.mv){const v=F.mv;v.t+=1/v.sp;if(v.t>=1){p.x=v.x;p.y=v.y;p.ox=p.oy=0;F.mv=null;F.onStep(v);}else{p.ox=(v.x-p.x)*16*v.t;p.oy=(v.y-p.y)*16*v.t;}if(F.mv)return;}
    if(F.ev||UI.active||F!==scene)return;F.auto();
    if(In.hit('ok')){F.action();return;}
    if(In.hit('menu')||In.hit('cancel')){Snd.se('ok');F.run(mainMenu);return;}
    if(In.hit('R')&&F.m.id==='world'){F.showMap=!F.showMap;Snd.se('cur');}
    // 最後に押した向きを優先。歩いている間の短いタップも覚えておき、次の1歩に使う
    let d=In.want&&(In.d[In.want]||In.wt>0)?In.want:null;if(!d)for(const k in DV)if(In.d[k]){d=k;break;}
    if(!d){if(F.sd){F.sd=0;F.sv=1;}return;}In.wt=0;F.tryMove(d);
    // 壁に当たったら、指が傾いている側へ滑らせる（人や宝箱の前では止まる）
    const a=In.alt;if(!F.mv&&a&&In.d[d]&&!G.veh){const x=p.x+DV[d][0],y=p.y+DV[d][1];if(!F.m.npcs.some(n=>!n.hid&&n.x===x&&n.y===y)&&!F.m.chests.some(c=>c.x===x&&c.y===y)&&F.m.at(x,y)!=='C'&&F.pass(p.x+DV[a][0],p.y+DV[a][1]))F.tryMove(a);}},
  tryMove(d){const p=F.p,[dx,dy]=DV[d],x=p.x+dx,y=p.y+dy,w=F.m.id==='world';p.dir=d;if(dx)p.sx=dx;let sp=(In.d.dash!==!!G.cfg.dash)?8:14;
    if(w&&G.veh==='air'){if(x<1||y<1||x>=F.m.w-1||y>=F.m.h-1)return;F.mv={x,y,t:0,sp:4};return;}
    if(w&&G.veh==='ship'){const c=F.m.at(x,y);if(x<1||y<1||x>=F.m.w-1||y>=F.m.h-1)return;if(c==='~'){F.mv={x,y,t:0,sp:7};return;}if(F.pass(x,y)){G.veh=null;F.music();F.mv={x,y,t:0,sp:14};}return;}
    if(w&&G.ship&&G.ship.x===x&&G.ship.y===y){F.mv={x,y,t:0,sp:14,board:1};return;}
    if(F.pass(x,y))F.mv={x,y,t:0,sp};},
  onStep(v){const p=F.p,k=p.x+','+p.y,m=F.m;G.steps=(G.steps||0)+1;F.sd=1;if(G.steps%6===0)F.sv=1;
    if(v.board){F.board();return;}
    if(m.id==='world'&&G.veh){G.ship.x=p.x;G.ship.y=p.y;}
    const wp=m.warps[k];if(wp&&!G.veh){Snd.se(wp.st?'stairs':wp.door?'door':'stairs');F.run(()=>F.go(wp.map,wp.x,wp.y,wp.dir));return;}
    const tr=m.trigs[k];if(tr){F.run(tr);return;}
    if(m.at(p.x,p.y)==='L'){for(const c of party())if(c.hp>1)c.hp=Math.max(1,c.hp-Math.ceil(stats(c).mhp*.04));F.flash=6;F.flashC='#ff3010';Snd.se('fire');}
    let e=m.enc;if(m.id==='world'){if(G.veh==='air')return;const c=m.at(p.x,p.y);e=G.veh==='ship'?ENC.sea:worldEnc(p.x,p.y,c);if(c==='d'&&rnd(3))return;}
    if(!e||F.noenc)return;if(--F.steps<=0){F.steps=F.newSteps();F.run(()=>battle(pick(e.g),{bg:e.bg}));}},
  board(){Snd.se(P()>=5?'eng':'water');G.veh=P()>=5?'air':'ship';F.music();},
  action(){const p=F.p,m=F.m,[dx,dy]=DV[p.dir];
    if(m.id==='world'){if(G.veh==='air'){const c=m.at(p.x,p.y);if('gsnd'.includes(c)&&!m.warps[p.x+','+p.y]){G.veh=null;Snd.se('eng');F.music();}else Snd.se('buz');return;}if(!G.veh&&G.ship&&G.ship.x===p.x&&G.ship.y===p.y){F.board();return;}return;}
    let x=p.x+dx,y=p.y+dy;if(m.at(x,y)==='C'){x+=dx;y+=dy;}
    const c=m.chests.find(c=>c.x===x&&c.y===y);if(c){if(G.flags[c.k])return;G.flags[c.k]=1;const[i,n]=c.item.split('*');F.run(()=>gain(i,+(n||1)));return;}
    const n=m.npcs.find(n=>n.x===x&&n.y===y);if(n&&n.talk){if(!n.hid&&!n.crystal)n.dir=OPP[p.dir];Snd.se('cur');F.run(async()=>{const d=n.dir;await n.talk();n.dir=n.wander?n.dir:d;});return;}
    if(m.saves.some(s=>s[0]===p.x&&s[1]===p.y))F.run(async()=>{const r=await ask('記録の陣だ。どうしますか？',['セーブする','テントを使う','やめる']);if(r===0)await saveMenu();else if(r===1)await useTent();});},
  weather(){const id=F.m.id,p=F.p;let k=null;if(id==='norn'||(id==='world'&&p.x>30&&p.y<16))k='snow';else if(id==='lune')k=P()>=2||P()===0?'leaf':'leaf';else if(F.m.theme==='fire')k='ember';else if(F.m.theme==='void')k='mote';else if(F.m.theme==='water'||F.m.theme==='wind')k='dust';if(!k)return;
    if(F.wx.length<(k==='snow'?70:k==='leaf'?(P()>=2?12:0):26)&&rnd(3)===0)F.wx.push({x:rnd(W+80)-20,y:k==='ember'||k==='mote'?H+4:k==='dust'?rnd(H):-4,k,s:Math.random(),t:0});
    F.wx=F.wx.filter(w=>{w.t++;if(w.k==='snow'){w.y+=.5+w.s*.8;w.x+=Math.sin(w.t*.03+w.s*9)*.4-.2;}else if(w.k==='leaf'){w.y+=.5+w.s*.4;w.x-=.7+Math.sin(w.t*.05)*.6;}else if(w.k==='dust'){w.x+=Math.sin(w.t*.01+w.s*9)*.2;w.y-=.08;if(w.t>300)return false;}else{w.y-=.4+w.s*.7;w.x+=Math.sin(w.t*.04+w.s*9)*.5;}return w.y<H+8&&w.y>-8&&w.x>-30;});},
  cam(){const m=F.m,mw=m.w*16,mh=m.h*16,px=F.p.x*16+8+F.p.ox,py=F.p.y*16+4+F.p.oy;const q=v=>Math.round(v*S)/S;return[q(mw<W?(mw-W)/2:clamp(px-W/2,0,mw-W)),q(mh<H?(mh-H)/2:clamp(py-H/2,0,mh-H))];},
  actor(a,look,cx,cy,moving){const L=charSprites(look),im=(a.dir==='left'||a.dir==='right'?L.s:a.dir==='up'?L.b:L.f)[moving?[0,1,0,2][Math.floor(F.fr/6)%4]:0];const x=Math.round((a.x*16+8+a.ox-cx)*S)/S,y=Math.round((a.y*16+15+a.oy-cy)*S)/S;C.fillStyle='rgba(0,0,20,.3)';C.beginPath();C.ellipse(x,y-1,6,2.4,0,0,TAU);C.fill();spr(im,x-16,y-36+(moving&&Math.floor(F.fr/6)%2?-.7:0),{flip:a.dir==='right'});},
  draw(){const m=F.m;if(m.id==='world'&&G.veh==='air')return F.drawAir();let[cx,cy]=F.cam();if(F.shake>0){cx+=Math.sin(F.shake*2.1)*2;cy+=Math.cos(F.shake*2.7)*1.4;}
    C.fillStyle='#04040a';C.fillRect(0,0,W,H);const G0=m.im.g,sx=Math.max(0,cx),sy=Math.max(0,cy),dx=Math.max(0,-cx),dy=Math.max(0,-cy),bw=Math.min(G0.lw-sx,W-dx),bh=Math.min(G0.lh-sy,H-dy);C.imageSmoothingEnabled=true;C.imageSmoothingQuality=S<TK?'medium':'low';if(bw>0&&bh>0)C.drawImage(G0,sx*TK,sy*TK,bw*TK,bh*TK,dx,dy,bw,bh);
    const x0=Math.max(0,cx>>4),y0=Math.max(0,cy>>4),x1=Math.min(m.w-1,(cx+W)>>4),y1=Math.min(m.h-1,(cy+H)>>4),t=F.fr;
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){const c=m.g[y][x];if(c!=='~'&&c!=='L')continue;const X=x*16-cx,Y=y*16-cy;for(let k=0;k<2;k++){const h=hash(x,y,k),ph=(t*.012+h*7)%1,a=Math.sin(ph*Math.PI);C.fillStyle=c==='L'?`rgba(255,240,130,${a*.6})`:`rgba(210,238,255,${a*.42})`;C.beginPath();C.ellipse(X+5+h*8+Math.sin(t*.02+h*9)*2,Y+4+hash(x,y,k+5)*10,2.4+h*2,.45,0,0,TAU);C.fill();}if(c==='L'&&hash(x,y,t>>5)>.985&&t%8===0)PT.add({x:x*16+8,y:y*16+6,vy:-.8,g:.02,vx:(Math.random()-.5)*.6,l:40,s:2,c:'#ffb040'});}
    const L=[];for(const c of m.chests)L.push([c.y*16+14,()=>spr(stamp2('chest'+(G.flags[c.k]?1:0)),c.x*16-cx,c.y*16-cy-1)]);
    for(const n of m.npcs){if(n.hid)continue;L.push([n.y*16+15+n.oy,()=>F.drawNpc(n,cx,cy)]);}
    const world=m.id==='world';if(world&&G.ship&&G.veh!=='ship')L.push([G.ship.y*16+14,()=>spr(P()>=5?airSpr():shipSpr(),G.ship.x*16+8-cx-(P()>=5?24:16),G.ship.y*16+14-cy-(P()>=5?34:28),{s:P()>=5?1:.66})]);
    const p=F.p;L.push([p.y*16+15.5+p.oy,()=>{if(G.veh==='ship')spr(shipSpr(),p.x*16+8+p.ox-cx-16,p.y*16+14+p.oy-cy-28+Math.sin(t*.06),{s:.66,flip:p.sx<0});else F.actor(p,lookOf(G.party[0],G.ch[G.party[0]].job),cx,cy,!!F.mv||p.wk);}]);
    L.sort((a,b)=>a[0]-b[0]).forEach(l=>l[1]());C.imageSmoothingEnabled=true;for(const q of m.im.o)if(q.x-cx<W&&q.x+q.w>cx&&q.y-cy<H&&q.y+q.ch>cy)C.drawImage(q.im,0,0,q.im.width,q.ch*DEN,q.x-cx,q.y-cy,q.w,q.ch);PT.draw(cx,cy);
    if(world){C.save();for(let i=0;i<7;i++){const x=((hash(i,1)*1400+t*.18)%1500)-200-cx*.96%1,y=hash(i,2)*760-cy;const X=((hash(i,1)*1400+t*.18-cx)%1500+1500)%1500-250;C.globalAlpha=.1;C.fillStyle='#001030';C.beginPath();C.ellipse(X,y,70,26,0,0,TAU);C.ellipse(X+46,y+10,50,20,0,0,TAU);C.fill();}C.restore();}
    const th=TH[m.theme];if(th&&(th.dark||m.theme==='wood'))F.light(cx,cy,th);F.flames(cx,cy);
    F.drawWx();if(F.flash>0){C.globalAlpha=Math.min(.85,F.flash/14);C.fillStyle=F.flashC;C.fillRect(0,0,W,H);C.globalAlpha=1;}
    if(world&&(F.showMap||G.veh))F.minimap();if(world&&!G.veh&&G.ship&&G.ship.x===F.p.x&&G.ship.y===F.p.y&&!F.ev)txt('決定: 飛空艇に乗る',8,H-14,{s:8});F.drawBanner();},
  drawNpc(n,cx,cy){const X=n.x*16+8+n.ox-cx,Y=n.y*16+16+n.oy-cy;
    if(n.crystal){if(!n.broke){glow(X,Y-22,46+Math.sin(F.fr*.05)*5,n.crystal,.55);}const h=Y-24+Math.sin(F.fr*.04)*2.5,q=hex(n.crystal);C.fillStyle='#2a2c40';C.fillRect(X-11,Y-7,22,6);C.fillStyle='#5a5e78';C.fillRect(X-11,Y-7,22,1.5);C.fillStyle='#3c4058';C.fillRect(X-7,Y-10,14,3);
      if(n.broke){C.fillStyle=css(mix(q,[90,90,110],.6));for(const[a,b,w]of[[-6,-13,3],[0,-14,4],[5,-12,2]])C.fillRect(X+a,Y+b,w,3);return;}
      const f=(p,c)=>{C.fillStyle=css(c,.93);C.beginPath();p.forEach(([a,b],i)=>C[i?'lineTo':'moveTo'](X+a,h+b));C.closePath();C.fill();};const s=Math.sin(F.fr*.03)*4;f([[0,-19],[-9,-7],[s,-3]],mix(q,[255,255,255],.75));f([[0,-19],[9,-7],[s,-3]],mix(q,[255,255,255],.3));f([[-9,-7],[s,-3],[0,17],[-8,5]],mix(q,[255,255,255],.2));f([[9,-7],[s,-3],[0,17],[8,5]],mix(q,[0,0,60],.25));if(F.fr%14===0)PT.add({x:n.x*16+8+rnd(24)-12,y:n.y*16+10,vy:-.4,l:60,s:1.6,c:n.crystal});return;}
    if(n.mon){const im=monSprite(...n.mon);spr(im,X-iw(im)/2,Y-ih(im)+4+Math.sin(F.fr*.04));return;}
    if(n.void){for(let i=0;i<5;i++)glow(X+Math.sin(F.fr*.03+i*2)*9,Y-16+Math.cos(F.fr*.04+i*2)*9,26,'#a030ff',.35);C.fillStyle='#08000f';C.beginPath();C.arc(X,Y-16,11+Math.sin(F.fr*.06)*1.5,0,TAU);C.fill();return;}
    F.actor(n,nlook(n.look),cx,cy,n.wk);},
  light(cx,cy,th){if(!_lc)_lc=mkCanvas(W/2,H/2);const g=_lc.getContext('2d');const a=th.dark?mix(hex(th.amb),[0,0,0],th.dark):[190,170,160];g.globalCompositeOperation='source-over';g.fillStyle=css(a);g.fillRect(0,0,W/2,H/2);g.globalCompositeOperation='lighter';
    const lt=(x,y,r,c,k)=>{const X=(x-cx)/2,Y=(y-cy)/2,R=r/2;if(X<-R||Y<-R||X>W/2+R||Y>H/2+R)return;const q=hex(c),gr=g.createRadialGradient(X,Y,0,X,Y,R);gr.addColorStop(0,css(mix(q,[255,255,255],.3),k));gr.addColorStop(.5,css(q,k*.45));gr.addColorStop(1,css(q,0));g.fillStyle=gr;g.fillRect(X-R,Y-R,R*2,R*2);};
    lt(F.p.x*16+8+F.p.ox,F.p.y*16+F.p.oy,96,'#d8d0c0',.75);F.m.lights.forEach((l,i)=>lt(l.x,l.y,l.r*(l.f?1+Math.sin(F.fr*.13+i*2)*.05+Math.sin(F.fr*.31+i)*.03:1),l.c,.85));
    C.save();C.globalCompositeOperation='multiply';C.imageSmoothingEnabled=true;C.drawImage(_lc,0,0,W,H);C.restore();},
  flames(cx,cy){F.m.lights.forEach((l,i)=>{const X=l.x-cx,Y=l.y-cy;if(l.c==='#ff9a40'&&X>-20&&Y>-20&&X<W+20&&Y<H+20){glow(X,Y-3,20+Math.sin(F.fr*.2+i)*2,'#ff8030',.55);const k=Math.sin(F.fr*.3+i*2),fl=(w,h,c)=>{C.fillStyle=c;C.beginPath();C.moveTo(X-w,Y-3);C.quadraticCurveTo(X-w*1.1,Y-3-h*.5,X+k*.7,Y-3-h);C.quadraticCurveTo(X+w*1.1,Y-3-h*.45,X+w,Y-3);C.quadraticCurveTo(X,Y-.6,X-w,Y-3);C.fill();};fl(3,8.4+k,'#ff6a20');fl(2.1,6+k*.8,'#ffb840');fl(1.1,3.4,'#fff6c8');}});},
  drawWx(){for(const w of F.wx){if(w.k==='snow'){C.fillStyle=`rgba(255,255,255,${.5+w.s*.4})`;C.beginPath();C.arc(w.x,w.y,.6+w.s*.8,0,TAU);C.fill();}else if(w.k==='leaf'){C.fillStyle=w.s>.5?'#a8d860':'#e8c858';C.fillRect(w.x,w.y,2.4,1+Math.abs(Math.sin(w.t*.1))*1.4);}else if(w.k==='dust'){C.fillStyle=`rgba(200,255,240,${Math.sin(w.t/300*Math.PI)*.3})`;C.fillRect(w.x,w.y,1.2,1.2);}else{C.fillStyle=w.k==='ember'?`rgba(255,${120+w.s*100|0},50,.8)`:`rgba(${170+w.s*80|0},110,255,.7)`;C.fillRect(w.x,w.y,1+w.s,1+w.s);}}},
  drawBanner(){const b=F.banner;if(!b)return;const a=Math.min(1,b.t/15,(150-b.t)/20),w=tw(b.s)*11+40;C.save();C.globalAlpha=a;win(W/2-w/2,12,w,22,.85*a);C.restore();txt(b.s,W/2,17,{al:'center',s:11,a});},
  minimap(){if(!_mini){_mini=mkCanvas(72,48);const g=_mini.getContext('2d'),col={'~':'#1c448c',g:'#58a048',d:'#a08858',s:'#d8b468',n:'#dce8f8',f:'#2c6c38',F:'#5c8c84','^':'#7a6a58',A:'#8a96b0',M:'#a07040',P:'#b8a050'};for(let y=0;y<48;y++)for(let x=0;x<72;x++){g.fillStyle=col[F.m.g[y][x]]||'#000';g.fillRect(x,y,1,1);}}
    const X=W-82,Y=H-58;C.fillStyle='#fff';C.fillRect(X-1.5,Y-1.5,75,51);spr(_mini,X,Y,{a:.95});for(const k in LOC){if(k==='tower'&&P()<6)continue;if(k==='cave'&&P()<5)continue;C.fillStyle='#ff5040';C.fillRect(X+LOC[k][0]-.5,Y+LOC[k][1]-.5,2,2);}if(F.fr%30<20){C.fillStyle='#fff';C.fillRect(X+F.p.x-1,Y+F.p.y-1,3,3);}},
  // 疑似3D（ラスタースクロール）の飛行画面
  drawAir(){const im=F.m.im.g,px=F.p.x*16+8+F.p.ox,py=F.p.y*16+8+F.p.oy,hz=50,t=F.fr;const g=C.createLinearGradient(0,0,0,hz+4);g.addColorStop(0,'#2a68d0');g.addColorStop(1,'#cfe8f8');C.fillStyle=g;C.fillRect(0,0,W,hz+4);
    for(let i=0;i<6;i++){const x=((hash(i,5)*560-px*.12+t*.05)%560+560)%560-90,y=12+hash(i,6)*26;spr(stamp('cloud'),x,y-8,{s:.55+hash(i,7)*.4,a:.9});}
    C.fillStyle='#2a5cae';C.fillRect(0,hz,W,H-hz);const y0=148,D=y0-hz+8,CC=D*1.25;const v=y=>-CC*(D/(y-hz+8)-1);
    if(!im.lo){const mp=z=>{const l=mkCanvas(im.lw*z,im.lh*z),q=l.getContext('2d');q.imageSmoothingEnabled=true;q.imageSmoothingQuality='high';q.drawImage(im,0,0,l.width,l.height);return l;};im.lo=mp(1);im.md=mp(2);}C.imageSmoothingEnabled=true;C.imageSmoothingQuality='low';for(let y=hz,dy=1;y<H;y+=dy){dy=y<96?1:.5;const s=(y-hz+8)/D,w=W/s,sy=py+v(y),sh=Math.max(.5,v(y+dy)-v(y)),sx=px-w/2;if(sy<0||sy>=im.lh-1)continue;const a=Math.max(0,sx),b=Math.min(im.lw,sx+w),z=s<.4?1:s<1.15?2:TK,I=z===1?im.lo:z===2?im.md:im;if(b>a)C.drawImage(I,a*z,sy*z,(b-a)*z,Math.min(sh,im.lh-sy)*z,(a-sx)*s,y,(b-a)*s,dy+.06);}
    const f=C.createLinearGradient(0,hz-6,0,hz+44);f.addColorStop(0,'rgba(207,232,248,0)');f.addColorStop(.14,'rgba(207,232,248,1)');f.addColorStop(1,'rgba(207,232,248,0)');C.fillStyle=f;C.fillRect(0,hz-6,W,50);
    C.fillStyle='rgba(0,10,40,.3)';C.beginPath();C.ellipse(W/2,y0+2,20,6,0,0,TAU);C.fill();const by=Math.sin(t*.05)*2.4;spr(airSpr(),W/2-36,y0-84+by,{s:1.5,flip:F.p.sx<0});C.fillStyle='rgba(255,255,255,.6)';const pr=Math.sin(t*1.3)*9,dir=F.p.sx<0?-1:1;C.fillRect(W/2-dir*33-.8,y0-46+by-Math.abs(pr),1.6,Math.abs(pr)*2);
    if(F.mv&&t%3===0)PT.L.length<50&&PT.add({x:W/2-dir*30,y:y0-44+by,vx:-dir*1.5,vy:(Math.random()-.5)*.6,l:24,s:2,c:'#ffffff',add:0});PT.draw();F.minimap();F.drawBanner();txt('決定: 着陸',8,H-14,{s:8});}
};
const stamp2=n=>stamp(n);
let _shs,_ais;const shipSpr=()=>_shs||(_shs=shipP());
const airSpr=()=>_ais||(_ais=airP());
async function useTent(){if(!G.items.tent)return say('テントを 持っていない。');addItem('tent',-1);await fade(1,30);Snd.se('inn');await wait(60);healAll();await fade(0,30);await say('HPとMPが 全回復した！');}
async function inn(pr){const r=await ask(`一晩 ${pr}ゴルドです。\nお泊まりになりますか？（所持金 ${G.gold}）`,['泊まる','やめる'],{name:'宿屋'});if(r!==0)return;if(G.gold<pr)return say('宿屋','お金が足りないようですね…。');G.gold-=pr;Snd.bgm(null);await fade(1,30);Snd.se('inn');await wait(110);healAll();await fade(0,30);F.music();await say('宿屋','おはようございます。\nどうか お気をつけて。');}
