'use strict';
// ===== 音楽・効果音（WebAudio合成、全曲オリジナル） =====
// 旋律表記: 音名[+-]オクターブ/長さ（省略=8分）、r=休符
const Q={'':[0,4,7],m:[0,3,7],'7':[0,4,7,10],m7:[0,3,7,10],M7:[0,4,7,11],sus:[0,5,7],dim:[0,3,6]};
const NN={c:0,d:2,e:4,f:5,g:7,a:9,b:11};
const SONGS={
title:{bpm:92,st:'harp',li:'flute',ch:'C G/B Am Em/G F C/E Dm7 G7 C G/B Am Em F Fm C G',mel:`g5/2 e5/4 g5/4 a5/4 g5/4 d5/2 e5/2 c5/4 e5/4 d5/4. c5 b4/2 a4/2 f5/4 a5/4 g5/4 e5/4 c5/2 d5/4 f5/4 a5/4 c6/4 b5/2. r/4 c6/2 g5/4 e5/4 d5/4 g5/4 b5/2 c6/4. b5 a5/4 e5/4 g5/2 r/4 e5/4 f5/4 a5/4 c6/4 f5/4 f5/2 c5/4 a-4/4 g5/2 e5/2 d5/1`},
field:{bpm:124,st:'march',li:'brass',ch:'D A/C+ Bm G D/F+ G A A Bm F+m G D G A D A',mel:`a4/4 d5/4. e5 f+5/4 e5/4. c+5 a4/2 b4/4 d5/4. f+5 a5/4 g5/2. f+5 e5 f+5/4. g5 a5/4 d6/4 b5/4 a5 g5 d5/4 g5/4 f+5 e5 c+5/4 e5/2 e5/4. f+5 g5 f+5 e5 c+5 f+5/4. d5 b4/4 f+5/4 c+5/4. f+5 a5/2 b5/4. a5 g5 a5 b5 d6 a5/2. r/4 g5/4 b5 a5 g5/4 b5/4 a5/4 a5 g5 e5/4 c+5/4 d5/2. f+5 a5 a5/4 g5/4 e5/4 c+5/4`},
town:{bpm:98,st:'folk',li:'flute',ch:'G Em C D G Em Am D C D Bm Em C D G G',mel:`b4/4 d5 b4 g4/4 a4 b4 b4/4. a4 g4/4 e4/4 e4 g4 c5/4 b4/4 a4 g4 a4/2. r/4 b4/4 d5 b4 g4/4 a4 b4 e5/4. d5 b4/4 g4/4 a4 b4 c5/4 b4/4 a4 e4 f+4/2 d4/4 r/4 e4/4 g4/4 c5/4. b4 a4/4 f+4/4 d4/4 a4/4 b4/4. a4 f+4/4 d4/4 g4/2 e4/4 r/4 c5/4 b4 a4 g4/4 e4/4 f+4/4 a4/4 c5/4 a4/4 g4/1 r/1`},
castle:{bpm:92,st:'pad',li:'brass',ch:'F C/E Dm B- F/A B- C C',mel:`c5/4. a4 f4/4 a4/4 g4/4. e4 c4/2 f4/4 e4 d4 a4/4 f4/4 d4/4 f4/4 b-4/2 a4/4 c5/4 f5/4. e5 d5/4 c5 b-4 f4/4 b-4/4 g4/4 a4 b-4 c5/4 g4/4 e4/2. r/4`},
dungeon:{bpm:84,st:'cave',li:'flute',ch:'Em Em C C Am Am B7 B7',mel:`b4/2. g4/4 f+4/4. e4 e4/2 g4/2. e4/4 c4/4. d4 e4/2 a4/2. e4/4 c5/4. b4 a4/2 d+4/2 f+4/4 a4/4 b4/2 r/2`},
temple:{bpm:76,st:'harp',li:'str',ch:'Am F Dm E7 Am F/A Dm E7',mel:`e5/2 c5/4 a4/4 c5/2 a4/2 d5/2 f5/4 d5/4 g+4/2 b4/2 c5/4 e5/4 a5/2 f5/2. e5/4 d5/4 f5/4 a4/4 d5/4 b4/2 r/2`},
fire:{bpm:112,st:'tribal',li:'brass',ch:'Gm Gm E- F Gm Gm Cm D7',mel:`g4/4. b-4 d5/2 c5 b-4 a4 b-4 g4/2 g4/4 b-4/4 e-5/4. d5 c5/2 a4/2 d5/4. b-4 g4/2 g4 a4 b-4 c5 d5/2 e-5/4. d5 c5/4 g4/4 f+4/2 a4/2`},
void:{bpm:96,st:'cave',li:'str',ch:'Cm A- Fm G7 Cm D- Fm G7',mel:`g4/4 c5/4 e-5/4. d5 c5/2 a-4/2 f4/4 a-4/4 c5/2 b4/2. g4/4 e-5/4. d5 c5/4 g4/4 f4/4 a-4/4 d-5/2 c5/4 a-4/4 f4/4 a-4/4 g4/1`},
battle:{bpm:156,st:'battle',li:'lead',ch:'Am Am F G Am Am F E7 Dm G C Am F G Am E7',mel:`a4/4. e4 a4 b4 c5 d5 e5/4. d5 c5 b4 a4/4 a4/4. c5 f5/4 e5 c5 d5/4. b4 g4/4 b4/4 a4/4. e4 a4 b4 c5 e5 a5/4. g5 e5 d5 c5/4 a4 c5 f5/4 e5/4 c5/4 b4/2 g+4/4 b4/4 d5/4. f5 a5/4 g5 f5 g5/4. f5 d5/4 b4/4 e5/4. g5 c6/4 b5 g5 a5/2 e5/2 f5 e5 c5 a4 f5/4 a5/4 g5 f5 d5 b4 g5/4 b5/4 a5/2. e5 c5 b4/4 d5/4 g+4/4 e4/4`},
boss:{bpm:164,st:'boss',li:'lead',ch:'Dm Dm B- C Dm Dm Gm A7 B- C F Dm Gm A7 Dm A7',mel:`d5/4. a4 d5 f5 e5 d5 a5/2 f5/4 d5/4 b-4/4. d5 f5/4 d5/4 e5/4. c5 g4/4 c5/4 d5/4. a4 d5 f5 a5 g5 f5 e5 d5/4 a4/2 g4 b-4 d5 g5 f5/4 d5/4 e5/2 c+5/2 d5/4 f5/4 b-5/4. a5 g5/4 e5/4 c5/4 g5/4 a5/4. g5 f5/4 c5/4 d5/4 f5/4 a5/2 b-5/4 a5 g5 d5/4 g5/4 a5/4. g5 e5/4 c+5/4 d5/2. f5 e5 c+5/4 e5/4 a4/2`},
final:{bpm:172,st:'boss',li:'str',ch:'Cm A- B- Gm Cm A- Fm G7 A- B- Cm E- Fm G7 Cm G7',mel:`c5/2 g5/2 e-5/4. d5 c5/2 d5/4 f5/4 b-5/2 g5/2. d5/4 e-5/4. d5 c5/4 g5/4 a-5/2 e-5/2 f5/4 a-5/4 c6/2 b5/2 g5/2 c6/4. b-5 a-5/4 e-5/4 f5/4 b-5/4 d6/2 e-6/4. d6 c6/4 g5/4 b-5/2 g5/4 e-5/4 f5/4. g5 a-5/4 c6/4 b5/4 g5/4 d5/4 f5/4 e-5/2 c5/2 d5/4 b4/4 g4/2`},
win:{bpm:132,st:'folk',li:'brass',ch:'C F G C Am F G C',mel:`c5 e5 g5 c6 g5/4 e5/4 f5 a5 c6/4 a5/4 f5/4 g5/4. f5 d5/4 g5/4 e5/2 c5/4 r/4 a4/4 c5/4 e5/4 a5/4 a5/4. g5 f5/2 d5/4 g5/4 b5/4 g5/4 c6/2. r/4`},
over:{bpm:66,st:'pad',li:'flute',ch:'Am Em F C Dm Am E7 Am',mel:`e5/2 c5/2 b4/2 g4/2 a4/4 c5/4 f5/2 e5/1 f5/4 d5/4 a4/2 c5/2 a4/2 g+4/2 b4/2 a4/1`},
sad:{bpm:70,st:'harp',li:'flute',ch:'Em C G D Am Em C B7',mel:`g5/2 f+5/4 e5/4 g4/2 c5/4 e5/4 d5/2. b4/4 a4/1 c5/4 e5/4 a5/4. g5 g5/4 e5/4 b4/2 c5/4 e5/4 g5/4 e5/4 d+5/1`},
sea:{bpm:112,st:'folk',li:'str',ch:'A E/G+ F+m D A/C+ D E E F+m C+m D A D E A E',mel:`e5/2 a5/4 g+5/4 e5/4. b4 e5/2 f+5/4 a5/4 c+6/4. b5 a5/2. f+5/4 e5/4 a5/4 c+6/2 d6/4 c+6 b5 a5/4 f+5/4 b5/2. g+5/4 e5/1 c+6/2 a5/4 f+5/4 g+5/2 e5/2 f+5/4 a5/4 d6/4. c+6 c+6/2 a5/2 b5/4 a5 f+5 d5/4 f+5/4 g+5/4 b5/4 e5/4 g+5/4 a5/2. c+5/4 b4/2 e5/2`},
sky:{bpm:138,st:'march',li:'lead',ch:'E B/D+ C+m A E/G+ A B B C+m G+m A E A B E B',mel:`b4/4 e5/4 g+5/4. f+5 f+5/4. d+5 b4/2 e5/4 g+5/4 c+6/4. b5 a5/2. g+5 f+5 g+5/4 b5/4 e6/4. d+6 c+6/4 a5/4 e5/4 a5/4 b5/1 d+5/4 f+5/4 b5/2 c+6/4. b5 g+5/4 e5/4 b5/4. g+5 d+5/2 c+5/4 e5/4 a5/4. g+5 g+5/2 e5/2 a5/4 c+6 b5 a5/4 e5/4 f+5/4 b5/4 d+6/4 b5/4 e6/2. b5/4 f+5/4 d+5/4 b4/2`},
snow:{bpm:80,st:'harp',li:'flute',ch:'Bm G D A Bm G Em F+7',mel:`f+5/2 d5/4 b4/4 b4/4 d5/4 g5/2 f+5/4. e5 d5/2 c+5/2. e5/4 d5/4 f+5/4 b5/2 b5/4. a5 g5/4 d5/4 e5/4 g5/4 b5/4 g5/4 f+5/2 a+4/2`},
};
const Snd={ac:null,cur:null,want:null,
  // iPhoneは標準だと消音スイッチでWebの音を止めるので、音楽再生として扱ってもらう（古いiOSは無音の<audio>を流して同じ効果を得る）
  session(){try{if(navigator.audioSession){if(navigator.audioSession.type!=='playback')navigator.audioSession.type='playback';return;}}catch(e){}
    if(!/iP(hone|ad|od)|Macintosh/.test(navigator.userAgent||'')||!(navigator.maxTouchPoints>1))return;
    if(!Snd.el){const n=4000,b=new Uint8Array(44+n).fill(128),v=new DataView(b.buffer),s=(o,t)=>{for(let i=0;i<4;i++)b[o+i]=t.charCodeAt(i);};s(0,'RIFF');v.setUint32(4,36+n,true);s(8,'WAVE');s(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);s(36,'data');v.setUint32(40,n,true);
      const a=Snd.el=document.createElement('audio');a.loop=true;a.setAttribute('playsinline','');a.src='data:audio/wav;base64,'+btoa(String.fromCharCode(...b));}
    if(Snd.el.paused){const p=Snd.el.play();if(p)p.catch(()=>{});}},
  // 着信やロックで中断された音を戻す。動いているはずなのに時計が止まっている時は入れ直す
  wake(){const ac=Snd.ac;if(!ac)return;if(ac.state!=='running'){const p=ac.resume();if(p)p.catch(()=>{});return;}
    if(Snd.wk)return;Snd.wk=1;const t=ac.currentTime;setTimeout(()=>{Snd.wk=0;if(ac.state==='running'&&ac.currentTime===t&&!document.hidden)ac.suspend().then(()=>ac.resume()).catch(()=>{});},500);},
  unlock(){Snd.session();if(Snd.ac){Snd.wake();return;}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;const ac=Snd.ac=new A();
    const comp=ac.createDynamicsCompressor();comp.threshold.value=-14;comp.connect(ac.destination);
    Snd.mus=ac.createGain();Snd.sfx=ac.createGain();Snd.mus.connect(comp);Snd.sfx.connect(comp);
    const n=ac.sampleRate*1.9,ir=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6);}
    Snd.rev=ac.createConvolver();Snd.rev.buffer=ir;const rg=ac.createGain();rg.gain.value=.32;Snd.rev.connect(rg);rg.connect(Snd.mus);
    const nb=Snd.nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;
    const pw=duty=>{const re=new Float32Array(24),im=new Float32Array(24);for(let i=1;i<24;i++)im[i]=2/(i*Math.PI)*Math.sin(i*Math.PI*duty);return ac.createPeriodicWave(re,im);};Snd.p25=pw(.25);Snd.p50=pw(.5);
    Snd.wake();Snd.vol();setInterval(()=>Snd.tick(),60);if(Snd.want){const w=Snd.want;Snd.want=null;Snd.bgm(w);}},
  vol(){if(!Snd.ac)return;const q=(p,v)=>{p.cancelScheduledValues(0);p.value=Math.pow(clamp(v,0,10)/10,1.7);};q(Snd.mus.gain,G.cfg.bgm??7);q(Snd.sfx.gain,G.cfg.se??7);/* 耳の感じ方に合わせ、1段ごとの差をはっきりさせる */},
  bgm(n){if(Snd.want===n)return;Snd.want=n;if(!Snd.ac)return;const t=Snd.ac.currentTime;if(Snd.cur){const g=Snd.cur.g;g.gain.setTargetAtTime(0,t,.12);setTimeout(()=>g.disconnect(),900);Snd.cur=null;}
    if(!n||!SONGS[n])return;const s=compile(n),g=Snd.ac.createGain(),v=Snd.ac.createGain();g.connect(Snd.mus);v.gain.value=['harp','cave','pad'].includes(SONGS[n].st)?.8:.35;v.connect(Snd.rev);g.connect(v);Snd.cur={s,g,i:0,t0:t+.12};},
  tick(){const c=Snd.cur;if(!c)return;const lim=Snd.ac.currentTime+.25,sp=60/c.s.bpm;let guard=0;
    if(Snd.ac.currentTime-c.t0>c.s.len*sp+2){c.t0=Snd.ac.currentTime+.05;c.i=0;}
    while(guard++<400){if(c.i>=c.s.ev.length){c.i=0;c.t0+=c.s.len*sp;}const e=c.s.ev[c.i],t=c.t0+e[0]*sp;if(t>lim)break;if(t>Snd.ac.currentTime-.05)Snd.note(e[3],e[2],Math.max(t,Snd.ac.currentTime),e[1]*sp,e[4],c.g);c.i++;}},
  note(inst,f,t,d,v,out){const ac=Snd.ac,g=ac.createGain();g.connect(out);const G0=g.gain;G0.setValueAtTime(0,t);
    const osc=(type,fr,det=0,dst=g)=>{const o=ac.createOscillator();if(typeof type==='string')o.type=type;else o.setPeriodicWave(type);o.frequency.setValueAtTime(fr,t);o.detune.value=det;o.connect(dst);return o;};
    const lp=(fr,q=.7)=>{const b=ac.createBiquadFilter();b.type='lowpass';b.frequency.setValueAtTime(fr,t);b.Q.value=q;b.connect(g);return b;};
    const go=(os,end)=>os.forEach(o=>{o.start(t);o.stop(end);});
    const vib=(os,dep)=>{const l=ac.createOscillator(),lg=ac.createGain();l.frequency.value=5.4;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(dep,t+Math.min(.35,d));l.connect(lg);os.forEach(o=>lg.connect(o.detune));l.start(t);l.stop(t+d+.3);};
    const noise=(type,fr,q,dur,vol)=>{const s=ac.createBufferSource();s.buffer=Snd.nb;const b=ac.createBiquadFilter();b.type=type;b.frequency.value=fr;b.Q.value=q;s.connect(b);b.connect(g);G0.setValueAtTime(vol,t);G0.exponentialRampToValueAtTime(.0008,t+dur);s.start(t,Math.random()*.4);s.stop(t+dur);};
    const adsr=(a,s,r)=>{G0.linearRampToValueAtTime(v,t+a);G0.setTargetAtTime(v*s,t+a,.12);G0.setTargetAtTime(0,t+d*.94,r);};
    switch(inst){
      case'lead':{const l=lp(3200),o=[osc(Snd.p25,f,-5,l),osc(Snd.p50,f,6,l)];v*=.5;adsr(.01,.7,.05);vib(o,9);go(o,t+d+.3);break;}
      case'flute':{const o=[osc('triangle',f),osc('sine',f*2,3)];adsr(.05,.85,.09);vib(o,10);go(o,t+d+.5);break;}
      case'str':{const l=lp(2100),o=[osc('sawtooth',f,-9,l),osc('sawtooth',f,8,l)];v*=.42;adsr(Math.min(.12,d*.4),.9,.14);vib(o,7);go(o,t+d+.7);break;}
      case'brass':{const l=lp(500,1);l.frequency.linearRampToValueAtTime(2700,t+.06);l.frequency.setTargetAtTime(1500,t+.08,.15);const o=[osc('sawtooth',f,-4,l),osc(Snd.p25,f,5,l)];v*=.52;adsr(.03,.75,.06);vib(o,6);go(o,t+d+.35);break;}
      case'pad':{const l=lp(1100),o=[osc('sawtooth',f,-11,l),osc('sawtooth',f,10,l),osc('triangle',f/2,0,l)];v*=.3;adsr(.25,.9,.3);go(o,t+d+1.2);break;}
      case'harp':{const o=[osc('triangle',f),osc('sine',f*3,2)];G0.linearRampToValueAtTime(v,t+.004);G0.exponentialRampToValueAtTime(.0008,t+.9);go(o,t+.95);break;}
      case'gtr':{const l=lp(2400),o=[osc(Snd.p25,f,0,l)];v*=.6;G0.linearRampToValueAtTime(v,t+.004);G0.exponentialRampToValueAtTime(.0008,t+.45);go(o,t+.5);break;}
      case'bass':{const l=lp(750,2),o=[osc('triangle',f),osc('sawtooth',f,0,l)];v*=.8;G0.linearRampToValueAtTime(v,t+.006);G0.setTargetAtTime(v*.55,t+.02,.1);G0.setTargetAtTime(0,t+d*.85,.03);go(o,t+d+.2);break;}
      case'kick':{const o=osc('sine',150);o.frequency.exponentialRampToValueAtTime(42,t+.12);G0.setValueAtTime(v*1.5,t);G0.exponentialRampToValueAtTime(.001,t+.22);go([o],t+.24);break;}
      case'tom':{const o=osc('sine',f);o.frequency.exponentialRampToValueAtTime(f*.5,t+.2);G0.setValueAtTime(v*1.2,t);G0.exponentialRampToValueAtTime(.001,t+.32);go([o],t+.34);break;}
      case'sn':noise('bandpass',1900,.6,.17,v);break;case'hat':noise('highpass',8000,.7,.05,v*.6);break;case'cr':noise('highpass',4500,.5,.9,v*.6);break;
    }},
  // 効果音 [波形,周波数開始,終了,長さ,音量,遅延] / n=ノイズ
  se(n){const ac=Snd.ac;if(!ac||!SE[n])return;const t0=ac.currentTime;for(const[w,a,b,d,v,dl=0]of SE[n]){const t=t0+dl,g=ac.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);g.connect(Snd.sfx);
    if(w[0]==='n'){const s=ac.createBufferSource();s.buffer=Snd.nb;s.loop=true;const f=ac.createBiquadFilter();f.type=w==='nh'?'highpass':w==='nl'?'lowpass':'bandpass';f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+d);f.Q.value=w==='n'?1.2:.6;s.connect(f);f.connect(g);s.start(t);s.stop(t+d);}
    else{const o=ac.createOscillator();if(w==='p')o.setPeriodicWave(Snd.p25);else o.type=w;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d);o.connect(g);o.start(t);o.stop(t+d);}}}
};
const seq=(w,ns,st,d,v)=>ns.map((f,i)=>[w,f,f,d,v,i*st]);
const SE={cur:[['p',1050,1050,.06,.32]],ok:[['p',880,880,.05,.14],['p',1320,1320,.08,.14,.05]],can:[['p',620,420,.08,.14]],buz:[['square',130,120,.16,.14]],msg:[['triangle',760,740,.03,.2]],
  hit:[['n',1400,300,.13,.6],['square',190,60,.1,.22]],crit:[['n',2400,300,.26,.8],['square',320,45,.22,.32],['nh',5000,2000,.2,.3]],miss:[['nh',2500,6500,.12,.16]],slash:[['nh',7000,1800,.13,.35]],
  fire:[['nl',300,1600,.5,.6],['nl',1800,200,.5,.5,.25]],ice:[...seq('sine',[2100,2700,3300,2400,3900],.06,.25,.16),['nh',6000,9000,.4,.12]],bolt:[['n',4000,300,.3,.7],['square',90,40,.35,.35],['n',3000,200,.4,.5,.16]],
  water:[['nl',400,1400,.6,.6],['sine',300,900,.4,.12]],wind:[['n',500,2600,.45,.4],['n',2600,500,.4,.4,.3]],quake:[['nl',160,60,.9,1],['square',55,38,.8,.3]],holy:[...seq('sine',[1046,1318,1568,2093,2637],.07,.6,.16)],dark:[['sawtooth',220,55,.7,.2],['nl',900,100,.7,.4]],
  heal:[...seq('sine',[784,988,1175,1568],.07,.35,.18)],buff:[...seq('triangle',[523,659,784,1046],.05,.18,.18)],debuff:[...seq('triangle',[784,622,523,392],.06,.2,.18)],summon:[['sine',110,880,1.1,.25],['n',300,4000,1.1,.25]],meteor:[['sawtooth',1400,90,.6,.15],['nl',1200,60,.8,.9,.4]],
  die:[['nl',1500,90,.45,.4],['p',420,70,.4,.12]],down:[['p',400,90,.4,.18]],enc:[['sawtooth',180,1400,.4,.16],['sawtooth',1400,120,.45,.16,.3],['nh',1500,8000,.5,.2]],chest:[...seq('p',[523,659,784,1046,1318],.07,.14,.13)],door:[['nl',900,200,.22,1.3]],stairs:[['nl',500,200,.09,.4],['nl',420,170,.09,.4,.13]],
  lvl:[...seq('p',[523,659,784,1046,784,1046,1318],.08,.16,.14)],learn:[...seq('triangle',[659,784,988,1318,1568],.09,.3,.2)],save:[...seq('sine',[880,1108,1318,1760],.1,.4,.16)],lever:[['square',90,60,.12,.3],['nl',400,80,.5,.5,.15]],warp:[['sine',400,2400,.5,.2],['sine',500,3000,.5,.12,.06]],
  crystal:[...seq('sine',[1318,1568,2093,2637,3136,2637],.09,.8,.12)],shatter:[['nh',9000,3000,.9,.6],...seq('sine',[3520,2960,4186,2349,3136,1975],.05,.6,.12)],jump:[['p',300,1200,.25,.14]],steal:[['p',900,1500,.09,.14],['p',1500,900,.09,.14,.08]],gold:[...seq('p',[1568,2093],.06,.12,.13)],inn:[...seq('triangle',[523,659,784,659,784,1046],.22,.5,.2)],eng:[['sawtooth',60,180,1.2,.25],['nl',200,900,1.2,.4]]};
function chordOf(s){const m=/^([A-G])([+-]?)(m7|M7|m|7|sus|dim)?(?:\/([A-G])([+-]?))?$/.exec(s),pc=(a,b)=>NN[a.toLowerCase()]+(b==='+'?1:b==='-'?-1:0);const r=pc(m[1],m[2]);return{r:(r+12)%12,q:Q[m[3]||''],b:m[4]?(pc(m[4],m[5])+12)%12:(r+12)%12};}
const _sc={};
function compile(n){if(_sc[n])return _sc[n];const s=SONGS[n],ev=[],hz=m=>440*Math.pow(2,(m-69)/12);
  let t=0;for(const k of s.mel.trim().split(/\s+/)){const m=/^([a-gr])([+-]?)(\d)?(?:\/(\d+)(\.?))?$/.exec(k);if(!m)throw Error('MML '+n+':'+k);const L=(m[4]?4/m[4]:.5)*(m[5]?1.5:1);
    if(m[1]!=='r')ev.push([t,L*.96,hz(12*(+m[3]+1)+NN[m[1]]+(m[2]==='+'?1:m[2]==='-'?-1:0)),s.li,.3]);t+=L;}
  const bars=s.ch.split(/\s+/),len=bars.length*4;s._mlen=t;s._len=len;
  bars.forEach((c,b)=>{const o=chordOf(c),B=b*4,bs=36+(o.b>7?o.b-12:o.b)+(o.b<4?0:0),ct=o.q.map(i=>{let m=60+o.r+i;while(m>71)m-=12;return m;}).sort((a,b)=>a-b);
    const add=(t,d,m,i,v)=>ev.push([B+t,d,hz(m),i,v]),dr=(p,i,v,f=100)=>p.forEach(t=>ev.push([B+t,.1,f,i,v]));const arp=[...ct,ct[0]+12,ct[1]+12,ct[2]+12];
    switch(s.st){
      case'harp':for(let i=0;i<16;i++)add(i/4,.3,arp[[0,2,1,3,2,4,3,5,4,5,3,4,2,3,1,2][i]],'harp',.13);add(0,3.8,bs+12,'pad',.2);ct.forEach(m=>add(0,3.9,m-12,'pad',.1));break;
      case'folk':[0,1,2,1,3,2,1,2].forEach((k,i)=>add(i/2,.45,arp[k],'gtr',.17));add(0,1.4,bs+12,'bass',.3);add(1.5,.5,bs+12,'bass',.2);add(2,1.5,bs+19-(o.b!==o.r?7:0),'bass',.26);dr([1,3],'hat',.14);dr([1.5,3.5],'hat',.07);break;
      case'march':for(let i=0;i<8;i++)add(i/2,.35,i%4===2?bs+7+(o.b!==o.r?-7:0):bs+(i%2?12:0),'bass',.32);ct.forEach(m=>{add(0,1.4,m,'str',.13);add(1.5,.9,m,'str',.12);add(2.5,1.4,m,'str',.12);});dr([0,2],'kick',.3);dr([1,1.75,3,3.5,3.75],'sn',.13);dr([0,.5,1,1.5,2,2.5,3,3.5],'hat',.1);if(b%8===0)dr([0],'cr',.16);break;
      case'pad':ct.forEach(m=>add(0,3.9,m,'pad',.2));add(0,2,bs+12,'bass',.2);add(2,2,bs+12,'bass',.18);[0,1,2,3].forEach(i=>add(i,.8,arp[i],'harp',.13));break;
      case'cave':ct.forEach(m=>add(0,4,m-12,'pad',.2));add(0,3.9,bs+0,'pad',.3);[0,1.5,3].forEach((q,i)=>add(q,.5,arp[(i*2+b)%6]+12,'harp',.13));dr([0],'tom',.16,70);break;
      case'tribal':for(let i=0;i<8;i++)add(i/2,.3,bs+[0,0,7,0,10,0,7,0][i]*(o.b===o.r?1:0),'bass',.3);ct.forEach(m=>add(0,3.6,m-12,'pad',.13));dr([0,1.5,2,3.25],'kick',.34);dr([.75,1.25,2.75],'tom',.26,140);dr([1,3,3.5],'tom',.26,95);dr([.5,1.5,2.5,3.5],'hat',.1);break;
      case'battle':for(let i=0;i<8;i++)add(i/2,.4,bs+(i%2?12:0),'bass',.36);[.5,1.5,2,3.5].forEach(q=>ct.forEach(m=>add(q,.3,m,'brass',.1)));for(let i=0;i<8;i++)add(i/2+.25,.2,arp[(i*2)%5]+12,'gtr',.08);dr([0,1.5,2],'kick',.42);dr([1,3],'sn',.32);dr([0,.5,1,1.5,2,2.5,3,3.5],'hat',.14);if(b%4===3)dr([3.25,3.5,3.75],'sn',.22);if(b%8===0)dr([0],'cr',.25);break;
      case'boss':for(let i=0;i<16;i++)add(i/4,.2,bs+[0,0,12,0,0,10,0,12,0,0,12,0,7,0,10,12][i]*(o.b===o.r?1:1),'bass',.32);[0,.75,1.5,2.5,3.25].forEach(q=>ct.forEach(m=>add(q,.35,m,'brass',.1)));ct.forEach(m=>add(0,3.9,m+12,'pad',.12));dr([0,.75,1.5,2,2.75],'kick',.44);dr([1,3],'sn',.36);dr([0,.25,.5,1,1.25,1.5,2,2.25,2.5,3,3.25,3.5],'hat',.12);if(b%4===3)dr([3,3.25,3.5,3.75],'tom',.3,120);if(b%4===0)dr([0],'cr',.26);break;
    }});
  ev.sort((a,b)=>a[0]-b[0]);return _sc[n]={ev,len,bpm:s.bpm};}
