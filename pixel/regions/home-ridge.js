// 云上洞府 · 宅院和两翼分层。所有坐标均为 1920 × 1080 世界中的落脚点。
(() => {
  'use strict';
  const prior=DongfuHomeTerrain,version=9,bounds={w:1920,h:1080};
  const {walks,slabs,run}=DongfuValley.terraces();
  const gateY=966,gardenY=738,workY=506,houseY=267;
  // From the arrival court both short climbs lead directly to the gardens.
  run(0,gateY,[354,'bank'],[586,'bridge'],[750,'rock'],[1170,'jade'],[1352,'bank'],[1562,'bridge'],[1920,'rock']);
  run(18,771,[246,'rock']);
  run(291,gardenY,[699,'bank'],[788,'short'],[1132,'jade'],[1246,'short'],[1640,'rock']);
  run(1690,766,[1910,'bank']);
  run(27,550,[273,'rock']);
  run(304,workY,[676,'rock'],[790,'short'],[1130,'jade'],[1254,'short'],[1632,'bank']);
  run(1692,537,[1904,'bank']);
  run(45,337,[447,'bank']);
  run(484,houseY,[748,'rock'],[1172,'bank'],[1460,'rock']);
  run(1516,321,[1885,'rock']);
  run(214,141,[582,'rock']);
  run(1340,128,[1722,'bank']);
  const stairs=[
    [199,gateY,771],[340,gateY,gardenY],[740,gateY,gardenY],[1190,gateY,gardenY],[1580,gateY,gardenY],[1746,gateY,766],
    [156,771,550],[380,gardenY,workY],[771,gardenY,workY],[1156,gardenY,workY],[1572,gardenY,workY],[1712,766,537],
    [206,550,337],[422,workY,337],[707,workY,houseY],[1220,workY,houseY],[1610,workY,321],[1746,537,321],
    [307,337,141],[545,houseY,141],[1394,houseY,128],[1562,321,128]
  ].map(([x,y,top])=>[[x,y],[x,top]]);
  // Keep the six persistent gathering identifiers, including their respawn timers.
  const islets=new Map([[771,71008],[766,71011],[550,71012],[537,71047],[141,71052],[128,71054]]);
  const decks=slabs.map(({left,right,y},i)=>({
    id:islets.get(y)??(y===gateY&&left===750?1:81000+i),x:left,y,w:right-left,h:16,res:null
  }));
  const centres=new Map([[71008,96],[71011,1827],[71012,105],[71047,1832],[71052,414],[71054,1496]]);
  const isletOffset=p=>(centres.get(p.id)-p.x-15)/(p.w-30);
  const site=(x,y,w,h,u=.5)=>({x,y,rect:{x:x-w*u,y:y-h,w,h}});
  const sites={
    gate:site(960,gateY,382,176,.5213),farm:site(482,gardenY,300,144,.35),
    home:site(960,houseY,318,183),terrace:site(960,gardenY,236,135),
    alchemy:site(553,workY,198,115,.56),forge:site(1365,workY,198,122,.53),
    bagua:site(960,workY,219,130)
  };
  const nurseryDoor={x:1415,y:gardenY},field={x:505,y:gardenY-51,w:165,h:51};
  const nurserySections=[{x:1286,y:663,w:90,h:75},{x:1340,y:622,w:150,h:116},{x:1490,y:660,w:84,h:78}];
  // Order is save data: -2001 onward, or -1001 onward for the first starter layout.
  const debris=[
    [518,houseY,'ore'],[765,houseY,'herb'],[585,houseY,'wood'],[1282,houseY,'herb'],[1362,houseY,'herb'],
    [470,workY,'herb'],[151,337,'wood'],[1201,workY,'ore'],[1488,workY,'herb'],[1812,321,'herb'],
    [265,337,'wood'],[649,gardenY,'herb'],[824,gardenY,'ore'],[1675,321,'wood'],[1286,gardenY,'herb'],
    [285,gateY,'ore'],[425,gateY,'herb'],[539,gateY,'wood'],[1330,gateY,'ore'],[1630,gateY,'herb']
  ];
  const legacy=[[285,gateY,'ore'],[539,gateY,'wood'],[1330,gateY,'ore'],[1648,gateY,'wood'],
    [151,337,'wood'],[824,gardenY,'ore'],[1792,321,'ore']];
  function upgradeRoutes(paths,old){
    if(!paths||!Array.isArray(paths.walks)||!Array.isArray(paths.stairs))return paths;
    const source=old?[old]:[prior,...[7,6,5,4,3].map(v=>prior.previousFor(v))];
    let changed=false;
    const result={...paths};
    for(const kind of ['walks','stairs']){
      const known=new Set(source.flatMap(map=>map[kind]).map(line=>JSON.stringify(line)));
      const extra=paths[kind].filter(line=>!known.has(JSON.stringify(line)));
      if(extra.length===paths[kind].length)continue;
      result[kind]=(kind==='walks'?walks:stairs).concat(extra);
      changed=true;
    }
    return changed?result:paths;
  }
  const stone={
    bank:[17,140,1220,170,171],jade:[17,415,1220,184,452],
    short:[26,700,507,190,724],bridge:[17,700,1220,190,724],rock:[17,967,1220,196,997]
  };
  // Use the existing ink pine, plum and lantern silhouettes for the courtyard.
  const trim={...DongfuValley.courtTrees(),lamp:[1154,678,256,328,999]};
  const props=[
    ['pine',95,gateY,146,true],['plum',675,gateY,121],['plum',1244,gateY,108,true],['pine',1810,gateY,158],
    ['pine',119,337,118,true],['plum',1804,321,116],['plum',675,houseY,134],['pine',1342,houseY,136,true],
    ['pine',378,workY,115],['plum',1514,workY,114,true],
    ['plum',422,gardenY,93],['pine',1568,gardenY,102],
    ...[[259,gateY],[1691,gateY],[811,gardenY],[1109,gardenY],[676,workY],[1260,workY],
      [794,houseY],[1129,houseY]].map(([x,y])=>['lamp',x,y,45])
  ];
  // Visual tiers only. Walk, harvest, travel and building anchors retain their
  // original coordinates, including the ones stored in previous saves.
  const founded={...sites,nursery:nurseryDoor};
  for(const [role,p] of Object.entries(founded)){
    const slab=slabs.find(s=>s.y===p.y&&p.x>=s.left&&p.x<s.right);
    slab.site=role;
  }
  function platformTier(role,levels,altarLevel){
    // The gate belongs to the residence. Workshop repair lays stone, and the
    // two highest construction levels unlock jade and the gilt cap respectively.
    if(role==='gate'||role==='home')return levels.home-1;
    if(role==='farm')return levels.farm-1;
    const n=role==='terrace'?altarLevel:levels[role==='bagua'?'talismans':role];
    return [0,1,1,2,3][n]??0;
  }
  const ledges=[[68,161,98],[310,168,342],[554,182,587],[795,202,825]];
  function drawPlatform(c,slab,tiers,state){
    if(!slab.site||!state)return false;
    const tier=platformTier(slab.site,state.levels,state.altarLevel);
    const [top,height,foot]=ledges[tier],width=slab.right-slab.left+10;
    const k=width/1514;
    c.drawImage(tiers,11,top,1514,height,slab.left-5,slab.y+(top-foot)*k,width,height*k);
    return true;
  }
  const scene=DongfuValley.scenery({dir:'courtyard',distant:['../tianlan/festival'],sky:'horizon',ledges:'banks',decor:'../tianlan/courts',
    depth:'tiers',drawPlatform,bounds,stone,trim,slabs,props,backdrop(){}});
  window.DongfuHomeTerrain={
    version,previous:prior,previousFor:v=>v>=8?prior:prior.previousFor(v),upgradeRoutes,
    platformTier,bounds,sites,walks,stairs,cloudStairs:stairs,decks,isletResources:prior.isletResources,isletOffset,
    field,fieldBeds:[field],nurseryDoor,nurserySections,debris,legacy,...scene
  };
})();
