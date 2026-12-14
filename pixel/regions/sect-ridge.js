// 天岚宗 · 五层云台。山门、问道广场和大殿同轴，两翼可独立上下。
window.DongfuSectRidge=previous=>{
  'use strict';
  const bounds={w:2560,h:1080};
  const {walks,slabs,run}=DongfuValley.terraces();
  run(0,966,[478,'bank'],[887,'rock'],[1070,'bridge'],[1490,'jade'],[1795,'bridge'],[2192,'rock'],[2560,'bank']);
  run(80,774,[510,'rock'],[764,'bridge'],[1110,'bank']);
  run(1230,774,[1530,'jade'],[1820,'bridge'],[2130,'bank']);
  run(2270,774,[2560,'rock']);
  run(0,582,[445,'bank'],[768,'bridge'],[1078,'jade'],[1460,'rock'],[1690,'bridge'],[2050,'jade'],[2240,'bridge'],[2560,'rock']);
  run(180,388,[466,'rock'],[800,'bank']);
  run(915,388,[1210,'bridge'],[1485,'jade'],[1710,'bridge']);
  run(1800,388,[2180,'rock'],[2485,'bank']);
  run(30,188,[342,'bank']);
  run(532,205,[910,'jade'],[1080,'bridge'],[1480,'jade'],[1640,'bridge'],[2000,'rock']);
  run(2238,184,[2512,'rock']);
  // Leave the hearth clear of the seasonal flower bed.
  slabs.find(p=>p.left===0&&p.y===582).flowerX=275;
  const stairs=[
    [184,966,774],[602,966,774],[1050,966,774],[1490,966,774],[1806,966,774],[2320,966,774],
    [272,774,582],[688,774,582],[1010,774,582],[1410,774,582],[2045,774,582],[2480,774,582],
    [194,582,388],[750,582,388],[1090,582,388],[1510,582,388],[1910,582,388],[2220,582,388],
    [302,388,188],[558,388,205],[990,388,205],[1600,388,205],[1848,388,205],[2268,388,184]
  ].map(([x,y,z])=>[[x,y],[x,z]]);
  const gate={x:1280,y:966};
  const passages=[
    {name:'山门云渡',from:{x:942,y:966,name:'山门西廊'},to:{x:1164,y:582,name:'问道广场'}},
    {name:'东峰云渡',from:{x:2466,y:184,name:'巡山高塔'},to:{x:2434,y:966,name:'御兽峰'}}
  ];
  // Rectangles include a transparent gutter. The fifth value is the sill.
  const trim={
    festoon:[30,37,488,278,310,2],flag:[608,8,124,321,326,2],rail:[1049,105,438,171,271,2],
    tea:[49,339,449,328,661,2],censer:[625,349,288,318,662,2],books:[1050,340,418,326,662,2],
    lotus:[46,697,426,294,985,2],lanternTree:[1039,676,447,330,998,2],
    hall:[3,6,505,314,314],gate:[518,14,505,304,312],office:[1027,70,506,249,312],
    arrays:[4,354,501,283,630],alchemy:[509,356,505,281,630],forge:[1028,376,500,260,630],
    repair:[3,690,493,286,968],seeds:[505,690,505,286,968],beasts:[1028,696,501,281,969],
    library:[32,9,459,329,331,1],tower:[638,2,264,336,331,1],house:[1030,76,499,260,328,1],
    arena:[11,392,496,249,632,1],arch:[508,346,509,309,647,1],incense:[1038,348,485,298,638,1],
    ...DongfuValley.courtTrees(1),lamp:[1154,678,256,328,999,1]
  };
  // The district order is shared with AutumnSect. NPC patrols stay on the same
  // platform as the door, even where a building is wider than its approach.
  const sites=[
    ['repair',1866,582,130],['gate',1280,966,151],['arch',1280,582,114],
    ['seeds',770,966,115],['garden',358,966,76],['house',625,388,108],
    ['lamp',228,774,57],['forge',2052,388,135],['garden',102,966,78],
    ['alchemy',380,582,143],['library',2020,774,140],['lamp',900,774,54],
    ['office',765,205,125],['arrays',1734,205,137],['tower',2376,184,162],
    ['arena',1602,774,116],['beasts',2060,966,136],['incense',884,582,114],
    ['arch',158,188,124],['hall',1280,205,197]
  ];
  const ornaments=[
    [1108,205],[1452,205],[620,205],[904,205],[1156,582],[1404,582],
    [1134,966],[1426,966],[1903,966],[2217,966],[2297,184],[2451,184],
    [1586,205],[1889,205],[1725,582],[2005,582]
  ];
  const props=new Map(),platforms=[],buildings=[];
  function site(index,name,x,y,h){
    const box=trim[name],w=box?h*box[2]/box[3]:128;
    const b=previous.buildings[index];
    buildings.push({...b,x:x-w/2,y:y-h,w,h});
    if(index<sites.length){
      const width=Math.min(278,Math.max(70,w*.95));
      platforms.push({...previous.platforms[index],x:x-width/2,y,w:width,h:16});
    }
    props.set(b.id,[name,x,y,h]);
  }
  sites.forEach((args,i)=>site(i,...args));
  ornaments.forEach(([x,y],i)=>site(i+sites.length,'lamp',x,y,45));
  const gardens=[
    ['pine',86,582,137],['plum',565,582,110],['pine',2462,582,120,true],
    ['pine',423,774,135,true],['plum',957,774,113],['pine',1350,774,95],['plum',2410,774,101],
    ['plum',414,388,115],['pine',1290,388,130,true],['plum',2334,388,141],
    ['plum',549,966,106],['pine',1548,966,116,true],['plum',2310,966,117],
    ['pine',238,188,113,true],['plum',1003,205,124],['plum',1530,205,113,true],
    ['pine',1920,205,120,true]
  ];
  // The market sits outside the entrance and on the two wings of the square.
  // Keep the centre of each door and every cloud step free.
  const streets=[
    ['rail',1125,966,35],['rail',1435,966,35],['festoon',994,966,69],['festoon',1635,966,83],
    ['tea',1741,966,76],['books',375,966,82],['lanternTree',250,966,58],['lanternTree',2201,966,64],
    ['tea',602,774,72],['lanternTree',788,774,52],['rail',326,774,42],['books',1818,774,77],
    ['festoon',1460,774,76],['rail',2355,774,38],['lanternTree',2527,774,47],
    ['books',672,582,70],['rail',1528,582,43],['festoon',1608,582,77],['tea',2151,582,84],
    ['lanternTree',220,582,56],['lanternTree',2271,582,63],
    ['rail',273,388,45],['festoon',1158,388,77],['festoon',1422,388,77],['rail',1901,388,44],
    ['lanternTree',762,388,53],['lanternTree',2220,388,52],
    ['rail',1085,205,46],['rail',1475,205,46],['lanternTree',582,205,53],
    ...[966,582,205].flatMap(y=>[-1,1].map(side=>['flag',1280+side*(y===205?177:129),y,y===205?114:96,side===1]))
  ];
  const offerings=[
    ['lotus',1179,966,34],['lotus',1381,966,34],['lotus',891,966,28],['lotus',1972,966,31],
    ['lotus',1203,582,30],['lotus',1357,582,30],['censer',807,582,46],
    ['censer',1172,205,59],['censer',1388,205,59],['lotus',659,205,32],['lotus',1828,205,32],
    ['lotus',1925,774,32],['lotus',542,388,29],['lotus',79,188,35]
  ];
  const stone={jade:[18,162,1218,146,191],bank:[18,447,1218,163,484],
    bridge:[20,705,1216,170,739],rock:[18,995,1219,170,1033]};
  // Keep edited facades in the normal editor pass and draw each stock site once.
  function decor(layout){
    const items=[...streets,...gardens];
    for(const b of layout||buildings){
      if(!DongfuSectIsland.baked(b))continue;
      const p=props.get(b.id);
      if(p)items.push(p);
    }
    items.push(...offerings);
    return items;
  }
  function backdrop(c,{x,y,w,h}){
    const mist=c.createLinearGradient(0,480,0,1080);
    mist.addColorStop(0,'rgba(99,146,189,0)');
    mist.addColorStop(1,'rgba(60,96,152,.31)');
    c.fillStyle=mist;c.fillRect(x,y,w,h);
  }
  const scene=DongfuValley.scenery({dir:'tianlan',distant:['festival'],sky:'peaks',ledges:'clouds',decor:'halls',
    depth:'courts',bounds,stone,trim,slabs,props:decor,backdrop});
  return {bounds,gate,passages,walks,stairs,cloudStairs:stairs,platforms,buildings,...scene};
};
