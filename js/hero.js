'use strict';
// ===== 高解像度キャラクター（ベクター描画のアニメ調SD） =====
// 1論理px=4単位。キャンバス32x38論理px、足元は(64,147)単位、横向きは左を向く
const CW=32,CH=38,DEN=6;
const lt=(c,k)=>mix(hex(c),[255,250,235],k),dk=(c,k)=>{const[h,s,l]=toHsl(hex(c));return toRgb(hueTo(h,255,k*.35),Math.min(1,s*1.08),l*(1-k));};
function hiCanvas(w,h,den=DEN){const c=mkCanvas(w*den,h*den);c.lw=w;c.lh=h;return c;}
class Ink{
  constructor(g){this.g=g;}
  // 影色で塗り→左上へずらした本体色→輪郭線、のセル塗り
  s(d,col,o={}){const g=this.g,p=new Path2D(d),b=o.bb||[30,130];g.save();g.fillStyle=css(dk(col,o.sd??.34));g.fill(p);g.clip(p);g.translate(o.ox??-3.2,o.oy??-2.4);const gr=g.createLinearGradient(0,b[0],0,b[1]);gr.addColorStop(0,css(lt(col,.2)));gr.addColorStop(.55,css(hex(col)));gr.addColorStop(1,css(dk(col,.14)));g.fillStyle=gr;g.fill(p);g.restore();
    if(o.ol!==0){g.strokeStyle=css(dk(col,.72));g.lineWidth=o.ol||1.9;g.lineJoin='round';g.stroke(p);}return this;}
  l(d,col,w=1.6,a=1){const g=this.g;g.save();g.globalAlpha=a;g.strokeStyle=Array.isArray(col)?css(col):col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke(new Path2D(d));g.restore();return this;}
  f(d,col,a=1){const g=this.g;g.save();g.globalAlpha=a;g.fillStyle=Array.isArray(col)?css(col):col;g.fill(new Path2D(d));g.restore();return this;}
  c(x,y,r,col,o){return this.s(`M${x-r} ${y}a${r} ${r} 0 1 0 ${r*2} 0a${r} ${r} 0 1 0 ${-r*2} 0Z`,col,{ox:-r*.25,oy:-r*.25,bb:[y-r,y+r],...o});}
  shine(d,clip,w=3.4,a=.5){const g=this.g;g.save();g.clip(new Path2D(clip));this.l(d,'#fff',w,a);g.restore();return this;}
  at(x,y,r,fn){const g=this.g;g.save();g.translate(x,y);g.rotate(r);fn(this);g.restore();return this;}
}
const COVER=['helm','hood','mask','kabuto','drake','wizard','turban','bandana','beret','cap'];
const HR={
 f:{kai:'M39 68L41 48Q64 32 87 48L89 68L83 58L80 69L72 56L65 70L57 56L51 68L46 58Z',liese:'M38 76Q34 38 64 36Q94 38 90 76L85 78Q86 60 75 51Q66 63 50 62Q44 66 43 78Z',gant:'M40 66Q37 40 64 37Q91 40 88 66L84 58Q78 49 64 52Q50 49 44 58Z',milka:'M39 72Q36 39 64 36Q92 39 89 72L84 60Q80 68 74 57Q69 69 62 56Q56 69 50 58Q46 67 44 62Z',short:'M40 68Q37 38 64 36Q91 38 88 68L83 58L76 62L69 55L60 63L52 56L45 62Z',old:'M40 74Q38 58 44 50L46 62L43 78ZM88 74Q90 58 84 50L82 62L85 78Z'},
 s:{kai:'M42 64L44 47Q56 33 74 36Q92 42 91 66Q91 82 82 90Q73 84 73 75Q71 64 65 62L58 70L56 58L49 69L48 58Z',liese:'M42 72Q38 38 66 36Q93 38 92 68Q91 84 82 92Q73 84 73 74Q70 62 62 56Q56 64 46 64Z',gant:'M44 60Q42 38 66 37Q91 39 91 64Q90 80 82 86Q74 82 74 70Q70 58 60 54Q50 52 44 60Z',milka:'M42 70Q38 38 66 36Q93 38 91 66Q90 82 80 88Q73 82 73 74Q71 62 64 58L58 69L53 58L46 70Z',short:'M43 66Q40 38 66 36Q92 38 91 66Q90 82 82 88Q74 84 74 73Q71 62 64 60L56 66L52 57L46 66Z',old:'M72 60Q90 56 90 70Q89 82 82 87Q75 82 74 72Z'}};
HR.f.long=HR.f.bun=HR.f.liese;HR.s.long=HR.s.bun=HR.s.liese;HR.f.bald=HR.f.old;HR.s.bald=HR.s.old;
const BACKHEAD='M39 64Q37 36 64 36Q91 36 89 64Q89 84 79 91Q64 96 49 91Q39 84 39 64Z';
function hairBack(k,L,d,cov){const h=L.hair,st=L.style;
  if(st==='kai'&&!cov)k.s(d==='s'?'M44 50L38 38L50 40L50 26L62 34L74 22L78 35L94 30L91 44L104 48L93 57L103 68L92 70L94 82L82 84Z':'M38 74L28 66L36 60L25 48L38 47L34 32L49 36L55 22L66 33L80 24L83 37L97 34L92 48L103 54L92 61L99 71L90 75Z',h);
  if(st==='kai'&&cov)k.s(d==='s'?'M76 64L98 68L91 76L98 86L84 90Z':'M40 66L29 74L38 78L34 88L48 86L80 86L94 88L90 78L99 74L88 66Z',h);
  if(st==='liese'||st==='long'){if(d==='s')k.s('M66 58Q94 58 97 88Q98 110 90 122Q86 116 82 121Q76 112 75 92Z',h);else if(d==='f')k.s('M39 56Q31 92 35 118Q43 124 50 114L78 114Q85 124 93 118Q97 92 89 56Q64 30 39 56Z',h,{sd:.45});}
  if(st==='milka'){const T='M88 56Q108 52 111 74Q112 92 100 106Q100 92 92 84Q88 72 88 56Z';if(d==='s')k.s('M84 54Q106 50 110 74Q112 94 102 110Q98 94 90 84Z',h);else{k.s(T,h);k.g.save();k.g.translate(128,0);k.g.scale(-1,1);k.s(T,h);k.g.restore();}}
  if(st==='bun')k.c(d==='s'?80:64,d==='s'?36:32,11,h);}
function hairExtra(k,L,d){const h=L.hair;if(L.style==='milka'){const r=(x,y)=>{k.s(`M${x} ${y}L${x-8} ${y-6}L${x-7} ${y+5}ZM${x} ${y}L${x+8} ${y-6}L${x+7} ${y+5}Z`,L.t,{bb:[y-6,y+6]}).c(x,y,2.6,L.t);};if(d==='s')r(88,56);else{r(39,57);r(89,57);}}
  if(d==='b'&&(L.style==='liese'||L.style==='long')){const p='M39 62Q33 96 37 120Q44 127 51 119Q58 127 64 120Q70 127 77 119Q84 127 91 120Q95 96 89 62Z';k.s(p,h).l('M54 74Q51 98 53 114M74 74Q77 98 75 114M64 78L64 112',dk(h,.4),1.5,.6);}}
function eyes(k,L,d){const e=L.eye||'#3a5a9a',old=['old','bald','gant'].includes(L.style),ry=old?5:7.4;const E=(x,rx,fl)=>{k.f(`M${x-rx-.6} 73a${rx+.6} ${ry+.6} 0 1 0 ${2*rx+1.2} 0a${rx+.6} ${ry+.6} 0 1 0 ${-2*rx-1.2} 0Z`,'#fffdfb');const g=k.g,gr=g.createLinearGradient(0,73-ry,0,73+ry);gr.addColorStop(0,css(dk(e,.62)));gr.addColorStop(.55,css(hex(e)));gr.addColorStop(1,css(lt(e,.45)));g.fillStyle=gr;g.beginPath();g.ellipse(x,73.4,rx*.82,ry*.92,0,0,TAU);g.fill();g.fillStyle='#120c1c';g.beginPath();g.ellipse(x,73,rx*.38,ry*.45,0,0,TAU);g.fill();g.fillStyle='#fff';g.beginPath();g.ellipse(x-1.3,70-(old?-.8:0),1.6,old?1.4:2.1,0,0,TAU);g.fill();g.beginPath();g.arc(x+1.6,76.6,.9,0,TAU);g.fill();
    k.l(`M${x-rx-1.2} ${72-ry*.5}Q${x} ${70.4-ry} ${x+rx+1.2} ${72-ry*.5}`,'#1c1222',2.5);k.l(`M${x-4.6} ${61+(old?1.4:0)+(fl>0?1.2:-.4)}L${x+4.6} ${61+(old?1.4:0)+(fl>0?-.4:1.2)}`,dk(L.style==='old'?'#a0a0a8':L.hair,.45),old?2.6:1.6);};
  if(d==='f'){E(54,4.6,-1);E(74,4.6,1);k.f('M44 80a4 2.4 0 1 0 8 0a4 2.4 0 1 0 -8 0ZM76 80a4 2.4 0 1 0 8 0a4 2.4 0 1 0 -8 0Z','#ff7a6a',.32);if(!['old','bald','gant'].includes(L.style))k.l('M61 85.5Q64 87.8 67 85.5','#8a3a34',1.5);}else{E(51,3.6,-1);k.f('M53 80a4 2.4 0 1 0 8 0a4 2.4 0 1 0 -8 0Z','#ff7a6a',.32).l('M46 85.5Q48.5 87 51 85.6','#8a3a34',1.4);}}
function hats(k,L,d){const m=L.hc||L.c,q=L.hq||L.t,s=d==='s',b=d==='b',D=s?'M41 58Q38 29 67 28Q95 30 93 62Q68 46 41 58Z':'M37 59Q35 28 64 27Q93 28 91 59Q64 47 37 59Z',BK='M37 60Q35 28 64 27Q93 28 91 60L90 82Q64 96 38 82Z',feather=(x,y,r,c)=>k.at(x,y,r,k=>{k.s('M0 0Q-9 -14 0 -32Q9 -14 0 0Z',c,{bb:[-32,0]}).l('M0 2L0 -26',dk(c,.4),1.1);});
  switch(L.hat){
    case'helm':if(s)k.s('M60 28Q64 8 84 12Q104 18 106 42Q96 34 90 34Q80 24 60 28Z',q);else k.s('M58 30Q54 10 64 6Q74 10 70 30Z',q);k.s(b?BK:D,m).shine('M46 46Q50 34 62 32',b?BK:D,4,.75);if(!b){k.s(s?'M39 57Q66 42 94 60L94 67Q66 51 39 64Z':'M35 58Q64 44 93 58L93 66Q64 53 35 66Z',lt(m,.25));k.s(s?'M80 62L94 64Q94 80 86 88Q78 84 77 74Z':'M36 62L45 64Q45 78 50 88Q38 84 36 62ZM92 62L83 64Q83 78 78 88Q90 84 92 62Z',m);k.c(s?44:64,56,3,q);}break;
    case'band':k.s(s?'M41 56Q66 46 92 58L92 65Q66 54 41 63Z':'M38 56Q64 47 90 56L90 63Q64 54 38 63Z',q);if(d!=='f')k.s(s?'M91 58L108 66L104 72L112 80L92 68Z':'M62 60L52 82L60 80L64 88L68 78L76 80L66 60Z',q);break;
    case'bandana':if(d!=='f')k.s(s?'M90 56L108 60L102 68L108 80L90 66Z':'M60 60L50 82L64 74L78 82L68 60Z',m);k.s(b?'M37 62Q35 28 64 27Q93 28 91 62Q64 74 37 62Z':D,m).l(s?'M42 57Q67 45 92 61':'M38 58Q64 46 90 58',css(hex(q)),3.4);for(const[x,y]of[[52,38],[66,36],[78,42],[60,46]])k.f(`M${x-1.6} ${y}a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0Z`,q,.9);break;
    case'hood':{const p=b?'M34 92Q30 26 64 25Q98 26 94 92Q64 100 34 92Z':s?'M42 46Q54 22 76 27Q100 34 97 92L78 96Q80 62 44 54Z':'M34 92Q30 26 64 25Q98 26 94 92L85 94Q88 49 64 48Q40 49 43 94Z';k.s(p,m);if(!b)k.l(s?'M44 53Q80 60 79 95':'M43 93Q40 49 64 48Q88 49 85 93',css(hex(q)),4);else k.l('M36 88Q64 96 92 88',css(hex(q)),4);if(L.robe&&d==='f'&&m==='#f0f0f4')k.s('M60 32L64 26L68 32L64 38Z',q);break;}
    case'wizard':k.s('M42 52Q48 28 56 15Q66 -1 90 8Q79 12 80 24Q83 40 87 52Q64 58 42 52Z',m,{bb:[0,60]}).s('M42 46Q64 53 85 45L87 53Q64 60 41 53Z',q).s('M22 56Q30 45 44 50Q64 57 85 50Q98 45 107 56Q86 66 64 66Q42 66 22 56Z',m,{bb:[44,66]}).s('M59 46h9v9h-9Z','#f0c840');break;
    case'beret':feather(82,36,.55,q);feather(86,38,.95,q);k.s('M34 52Q30 32 58 28Q92 24 97 44Q96 54 86 53Q64 45 42 57Z',m).l('M41 57Q64 45 88 54',dk(m,.45),3);break;
    case'turban':if(d!=='f')k.s(s?'M82 54Q100 60 98 90L86 92Q86 70 78 60Z':'M50 58L48 92Q64 98 80 92L78 58Z',m);k.s('M34 52Q30 26 64 23Q98 26 94 52Q64 42 34 52Z',m).l('M37 46Q56 26 88 34M42 50Q66 34 92 44',lt(m,.45),2.4).s('M35 53Q64 41 93 53L92 60Q64 49 36 60Z',lt(m,.3));if(!b)k.s(s?'M44 44L49 36L54 44L49 52Z':'M59 42L64 34L69 42L64 51Z',q);break;
    case'cap':feather(80,40,.7,q);k.s('M29 60Q42 32 68 27Q90 27 95 52L101 55Q64 46 29 60Z',m).l('M38 53Q64 43 95 52',dk(m,.45),3);break;
    case'horn':if(!b)k.s(s?'M43 52Q38 36 30 28Q46 30 52 49Z':'M58 52Q58 34 64 16Q70 34 70 52Z','#fff4dc',{bb:[16,54]}).l(s?'M42 42L47 41M38 36L43 35':'M59 42L69 40M61 34L67 32','#c0a070',1.4);k.l(s?'M41 57Q66 46 92 60':'M38 57Q64 47 90 57',css(dk(q,.5)),5).l(s?'M41 57Q66 46 92 60':'M38 57Q64 47 90 57',css(hex(q)),3.2);if(!b)k.c(s?46:64,54,3.4,'#50d8c8');break;
    case'tiara':k.l(s?'M41 55Q66 45 92 58':'M38 55Q64 45 90 55',css(dk(q,.5)),4.6).l(s?'M41 55Q66 45 92 58':'M38 55Q64 45 90 55',css(hex(q)),3);if(!b)k.s(s?'M45 50L49 40L53 49Z':'M57 50L64 38L71 50Z',q).c(s?49:64,49,2.6,'#50d0f0');for(let i=0;i<5;i++){const a=i*TAU/5;k.c(86+Math.cos(a)*5,48+Math.sin(a)*5,4,m,{ol:1.2});}k.c(86,48,3,'#ffe070',{ol:1});break;
    case'goggle':k.l(s?'M42 52Q66 42 92 56':'M38 53Q64 43 90 53',css(dk(m,.3)),6);if(!b)for(const x of s?[51]:[53,75]){k.c(x,49,8.4,'#a8843c');k.c(x,49,5.8,q).l(`M${x-3} 48L${x+1} 45`,'#fff',1.8,.9);}break;
    case'kabuto':k.s(s?'M80 56L104 66L102 80L82 88Z':'M38 58L22 70L26 86L44 90ZM90 58L106 70L102 86L84 90Z',m).l(s?'M84 68L103 74M84 78L102 80':'M25 76L42 80M103 76L86 80',css(hex(q)),2);k.s(b?BK:D,m).l('M50 34L46 52M64 28L64 48M78 34L82 52',dk(m,.45),1.8);if(!b){k.s(s?'M36 60Q66 42 95 62L94 68Q66 52 38 66Z':'M32 60Q64 43 96 60L95 67Q64 52 33 67Z',lt(m,.2));k.s(s?'M46 50Q30 36 38 10Q42 32 54 44Q62 30 60 12Q72 36 56 52Z':'M60 50Q38 38 40 8Q48 30 64 38Q80 30 88 8Q90 38 68 50Z',q);}break;
    case'drake':{const W=s?'M80 40Q96 14 112 14Q104 26 106 36Q98 36 92 54Z':'M42 42Q26 28 18 8Q36 14 52 32ZM86 42Q102 28 110 8Q92 14 76 32Z';k.s(W,q);k.s(b?BK:D,m).shine('M46 46Q50 34 62 32',b?BK:D,4,.6);if(!b){k.s(s?'M32 62Q46 40 72 44L94 60Q64 52 32 62Z':'M36 60L64 42L92 60Q78 57 64 70Q50 57 36 60Z',lt(m,.2)).f(s?'M46 54l6 -3l1 4Z':'M50 55l7 -1l-1 4ZM78 55l-7 -1l1 4Z','#ffe060');k.s(s?'M80 62L94 64Q94 82 86 90Q78 84 77 74Z':'M36 62L44 64Q44 78 48 88Q37 84 36 62ZM92 62L84 64Q84 78 80 88Q91 84 92 62Z',m);}break;}
    case'mask':k.s(s?'M84 82Q104 84 116 98L110 104L114 112Q96 104 82 94Z':b?'M56 84L46 120L60 114L66 122L74 84Z':'M82 88L100 104L94 108L98 116L76 96Z',q);k.s(b?BK:D,m);if(!b){k.s(s?'M80 56L94 60Q95 84 80 92Q74 84 76 70Z':'M37 58L44 62Q43 80 50 90Q36 84 37 58ZM91 58L84 62Q85 80 78 90Q92 84 91 58Z',m).s(s?'M42 78Q56 76 80 80L78 92Q60 97 48 90Z':'M43 79Q64 74 85 79Q84 90 74 93Q64 97 54 93Q44 90 43 79Z',m).s(s?'M42 52Q50 47 60 49L60 57Q50 55 42 60Z':'M50 50Q64 46 78 50L78 59Q64 55 50 59Z','#b8c4d4');}break;
    case'crown':k.s(s?'M46 48L42 24L56 36L66 18L76 36L92 26L89 50Q66 40 46 48Z':'M42 50L36 24L52 36L64 16L76 36L92 24L86 50Q64 42 42 50Z',q).c(s?66:64,42,3.4,m);break;}}
function drawHero(g,L,d,fr,pose){const k=new Ink(g),s=d==='s',b=d==='b',c=L.c,t=L.t,sk=L.skin||'#e8b088',cov=COVER.includes(L.hat),kn=pose==='kneel',bob=fr?-1.6:0,dy=kn?15:bob,cape=L.cape;
  const mir=fn=>{fn();g.save();g.translate(128,0);g.scale(-1,1);fn();g.restore();};
  g.save();g.translate(0,dy);const sw=fr===1?4:fr===2?-4:0;
  if(cape&&!b)k.s(s?`M66 92Q88 94 ${92+(fr?6:0)} ${kn?128:138}Q80 ${kn?133:143} 70 ${kn?127:136}Z`:`M48 92Q36 112 ${36+sw} 138Q64 146 ${92+sw} 138Q92 112 80 92Z`,cape,{sd:.45});
  hairBack(k,L,d,cov);g.restore();
  // 脚
  const boot=(x,y)=>s?`M${x-6} ${y-13}L${x+5} ${y-13}L${x+6} ${y}L${x-11} ${y}Q${x-12} ${y-6} ${x-6} ${y-7}Z`:`M${x-6} ${y-12}h12.4L${x+7} ${y-3}Q${x+7} ${y} ${x+4} ${y}h-9Q${x-8} ${y} ${x-7} ${y-3}Z`;
  if(kn){k.s('M66 128L84 134L94 144L70 147Z',L.p).s('M50 126L66 126L62 146L50 146Z',L.p).s(boot(54,147),L.b);}
  else if(s){const A=fr===1?.5:fr===2?-.42:.06;for(const a of[-A,A]){const lift=fr&&a<0?0:0;k.at(64,117,a,k=>{k.s('M-6.5 -3L6.5 -3L5.6 20L-5.6 20Z',a<0?css2(dk(L.p,.18)):L.p,{bb:[0,24]});g.translate(-64,-117);k.s(boot(64.5,146.5-lift),L.b,{bb:[132,148]});});}}
  else for(const[x,f]of[[55,1],[73,2]]){const li=fr===f?6:0;k.s(`M${x-6.4} 114h12.8v${22-li}h-12.8Z`,L.p).s(boot(x,147-li),L.b,{bb:[132,148]});}
  g.save();g.translate(0,dy);const arm=(x,y,a,w=1,cl=c)=>k.at(x,y,a,k=>{g.scale(1,w);g.save();g.translate(0,21.5);g.scale(1,1/w);k.c(0,0,4.3,L.heavy?'#a8b0c0':sk);g.restore();k.s('M-5.4 -1Q0 -6.4 5.4 -1L4.8 18.6L-4.8 18.6Z',cl,{bb:[-6,20]}).s('M-5.2 14.4h10.4v4.6h-10.4Z',t,{bb:[14,19],ol:1.4});});
  if(s){const P={atk1:-2.6,atk2:1.45,cast:2.12,win:2.35,kneel:.7}[pose];if(pose==='cast')arm(64,95,1.85,1.25,css2(dk(c,.2)));else if(!pose)arm(67,96,-(fr===1?.5:fr===2?-.5:.1),1,css2(dk(c,.25)));
    k.s('M54 91Q64 87 75 91L77 122Q64 126 52 122Q50 106 54 91Z',c);if(L.robe)k.s(kn?'M52 108Q48 122 48 131L90 131Q84 120 77 108Z':`M52 108Q${48+sw} 128 ${45+sw} 143Q64 148 ${88+sw} 143Q82 126 77 108Z`,c).l(kn?'M49 128L89 128':`M${46+sw} 140Q64 145 ${87+sw} 140`,css(hex(t)),4);
    k.s('M51.6 110Q64 114 76.6 110L77 116Q64 120 51.4 116Z',t);if(L.heavy)k.s('M54 90Q64 86 74 90L74 108Q62 112 53 107Z','#b8c2d4').l('M56 98Q64 101 73 98','#7a849c',1.5);else k.l('M56 91Q57 100 55 109',css(hex(t)),3);
    k.g.save();head();k.g.restore();const rc={atk2:1.35,cast:1.35,win:1.55}[pose];arm(rc?59:65,96,P!==undefined?P:(fr===1?.5:fr===2?-.5:.08),rc||1);if(L.heavy)k.c(66,95,7.4,'#c4cede');}
  else{const A=fr===1?.3:fr===2?-.3:0;arm(48,96,.32+A);arm(80,96,-.32+A);k.s('M50 91Q64 86 78 91L80 122Q64 126 48 122Z',c);
    if(L.robe)k.s(`M49 108Q45 128 ${41+sw} 143Q64 149 ${87+sw} 143Q83 128 79 108Z`,c).l(`M${42+sw} 140Q64 146 ${86+sw} 140`,css(hex(t)),4).l('M57 120L55 138M72 120L74 138',dk(c,.4),1.5,.6);
    k.s('M48 110Q64 114 80 110L80.4 116Q64 120 47.6 116Z',t);
    if(b){if(cape)k.s(`M47 91Q64 86 81 91Q90 112 ${91+sw} 139Q64 147 ${37+sw} 139Q38 112 47 91Z`,cape).l(`M56 100Q52 120 ${51+sw} 138M72 100Q76 120 ${77+sw} 138`,dk(cape,.42),1.7,.7);}
    else if(L.heavy)k.s('M50 91Q64 87 78 91L78 106Q64 114 50 106Z','#b8c2d4').l('M64 90L64 109M53 100Q64 105 75 100','#7a849c',1.5).c(64,99,3.4,t);
    else{k.s('M55 89L64 100L73 89L69 87H59Z',t).l('M64 100L64 110',css(hex(t)),3);k.c(64,113.4,3.6,lt2(t));}
    if(L.heavy)mir(()=>k.c(48,95,8,'#c4cede').l('M42 95Q48 91 54 95','#7a849c',1.3));if(cape&&!b)mir(()=>k.s('M50 88L42 92L48 99L56 92Z',cape));head();}
  g.restore();
  function head(){k.s('M58 86h12v8q-6 4 -12 0Z',sk);if(b){k.s(BACKHEAD,L.style==='bald'?sk:L.hair).shine('M47 54Q64 42 81 54',BACKHEAD,4,.35);if(L.style!=='bald')k.l('M54 60Q51 76 55 88M74 60Q77 76 73 88M64 58L64 90',dk(L.hair,.4),1.5,.55);hairExtra(k,L,d);hats(k,L,d);return;}
    k.s(s?'M45 60Q42 68 41 75Q41 78 43 79Q43 89 57 93L76 90Q86 80 86 62Q84 43 64 43Q47 45 45 60Z':'M41 62Q39 82 52 90Q64 98 76 90Q89 82 87 62Q86 42 64 42Q42 42 41 62Z',sk,{sd:.2,ox:-2.4,oy:-1.6});
    if(s){k.c(73,75,4.6,sk,{sd:.2}).l('M71 74Q74 72 75 76',dk(sk,.4),1.2);}
    eyes(k,L,d);if(L.style==='gant'){k.s(s?'M42 82Q48 79 56 81Q68 82 74 76L80 86Q72 99 56 98Q44 95 42 82Z':'M43 76Q48 82 56 81Q64 77 72 81Q80 82 85 76Q86 93 64 101Q42 93 43 76Z',L.hair).l(s?'M46 87L53 88':'M59 87Q64 89 69 87','#5a2a28',1.8);}
    if(L.style==='old'){const w='#eceaf0';k.s(s?'M42 82Q50 78 60 82Q70 82 76 74L80 88Q74 104 60 118Q46 106 42 82Z':'M43 76Q50 83 57 81Q64 78 71 81Q78 83 85 76Q86 100 64 120Q42 100 43 76Z',w,{bb:[70,150]}).l(s?'M56 92Q56 102 60 110':'M56 92Q58 104 63 112M72 92Q70 104 65 112','#b0b0c0',1.4);}
    if(L.style==='bald')k.s(s?'M42 83Q50 78 58 84Q50 88 42 83Z':'M50 84Q58 78 64 82Q70 78 78 84Q70 89 64 85Q58 89 50 84Z',L.hair);
    const hp=HR[s?'s':'f'][L.style]||HR[s?'s':'f'].short;k.s(hp,L.hair).shine(s?'M50 52Q64 41 84 54':'M46 53Q64 41 82 53',hp,3.6,.42);hairExtra(k,L,d);hats(k,L,d);}
}
const css2=a=>'#'+a.map(v=>clamp(Math.round(v),0,255).toString(16).padStart(2,'0')).join(''),lt2=c=>css2(lt(c,.35));
const _hc={};
function charSprites(L){const key=JSON.stringify(L);if(_hc[key])return _hc[key];const o={},mk=(d,f,p)=>{const c=hiCanvas(CW,CH),g=c.getContext('2d');g.scale(DEN/4,DEN/4);drawHero(g,L,d,f,p);return c;};
  const lazy=(obj,k,fn)=>Object.defineProperty(obj,k,{get(){const v=fn();Object.defineProperty(obj,k,{value:v});return v;},configurable:true});
  for(const d of['f','b','s']){o[d]=[];for(const f of[0,1,2])lazy(o[d],f,()=>mk(d,f));}for(const q of['atk1','atk2','cast','win','kneel'])lazy(o,q,()=>mk('s',0,q));
  lazy(o,'face',()=>{const c=hiCanvas(40,40),g=c.getContext('2d'),bg=g.createLinearGradient(0,0,0,240);bg.addColorStop(0,'#5a78c8');bg.addColorStop(1,'#1c2458');g.fillStyle=bg;g.fillRect(0,0,240,240);g.scale(240/84,240/84);g.translate(-22,-19);drawHero(g,L,'f',0);return c;});return _hc[key]=o;}
// ----- 武器（上向き、握りは(8,27)） -----
const _hw={};
function weaponSpr(type,tier=1){const key=type+tier;if(key in _hw)return _hw[key];const c=hiCanvas(16,32),g=c.getContext('2d');g.scale(DEN/4,DEN/4);const k=new Ink(g),me=['#a8b4c8','#b4c0d4','#d0c8b0','#e08a50','#80d0e8','#ffe48a'][tier]||'#a8b4c8',gd='#d8a840',wd='#7a4c2c',o={bb:[0,120],ox:-1.6,oy:-1};
  const grip=y=>k.s(`M30 ${y}h5v${118-y}h-5Z`,wd,o).c(32.5,120,3.6,gd);
  switch(type){case'sword':k.s('M32.5 6L39 18L38 88L27 88L26 18Z',me,o).l('M32.5 14L32.5 84','#fff',2,.75);grip(92);k.s('M16 86Q32 92 49 86L47 95Q32 99 18 95Z',gd,o).c(32.5,91,3.6,tier>3?'#50c8f0':'#d04050');break;
    case'knife':k.s('M32.5 46L38 58L37 90L28 90L27 58Z',me,o).l('M32 54L32 86','#fff',1.6,.7);grip(92);k.s('M23 88h19v5h-19Z',gd,o);break;
    case'katana':k.s('M44 4Q42 50 37 92L30 92Q34 48 44 4Z',me,o).l('M42 16Q39 54 34 88','#fff',1.5,.8);k.s('M30 94h7v25h-7Z','#8a2438',o).l('M30 100l7 5M37 100l-7 5M30 110l7 5M37 110l-7 5','#f0d890',1.3).s('M24 91h18v4h-18Z',gd,o);break;
    case'spear':k.s('M31 34h4v92h-4Z',wd,o).s('M33 2L42 22L35 38L31 38L24 22Z',me,o).l('M33 8L33 34','#fff',1.6,.7).s('M25 37h16v5h-16Z',gd,o);if(tier>2)k.s('M24 38Q12 32 14 18Q20 28 29 30ZM42 38Q54 32 52 18Q46 28 37 30Z',me,o);break;
    case'rod':case'staff':k.s('M30.5 26h5v96h-5Z',wd,o);if(type==='rod'){k.c(33,17,10.5,['#ff7050','#ff7050','#50c0ff','#ffe050','#c89040','#ff70c0'][tier]||'#ff7050').f('M27 13a3 3 0 1 0 6 0a3 3 0 1 0 -6 0Z','#fff',.8).l('M22 26Q18 14 26 6M44 26Q48 14 40 6',css(hex(gd)),3);}else k.l('M33 28Q14 24 18 10Q26 -2 38 6Q46 14 38 20',css(dk(gd,.5)),7).l('M33 28Q14 24 18 10Q26 -2 38 6Q46 14 38 20',css(hex(gd)),4.4).c(31,14,4.4,'#70e8c0');break;
    case'bow':k.l('M16 8L16 120','#f4f4ff',1.3).l('M16 8Q30 14 36 42Q42 64 36 86Q30 114 16 120',css(dk(wd,.6)),8).l('M16 8Q30 14 36 42Q42 64 36 86Q30 114 16 120',css(hex(tier>3?'#58a0c8':'#b07840')),5).l('M39 56L39 72',css(hex(gd)),7);break;
    default:return _hw[key]=null;}
  return _hw[key]=c;}
