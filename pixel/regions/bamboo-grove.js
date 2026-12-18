// 听竹林. The two gates share a connected cloud-step network with the river
// bank. Resource IDs are the original bamboo grove IDs, independent of route order.
(()=>{
  'use strict';
  const bounds={w:2880,h:1080},gate={x:1460,y:650},exit={x:2470,y:162};
  const {walks,slabs,run}=DongfuValley.terraces();
  run(0,960,[510,'bank'],[924,'rock'],[1270,'bridge'],[1700,'bank'],[2190,'rock'],[2500,'bridge'],[2880,'bank']);
  run(0,804,[385,'rock'],[620,'bridge'],[930,'bank']);
  run(1160,804,[1650,'rock']);
  run(1900,804,[2320,'bank'],[2540,'bridge'],[2880,'rock']);
  run(580,650,[978,'rock'],[1300,'bridge'],[1620,'jade'],[1890,'bridge'],[2270,'rock']);
  run(0,484,[430,'bank'],[802,'rock']);
  run(982,484,[1370,'rock']);
  run(1750,484,[2090,'rock'],[2330,'bridge'],[2630,'jade']);
  run(290,324,[632,'jade'],[870,'bridge'],[1180,'rock']);
  run(1430,324,[1780,'bank'],[2140,'rock']);
  run(2370,324,[2600,'bridge'],[2880,'bank']);
  run(155,162,[538,'bank'],[820,'rock']);
  run(1280,162,[1710,'rock'],[1990,'bridge'],[2300,'rock'],[2650,'jade']);
  const stairs=[
    [130,960,804],[870,960,804],[1230,960,804],[1570,960,804],[1960,960,804],[2720,960,804],
    [656,804,650],[1336,804,650],[2200,804,650],
    [750,650,484],[1260,650,484],[1810,650,484],[2100,650,484],
    [350,484,324],[720,484,324],[1040,484,324],[1970,484,324],[2555,484,324],
    [494,324,162],[780,324,162],[1510,324,162],[2050,324,162],[2408,324,162]
  ].map(([x,b,t])=>[[x,b],[x,t]]);
  const decks=[],spiritSites={};
  function bed(sourceIndex,y,x,end,type,level,centres,spirit){
    const walk=walks.findIndex(([[a,h],[b]])=>h===y&&x>=a&&end<=b);
    if(walk<0)throw Error('听竹林落点越界 '+sourceIndex);
    decks.push({walk,sourceIndex,x,y,w:end-x,types:type?[type]:null,level,centres,count:centres?.length||1});
    if(spirit)spiritSites[202000+sourceIndex]=[type==='sky'?'sky':'land',spirit];
  }
  bed(0,650,1428,1492);
  bed(201,650,940,1190,'ore',1,[975,1150],'mushroom');
  bed(202,650,1900,2170,'wood',1,[1940,2130]);
  bed(203,804,1280,1540,'herb',1,[1298,1420,1520]);
  bed(207,960,174,483,'ore',1,[208,322,450]);
  bed(208,804,220,588,'wood',1,[260,398,546]);
  bed(209,484,1000,1346,'herb',1,[1110,1194,1322]);
  bed(1,960,1290,1532,'ore',2,[1315,1408,1510]);
  bed(127,162,1310,1680,'ore',2,[1350,1450,1630]);
  bed(205,324,2450,2730,'ore',2,[2500,2680]);
  bed(3,162,162,652,'wood',2,[215,343,600]);
  bed(105,484,82,313,'wood',2,[115,282]);
  bed(204,324,1550,1890,'wood',2,[1600,1820]);
  bed(4,162,2150,2240,'herb',2,[2170]);
  bed(132,960,2070,2400,'herb',2,[2110,2350]);
  bed(206,804,2500,2840,'herb',2,[2590,2800]);
  bed(2,960,525,839,'land',1,null,'bamboo');
  bed(117,804,1930,2300,'land',1,null,'turtle');
  bed(84,324,550,930,'sky',1,null,'moth');
  bed(93,484,2100,2420,'sky',1,null,'ray');
  bed(210,324,1450,1750,'land',1,null,'turtle');

  // Both gates are named waypoints along their continuous walks.
  for(const p of [gate,exit])walks.find(line=>line[0][1]===p.y&&line[0][0]<p.x&&line.at(-1)[0]>p.x).splice(1,0,[p.x,p.y]);
  const props=[
    ['gate',gate.x,650,124],['trialGate',exit.x,exit.y,132],
    ['rock',634,650,134],['lamp',873,650,42],['tall',1370,650,111],['lamp',1398,650,43],
    ['lamp',1522,650,43],['rock',1570,650,93,true],['tall',2230,650,140],
    ['tall',43,804,154],['lamp',730,804,42],['rock',1622,804,85,true],
    ['tall',2284,804,134],['lamp',2528,804,49],['rock',2832,804,94,true],
    ['rock',58,960,159],['tall',502,960,125],['lamp',916,960,47],['lamp',1295,960,36],
    ['tall',1658,960,132,true],['rock',1905,960,82,true],['tall',2620,960,135],['lamp',2800,960,46],
    ['tall',38,484,142],['rock',540,484,108,true],['lamp',781,484,41],['tall',1010,484,115],
    ['rock',1872,484,130],['lamp',2050,484,40],['lamp',2376,484,47],['tall',2600,484,118],
    ['lamp',462,324,46],['tall',570,324,137],['rock',1140,324,99,true],['tall',1470,324,126],
    ['lamp',2102,324,40],['tall',2810,324,134,true],
    ['lamp',416,162,51],['rock',710,162,136],['tall',1694,162,154,true],['lamp',2014,162,40],
    ['tall',2340,162,145],['lamp',2580,162,43]
  ];
  const stone={rock:[16,155,1223,159,191],jade:[16,403,1223,225,459],
    bridge:[16,686,1223,231,747],bank:[16,980,1223,218,1051]};
  const trim={gate:[40,0,642,614,599],tall:[702,0,515,615,596],
    rock:[0,622,704,620,1207],lamp:[710,620,544,607,1208]};
  function backdrop(c,{x,y,w,h},dx,dy,layer,prop){
    c.save();
    // Leave the middle of the play area open. A pair of bamboo shoots frames each bank.
    c.globalAlpha=.17;
    const span=bounds.w-.28*dx;
    for(const [u,height] of [[.04,634],[.13,468],[.81,475],[.94,615]]){
      prop(['tall',x*.28+u*span,1110+.12*(y-dy),height,u>.5]);
    }
    c.globalAlpha=1;
    const fog=c.createLinearGradient(0,480,0,bounds.h);
    fog.addColorStop(0,'rgba(212,244,209,0)');
    fog.addColorStop(.7,'rgba(79,150,129,.23)');
    fog.addColorStop(1,'rgba(20,76,68,.83)');
    c.fillStyle=fog;c.fillRect(x,y,w,h);
    c.restore();
  }
  const scene=DongfuValley.scenery({dir:'grove',sky:'forest',ledges:'terraces',decor:'props',
    bounds,stone,trim,slabs,props,backdrop});
  const previous=DongfuRegionTerrain.wild2;
  // Replace stock paths while retaining any editor additions. A wholly
  // custom network has no stock walk to replace and stays untouched.
  window.upgradeBambooPaths=paths=>{
    if(!paths)return paths;
    const keys=lines=>new Set(lines.map(line=>JSON.stringify(line)));
    const lines=keys(paths.walks);
    const old=[previous,previous.previous].find(m=>m.walks.every(l=>lines.has(JSON.stringify(l))));
    if(!old)return paths;
    const merge=(saved,stock,fresh)=>{
      const known=keys([...stock,...fresh]);
      return [...fresh,...saved.filter(l=>!known.has(JSON.stringify(l)))];
    };
    return {walks:merge(paths.walks,old.walks,walks),stairs:merge(paths.stairs,old.stairs,stairs)};
  };
  window.DongfuRegionTerrain.wild2={
    name:'听竹林',bounds,walks,stairs,gate,exit,baseId:202000,grade:1,
    portal:{name:'听竹山门',width:114,height:106,rise:0,color:'#ddffb6'},
    spawns:decks.filter(d=>d.types).map(d=>({...d,type:d.types[0]})),
    decks,spiritSites,previous,...scene
  };
})();
