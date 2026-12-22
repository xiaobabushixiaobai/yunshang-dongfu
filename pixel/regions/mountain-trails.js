// Routes are authored on the same horizontal, side-view grid as 月铃涧.
// Every site has its own persistent id. The walking surface never comes from a sprite.
(()=>{
  'use strict';
  const bounds={w:2880,h:1080};
  function open({id,name,dir,baseId,grade,gate,exit,paths,steps,materials,patrols,props,trim,stone,description}){
    const {walks,slabs,run}=DongfuValley.terraces();
    for(const [left,y,...parts] of paths)run(left,y,...parts);
    const stairs=steps.map(([x,b,t])=>[[x,b],[x,t]]);
    const decks=[],spiritSites={};
    function site(sourceIndex,x,y,w,type,spirit){
      const walk=walks.findIndex(([[a,h],[b]])=>h===y&&x>=a&&x+w<=b);
      if(walk<0)throw Error(name+' 落点越界 '+sourceIndex);
      decks.push({sourceIndex,x,y,w,walk,level:grade,types:[type],count:1});
      if(spirit)spiritSites[baseId+sourceIndex]=[type,spirit];
    }
    materials.forEach(([x,y,type],i)=>site(i+1,x-35,y,70,type));
    patrols.forEach(([x,y,w,spirit],i)=>site(i+31,x,y,w,i<3?'land':'sky',spirit));
    for(const point of [gate,exit]){
      props.push([point===exit?'trialGate':'gate',point.x,point.y,132],['lamp',point.x-96,point.y,45],['lamp',point.x+96,point.y,46]);
    }
    const scene=DongfuValley.scenery({stairs,dir,sky:'sky',ledges:'ledges',decor:'props',bounds,
      stone,trim,slabs,props,backdrop(){}});
    DongfuRegionTerrain[id]={name,description,bounds,walks,stairs,gate,exit,baseId,grade,decks,spiritSites,
      portal:{name:name+' · 山门',width:114,height:106,rise:0,color:dir==='lava'?'#ffc580':'#daffff'},...scene};
  }
  // Star lake: two long, low piers. The open middle is a window onto the moon.
  open({
    id:'wildNight',dir:'night',grade:3,baseId:208000,name:'星眠渡',description:'月下长堤',
    gate:{x:1430,y:675},exit:{x:420,y:310},
    paths:[
      [0,962,[405,'bank'],[800,'bridge'],[1190,'rock'],[1700,'bank'],[2100,'bridge'],[2520,'rock'],[2880,'bank']],
      [155,818,[580,'rock'],[880,'bridge'],[1210,'bank']],[1690,818,[2130,'rock'],[2530,'bank']],
      [620,675,[995,'rock'],[1280,'bridge'],[1580,'jade'],[1920,'bridge'],[2300,'rock']],
      [0,500,[435,'bank'],[755,'bridge'],[990,'rock']],[1990,500,[2420,'bank'],[2740,'jade']],
      [165,310,[650,'jade'],[972,'bridge'],[1340,'rock']],[1580,310,[1920,'rock'],[2170,'bridge'],[2600,'bank']],
      [980,151,[1330,'bank'],[1690,'bridge'],[2020,'rock']]
    ],
    steps:[[245,962,818],[1135,962,818],[1850,962,818],[2430,962,818],[740,818,675],[1120,818,675],
      [1780,818,675],[2190,818,675],[670,675,500],[910,675,500],[2110,675,500],
      [296,500,310],[788,500,310],[2040,500,310],[2510,500,310],[1120,310,151],[1850,310,151]],
    materials:[[119,962,'ore'],[983,962,'wood'],[2333,962,'herb'],[400,818,'herb'],[2020,818,'wood'],
      [1168,675,'ore'],[1690,675,'herb'],[184,500,'wood'],[2354,500,'ore'],[1234,310,'herb'],
      [1702,310,'ore'],[2255,310,'wood'],[1262,151,'wood'],[1690,151,'herb']],
    patrols:[[825,818,260,'mushroom'],[1330,962,308,'bamboo'],[2080,500,332,'turtle'],[1870,675,282,'moth'],[660,310,266,'ray'],[170,500,216,'moth']],
    props:[['pine',802,675,134],['rock',2170,675,106],['lamp',960,675,44],['lamp',1914,675,48],['rock',216,818,85],
      ['pine',2408,818,116,true],['pine',570,310,137,true],['lamp',1088,310,47],['pine',2550,500,136],['rock',870,500,95],
      ['pine',2430,310,122,true],['rock',1890,151,100],['lamp',1390,151,49],['rock',392,962,121],['pine',2710,962,148,true]],
    trim:{gate:[11,15,610,583,588],pine:[629,55,619,545,591],rock:[11,688,592,541,1216],lamp:[680,652,528,575,1215]},
    stone:{rock:[34,112,1188,198,144],jade:[31,379,1192,245,406],bridge:[28,685,1199,207,721],bank:[21,962,1212,214,984]}
  });
  // Snow: climb the long western ridge via a central snowfield and two outlying spurs.
  open({
    id:'wildSnow',dir:'snow',grade:4,baseId:209000,name:'霜雪岭',description:'冰峰栈道',
    gate:{x:1100,y:734},exit:{x:2350,y:164},
    paths:[
      [0,962,[402,'bank'],[810,'rock'],[1230,'bank'],[1690,'rock'],[2050,'bank'],[2450,'bridge'],[2880,'rock']],
      [0,780,[352,'bank'],[692,'rock']],[788,734,[955,'rock'],[1245,'jade'],[1585,'bridge'],[1910,'bank']],
      [2060,796,[2440,'bank'],[2810,'rock']],
      [360,569,[740,'rock'],[1115,'bridge'],[1415,'bank']],[1660,580,[2010,'jade'],[2320,'bridge'],[2700,'rock']],
      [65,382,[510,'bank'],[800,'rock']],[1150,383,[1450,'rock'],[1810,'bridge'],[2160,'bank'],[2510,'rock']],
      [406,184,[760,'jade'],[1120,'bridge'],[1515,'bank']],[2020,164,[2180,'rock'],[2520,'jade'],[2850,'bank']]
    ],
    steps:[[155,962,780],[605,962,780],[890,962,734],[1450,962,734],[1800,962,734],[2200,962,796],[2690,962,796],
      [447,780,569],[835,734,569],[1260,734,569],[1750,734,580],[2280,796,580],[2620,796,580],
      [405,569,382],[694,569,382],[1320,569,383],[1840,580,383],[2440,580,383],
      [605,382,184],[1215,383,184],[2100,383,164],[2480,383,164]],
    materials:[[340,962,'ore'],[764,962,'herb'],[1932,962,'ore'],[2710,962,'wood'],[210,780,'wood'],
      [1400,734,'herb'],[1841,734,'wood'],[2443,796,'ore'],[605,569,'ore'],[2125,580,'herb'],
      [277,382,'wood'],[1924,383,'ore'],[1348,184,'herb'],[2643,164,'wood']],
    patrols:[[1495,734,245,'mushroom'],[995,962,338,'bamboo'],[790,569,330,'turtle'],[1302,383,380,'moth'],[2290,580,270,'ray'],[210,382,275,'moth']],
    props:[['pine',888,734,130],['rock',1790,734,98],['rock',288,780,88],['pine',2585,796,152,true],['pine',480,569,145],
      ['rock',1330,569,105],['lamp',1790,580,53],['pine',2510,580,140],['pine',175,382,135,true],['lamp',721,382,50],
      ['rock',1740,383,124],['pine',2370,383,145],['pine',650,184,139,true],['rock',2730,164,118],
      ['rock',153,962,108],['pine',1540,962,136,true],['rock',2450,962,105]],
    trim:{gate:[19,6,605,597,535],pine:[661,5,581,604,598],rock:[23,614,584,613,1210],lamp:[655,686,570,536,1207]},
    stone:{rock:[38,113,1180,198,147],jade:[28,376,1198,248,405],bridge:[26,682,1201,205,722],bank:[27,954,1200,216,988]}
  });
  // Caldera: high entry on the east rim. Descend into the basin or climb to the two summits.
  open({
    id:'wildLava',dir:'lava',grade:5,baseId:210000,name:'赤熔谷',description:'熔岩断崖',
    gate:{x:1680,y:558},exit:{x:400,y:783},
    paths:[
      [0,964,[480,'rock'],[826,'bridge'],[1170,'rock'],[1570,'bank'],[2030,'rock'],[2420,'bridge'],[2880,'bank']],
      [90,783,[246,'rock'],[556,'jade'],[940,'bank']],[1075,770,[1480,'bank'],[1810,'bridge'],[2180,'rock']],
      [2320,760,[2730,'bank']],
      [0,577,[433,'bank'],[732,'rock']],[831,558,[1210,'rock'],[1518,'bridge'],[1840,'jade'],[2180,'rock'],[2495,'bridge'],[2850,'bank']],
      [353,373,[735,'rock'],[1040,'bridge'],[1325,'bank']],[1935,374,[2320,'bank'],[2750,'rock']],
      [90,170,[506,'bank'],[837,'rock']],[1050,170,[1400,'jade'],[1790,'rock']],[2270,165,[2740,'bank']]
    ],
    steps:[[138,964,783],[842,964,783],[1212,964,770],[2070,964,770],[2630,964,760],
      [262,783,577],[634,783,577],[907,783,558],[1160,770,558],[1488,770,558],[2033,770,558],[2440,760,558],[2660,760,558],
      [462,577,373],[652,577,373],[1010,558,373],[1240,558,373],[2130,558,374],[2540,558,374],
      [393,373,170],[780,373,170],[1170,373,170],[2420,374,165],[2660,374,165]],
    materials:[[283,964,'ore'],[1172,964,'herb'],[1945,964,'wood'],[2680,964,'ore'],[695,783,'wood'],
      [1410,770,'ore'],[2440,760,'herb'],[183,577,'ore'],[1410,558,'herb'],[2137,558,'ore'],
      [874,373,'herb'],[2540,374,'wood'],[624,170,'ore'],[1633,170,'wood']],
    patrols:[[925,558,365,'mushroom'],[1690,770,306,'bamboo'],[1220,964,330,'turtle'],[2040,374,365,'moth'],[440,373,312,'ray'],[2350,760,282,'ray']],
    props:[['pine',1922,558,137,true],['rock',964,558,105],['lamp',1202,558,50],['rock',2675,558,99],['rock',244,577,110],
      ['pine',605,783,133],['rock',1170,770,100],['pine',2590,760,119],['lamp',836,783,53],['pine',551,373,131],
      ['rock',1228,373,97],['rock',2041,374,96],['pine',2624,374,130,true],['pine',206,170,129],
      ['rock',1160,170,109],['rock',2580,165,90],['rock',385,964,110],['pine',900,964,151],['rock',2789,964,119]],
    trim:{gate:[11,6,612,594,580],pine:[660,44,583,555,568],rock:[13,636,598,597,1201],lamp:[676,670,531,561,1203]},
    stone:{rock:[35,115,1188,196,151],jade:[28,376,1198,250,413],bridge:[23,687,1210,203,722],bank:[22,955,1213,222,989]}
  });
  // Trial chambers have separate walk meshes and combat nodes. They never appear as destinations.
  const trials=[
    ['wild2','grove','篁风台','啸风白虎'],['wildMoon','moon','听潮台','沧海麟君'],
    ['wildNight','night','星落台','望月九尾'],['wildSnow','snow','寒玉台','玄冰熊王'],
    ['wildLava','lava','焚天台','赤焰夔牛']
  ];
  trials.forEach(([parent,dir,name,boss],i)=>{
    const grade=i+1,baseId=220000+1000*grade,id='wildBoss'+grade;
    const scene=DongfuValley.trial(dir);
    DongfuRegionTerrain[parent].trial=id;
    DongfuRegionTerrain[id]={...scene,parent,name,boss,grade,baseId,
      portal:{name:'返回'+DongfuRegionTerrain[parent].name,width:114,height:106,rise:0,color:'#ffdf98'},
      decks:[{sourceIndex:1,x:560,y:923,w:890,walk:0,types:['land'],level:grade,count:1}],
      spiritSites:{[baseId+1]:['land','boss']}};
  });
})();
