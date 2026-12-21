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
  const scene={};
  window.DongfuHomeTerrain={
    version,previous,previousFor:v=>v===10?previous:v>=9?original:v>=8?prior:prior.previousFor(v),upgradeRoutes,
    platformTier,bounds,sites,walks,stairs,cloudStairs:stairs,decks,isletResources:prior.isletResources,isletOffset,
    field,fieldBeds:[field],nurseryDoor,nurserySections,debris,legacy,...scene
  };
})();

// 秋境 · Detached scenery, building, actor and foreground passes share the
// 1920 by 1080 map. All measurements are in world units.
window.AutumnIsles=(()=>{
  'use strict';
  const source={"cliff0":[1,1,1212,396],"cliff1":[1216,1,1212,401],"cliff3":[2431,1,1212,399],"cliff2":[1,405,2152,703],"fog0":[2156,405,1631,264],"fog1":[1,1111,1629,262],"fog2":[1633,1111,1622,157],"straight":[3258,1111,190,227],"tier":[3451,1111,148,194],"fruit":[3602,1111,142,166],"sun":[1,1376,175,188],"red":[179,1376,223,198],"twin":[405,1376,159,210],"canes":[567,1376,265,253],"bamboo":[835,1376,265,226],"lamp":[1103,1376,58,80],"pillar":[1164,1376,72,98],"vase":[1239,1376,60,57],"wheat":[1302,1376,128,110],"rock":[1433,1376,129,82],"cranes":[1565,1376,130,112],"span":[1698,1376,176,66],"urn":[1877,1376,60,56],"flower":[1940,1376,85,47]};
  const atlas=new Image(),sky=new Image();
  let loading,ready=false;
  function prepare(){
    if(!loading){
      atlas.src='pixel/autumn/islands.webp';
      sky.src='pixel/autumn/dawn.png';
      loading=Promise.all([atlas.decode(),sky.decode()]).then(()=>{
        ready=true;window.dispatchEvent(new Event('dongfu-scenery-ready'));return true;
      },err=>{loading=null;console.error('秋境图集载入失败',err);return false;});
    }
    return loading;
  }
  function sprite(c,key,x,y,w,h,flip=false){
    const [sx,sy,sw,sh]=source[key];
    if(!flip){c.drawImage(atlas,sx,sy,sw,sh,x,y,w,h);return;}
    c.save();c.translate(x+w,y);c.scale(-1,1);
    c.drawImage(atlas,sx,sy,sw,sh,0,0,w,h);c.restore();
  }
  const within=(v,l,r,t,b)=>l<v.x+v.w+1&&r>v.x-1&&t<v.y+v.h+1&&b>v.y-1;
  function stand(c,key,x,y,w,h,flip){
    h=h||Math.round(w*source[key][3]/source[key][2]);
    sprite(c,key,Math.round(x-w/2),y-h+1,w,h,flip);
  }
  // Warm pixels in the lamp's window, with a soft falloff outside the casing.
  const glow=document.createElement('canvas');glow.width=glow.height=64;
  const gc=glow.getContext('2d'),g=gc.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#ffffe4');g.addColorStop(.16,'#ffedaab0');g.addColorStop(.44,'#ffa63560');
  g.addColorStop(1,'#ff761000');gc.fillStyle=g;gc.fillRect(0,0,64,64);
  function lamp(c,x,y,h,t,pillar){
    stand(c,pillar?'pillar':'lamp',x,y,Math.round(h*.72),h);
    const r=h*(.45+.04*Math.sin(x+t*3.7));
    c.save();c.globalCompositeOperation='lighter';c.globalAlpha*=.62+.16*Math.sin(x+t*3);
    c.drawImage(glow,x-r,y-h*(pillar?.54:.49)-r,r*2,r*2);c.restore();
  }
  function water(c,x,y,w,h,t){
    // Bent ribbons, broad azure shadow bands and broken whitewater.
    c.save();c.translate(x,y+1);
    const fades=(color,stop)=>{
      const g=c.createLinearGradient(0,0,0,h);
      g.addColorStop(0,color);g.addColorStop(stop,color);g.addColorStop(1,color+'00');return g;
    };
    const shine=fades('#edffff',.58);
    for(const [i,dx,color] of [[0,22,'#2d90d8'],[1,4,'#67d4fa'],[6,2,'#b6f5ff'],[11,10,'#56bcff'],[12,5,'#9ee9ff'],[18,2,'#d9ffff']]){
      c.fillStyle=fades(color,.52);c.fillRect(i,0,dx,h);
    }
    c.fillStyle=shine;
    for(const i of [0,3,5,7,12,13,16,21]){
      const pos=Math.floor((t*(62+i%3*17)+i*33+x)%(h+32))-32;
      c.fillRect(i,0,1,5+(i*5)%17);
      c.fillRect(i,Math.max(0,pos),1,Math.min(pos+30,30));
    }
    c.fillRect(-2,0,w+4,1);c.fillRect(1,1,w-2,1);
    c.fillStyle='#c5fbff';c.fillRect(2,2,w-4,1);
    c.restore();
  }
  function rail(c,a,b,y){
    if(b-a<32)return;
    const count=Math.max(1,Math.round((b-a)/68)),w=(b-a)/count;
    const [x,top,sw]=source.span;
    for(let i=0;i<count;i++){
      const left=Math.round(a+i*w),right=Math.round(a+(i+1)*w);
      c.drawImage(atlas,x+5,top,Math.floor(sw/2)-4,47,left,y-23,right-left+1,24);
    }
    c.drawImage(atlas,x+6,top,12,47,b-4,y-23,7,24);
  }
  function bridge(c,x,y,end){
    const count=Math.max(1,Math.round((end-x)/98));
    for(let i=0;i<count;i++){
      const a=Math.round(x+(end-x)*i/count),b=Math.round(x+(end-x)*(i+1)/count);
      sprite(c,'span',a-3,y-26,b-a+6,37);
    }
  }
  function create(lots){
    const A=lots.home[1],L=lots.alchemy[1],F=lots.farm[1],B=lots.nursery[1],G=lots.gate[1];
    const islands=[
      // left, right, lip, depth, rock variant, mirror, waterfall centre, drop
      [147,448,141,130,1,true,213,139],[1492,1899,B,138,2,false,1818,148],
      [18,344,337,141,0,false,102,150],[1583,1900,361,126,1,true,1640,135],
      [19,181,550,89,3,true],[1783,1902,537,77,2],
      [18,175,771,83,1],[1773,1910,766,101,0],
      [345,475,A,100,1,true],[516,1320,A,181,2,false,1040,188],[1399,1574,A,107,0],
      [199,621,L,161,3,true,285,173],[740,1350,L,167,1,false,837,180],[1490,1763,L,135,2,true],
      [196,393,F,109,1],[474,1128,F,163,0,true,1073,170],[1271,1757,F,171,3,false,1674,186],
      [0,354,G,150,0],[586,1352,G,183,3,false,667,137],[1562,1920,G,158,2,true]
    ];
    const bridges=[[475,A,516],[1320,A,1399],[621,L,740],[1350,L,1490],
      [393,F,474],[1128,F,1271],[354,G,586],[1352,G,1562]];
    const trees=[
      ['tier',211,141,78,105],['fruit',348,141,114,132],
      ['canes',1842,B,108,131],
      ['straight',142,337,156,180],['red',1763,361,153,132,true],
      ['bamboo',86,550,129,115],['sun',1845,537,92,98],
      ['twin',92,771,107,143],['tier',1832,766,104,128,true],
      ['sun',419,A,135,132],['straight',564,A,183,222],
      ['tier',848,A,144,193],['bamboo',1283,A,110,141],['straight',1454,A,108,119,true],
      ['fruit',546,L,113,128],['bamboo',778,L,120,149],
      ['red',959,L,182,150],['canes',1304,L,94,114],['tier',1542,L,117,148],
      ['straight',279,F,148,164,true],['bamboo',512,F,128,120,true],
      ['twin',1012,F,114,147],['sun',1316,F,159,153],['fruit',1674,F,112,128,true],
      ['straight',94,G,183,199],['canes',689,G,101,157],
      ['red',1270,G,217,185],['bamboo',1771,G,235,222,true]
    ];
    const props=[
      ['flower',255,141,39],['wheat',1824,B,34],['vase',283,337,29],['wheat',1640,361,38],
      ['flower',533,A,52],['urn',1273,A,30],['flower',1440,A,50],
      ['vase',554,L,31],['wheat',239,L,34],['flower',874,L,51],['urn',1042,L,30],
      ['rock',1521,L,96],['wheat',1604,L,51],['flower',1653,L,53],
      ['wheat',130,771,32],['flower',293,F,43],['vase',894,F,35],['flower',1015,F,56],
      ['flower',1328,F,40],['urn',1664,F,32],['urn',678,G,32],['cranes',212,G,112],['wheat',324,G,53],
      ['rock',45,G,114],['flower',1830,G,60],['wheat',1689,G,41],['rock',1908,G,112]
    ];
    const lamps=[
      [274,141,33],[411,141,42],[1516,B,38],[1875,B,43],[68,337,35],[223,337,46],[315,337,36],
      [1607,361,41],[1725,361,34],[1877,361,38],[41,550,36],[161,550,37],[1806,537,35],
      [47,771,36],[155,771,32],[1887,766,44],[375,A,40],[455,A,32],[1303,A,40],
      [1422,A,36],[1547,A,36],[271,L,42],[592,L,36],[765,L,42],[911,L,35],
      [1060,L,40],[1322,L,37],[1576,L,35],[1732,L,41],[218,F,35],[353,F,39],[499,F,38],
      [869,F,39],[1101,F,46],[1299,F,36],[1712,F,39],[627,G,49],[1234,G,45],[1650,G,36]
    ];
    const rails=[
      [149,439,141],[1500,1556,B],[1834,1891,B],[32,319,337],[1592,1888,361],[31,174,550],[1792,1892,537],
      [23,162,771],[1784,1895,766],[360,473,A],[1412,1557,A],
      [215,308,L],[523,612,L],[761,1058,L],[1302,1349,L],[1501,1746,L],
      [213,374,F],[869,1117,F],[1276,1349,F],[1634,1742,F],[233,345,G],[600,700,G],[1185,1323,G],[1576,1748,G]
    ];
    const openings=rails.flatMap(([start,end,y])=>{
      const gaps=lamps.filter(([x,b])=>y===b&&x>start-12&&x<end+12).sort((a,b)=>a[0]-b[0]);
      const parts=[];
      for(const [x,,h] of gaps){
        const r=Math.ceil(h*.33);parts.push([start,Math.min(end,x-r),y]);start=x+r;
      }
      parts.push([start,end,y]);return parts;
    });
    function paint(c,v,clock,season,state,paintSites){
      const t=(clock||0)/1000;
      if(!ready){void prepare();c.fillStyle='#b5c5ff';c.fillRect(0,0,1920,1080);return;}
      c.save();
      // Minify dense terrain only in distant views. Never interpolate enlarged pixels.
      const density=Math.abs(c.getTransform().a);
      c.imageSmoothingQuality='low';
      // Slow sky parallax. The full map shows the whole painted sky.
      const backdrop=state?.skyImage||sky;
      const parallax=Math.max(0,Math.min(.6,(1920-v.w)/1600));
      const dw=1920-(1920-v.w)*parallax,dh=1080-(1080-v.h)*parallax;
      c.imageSmoothingEnabled=dw*density<backdrop.naturalWidth;
      c.drawImage(backdrop,v.x*parallax,v.y*parallax,dw,dh);
      for(const [l,r,y,h,n,flip,stream,drop] of islands){
        const w=r-l;
        if(!within(v,l-w*.3,r+w*.3,y-3,y+Math.max(h*1.5,drop||0)))continue;
        c.imageSmoothingEnabled=(w+2)*density<source['cliff'+n][2];
        sprite(c,'cliff'+n,l-1,y,w+2,h,flip);
        if(stream)water(c,stream-11,y,22,Math.min(drop,h*1.09),t);
        const phase=t*.155+l*.043,delta=Math.round(Math.sin(phase)*w*.045);
        // Clouds cross the lower rock face. Keep the upper ledge and the
        // waterfall mouth clear. Two offset banks hide the hanging point.
        const low=y===G;
        c.imageSmoothingEnabled=w*1.45*density<source['fog'+(n%2)][2];
        sprite(c,'fog'+(n%2),l-w*.21+delta,y+h*(low?.34:.31),w*1.45,h*.75,flip);
        sprite(c,'fog2',l-w*.19-delta,y+h*(low?.42:.57),w*1.33,h*.56,!flip);
      }
      c.imageSmoothingEnabled=false;
      for(const [key,x,y,w,h,flip] of trees)if(within(v,x-w/2,x+w/2,y-h,y+2))stand(c,key,x,y,w,h,flip);
      if(paintSites)paintSites(c,state);
      for(const [key,x,y,w] of props)if(within(v,x-w,x+w,y-w*1.5,y+3))stand(c,key,x,y,w);
      for(const [x,y,h] of lamps)if(within(v,x-h,x+h,y-h,y+2))lamp(c,x,y,h,t,h>=41);
      c.restore();
    }
    function front(c,v){
      if(!ready)return;
      c.save();c.imageSmoothingEnabled=false;
      for(const [a,b,y] of openings)if(within(v,a,b,y-26,y+1))rail(c,a,b,y);
      for(const [l,y,r] of bridges)if(within(v,l-3,r+3,y-30,y+16))bridge(c,l,y,r);
      if(v.y+v.h>983){
        for(const [key,x,w,y] of [['rock',45,163,1095],['wheat',115,101,1083],['wheat',230,90,1088],
          ['rock',511,174,1116],['wheat',606,111,1098],['wheat',696,74,1103],
          ['rock',1275,163,1121],['wheat',1436,124,1111],['rock',1538,206,1122],['wheat',1732,123,1087],
          ['rock',1895,150,1107]])stand(c,key,x,y,w,undefined,x>1000);
        lamp(c,62,1090,118,0,true);lamp(c,1850,1090,113,0,true);
      }
      c.restore();
    }
    return {paint,front,prepare};
  }
  return {create};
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
  window.DongfuHomeTerrain={...original,version:13,previous:original,
    previousFor:v=>v>=12?original:original.previousFor(v),upgradeRoutes,
    walks,stairs,cloudStairs:stairs,decks,sites,field,fieldBeds:[field],nurseryDoor,nurserySections,ground,
    debris:debris(original.debris),legacy:debris(original.legacy),
    isletOffset,...AutumnIsles.create(lots)};
})();
