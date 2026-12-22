// 云上洞府 · 宅院和两翼分层。所有坐标均为 1920 × 1080 世界中的落脚点。
(() => {
  'use strict';
  const prior=DongfuHomeTerrain,version=12,bounds={w:1920,h:1080};
  // Restore the original terraces. The V74 island heights remain migration data only.
  const west=[141,337,550,771],east=[128,321,537,766];
  const gateY=966,gardenY=738,workY=506,houseY=267;
  function survey([w1,w2,w3,w4],[e1,e2,e3,e4],align=false){
    const {walks,slabs,run}=DongfuValley.terraces();
    run(0,gateY,[354,'bank'],[586,'bridge'],[750,'rock'],[1170,'jade'],[1352,'bank'],[1562,'bridge'],[1920,'rock']);
    run(18,w4,[246,'rock']);
    run(291,gardenY,[699,'bank'],[788,'short'],[1132,'jade'],[1246,'short'],[1640,'rock']);
    run(1690,e4,[1910,'bank']);
    run(27,w3,[273,'rock']);
    run(304,workY,[676,'rock'],[790,'short'],[1130,'jade'],[1254,'short'],[1632,'bank']);
    run(1692,e3,[1904,'bank']);
    run(45,w2,[447,'bank']);
    run(484,houseY,[748,'rock'],[1172,'bank'],[1460,'rock']);
    run(1516,e2,[1885,'rock']);
    run(214,w1,[582,'rock']);
    run(1340,e1,[1722,'bank']);
    const stairs=[
      [199,gateY,w4],[340,gateY,gardenY],[740,gateY,gardenY],[1190,gateY,gardenY],[1580,gateY,gardenY],[1746,gateY,e4],
      [156,w4,w3],[380,gardenY,workY],[771,gardenY,workY],[1156,gardenY,workY],[1572,gardenY,workY],[1712,e4,e3],
      [206,w3,w2],[422,workY,w2],[707,workY,houseY],[1220,workY,houseY],[1610,workY,e2],[1746,e3,e2],
      [307,w2,w1],[545,houseY,w1],[1394,houseY,e1],[1562,e2,e1]
    ].map(([x,y,top])=>[[x,y],[x,top]]);
    if(align)CourtCliffs.align(slabs,walks,stairs);
    const islets=new Map([[w4,71008],[e4,71011],[w3,71012],[e3,71047],[w1,71052],[e1,71054]]);
    const decks=slabs.map(({left,right,y},i)=>({
      id:islets.get(y)??(y===gateY&&left===750?1:81000+i),x:left,y,w:right-left,h:16,res:null
    }));
    return {walks,slabs,stairs,decks};
  }
  const {walks,slabs,stairs,decks}=survey(west,east,true);
  const centres=new Map([[71008,96],[71011,1827],[71012,105],[71047,1832],[71052,414],[71054,1496]]);
  const isletOffset=p=>Math.max(0,Math.min(1,(CourtCliffs.along(centres.get(p.id),p.y)-p.x-15)/(p.w-30)));
  const site=(x,y,w,h,u=.5)=>({x,y,rect:{x:x-w*u,y:y-h,w,h}});
  const sites={
    gate:site(960,gateY,382,176,.5213),farm:site(482,gardenY,300,144,.35),
    home:site(960,houseY,318,183),terrace:site(960,gardenY,236,135),
    alchemy:site(553,workY,198,115,.56),forge:site(1365,workY,198,122,.53),
    bagua:site(960,workY,219,130)
  };
  const previous={...survey([125,376,598,803],[164,290,469,682]),sites,version:10};
  const original={...survey(west,east),sites,version:11};
  const nurseryDoor={x:1415,y:gardenY},field={x:505,y:gardenY-51,w:165,h:51};
  const nurserySections=[{x:1286,y:663,w:90,h:75},{x:1340,y:622,w:150,h:116},{x:1490,y:660,w:84,h:78}];
  // Order is save data: -2001 onward, or -1001 onward for the first starter layout.
  const debris=[
    [518,houseY,'ore'],[765,houseY,'herb'],[585,houseY,'wood'],[1282,houseY,'herb'],[1362,houseY,'herb'],
    [470,workY,'herb'],[151,west[1],'wood'],[1201,workY,'ore'],[1488,workY,'herb'],[1812,east[1],'herb'],
    [265,west[1],'wood'],[649,gardenY,'herb'],[824,gardenY,'ore'],[1675,east[1],'wood'],[1286,gardenY,'herb'],
    [285,gateY,'ore'],[425,gateY,'herb'],[539,gateY,'wood'],[1330,gateY,'ore'],[1630,gateY,'herb']
  ];
  const legacy=[[285,gateY,'ore'],[539,gateY,'wood'],[1330,gateY,'ore'],[1648,gateY,'wood'],
    [151,west[1],'wood'],[824,gardenY,'ore'],[1792,east[1],'ore']];
  for(const rows of [debris,legacy])for(const item of rows)item[0]=CourtCliffs.along(item[0],item[1]);
  function upgradeRoutes(paths,old){
    if(!paths||!Array.isArray(paths.walks)||!Array.isArray(paths.stairs))return paths;
    // Versions 9–11 have the same route order. Keep additions, edits and
    // intentional deletions instead of replacing the entire route collection.
    if(old===original||old===previous){
      const remap=(lines,from,to)=>lines.map(line=>{
        const i=from.findIndex(stock=>JSON.stringify(stock)===JSON.stringify(line));
        return i<0?line:to[i];
      });
      return {...paths,walks:remap(paths.walks,old.walks,walks),stairs:remap(paths.stairs,old.stairs,stairs)};
    }
    const source=old?[old]:[previous,original,prior,...[7,6,5,4,3].map(v=>prior.previousFor(v))];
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
    bank:[17,140,1220,170,182],jade:[17,415,1220,184,458],
    short:[26,700,507,190,724],bridge:[17,700,1220,190,724],rock:[17,967,1220,196,1012]
  };
  // Use the existing ink pine, plum and lantern silhouettes for the courtyard.
  const trim={...DongfuValley.courtTrees(),lamp:[1154,678,256,328,999]};
  // The courtyard starts bare. Player placed decorations belong to the estate.
const props=[];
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
  function drawPlatform(c,slab,tiers,state){
    if(!slab.site||!state)return false;
    const tier=platformTier(slab.site,state.levels,state.altarLevel);
    CourtCliffs.terrace(c,tiers,slab,tier);
    return true;
  }
  const scene={slabs,drawPlatform,stone,trim};
  window.DongfuHomeTerrain={
    version,previous,previousFor:v=>v===10?previous:v>=9?original:v>=8?prior:prior.previousFor(v),upgradeRoutes,
    platformTier,bounds,sites,walks,stairs,cloudStairs:stairs,decks,isletResources:prior.isletResources,isletOffset,
    field,fieldBeds:[field],nurseryDoor,nurserySections,debris,legacy,...scene
  };
})();

// V105 web. A single horizontal surface per island row, vertical cloud paths only.
(()=>{
  'use strict';
  const original=DongfuHomeTerrain;
  const levels=new Map([[128,201],[321,361],[267,260],[506,490],[738,729],[966,974]]);
  const ground=(_,y)=>levels.get(y)??y;
  const lots={
    home:[737,ground(0,267)], terrace:[1117,ground(0,267)], nursery:[1694,ground(0,128)],
    alchemy:[411,ground(0,506)], forge:[1182,ground(0,506)],
    farm:[692,ground(0,738)], bagua:[1487,ground(0,738)], gate:[965,ground(0,966)]
  };
  // Widen the upper east ledge for the beast garden and its two landings.
  const walks=original.walks.map(line=>line.map(([x,y])=>[y===128&&x===1823?1899:x,ground(x,y)]));
  const ladders=new Map([[740,867],[1580,1682],[380,492],[771,958],[1156,1290],
    [1572,1639],[707,611],[1220,1332],[1660,1865]]);
  const stairs=original.stairs.map(line=>line.map(([x,y])=>[ladders.get(x)??x,ground(x,y)]));
  const decks=original.decks.map(d=>({...d,y:ground(d.x,d.y),w:d.y===128?1899-d.x:d.w}));
  const isletOffset=p=>p.id===71054?.09:original.isletOffset(original.decks.find(d=>d.id===p.id)??p);
  const sites={};
  for(const [key,s] of Object.entries(original.sites)){
    const [x,y]=lots[key],r=s.rect;
    sites[key]={x,y,rect:{...r,x:r.x+x-s.x,y:r.y+y-s.y}};
  }
  function move(r,to,from){
    const [x,y]=lots[to];return {...r,x:r.x+x-from.x,y:r.y+y-from.y};
  }
  const field=move(original.field,'farm',original.sites.farm);
  const nurseryDoor={x:lots.nursery[0],y:lots.nursery[1]};
  const nurserySections=original.nurserySections.map(r=>move(r,'nursery',original.nurseryDoor));
  const debris=rows=>rows.map(([x,y,t])=>[x,ground(x,y),t]);
  function upgradeRoutes(paths,old=original){
    if(!paths||!Array.isArray(paths.walks)||!Array.isArray(paths.stairs))return paths;
    if(old!==original)paths=original.upgradeRoutes(paths,old);
    const result={...paths};
    for(const [kind,lines] of Object.entries({walks,stairs})){
      const remap=new Map(original[kind].map((p,i)=>[JSON.stringify(p),lines[i]]));
      result[kind]=paths[kind].map(line=>remap.get(JSON.stringify(line))||line);
    }
    return result;
  }
  const slabs=[];
  for(const line of original.walks){
    const [[left,y],[right]]=line;
    const pieces={
      267:[[501,'rock'],[557,'short'],[902,'bank','home'],[958,'short'],[1275,'jade','terrace'],[1334,'short'],[right,'rock']],
      506:[[626,'rock','alchemy'],[708,'short'],[939,'bank'],[1006,'short'],[1370,'rock','forge'],[1445,'short'],[right,'bank']],
      738:[[422,'bank'],[489,'short'],[901,'rock','farm'],[977,'short'],[1189,'bank'],[1260,'short'],[right,'rock','bagua']],
      966:[[354,'bank'],[586,'bridge'],[750,'rock'],[1170,'jade','gate'],[1352,'bank'],[1562,'bridge'],[right,'rock']],
      128:[[1899,'bank','nursery']]
    }[y]||[[right,original.slabs.find(s=>s.y===y)?.kind||'rock']];
    let x=left;
    for(const [r,kind,site] of pieces){slabs.push({left:x,right:r,y:ground(x,y),kind,site});x=r;}
  }
  window.DongfuCourtSurface=ground;

  const scene=DongfuValley.scenery({dir:'courtyard',distant:['../tianlan/festival'],sky:'horizon',ledges:'banks',decor:'../tianlan/courts',
    depth:'tiers',drawPlatform:original.drawPlatform,bounds:original.bounds,stone:original.stone,trim:original.trim,slabs,props:[],backdrop(){}});
  window.DongfuHomeTerrain={...original,version:13,previous:original,
    previousFor:v=>v>=12?original:original.previousFor(v),upgradeRoutes,
    walks,stairs,cloudStairs:stairs,decks,sites,field,fieldBeds:[field],nurseryDoor,nurserySections,ground,
    debris:debris(original.debris),legacy:debris(original.legacy),
    isletOffset,...scene};
})();
