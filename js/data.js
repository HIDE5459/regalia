'use strict';
// ===== キャラクター・ジョブ =====
const HERO={
 kai:{n:'カイ',hair:'#8a5228',eye:'#3a70b0',style:'kai',str:28,spd:26,vit:28,mag:24,c:'#3a62c4',t:'#e8c860',p:'#6a5040',b:'#5a3420',skin:'#e8b088',d:'リューン村の青年剣士'},
 liese:{n:'リーゼ',hair:'#e8c050',eye:'#3a9a70',style:'liese',str:23,spd:27,vit:25,mag:29,c:'#d85080',t:'#f8f0e0',p:'#d85080',b:'#a03858',skin:'#f0c0a0',d:'アルディアの王女'},
 gant:{n:'ガント',hair:'#6a6a78',eye:'#705030',style:'gant',str:31,spd:22,vit:32,mag:22,c:'#5a7048',t:'#c8a058',p:'#50483c',b:'#3c2c20',skin:'#d09a70',d:'歴戦の近衛騎士長'},
 milka:{n:'ミルカ',hair:'#b04a88',eye:'#8050b0',style:'milka',str:24,spd:30,vit:24,mag:28,c:'#e08a30',t:'#58c0c8',p:'#506078',b:'#604028',skin:'#ecb890',d:'空を夢みる機工士の娘'},
};
// 装備種: 剣=sword 短=knife 杖=staff ロ=rod 槍=spear 刀=katana 弓=bow / 盾=shield 重=heavy 軽=light 衣=robe
const JOBS={
 free:{n:'すっぴん',st:[0,0,0,0],eq:'sword knife staff rod spear katana bow shield heavy light robe',cmd:null,inn:[],ab:[],slots:2,d:'極めたジョブの特性を受け継ぐ。アビリティを2つセットできる。'},
 knight:{n:'ナイト',st:[14,1,14,-10],eq:'sword knife spear shield heavy',cmd:'guard',inn:['cover'],ab:[['cover',10],['guard',20],['twohand',45]],o:{c:'#4a6ab8',t:'#e8e8f0',p:'#8890a8',b:'#6a7088',hat:'helm',hc:'#a8b4cc',hq:'#e04848',cape:'#b03040',heavy:1},d:'剣と盾を極めた守りの要。瀕死の仲間をかばう。'},
 monk:{n:'モンク',st:[24,2,24,-16],eq:'light',cmd:'kick',inn:['fist','counter'],ab:[['kick',10],['fist',20],['counter',35],['hp20',55]],o:{c:'#e08030',t:'#803018',p:'#f0e8d0',b:'#803018',hat:'band',hq:'#d83838'},d:'素手で戦う格闘家。攻撃を受けると反撃する。'},
 thief:{n:'シーフ',st:[4,16,4,-4],eq:'knife light',cmd:'steal',inn:['caution'],ab:[['steal',8],['flee',12],['caution',20],['mug',40],['spd',60]],o:{c:'#3c8a5a',t:'#e0b858',p:'#4a4458',b:'#6a4428',hat:'bandana',hc:'#c84040',hq:'#f0e0c0'},d:'素早さが武器の盗賊。敵から道具を盗む。'},
 white:{n:'白魔道士',st:[-6,1,2,24],eq:'staff robe',cmd:'white',max:5,inn:[],ab:[['white1',6],['white2',12],['white3',22],['mp20',30],['white4',40],['white5',65]],o:{c:'#f0f0f4',t:'#d83c48',p:'#e0d8d8',b:'#a04040',hat:'hood',hc:'#f0f0f4',hq:'#d83c48',robe:1},d:'癒やしと守りの白魔法を操る。'},
 black:{n:'黒魔道士',st:[-8,0,-2,30],eq:'rod knife robe',cmd:'black',max:5,inn:[],ab:[['black1',6],['black2',12],['black3',22],['mp20',30],['black4',40],['black5',65]],o:{c:'#3444a0',t:'#e8c040',p:'#28306a',b:'#503828',hat:'wizard',hc:'#d8b048',hq:'#7a4a28',robe:1},d:'破壊の黒魔法を操る。'},
 red:{n:'赤魔道士',st:[8,5,-3,10],eq:'sword knife staff rod light robe',cmd:'red',max:3,inn:[],ab:[['red',25],['double',120]],o:{c:'#c02838',t:'#f0e8e0',p:'#f0e8e0',b:'#502028',hat:'beret',hc:'#c02838',hq:'#f8f8f8',cape:'#a01c30'},d:'白黒両方の初級魔法と剣をこなす。極めれば「連続魔」。'},
 time:{n:'時魔道士',st:[-4,3,0,24],eq:'staff rod knife robe',cmd:'time',max:5,inn:[],ab:[['time1',10],['time2',18],['time3',28],['spd',45],['time4',50],['time5',75]],o:{c:'#5a4aa8',t:'#e8d070',p:'#483a80',b:'#403060',hat:'turban',hc:'#6a88d8',hq:'#f0d060',robe:1},d:'時と重力をねじまげる時空魔法を操る。'},
 summon:{n:'召喚士',st:[-9,-1,-1,32],eq:'rod staff robe',cmd:'summon',max:5,inn:[],ab:[['summon1',12],['summon2',24],['summon3',38],['call',50],['summon4',60],['summon5',90]],o:{c:'#38a088',t:'#f0e0a0',p:'#2c7a68',b:'#205848',hat:'horn',hq:'#e8c850',robe:1},d:'幻獣を呼びだし、敵全体に大打撃を与える。'},
 blue:{n:'青魔道士',st:[2,4,6,14],eq:'sword knife rod shield light robe',cmd:'blue',inn:['learn'],ab:[['scan',8],['learn',18],['blue',45]],o:{c:'#2a72d0',t:'#f0c848',p:'#f0f0f8',b:'#283c80',hat:'goggle',hc:'#2a58a8',hq:'#ffe070',cape:'#2458b0'},d:'敵から受けた技を覚えて、自分のものにする。'},
 blade:{n:'魔法剣士',st:[14,8,10,4],eq:'sword knife katana shield heavy',cmd:'blade',max:5,inn:[],ab:[['blade1',15],['barrier',25],['blade3',45],['blade5',80]],o:{c:'#7a3aa0',t:'#e8b8f0',p:'#3a3050',b:'#503058',hat:'turban',hc:'#9a50c0',hq:'#60e0ff',cape:'#58287a',heavy:1},d:'剣に魔法を宿して斬りつける。弱点に絶大な威力。'},
 ninja:{n:'忍者',st:[14,18,2,-6],eq:'knife light',cmd:'throw',inn:['dual','preempt'],ab:[['smoke',10],['image',25],['preempt',35],['throw',50],['dual',90]],o:{c:'#3a3a58',t:'#c04040',p:'#30304c',b:'#282838',hat:'mask',hc:'#3a3a58',hq:'#c83848'},d:'両手に武器を持ち、道具を投げつける。'},
 samurai:{n:'侍',st:[19,2,19,-6],eq:'katana heavy shield',cmd:'coin',inn:['evade'],ab:[['mine',12],['coin',30],['evade',50],['iai',95]],o:{c:'#a83030',t:'#f0c860',p:'#3a3040',b:'#583828',hat:'kabuto',hc:'#8a2430',hq:'#f0c040',heavy:1},d:'刀の達人。銭を投げて敵全体を討つ。'},
 hunter:{n:'狩人',st:[16,12,1,-3],eq:'bow knife light',cmd:'aim',inn:[],ab:[['animal',12],['aim',30],['rapid',110]],o:{c:'#6a8a38',t:'#e8d090',p:'#5a4830',b:'#483020',hat:'cap',hc:'#4a7830',hq:'#e85050'},d:'弓の名手。極めれば必殺の「みだれうち」。'},
 dragoon:{n:'竜騎士',st:[18,5,15,-8],eq:'spear shield heavy',cmd:'jump',inn:[],ab:[['jump',25],['drain',50],['hp20',60]],o:{c:'#3a4a8a',t:'#80d0e8',p:'#34406a',b:'#283458',hat:'drake',hc:'#4a5aa8',hq:'#70d8e8',cape:'#28305c',heavy:1},d:'天高く跳び、槍で貫く。'},
 dancer:{n:'踊り子',st:[5,8,-8,6],eq:'knife robe light',cmd:'dance',inn:['stguard'],ab:[['charm',12],['dance',30],['stguard',60]],o:{c:'#e85890',t:'#f8e080',p:'#f0a0b8',b:'#e8c060',hat:'tiara',hc:'#f04878',hq:'#ffd850'},d:'華麗な踊りで敵を翻弄。状態異常に強い。'},
 chemist:{n:'薬師',st:[2,3,8,2],eq:'staff knife robe light',cmd:'mix',inn:['medic'],ab:[['medic',12],['treat',22],['mix',40],['revive',70]],o:{c:'#e8e0c8',t:'#58a878',p:'#9a7850',b:'#684828',hat:'goggle',hc:'#7a5838',hq:'#80f0c0',robe:1},d:'薬の知識で道具の効果を2倍に。調合もこなす。'},
};
const JOBSETS=[['knight','monk','thief','white','black'],['red','time','summon','blue'],['blade','ninja','samurai','hunter'],['dragoon','dancer','chemist']];
// アビリティ k: c=コマンド p=自動
const ABI={
 guard:{n:'まもる',k:'c',d:'次の行動まで物理攻撃を無効化する'},cover:{n:'かばう',k:'p',d:'瀕死の仲間への物理攻撃を代わりに受ける'},twohand:{n:'両手持ち',k:'p',d:'盾が無いとき攻撃力1.6倍'},
 kick:{n:'まわしげり',k:'c',d:'敵全体に物理攻撃'},fist:{n:'格闘',k:'p',d:'素手の攻撃力が上がる'},counter:{n:'カウンター',k:'p',d:'物理攻撃を受けると50%で反撃'},hp20:{n:'HP30%アップ',k:'p',d:'最大HPが30%上がる'},mp20:{n:'MP30%アップ',k:'p',d:'最大MPが30%上がる'},
 steal:{n:'ぬすむ',k:'c',d:'敵からアイテムを盗む'},flee:{n:'とんずら',k:'c',d:'必ず逃げられる（ボス以外）'},caution:{n:'警戒',k:'p',d:'バックアタックを防ぐ'},mug:{n:'ぶんどる',k:'c',d:'攻撃しながら盗む'},spd:{n:'すばやさアップ',k:'p',d:'すばやさ+6'},
 red:{n:'赤魔法',k:'c',d:'Lv3までの白黒魔法を使える',m:'red',lv:3},double:{n:'連続魔',k:'c',d:'Lv3までの白黒魔法を2回続けて唱える'},
 call:{n:'よびだす',k:'c',d:'MP無しで幻獣をランダムに呼ぶ'},scan:{n:'みやぶる',k:'c',d:'敵の能力と弱点を調べる'},learn:{n:'ラーニング',k:'p',d:'受けた青魔法を覚える'},blue:{n:'青魔法',k:'c',d:'覚えた敵の技を使う',m:'blue',lv:9},
 barrier:{n:'魔法バリア',k:'p',d:'瀕死になると自動でマジックヴェール'},smoke:{n:'けむりだま',k:'c',d:'戦闘から離脱する（ボス以外）'},image:{n:'ぶんしん',k:'c',d:'物理攻撃を2回かわす分身を作る'},preempt:{n:'先制攻撃',k:'p',d:'先制攻撃の確率が上がる'},throw:{n:'なげる',k:'c',d:'武器や手裏剣を投げつける'},dual:{n:'二刀流',k:'p',d:'盾の代わりに武器を持てる'},
 mine:{n:'みねうち',k:'c',d:'攻撃して敵をマヒさせる'},coin:{n:'ぜになげ',k:'c',d:'お金を投げて敵全体を攻撃'},evade:{n:'しらはどり',k:'p',d:'物理攻撃を25%で回避'},iai:{n:'いあいぬき',k:'c',d:'敵全体を一刀両断（ボスには大ダメージ）'},
 animal:{n:'どうぶつ',k:'c',d:'森の動物を呼んで助けてもらう'},aim:{n:'ねらう',k:'c',d:'必ず当たる1.5倍の攻撃'},rapid:{n:'みだれうち',k:'c',d:'ランダムに4回攻撃する'},
 jump:{n:'ジャンプ',k:'c',d:'跳び上がり、2倍の攻撃（槍なら2.6倍）'},drain:{n:'竜剣',k:'c',d:'敵のHPとMPを吸い取る'},dance:{n:'おどる',k:'c',d:'剣の舞、吸血の舞などランダムな踊り'},charm:{n:'いろめ',k:'c',d:'敵の動きを封じる'},stguard:{n:'異常耐性',k:'p',d:'状態異常を75%で防ぐ'},
 medic:{n:'薬の知識',k:'p',d:'回復アイテムの効果が2倍'},treat:{n:'ちりょう',k:'c',d:'味方全体の状態異常を治す'},mix:{n:'ちょうごう',k:'c',d:'道具2つを混ぜて新しい薬を作る'},revive:{n:'そせい',k:'c',d:'戦闘不能の味方全員を蘇らせる'},
};
const SCH={white:'白魔法',black:'黒魔法',time:'時空魔法',summon:'召喚',blade:'魔法剣'};
for(const s in SCH)for(const l of s==='blade'?[1,3,5]:[1,2,3,4,5])ABI[s+l]={n:SCH[s]+' Lv'+l,k:'c',d:`Lv${l}までの${SCH[s]}を使える`,m:s,lv:l};
for(const s of['white','black','time','summon','blade'])ABI[s]={n:SCH[s],k:'c',m:s,lv:5,d:SCH[s]};
// ===== 魔法・技 =====
// k:dmg heal st(状態) buff cure raise frac drain fixed scan esc blade / tg:one all ally allies self
const SP={};
const sp=(sc,rows)=>rows.forEach(([id,n,lv,mp,k,el,pow,tg,o])=>{SP[id]=Object.assign({id,sc,n,lv,mp,k,el,pow,tg},o);});
sp('white',[
 ['heal1','ヒール',1,4,'heal',0,15,'ally',{fld:1,pr:80,d:'HPを回復する',fx:'heal'}],
 ['anti','アンチドート',1,3,'cure',0,0,'ally',{pr:60,st:['poison','blind'],d:'毒と暗闇を治す',fx:'heal'}],
 ['wall','ウォール',2,5,'buff',0,0,'ally',{pr:280,st:['wall'],d:'物理ダメージを軽減',fx:'buff'}],
 ['silence','サイレント',2,4,'st',0,0,'one',{pr:280,st:['silence',.75],d:'敵の魔法を封じる',fx:'debuff'}],
 ['heal2','ヒールⅡ',3,9,'heal',0,45,'ally',{fld:1,pr:900,d:'HPを大きく回復する',fx:'heal'}],
 ['raise1','リヴァイヴ',3,20,'raise',0,.25,'ally',{fld:1,pr:1000,d:'戦闘不能を治す',fx:'holy'}],
 ['veil','マジックヴェール',4,8,'buff',0,0,'ally',{pr:3000,st:['veil'],d:'魔法ダメージを軽減',fx:'buff'}],
 ['purify','ピュリファイ',4,10,'cure',0,0,'ally',{pr:3000,st:'all',d:'全ての状態異常を治す',fx:'heal'}],
 ['regen','リジェネ',4,12,'buff',0,0,'ally',{pr:3200,st:['regen'],d:'徐々にHPを回復',fx:'heal'}],
 ['heal3','ヒールⅢ',5,24,'heal',0,120,'ally',{fld:1,pr:8000,d:'HPを絶大に回復する',fx:'heal'}],
 ['raise2','フルリヴァイヴ',5,45,'raise',0,1,'ally',{fld:1,pr:9000,d:'HP全快で復活',fx:'holy'}],
 ['saint','セイントレイ',5,20,'dmg','holy',140,'one',{pr:9000,d:'聖なる光の大ダメージ',fx:'holy'}]]);
sp('black',[
 ['fire1','ファイア',1,4,'dmg','fire',15,'one',{pr:80,d:'炎のダメージ',fx:'fire'}],['ice1','アイス',1,4,'dmg','ice',15,'one',{pr:80,d:'氷のダメージ',fx:'ice'}],['bolt1','ボルト',1,4,'dmg','bolt',15,'one',{pr:80,d:'雷のダメージ',fx:'bolt'}],
 ['poison','ポイズン',2,3,'dmg','poison',20,'one',{pr:290,st:['poison',.9],d:'毒のダメージと毒状態',fx:'poison'}],['sleep','スリープ',2,4,'st',0,0,'one',{pr:290,st:['sleep',.8],d:'敵を眠らせる',fx:'debuff'}],
 ['fire2','ファイアⅡ',3,10,'dmg','fire',46,'one',{pr:800,d:'強い炎のダメージ',fx:'fire',z:1}],['ice2','アイスⅡ',3,10,'dmg','ice',46,'one',{pr:800,d:'強い氷のダメージ',fx:'ice',z:1}],['bolt2','ボルトⅡ',3,10,'dmg','bolt',46,'one',{pr:800,d:'強い雷のダメージ',fx:'bolt',z:1}],
 ['drainm','ドレイン',4,13,'drain','dark',44,'one',{pr:3200,d:'敵のHPを吸い取る',fx:'drain'}],['quake','クエイク',4,18,'dmg','earth',70,'all',{pr:3400,d:'大地の力で敵全体を攻撃',fx:'quake',nh:1}],
 ['fire3','ファイアⅢ',5,25,'dmg','fire',115,'one',{pr:7000,d:'極大の炎',fx:'fire',z:2}],['ice3','アイスⅢ',5,25,'dmg','ice',115,'one',{pr:7000,d:'極大の氷',fx:'ice',z:2}],['bolt3','ボルトⅢ',5,25,'dmg','bolt',115,'one',{pr:7000,d:'極大の雷',fx:'bolt',z:2}],
 ['nova','ノヴァフレア',5,39,'dmg',0,160,'one',{pr:10000,ig:1,d:'防御を貫く究極の熱線',fx:'nova'}]]);
sp('time',[
 ['slow','スロウ',1,3,'st',0,0,'one',{pr:120,st:['slow',.85],d:'敵の動きを遅くする',fx:'debuff'}],['escape','エスケープ',1,5,'esc',0,0,'self',{pr:200,fldo:1,d:'ダンジョンから脱出する（移動中専用）'}],
 ['haste','ヘイスト',2,5,'buff',0,0,'ally',{pr:400,st:['haste'],d:'行動が速くなる',fx:'buff'}],['stop','ストップ',2,8,'st',0,0,'one',{pr:500,st:['stop',.7],d:'敵の時間を止める',fx:'debuff'}],
 ['grav','グラビティ',3,9,'frac',0,.5,'one',{pr:1200,d:'敵の残りHPを半分にする',fx:'dark'}],['slow2','スロウオール',3,9,'st',0,0,'all',{pr:1400,st:['slow',.8],d:'敵全体を遅くする',fx:'debuff'}],
 ['comet','コメット',4,10,'dmg',0,72,'one',{pr:3500,d:'彗星を落とす',fx:'meteor'}],['haste2','ヘイストオール',4,15,'buff',0,0,'allies',{pr:3800,st:['haste'],d:'味方全体を速くする',fx:'buff'}],
 ['meteo','メテオ',5,42,'dmg',0,95,'all',{pr:11000,rand:4,d:'隕石を4発ランダムに落とす',fx:'meteor'}]]);
sp('summon',[
 ['sylph','シルフ',1,8,'dmg','wind',18,'all',{pr:300,nh:1,also:['heal',12],d:'風の精。敵全体に風、味方を癒す',fx:'wind',spr:['bird','#80e0a0','#e0ffc0']}],
 ['salam','サラマンドラ',2,14,'dmg','fire',38,'all',{pr:900,nh:1,d:'炎の幻獣。敵全体に炎',fx:'fire',z:1,spr:['dragon','#e05028','#ffc040']}],
 ['fenrir','フェンリル',2,14,'dmg','ice',38,'all',{pr:900,nh:1,d:'氷狼。敵全体に氷',fx:'ice',z:1,spr:['wolf','#90c0f0','#ffffff']}],
 ['raiju','ライジュウ',3,20,'dmg','bolt',58,'all',{pr:2500,nh:1,d:'雷獣。敵全体に雷',fx:'bolt',z:1,spr:['demon','#e0c040','#fff0a0']}],
 ['phoenix','フェニックス',4,38,'dmg','fire',78,'all',{pr:0,nh:1,raise:.4,d:'敵全体に炎、味方全員を蘇らせる',fx:'fire',z:2,spr:['storm','#ff6a30','#ffd050']}],
 ['nidhogg','ニーズヘッグ',5,55,'dmg',0,150,'all',{pr:0,nh:1,d:'黒竜。すべてを焼き尽くす',fx:'nova',spr:['dragon','#5040a0','#b050ff']}]]);
sp('blue',[
 ['pain','がむしゃら突き',1,3,'fixmiss',0,0,'one',{d:'減っている自分のHP分のダメージ',fx:'punch'}],['aqua','アクアブレス',1,12,'dmg','water',36,'all',{nh:1,d:'敵全体に水のダメージ',fx:'water'}],
 ['needle','針千本',1,25,'fixed',0,1000,'one',{d:'1000の固定ダメージ',fx:'needle'}],['vamp','吸血',1,4,'drain','dark',26,'one',{d:'敵のHPを吸う',fx:'drain'}],
 ['breeze','いやしの風',1,18,'windheal',0,0,'allies',{d:'自分のHPと同じだけ味方全体を回復',fx:'wind'}],['aegis','守護陣',1,30,'buff',0,0,'allies',{st:['wall','veil'],d:'味方全体の守りを固める',fx:'buff'}],
 ['magma','マグマストーム',1,24,'dmg','fire',74,'all',{nh:1,d:'敵全体に溶岩のダメージ',fx:'fire',z:2}],['gaze','呪いの眼',1,10,'st',0,0,'one',{st:['para',.75],d:'敵をマヒさせる',fx:'debuff'}]]);
sp('blade',[
 ['bfire1','ファイア剣',1,3,'blade','fire',1.5,'self',{d:'炎をまとう'}],['bice1','アイス剣',1,3,'blade','ice',1.5,'self',{d:'氷をまとう'}],['bbolt1','ボルト剣',1,3,'blade','bolt',1.5,'self',{d:'雷をまとう'}],
 ['bpoi','ポイズン剣',2,3,'blade','poison',1.4,'self',{d:'毒をまとう'}],['bdrain','ドレイン剣',3,10,'blade','dark',1.5,'self',{d:'与えたダメージの1/3を吸収'}],
 ['bfire2','ファイア剣Ⅱ',4,9,'blade','fire',2,'self',{d:'強い炎をまとう'}],['bice2','アイス剣Ⅱ',4,9,'blade','ice',2,'self',{d:'強い氷をまとう'}],['bbolt2','ボルト剣Ⅱ',4,9,'blade','bolt',2,'self',{d:'強い雷をまとう'}],
 ['bholy','ホーリー剣',5,14,'blade','holy',2.4,'self',{d:'聖なる光をまとう'}]]);
// 敵専用
sp('e',[
 ['bite','かみつき',0,0,'phys',0,1.5,'one',{fx:'slash'}],['pois_b','どくばり',0,0,'phys',0,1,'one',{st:['poison',.6],fx:'slash'}],['sand','すなけむり',0,0,'phys',0,.6,'one',{st:['blind',.6],fx:'wind'}],['webp','ねばる糸',0,0,'st',0,0,'one',{st:['slow',.8],fx:'debuff'}],['paral','しびれ爪',0,0,'phys',0,1.1,'one',{st:['para',.4],fx:'slash'}],
 ['smash','ぶちかまし',0,0,'phys',0,2,'one',{fx:'punch'}],['sweep','なぎはらい',0,0,'phys',0,.8,'all',{fx:'slash'}],['spore','ねむり花粉',0,0,'st',0,0,'all',{st:['sleep',.4],fx:'poison'}],['howl','遠吠え',0,0,'buff',0,0,'self',{st:['haste'],fx:'buff'}],
 ['gust','かまいたち',0,0,'dmg','wind',9,'all',{fx:'wind',nh:1}],['storm1','大竜巻',0,0,'dmg','wind',15,'all',{fx:'wind',nh:1}],['tidal','大津波',0,0,'dmg','water',34,'all',{fx:'water',nh:1}],['icebr','凍てつく息',0,0,'dmg','ice',19,'all',{fx:'ice',nh:1}],
 ['blaze','火炎放射',0,0,'dmg','fire',30,'all',{fx:'fire',nh:1}],['erupt','大噴火',0,0,'dmg','fire',50,'all',{fx:'fire',z:2,nh:1}],['rockf','落石',0,0,'phys','earth',1.4,'one',{fx:'quake'}],['tremor','地鳴り',0,0,'dmg','earth',40,'all',{fx:'quake',nh:1}],['ancient','古代の裁き',0,0,'dmg','holy',54,'all',{fx:'holy',nh:1}],
 ['dslash','暗黒剣',0,0,'phys','dark',1.7,'one',{fx:'dark'}],['dwave','暗黒波動',0,0,'dmg','dark',46,'all',{fx:'dark',nh:1}],['vslash','虚無斬り',0,0,'phys',0,1.1,'all',{fx:'slash'}],
 ['voidf','ヴォイドフレア',0,0,'dmg','dark',62,'all',{fx:'nova',nh:1}],['starf','星くずし',0,0,'dmg',0,78,'all',{fx:'meteor',nh:1}],['dispel','いてつく虚無',0,0,'dispel',0,0,'all',{fx:'dark'}],['ruin','終焉の律動',0,0,'dmg','dark',92,'all',{fx:'nova',nh:1}],['agony','苦悶の瘴気',0,0,'st',0,0,'all',{st:['poison',.6],fx:'poison'}],['dbreath','黒炎のブレス',0,0,'dmg','fire',72,'all',{fx:'fire',z:2,nh:1}],['charge','力をためている…',0,0,'wait',0,0,'self',{}]]);
const ELN={fire:'炎',ice:'氷',bolt:'雷',water:'水',wind:'風',earth:'地',holy:'聖',dark:'闇',poison:'毒'};
const STN={poison:'毒',blind:'暗闇',silence:'沈黙',sleep:'睡眠',para:'マヒ',stop:'停止',slow:'スロウ',haste:'ヘイスト',wall:'ウォール',veil:'ヴェール',regen:'リジェネ',image:'分身',guard:'防御'};
const BADST=['poison','blind','silence','sleep','para','stop','slow'];
// ===== アイテム =====
const IT={};
const it=(t,rows)=>rows.forEach(([id,n,v,pr,o])=>{IT[id]=Object.assign({id,t,n,v,pr},o);});
it('use',[['potion','ポーション',60,40,{e:'hp',d:'HPを60回復'}],['hipotion','ハイポーション',400,300,{e:'hp',d:'HPを400回復'}],['xpotion','エクスポーション',1500,1500,{e:'hp',d:'HPを1500回復'}],['ether','エーテル',50,900,{e:'mp',d:'MPを50回復'}],['elixir','エリクシル',9999,0,{e:'full',d:'HPとMPを全回復'}],['feather','不死鳥の羽',.25,300,{e:'raise',d:'戦闘不能を治す'}],
 ['antidote','毒消し草',0,20,{e:'cure',st:['poison'],d:'毒を治す'}],['drops','目薬',0,20,{e:'cure',st:['blind'],d:'暗闇を治す'}],['panacea','万能薬',0,400,{e:'cure',st:'all',d:'全ての状態異常を治す'}],['tent','テント',0,250,{e:'tent',fo:1,d:'全員全回復（フィールドか記録の陣で使用）'}],
 ['shuriken','手裏剣',70,250,{e:'none',thr:1,d:'「なげる」用。攻撃力70'}],['fuma','風魔手裏剣',150,1600,{e:'none',thr:1,d:'「なげる」用。攻撃力150'}]]);
const wt=(t,ns,at,pr,o)=>it(t,ns.map((n,i)=>[t+(i+1),n,at[i],pr[i],Object.assign({tier:i+1},o&&o(i))]));
wt('sword',['ブロードソード','ミスリルソード','フランベルク','クリスタルソード','聖剣ルミナス'],[11,22,37,54,78],[180,650,2400,7200,0],i=>i===2?{el:'fire',d:'炎をまとう剣'}:i===4?{el:'holy',d:'聖なる光の剣'}:{});
wt('knife',['ダガー','ミスリルナイフ','マインゴーシュ','アサシンダガー','オリハルコン'],[8,18,30,45,64],[120,480,1900,5800,0],i=>i===3?{ps:['para',.15],d:'たまにマヒさせる'}:{});
wt('staff',['樫の杖','癒やしの杖','パワースタッフ','ルーンスタッフ','賢者の杖'],[6,10,20,28,38],[100,500,1800,5400,0],i=>({mag:[1,2,3,5,9][i]}));
wt('rod',['木のロッド','氷のロッド','雷のロッド','大地のロッド','魔術師のロッド'],[5,9,15,22,30],[100,520,1900,5600,0],i=>({mag:[2,3,4,6,10][i],boost:[0,'ice','bolt','earth','all'][i],d:['','氷の威力アップ','雷の威力アップ','地の威力アップ','全属性の威力アップ'][i]}));
wt('spear',['スピア','ミスリルスピア','トライデント','ドラグーンランス','ホーリーランス'],[13,24,40,60,82],[220,700,2600,7800,0],i=>i===2?{el:'bolt',d:'雷をまとう槍'}:i===4?{el:'holy',d:'聖なる槍'}:{});
wt('katana',['虎徹','正宗写し','菊一文字','斬鉄剣','天叢雲'],[14,25,43,61,84],[240,800,2800,8000,0],()=>({cr:.15,d:'会心が出やすい'}));
wt('bow',['ショートボウ','ロングボウ','キラーボウ','風切りの弓','与一の弓'],[10,20,35,52,74],[190,600,2300,7000,0],i=>i===3?{el:'wind',d:'風の弓'}:{cr:.08});
wt('shield',['レザーシールド','ミスリルの盾','フレイムシールド','クリスタルの盾','イージスの盾'],[2,4,7,10,14],[90,400,1500,4200,0],i=>({ev:[8,12,16,20,28][i],...(i===2?{res:'fire',d:'炎を半減'}:{})}));
wt('heavy',['レザーアーマー','ミスリルアーマー','プレートメイル','クリスタルメイル','聖騎士の鎧'],[6,11,18,27,37],[150,700,2700,7600,0],i=>({md:[0,1,2,3,6][i]}));
wt('light',['旅人の服','くさりかたびら','武闘着','黒装束','ミラージュベスト'],[4,8,14,21,29],[80,480,2000,6000,0],i=>({md:[1,2,3,5,8][i],ev:[0,0,3,6,12][i]}));
wt('robe',['木綿のローブ','絹のローブ','ガイアギア','光のローブ','月光のローブ'],[3,7,12,18,26],[70,460,1900,5800,0],i=>({md:[2,5,9,14,20][i],mag:[0,1,2,3,6][i]}));
wt('hheavy',['アイアンヘルム','ミスリルヘルム','プレートヘルム','クリスタルヘルム','聖騎士の兜'],[2,5,8,12,17],[90,380,1300,3800,0],()=>({cls:'heavy'}));
wt('hlight',['バンダナ','羽根つき帽子','グリーンベレー','黒頭巾','疾風の兜'],[1,4,6,9,13],[50,300,1100,3200,0],i=>({cls:'light',md:i,...(i===4?{spd:4,d:'すばやさ+4'}:{})}));
wt('hrobe',['とんがり帽子','銀のサークレット','ターバン','金のかんざし','賢者の冠'],[1,3,5,7,11],[50,320,1200,3400,0],i=>({cls:'robe',md:[1,3,5,8,12][i],mag:[0,1,1,2,4][i]}));
it('acc',[['ring','守りの指輪',4,600,{d:'防御+4'}],['bangle','力の腕輪',1,1200,{str:5,d:'力+5'}],['boots','疾風の靴',1,2000,{spd:5,d:'すばやさ+5'}],['earring','魔石のピアス',1,1800,{mag:5,d:'魔力+5'}],['charm_p','護符',2,900,{im:['poison','blind','silence'],d:'毒・暗闇・沈黙を防ぐ'}],['ribbon','星のリボン',5,0,{im:'all',md:5,d:'全ての状態異常を防ぐ'}],['berserk','闘神の証',2,0,{str:8,spd:4,d:'力+8 すばやさ+4'}],['halo','賢者の証',2,0,{mag:10,d:'魔力+10'}]]);
const WPN=['sword','knife','staff','rod','spear','katana','bow'],HEADS=['hheavy','hlight','hrobe'],BODY=['heavy','light','robe'];
const slotOf=t=>WPN.includes(t)?'w':t==='shield'?'s':HEADS.includes(t)?'h':BODY.includes(t)?'b':t==='acc'?'a':null;
const ICN={use:0,sword:1,knife:1,katana:1,spear:2,staff:3,rod:3,bow:4,shield:5,heavy:6,light:6,robe:6,hheavy:7,hlight:7,hrobe:7,acc:8};
const _ic={};
const ICV=[k=>k.s('M3 1H5V2.8Q7.4 3.6 7.4 5.6T4 7.7T.6 5.6Q.6 3.6 3 2.8Z','#58b0f0',{ol:.45}).l('M2 5.2q.2 -1 1.2 -1.4','#ffffff',.5),k=>k.l('M1.2 6.8L2.4 5.6','#8a5c38',1.2).l('M2.6 5.4L7 1','#3c4660',1.9).l('M2.6 5.4L6.9 1.1','#dfe7f6',1.1).l('M1.6 4L4 6.4','#e0b048',.9),k=>k.l('M1 7L6 2','#9a6a40',.9).s('M7.6 .4L7 3.4L4.6 1Z','#d4dcec',{ol:.4}),k=>k.l('M1.2 7.2L5.4 3','#9a6a40',1).e(6,2.2,1.7,1.7,'#50c0f0',{ol:.4}),k=>k.l('M1.4 .8Q8.4 1 7 7','#6a4020',1.5).l('M1.4 .8Q8.4 1 7 7','#c88a50',.8).l('M1.4 .8L7 7','#f0f0ff',.35),k=>k.s('M4 .5L7.4 1.6Q7.4 6 4 7.7Q.6 6 .6 1.6Z','#5080dc',{ol:.45}).l('M4 1.8V6.2M2.2 3.4H5.8','#ffe08a',.7),k=>k.s('M2.4 .8Q4 2.2 5.6 .8L7.7 2.4L6.6 4L6.2 3.6V7.4H1.8V3.6L1.4 4L.3 2.4Z','#b8c4dc',{ol:.45}).l('M4 2.4V7','#7c88a8',.4),k=>k.s('M.8 6.4Q.4 1 4 .9Q7.6 1 7.2 6.4L5.4 6.8V4.4H2.6V6.8Z','#b8c4dc',{ol:.45}).l('M4 1.2V4','#7c88a8',.4),k=>k.l('M1.6 5a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0','#8a5a18',1.7).l('M1.6 5a2.4 2.4 0 1 0 4.8 0a2.4 2.4 0 1 0 -4.8 0','#f4cc58',.9).e(4,1.7,1.3,1.2,'#f05878',{ol:.35})];
function icon(i,x,y){if(!_ic[i])_ic[i]=obj(8,8,ICV[i]);spr(_ic[i],x-.5,y+1,{s:1.12});}
// 調合 [材料1,材料2,名前,効果]
const MIX=[['potion','antidote','活力の霧',{k:'heal',pow:60,tg:'allies',fx:'heal'}],['hipotion','antidote','生命の霧',{k:'healf',pow:600,tg:'allies',fx:'heal'}],['hipotion','ether','賢者の水',{k:'mpf',pow:60,tg:'allies',fx:'buff'}],['feather','hipotion','不死鳥の霧',{k:'raise',pow:1,tg:'allies',fx:'holy'}],['drops','panacea','守護の霧',{k:'buff',st:['wall','veil'],tg:'allies',fx:'buff'}],['shuriken','antidote','猛毒弾',{k:'dmg',el:'poison',pow:75,tg:'all',nh:1,fx:'poison'}],['ether','feather','竜の霊薬',{k:'buff',st:['haste','regen'],tg:'allies',fx:'buff'}],['xpotion','feather','星命の霊薬',{k:'healf',pow:9999,tg:'allies',fx:'holy'}]];
// ===== モンスター =====
// [名前,絵,色1,色2,lv,hp,atk,def,mdef,spd,exp,gold,abp,弱点,行動[[id,重み]],盗む,ドロップ,その他]
const MON={};
const mo=rows=>rows.forEach(([id,n,art,c1,c2,lv,hp,atk,def,md,spd,ex,g,abp,wk,acts,st,dr,o])=>{MON[id]=Object.assign({id,n,art,c1,c2,lv,hp,atk,def,md,spd,exp:ex,g,abp,wk:wk?wk.split(' '):[],acts,steal:st,drop:dr},o);});
mo([
['slime','ぷるりん','slime','#4a90e0','',1,20,8,0,0,18,8,8,1,'fire',[['atk',4]],'potion','potion'],
['bat','洞窟コウモリ','bat','#7a4a9a','#b060a0',2,24,9,0,0,30,10,9,1,'wind',[['atk',4],['vamp',1]],'potion','drops',{fly:1}],
['wolf','グレイウルフ','wolf','#8088a0','',2,32,11,1,0,28,14,12,1,'fire',[['atk',4],['bite',1]],'potion','potion'],
['goblin','ゴブリン','goblin','#6a9a40','#a04838',2,34,11,1,0,22,14,16,1,'',[['atk',4],['pain',1]],'potion','knife1'],
['wisp','さまよう風精','ghost','#60c0a0','#a0ffd0',4,46,10,2,4,28,24,18,1,'fire',[['atk',2],['gust',1]],'potion','feather',{fly:1}],
['plant','マンイーター','plant','#4a9a48','#e05880',4,62,13,2,1,18,28,22,1,'fire',[['atk',4],['pois_b',2]],'antidote','antidote'],
['eagle','ストームホーク','bird','#6a90c0','#e8e0c0',5,60,15,2,1,34,34,26,2,'bolt',[['atk',4],['gust',1]],'feather','potion',{fly:1}],
['skel','さまよう兵士','skel','#d8d0b8','#504878',9,150,24,5,2,24,85,55,2,'fire holy',[['atk',4],['sweep',1]],'potion','sword1',{und:1}],
['fish','サハギン','fish','#3a9a90','#e0a050',10,165,26,5,3,26,92,60,2,'bolt',[['atk',4],['aqua',1]],'hipotion','potion'],
['jelly','デスゼリー','jelly','#60a0e0','#e080c0',10,130,20,3,10,22,90,55,2,'bolt',[['atk',2],['paral',1],['bolt1',1]],'ether','antidote',{fly:1}],
['crab','アイアンクラブ','crab','#d05838','',11,200,28,14,2,20,110,75,2,'bolt',[['atk',4],['smash',1]],'hipotion','hipotion'],
['ghost','水底の亡霊','ghost','#5a70b8','#80d0ff',12,170,24,4,10,28,120,80,3,'fire holy',[['atk',2],['ice1',2],['vamp',1]],'ether','feather',{und:1,fly:1}],
['serp','シーサーペント','lizard','#3a80c0','#f0c060',13,260,31,7,5,28,170,110,3,'bolt',[['atk',3],['aqua',1]],'hipotion','spear2'],
['scorp','デザートスコーピオン','scorp','#c08040','',16,340,42,10,4,28,220,120,3,'ice',[['atk',3],['pois_b',2],['paral',1]],'antidote','hipotion'],
['cactus','サボテンダンサー','cactus','#5aa850','#f06090',16,280,36,8,6,40,300,260,5,'fire',[['atk',3],['needle',1]],'hipotion','shuriken'],
['worm','サンドワーム','worm','#c89a68','#8a5a3a',18,560,50,8,5,20,330,170,4,'water ice',[['atk',3],['sand',1],['smash',1]],'hipotion','tent'],
['salaman','ファイアリザード','lizard','#d85030','#ffc040',18,420,50,12,6,28,290,160,4,'ice water',[['atk',3],['fire2',1]],'hipotion','sword3'],
['bomb','ほのおの精','eye','#e06028','#ffb030',18,360,40,8,12,30,280,150,4,'ice water',[['atk',2],['fire2',2]],'ether','hipotion',{fly:1}],
['golem','マグマゴーレム','golem','#80483a','#ff9030',20,720,60,18,4,18,420,230,5,'ice water',[['atk',3],['smash',1],['magma',.5]],'hipotion','heavy3'],
['yeti','ホワイトファング','wolf','#c8d8f0','',22,620,66,12,8,34,420,220,5,'fire',[['atk',3],['howl',1],['icebr',1]],'hipotion','hipotion'],
['iceg','フロストウィッチ','mage','#6080d0','#a0e8ff',23,520,48,10,22,30,440,250,5,'fire',[['ice2',3],['atk',1],['slow',1]],'ether','ether'],
['griff','スノーグリフォン','bird','#a8b8d8','#f0d890',23,680,68,12,8,38,470,240,5,'bolt',[['atk',3],['storm1',1],['breeze',.7]],'feather','bow3',{fly:1}],
['armor','さまよう鎧','armor','#5a6a90','#a03040',24,800,74,24,6,24,520,300,6,'bolt',[['atk',4],['sweep',1],['aegis',.6]],'hipotion','heavy3'],
['stone','ルインゴーレム','golem','#8a8468','#60ffb0',25,1100,80,26,6,18,640,330,7,'water wind',[['atk',3],['rockf',1],['smash',1]],'xpotion','hipotion'],
['evileye','イビルアイ','eye','#7a5a9a','#60c040',25,700,56,12,20,32,580,310,6,'wind',[['atk',2],['gaze',1],['bolt2',2]],'ether','charm_p',{fly:1}],
['mimic','守護の石像','armor','#a09870','#40a080',26,1000,82,22,14,26,900,600,9,'water',[['atk',3],['quake',.7]],'xpotion','xpotion'],
['demon','レッサーデーモン','demon','#9a3a5a','#4a2050',28,1300,92,22,16,32,560,420,8,'holy ice',[['atk',3],['fire2',1],['drainm',1]],'xpotion','ether'],
['dknight','虚空の騎士','armor','#3a3058','#b040e0',29,1500,100,30,12,30,620,460,8,'holy',[['atk',3],['dslash',1],['sweep',1]],'xpotion','sword4'],
['vdragon','ヴォイドドラゴン','dragon','#5a48a0','#d060c0',30,2600,108,26,18,30,1050,800,12,'holy',[['atk',3],['dwave',1],['smash',1]],'elixir','xpotion'],
['lich','ネクロマンサー','mage','#502a70','#ff50a0',29,1200,70,16,30,32,640,480,8,'holy fire',[['bolt2',1],['ice2',1],['drainm',1],['agony',.6]],'ether','elixir',{und:1}],
['chimera','カオスビースト','wolf','#8a3a70','',29,1500,104,20,12,40,620,440,8,'ice',[['atk',3],['bite',1],['blaze',1]],'xpotion','feather'],
// ボス
['b_storm','嵐鳥ヴェズル','storm','#4a7ab8','#d8c060',7,820,19,3,3,30,260,300,8,'bolt',[['atk',4],['gust',2]],'feather','boots',{boss:1,ph:[{hp:.5,say:'ヴェズルは激しく羽ばたいた！',acts:[['atk',3],['gust',2],['charge>storm1',2]]}]}],
['b_serp','海竜リヴァイス','serpent','#3a78c8','#60e0d0',14,3600,36,9,8,30,1100,900,16,'bolt',[['atk',3],['aqua',1.4],['ice1',1]],'ether','spear3',{boss:1,ph:[{hp:.55,say:'海が渦を巻きはじめた！',acts:[['atk',3],['ice2',.8],['charge>tidal',1.6]]}]}],
['b_flame','炎魔イグニード','flame','#5a3a40','#c04828',20,8200,58,14,12,30,2800,2000,26,'ice water',[['atk',3],['fire2',1.2],['blaze',1.2]],'xpotion','bangle',{boss:1,abs:['fire'],ph:[{hp:.5,say:'イグニードの体が白熱する！',acts:[['atk',3],['smash',1],['blaze',1],['charge>erupt',1.5]]}]}],
['b_titan','守護巨神ガイアス','titan','#9a9070','#40d8a0',26,12000,75,24,14,28,5200,3500,36,'water wind',[['atk',3],['rockf',1],['tremor',1]],'xpotion','ribbon',{boss:1,abs:['earth'],ph:[{hp:.5,say:'ガイアスの眼が妖しく輝く！',acts:[['atk',3],['smash',1],['aegis',.5],['charge>ancient',1.4]]}]}],
['b_varga','黒騎士ヴァルガ','varga','#3c3c58','#7a2050',29,24000,102,28,18,38,7000,4000,40,'holy',[['atk',3],['dslash',1.5],['dwave',1]],'elixir','berserk',{boss:1,abs:['dark'],ph:[{hp:.6,say:'ヴァルガ「まだだ… まだ堕ちきれぬ！」',acts:[['atk',2],['dslash',2],['vslash',1.4],['dwave',1]]},{hp:.25,say:'ヴァルガ「止めてくれ… この私を…！」',acts:[['atk',2],['vslash',2],['charge>voidf',1.4]]}]}],
['b_neb1','虚無の王ネビュロス','nebula','#5a3a90','#a03080',32,32000,114,28,24,38,0,0,0,'holy',[['atk',2],['voidf',1],['bolt3',.6],['ice3',.6],['vslash',1]],'elixir','',{boss:1,abs:['dark'],ph:[{hp:.4,say:'ネビュロス「光など… 一瞬の瞬きにすぎぬ」',acts:[['atk',2],['voidf',1.4],['vslash',1.2],['dispel',.6],['nova',.6]]}]}],
['b_neb2','虚無神ネビュロス','nebula2','#6a2a80','#e05090',34,54000,124,30,28,42,0,0,0,'holy',[['atk',2],['starf',1.2],['voidf',1],['agony',.5],['fire3',.7]],'elixir','',{boss:1,abs:['dark'],ph:[{hp:.65,say:'虚無が鼓動している…',acts:[['atk',2],['starf',1],['dispel',.6],['nova',.8],['charge>ruin',1.3]]},{hp:.3,say:'「すべて… 無へ還れ」',acts:[['vslash',1.6],['starf',1.3],['voidf',1],['charge>ruin',1.6]]}]}],
['b_nid','黒竜ニーズヘッグ','dragon','#40386a','#a040d0',30,26000,112,28,22,40,12000,9999,60,'holy ice',[['atk',3],['dbreath',1.3],['smash',1]],'elixir','halo',{boss:1,abs:['fire','dark'],big:1.35,ph:[{hp:.5,say:'黒竜の咆哮が洞窟を揺るがす！',acts:[['atk',3],['sweep',1],['charge>dbreath',2],['nova',.5]]}]}],
]);
const BLUE=['pain','aqua','needle','vamp','breeze','aegis','magma','gaze'];
// 遭遇グループ
const ENC={
 w1:{bg:'plain',g:[['slime','slime'],['slime','wolf'],['goblin'],['goblin','slime'],['wolf','wolf']]},w1f:{bg:'forest',g:[['wolf','wolf'],['goblin','goblin'],['bat','bat','slime'],['plant']]},
 w1b:{bg:'plain',g:[['skel','skel'],['skel','goblin','goblin'],['eagle','eagle','eagle']]},
 sea:{bg:'sea',g:[['fish','fish'],['jelly','jelly'],['fish','jelly'],['serp']]},
 des:{bg:'desert',g:[['scorp','scorp'],['cactus'],['worm'],['scorp','cactus']]},
 sno:{bg:'snow',g:[['yeti','yeti'],['griff'],['iceg','yeti'],['griff','iceg']]},
 wind:{bg:'wind',g:[['bat','bat'],['wisp','bat'],['plant'],['eagle'],['goblin','goblin','bat'],['wisp','wisp']]},
 water:{bg:'water',g:[['fish','fish'],['jelly','jelly'],['crab'],['ghost','jelly'],['crab','fish'],['serp']]},
 fire:{bg:'fire',g:[['salaman','salaman'],['bomb','bomb'],['golem'],['bomb','salaman'],['bomb','bomb','bomb']]},
 earth:{bg:'earth',g:[['armor','armor'],['stone'],['evileye','evileye'],['armor','evileye'],['stone','evileye']]},
 void:{bg:'void',g:[['demon','demon'],['dknight','lich'],['vdragon'],['chimera','chimera'],['lich','demon'],['dknight','dknight']]},
 cave:{bg:'cave',g:[['demon','demon'],['chimera','chimera'],['vdragon'],['armor','armor','evileye']]},
};
// 店 [武具, 道具, 魔法, 宿代]
const T_=(n,...k)=>k.map(x=>x+n);
const ALLW=['sword','knife','staff','rod'],ALLA=['shield','heavy','light','robe','hheavy','hlight','hrobe'];
const SHOP={
 lune:{arms:[...T_(1,...ALLW),...T_(1,...ALLA)],item:['potion','antidote','drops','feather','tent'],magic:['heal1','anti','fire1','ice1','bolt1'],inn:10},
 port:{arms:[...T_(2,...ALLW),'spear1',...T_(2,...ALLA)],item:['potion','hipotion','antidote','drops','feather','tent','ring'],magic:['heal1','anti','wall','silence','fire1','ice1','bolt1','poison','sleep','slow','escape','sylph','salam','fenrir'],inn:40},
 sal:{arms:[...T_(3,...ALLW),'spear2','katana2','bow2',...T_(3,...ALLA)],item:['potion','hipotion','ether','antidote','feather','panacea','tent','shuriken','ring','bangle','charm_p'],magic:['heal2','raise1','fire2','ice2','bolt2','haste','stop','grav','slow2','salam','fenrir','raiju'],inn:120},
 norn:{arms:[...T_(4,...ALLW,'spear','katana','bow'),...T_(4,...ALLA)],item:['hipotion','xpotion','ether','feather','panacea','tent','shuriken','fuma','boots','earring','bangle','charm_p'],magic:['veil','purify','regen','drainm','quake','comet','haste2','heal3','raise2','saint','fire3','ice3','bolt3','nova','meteo'],inn:300},
};
// ===== 能力計算 =====
const expAt=l=>Math.floor(3*Math.pow(l-1,2.7)+9*(l-1));
function lookOf(id,job){const h=HERO[id],o=JOBS[job].o||{};return{hair:h.hair,skin:h.skin,eye:h.eye,style:h.style,c:h.c,t:h.t,p:h.p,b:h.b,hat:'none',...(o.c?{belly:0}:{}),...o};}
const sprOf=c=>charSprites(lookOf(c.id,c.job));
const faceOf=id=>{const c=G.ch&&G.ch[id];return charSprites(lookOf(id,c?c.job:'free')).face;};
const abLv=(c,job)=>{const j=c.jobs[job];return j?j.lv:0;};
const mastered=(c,job)=>JOBS[job].ab.length&&abLv(c,job)>=JOBS[job].ab.length;
function passives(c){const s=new Set(JOBS[c.job].inn);for(const a of c.free.slice(0,JOBS[c.job].slots||1))if(a&&ABI[a].k==='p')s.add(a);if(c.job==='free')for(const j in JOBS)if(mastered(c,j)){JOBS[j].inn.forEach(a=>s.add(a));JOBS[j].ab.forEach(([a])=>{if(ABI[a].k==='p'&&a!=='hp20'&&a!=='mp20')s.add(a);});}return s;}
function stats(c){const h=HERO[c.id],J=JOBS[c.job];let st=J.st.slice();if(c.job==='free')for(const j in JOBS)if(mastered(c,j))st=st.map((v,i)=>Math.max(v,JOBS[j].st[i]));
  const P=passives(c),r={P,str:h.str+st[0],spd:h.spd+st[1],vit:h.vit+st[2],mag:h.mag+st[3],atk:0,atk2:0,def:0,mdef:Math.floor(c.lv/4),eva:0,el:null,cr:.04,im:new Set(),res:new Set(),wt:null,wt2:null,ps:null,boost:null,tier:1};
  for(const s of['w','s','h','b','a']){const e=c.eq[s]&&IT[c.eq[s]];if(!e)continue;const W1=WPN.includes(e.t);if(W1){if(s==='w'){r.atk=e.v;r.wt=e.t;r.tier=e.tier;r.el=e.el||null;r.ps=e.ps;}else{r.atk2=e.v;r.wt2=e.t;}if(e.cr)r.cr+=e.cr;if(e.boost)r.boost=e.boost;}else r.def+=e.v;
    r.str+=e.str||0;r.spd+=e.spd||0;r.mag+=e.mag||0;r.mdef+=e.md||0;r.eva+=e.ev||0;if(e.im)(e.im==='all'?BADST:e.im).forEach(x=>r.im.add(x));if(e.res)r.res.add(e.res);}
  if(P.has('spd'))r.spd+=6;
  if(!r.wt){r.atk=P.has('fist')?Math.floor(c.lv*2.2+5):3;}
  if(P.has('twohand')&&r.wt&&!c.eq.s)r.atk=Math.floor(r.atk*1.6);
  r.mhp=Math.min(9999,Math.floor((30+9*c.lv+1.02*c.lv*c.lv)*(r.vit+32)/60*(P.has('hp20')?1.3:1)));r.mmp=Math.min(999,Math.floor((6+4*c.lv+.08*c.lv*c.lv)*(r.mag+32)/58*(P.has('mp20')?1.3:1)));return r;}
const canEq=(c,i,slot)=>{const e=IT[i];if(!e||e.t==='use')return false;const s=slotOf(e.t);if(s==='a')return !slot||slot==='a';const cls=e.cls||e.t;const ok=JOBS[c.job].eq.split(' ').includes(cls);if(!slot)return ok;if(slot===s)return ok;return slot==='s'&&s==='w'&&ok&&e.t!=='bow'&&passives(c).has('dual');};
function magicCmd(c,a){const A=ABI[a];if(!A.m)return null;const native=JOBS[c.job].cmd===a;if(A.m==='red')return{sc:['white','black'],lv:3};if(A.m==='blue')return{sc:['blue'],lv:9};return{sc:[A.m],lv:native?(A.m==='blade'?Math.max(1,G.prog>=6?5:c.lv>=22?4:3):5):A.lv};}
function spellsFor(c,a){const m=magicCmd(c,a);return Object.values(SP).filter(s=>m.sc.includes(s.sc)&&s.lv<=m.lv&&(s.sc==='blade'||G.spells.includes(s.id)));}
function cmdsOf(c){const J=JOBS[c.job],r=['fight'];if(J.cmd)r.push(J.cmd);for(const a of c.free.slice(0,J.slots||1))if(a&&ABI[a].k==='c'&&!r.includes(a))r.push(a);r.push('item');return r;}
function fixChar(c){// 装備制限とHP上限の整合
  for(const s of['w','s','h','b','a'])if(c.eq[s]&&!canEq(c,c.eq[s],s)){addItem(c.eq[s],1);c.eq[s]=null;}
  if(c.eq.w&&IT[c.eq.w].t==='bow'&&c.eq.s){addItem(c.eq.s,1);c.eq.s=null;}
  const s=stats(c);c.hp=Math.min(c.hp,s.mhp);c.mp=Math.min(c.mp,s.mmp);}
function bestEquip(c){for(const s of['w','s','h','b'])if(c.eq[s]){addItem(c.eq[s],1);c.eq[s]=null;}
  for(const s of['w','b','h','s']){if(s==='w'&&passives(c).has('fist')&&c.job==='monk')continue;if(s==='s'&&c.eq.w&&IT[c.eq.w].t==='bow')continue;let b=null,bv=-1;for(const i in G.items)if(G.items[i]>0&&canEq(c,i,s)){const e=IT[i],mg=['white','black','time','summon','red','blue'].includes(c.job);const v=slotOf(e.t)==='w'?e.v+(mg?(e.mag||0)*8:0):e.v+(e.md||0)*(mg?.8:.3)+(e.ev||0)*.2;if(v>bv){bv=v;b=i;}}if(b){addItem(b,-1);c.eq[s]=b;}}
  fixChar(c);}
function addItem(i,n=1){G.items[i]=Math.min(99,(G.items[i]||0)+n);if(G.items[i]<=0)delete G.items[i];}
const party=()=>G.party.map(i=>G.ch[i]);
function newChar(id,lv){const c={id,lv,exp:expAt(lv),job:'free',jobs:{},free:[null,null],eq:{w:null,s:null,h:null,b:null,a:null},back:false,hp:1,mp:1,learned:[]};return c;}
function joinChar(id,lv,eq){const c=newChar(id,lv);Object.assign(c.eq,eq);G.ch[id]=c;if(!G.party.includes(id))G.party.push(id);const s=stats(c);c.hp=s.mhp;c.mp=s.mmp;return c;}
function healAll(){for(const c of party()){const s=stats(c);c.hp=s.mhp;c.mp=s.mmp;}}
