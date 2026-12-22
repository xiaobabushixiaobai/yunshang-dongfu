(() => {
  'use strict';
  const sect=window.AutumnSect;
  // Survey coordinates on the 960 x 540 proof. Every public position is a world pixel.
  const point=(x,y)=>({x:x*2,y:y*2});
  const line=s=>s.trim().split(/\s+/).map(pair=>pair.split(',').map(n=>Number(n)*2));
  const lanes={"gateStreet":"158,454 221,458 313,458 359,463 384,468 421,468 427,479 482,483 536,479 543,470 578,467 609,463 675,460 735,459 793,450","innerGate":"438,450 482,450 526,450","westGallery":"197,381 311,377 364,377","eastGallery":"603,377 685,377 756,380","square":"29,350 84,347 147,347 173,343 217,343 306,343 347,348 407,353 482,354 555,354 632,348 678,344 750,344 786,344 815,340 867,338 921,338 946,334","squareBack":"404,306 482,306 560,306","westHerbs":"46,328 82,327 117,327 146,327","herbTop":"43,305 69,302 99,302 120,303","forge":"62,278 76,271 91,251 140,251 186,253 247,253 289,254 334,257","arena":"299,241 338,243 373,248 421,250 447,250 482,251 526,250 563,249 602,246 641,241 668,240","alchemy":"612,256 652,254 707,254 764,253 820,252 860,251 887,251","westLanding":"363,288 397,288","eastLanding":"567,288 598,288","westTrail":"85,184 117,184","deerCourt":"64,157 86,156 143,154 206,151 245,151 287,150 310,147 327,130","summit":"311,129 348,127 389,128 437,126 483,126 529,126 576,128 615,128 654,130","hallApron":"379,183 421,184 483,184 549,184 586,182","eastCourt":"654,130 675,148 699,153 756,153 802,154 835,157","eastTrail":"843,182 865,180 877,176","retreat":"221,85 247,84 264,84 277,85","beacon":"856,143 878,142 908,143"};
  const paths=Object.fromEntries(Object.entries(lanes).map(([k,s])=>[k,line(s)]));
  const walks=Object.values(paths);
  const stairs=["482,483 482,450","196,381 206,364 219,343","756,380 766,363 778,344","30,350 37,339 46,328","147,347 149,337 146,327","46,328 38,319 43,305","146,327 143,314 120,303","69,302 67,287 76,271","482,354 482,306","306,343 335,329 366,313 404,306","632,348 610,332 590,316 560,306","482,306 482,251","404,306 397,288","363,288 351,270 334,257","334,257 322,246 299,241","560,306 567,288","598,288 603,274 612,256","612,256 629,244 641,241","94,184 81,171 72,157","287,150 297,138 311,129","675,148 665,136 654,130","483,184 483,126","310,147 307,127 294,108 277,85","865,180 853,169 835,157","835,157 843,150 856,143"].map(line);
  const gate=point(482,483);
  const passages=[
    {name:'西廊石道',from:{...point(194,456),name:'山门西廊'},to:{...point(213,380),name:'广场下廊'}},
    {name:'后山栈道',from:{...point(143,251),name:'天兵坊西廊'},to:{...point(102,184),name:'御兽峰山道'}}
  ];

  function height(lane,x) {
    const p=paths[lane];
    for(let i=1;i<p.length;i++){
      const [a,b]=[p[i-1],p[i]];
      if(x>=a[0] && x<=b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
    }
    return null;
  }
  // Index order matches AutumnSect district IDs, its fifteen NPC homes and their destinations.
  // [support lane, support left/right, painted building bounds at proof resolution].
  const sites=[["square",160,276,150.0,262.0,311.5,341.5],["gateStreet",404,560,346.0,340.0,618.5,455.5],["square",416,548,419.0,313.0,535.5,340.5],["square",649,709,635.0,290.0,696.5,342.5],["westHerbs",66,126,46.0,295.0,152.5,336.5],["summit",311.0,382,312.0,82.0,386.5,124.5],["gateStreet",717,777,733.0,405.0,750.5,433.5],["forge",126,246,142.0,170.0,291.5,253.0],["square",717,779,695.0,286.0,784.5,341.5],["alchemy",714,814,663.0,165.0,853.5,251.5],["summit",583,647,576.0,86.0,651.5,125.5],["gateStreet",196,258,219.0,406.0,233.5,433.5],["square",825,909,783.0,257.0,953.5,337.5],["eastCourt",710,802,702.0,36.0,806.5,147.5],["beacon",858,900,862.0,98.0,896.5,141.5],["arena",404,490,408.0,162.0,481.5,249.5],["deerCourt",171,267,138.0,89.0,283.5,150.5],["alchemy",838,878,838.0,205.0,885.5,249.5],["retreat",237,277.0,231.0,22.0,286.5,83.5],["summit",409,557,354.0,4.0,606.5,126.5]];

  const byId=(records,id)=>records.find(obj=>obj.id===id);
  const platforms=sites.map(([lane,l,r],i)=>{
    const x=(l+r),old=byId(sect.platforms,13901+i);
    return {...old,x:l*2,y:height(lane,x),w:(r-l)*2,h:16};
  });
  const buildings=sites.map(([, , ,l,t,r,b],i)=>{
    const old=byId(sect.buildings,13901+i);
    return {...old,...point(l,t),w:(r-l)*2,h:(b-t)*2,flip:false,link:13901+i};
  });
  const ornaments=[[792,200,57,53],[1084,200,57,53],[728,614,37,93],[1160,614,37,93],[790,400,29,89],[1116,400,29,89],[758,858,73,69],[1102,858,73,69],[1206,828,29,45],[698,828,29,45],[850,242,25,65],[1060,242,25,65],[232,406,77,101],[362,832,29,49],[1538,832,29,49],[994,370,113,125]];
  for(const [i,old] of sect.decorations.entries()){
    const [x,y,w,h]=ornaments[i];
    buildings.push({...old,x,y,w,h,link:null});
  }
  const baseline=new Map(buildings.map(b=>[b.id,b]));
  const same=(a,b)=>Math.abs(a-b)<.05;
  function baked(b){
    const n=baseline.get(b?.id);
    return !!n&&b.key===n.key&&['x','y','w','h'].every(k=>same(b[k],n[k]))&&
      !!b.flip===n.flip&&(b.alpha??1)===1;
  }
  function stockSupport(p){const n=byId(platforms,p.id);return !!n&&['x','y','w','h'].every(k=>same(p[k],n[k]));}
  function pose(person,layout,time){
    const result=sect.pose(person,layout,time);
    if(!result || result.flying)return result;
    const support=layout.find(p=>(p.id===person.home||p.id===person.destination)&&
      result.x>=p.x && result.x<=p.x+p.w && same(result.y,p.y));
    if(support&&stockSupport(support))result.y=height(sites[support.id-13901][0],result.x)??result.y;
    return result;
  }
  const bound=(v,l,r)=>Math.max(l,Math.min(r,v));
  // Compact collision and art baselines from the original seven-realm illustration.
  // Editor overrides are transferred by their offset from the previous stock item.
  const previousGeometry=values=>{
    const result=[];
    for(let i=0;i<values.length;i+=5){
      const [id,x,y,w,h]=values.slice(i,i+5);
      result.push({id,x,y,w,h});
    }
    return result;
  };
  const originalPlatforms=previousGeometry([
    13901,336,688.3861386138614,282,16,
    13902,724,957.8823529411765,378,16,
    13903,768,693.7254901960785,378,16,
    13904,1308,692,240,16,
    13905,120,639.1694915254237,186,16,
    13906,644,255.0204081632653,140,16,
    13907,1250,916.9430894308944,232,16,
    13908,292,506.16923076923075,286,16,
    13909,1310,646,230,16,
    13910,1374,507.23333333333335,234,16,
    13911,1142,255.7872340425532,134,16,
    13912,472,917.2715231788079,200,16,
    13913,1606,682,248,16,
    13914,1430,308.34615384615387,174,16,
    13915,1712,286.2083333333333,106,16,
    13916,888,494,220,16,
    13917,288,304.3673469387755,256,16,
    13918,1628,504.6862745098039,138,16,
    13919,490,164,68,16,
    13920,852,250,218,16
  ]);
  const originalBuildings=previousGeometry([
    13901,316,552,318,136,
    13902,704,694,512,250,
    13903,650,600,622,96,
    13904,1280,606,304,88,
    13905,92,584,232,66,
    13906,646,188,150,68,
    13907,1224,850,290,68,
    13908,230,360,364,150,
    13909,1294,574,266,74,
    13910,1334,356,296,154,
    13911,1114,176,174,82,
    13912,452,858,230,60,
    13913,1574,526,294,156,
    13914,1408,92,226,218,
    13915,1698,216,126,74,
    13916,752,376,424,124,
    13917,214,184,364,122,
    13918,1618,396,152,110,
    13919,486,62,86,104,
    13920,756,18,404,236,
    14201,800,213.2,24,40,
    14202,1098,213.2,24,40,
    14203,740,653.2,24,40,
    14204,1168,653.2,24,40,
    14205,814,461.2,24,40,
    14206,1100,461.2,24,40,
    14207,816,905.2,24,40,
    14208,1080,905.2,24,40,
    14209,258,271.2,24,40,
    14210,552,269.2,24,40,
    14211,480,129.2,24,40,
    14212,548,131.2,24,40,
    14213,260,467.2,24,40,
    14214,552,473.2,24,40,
    14215,1360,469.2,24,40,
    14216,1724,469.2,24,40
  ]).map(rect=>({...baseline.get(rect.id),...rect}));
  const prior161Platforms=previousGeometry([13901,350,698.4897959183673,272,16,13902,762,976,420,16,13903,780,712,384,16,13904,1320,702,252,16,13905,96,638,200,16,13906,646,262.8,152,16,13907,1264,928.2467532467532,230,16,13908,282,516.1549295774648,278,16,13909,1338,642,216,16,13910,1414,518,226,16,13911,1148,262.40816326530614,140,16,13912,458,926,206,16,13913,1626,696,240,16,13914,1436,310,192,16,13915,1740,290,86,16,13916,854,506.8,260,16,13917,298,304,244,16,13918,1650,517.25,112,16,13919,452,170,88,16,13920,870,260.0483870967742,218,16]);
  const prior161Buildings=previousGeometry([13901,316,532,322,168,13902,706,702,526,274,13903,636,612,684,104,13904,1304,606,294,96,13905,82,580,234,70,13906,630,188,172,76,13907,1240,838,278,90,13908,230,360,356,158,13909,1312,602,262,48,13910,1354,340,414,178,13911,1130,182,186,82,13912,428,840,260,86,13913,1576,538,330,156,13914,1424,74,220,238,13915,1730,208,112,82,13916,754,334,442,176,13917,314,190,264,118,13918,1612,388,158,130,13919,444,46,130,126,13920,724,12,508,252,14201,848,225.2,24,40,14202,1090,227.2,24,40,14203,758,677.2,24,40,14204,1170,677.2,24,40,14205,796,473.2,24,40,14206,1132,473.2,24,40,14207,850,937.2,24,40,14208,1074,937.2,24,40,14209,284,269.2,24,40,14210,524,271.2,24,40,14211,440,135.2,24,40,14212,530,137.2,24,40,14213,274,477.2,24,40,14214,544,483.2,24,40,14215,1372,483.2,24,40,14216,1714,483.2,24,40]).map(b=>({...baseline.get(b.id),...b}));
  function migrate(data){
    if(!data||data.sectIslandVersion>=3)return data;
    const scene=data.sectScene;
    if(!scene){
      const player=data.player?.area==='sect'
        ? {...data.player,x:gate.x-14,y:gate.y-44,onGround:true,sword:false} : data.player;
      return {...data,player,sectIslandVersion:3,sectScene:structuredClone({platforms,buildings,nodes:[]})};
    }
    // Some newly created geometry may be loaded through a configuration written without the new flag.
    if(scene.platforms?.length&&scene.platforms.every(stockSupport))return {...data,sectIslandVersion:3};
    const oldPs=scene.platforms||sect.platforms;
    function nearestSet(a,b){
      const loss=list=>oldPs.reduce((sum,p)=>{
        const q=byId(list,p.id);return sum+(q?Math.abs(q.x-p.x)+Math.abs(q.y-p.y):0);
      },0);
      return loss(b)<loss(a)?b:a;
    }
    const oldBase=data.sectIslandVersion===2?prior161Platforms:data.sectIslandVersion===1?originalPlatforms:nearestSet(originalPlatforms,nearestSet(sect.platforms,sect.previousPlatforms));
    const verticalScale=oldBase===originalPlatforms||oldBase===prior161Platforms?1:.60;
    function nearest(x,y,linked) {
      const anchor=byId(oldBase,linked);
      if(anchor)return anchor;
      const dist=p=>Math.hypot(Math.max(p.x-x,x-(p.x+p.w),0),y-p.y)+
        Math.abs(x-p.x-p.w/2)*.0001;
      return oldBase.reduce((a,b)=>dist(a)<=dist(b)?a:b);
    }
    function transfer(x,y,linked){
      const p=nearest(x,y,linked),n=byId(platforms,p.id);
      return {x:bound(n.x+(x-p.x)*n.w/p.w,0,1920),y:bound(n.y+(y-p.y)*verticalScale,0,1080)};
    }
    const migratedPlatforms=oldPs.map(p=>{
      const ref=byId(oldBase,p.id),n=byId(platforms,p.id);
      if(ref&&n)return {...p,x:n.x+(p.x-ref.x)*n.w/ref.w,y:n.y+(p.y-ref.y)*verticalScale,
        w:n.w*p.w/ref.w,h:n.h*p.h/ref.h};
      const pos=transfer(p.x+p.w/2,p.y);return {...p,x:bound(pos.x-p.w/2,0,Math.max(0,1920-p.w)),y:pos.y};
    });
    function migrateBuilding(b) {
      const n=baseline.get(b.id);
      const candidates=(oldBase===prior161Platforms?[prior161Buildings]:[originalBuildings,sect.buildings,sect.decorations,sect.fullBuildings,sect.previousSectBuildings,sect.previousBuildings,sect.legacy])
        .map(list=>byId(list,b.id)).filter(a=>a&&a.key===b.key);
      if(n&&candidates.length){
        const distance=a=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)+Math.abs(a.w-b.w)+Math.abs(a.h-b.h);
        const a=candidates.reduce((a,c)=>distance(a)<=distance(c)?a:c);
        return {...n,...b,x:n.x+(b.x-a.x)*n.w/a.w,y:n.y+(b.y-a.y)*n.h/a.h,
          w:n.w*b.w/a.w,h:n.h*b.h/a.h,flip:!!b.flip!==!!a.flip?!n.flip:n.flip,alpha:b.alpha??1,
          link:b.link??n.link};
      }
      const p=byId(oldPs,b.link),newP=byId(migratedPlatforms,b.link);
      const foot=b.y+b.h*sect.deck,cx=b.x+b.w/2;
      const anchor=p&&newP?{x:newP.x+(cx-p.x)*newP.w/p.w,y:newP.y+foot-p.y}:transfer(cx,foot);
      return {...b,x:bound(anchor.x-b.w/2,0,Math.max(0,1920-b.w)),y:bound(anchor.y-b.h*sect.deck,0,Math.max(0,1080-b.h))};
    }
    const migratedBuildings=(scene.buildings||[...sect.buildings,...sect.decorations]).map(migrateBuilding);
    let player=data.player;
    if(player?.area==='sect'){
      const x=player.x+14,feet=player.y+44;
      const p=oldPs.find(p=>Math.abs(feet-p.y)<5&&x>=p.x&&x<=p.x+p.w);
      const n=p&&byId(migratedPlatforms,p.id);
      const atOldGate=(oldBase===originalPlatforms&&Math.abs(x-960)<5&&Math.abs(feet-958)<5)||
        (p?.id===13902&&Math.abs(x-p.x-p.w/2)<5);
      const at=n?{x:n.x+(x-p.x)*n.w/p.w,y:n.y}:transfer(x,feet);
      if(n&&stockSupport(n))at.y=height(sites[n.id-13901][0],at.x)??at.y;
      if(!n&&(oldBase===originalPlatforms||oldBase===prior161Platforms)){
        at.x=x;at.y=feet;
        if(player.onGround && !player.sword){
          const surface=window.DongfuFootpaths?.closest('sect',x,feet,80);
          if(surface!=null)at.y=surface;
        }
      }
      const pos=atOldGate?gate:at;
      player={...player,x:bound(pos.x-14,0,1892),y:bound(pos.y-44,0,1036)};
    }
    return {...data,sectIslandVersion:3,sectScene:{...scene,platforms:migratedPlatforms,buildings:migratedBuildings},player};
  }
  window.DongfuSectIsland=Object.freeze({walks,stairs,gate,passages,platforms,buildings,baked,stockSupport,pose,migrate});
})();

(() => {
  'use strict';
  const sect=window.AutumnSect, previousLayout=window.DongfuSectIsland;
  // Survey coordinates on the 960 x 540 proof. Every public position is a world pixel.
  const point=(x,y)=>({x:x*2,y:y*2});
  const line=s=>s.trim().split(/\s+/).map(pair=>pair.split(',').map(n=>Number(n)*2));
  const lanes={"gateStreet": "344,433 411,431 480,431 554,431 609,436", "gateFoot": "429,456 480,456 534,456", "office": "367,322 438,323 481,323 552,321 610,319", "herbs": "116,352 170,358 231,368 299,366", "beasts": "633,346 695,355 756,356 850,354", "west": "121,240 224,244 288,239 321,230 348,221 371,230 406,224", "square": "406,224 442,224 482,223 551,224 596,227", "east": "596,227 629,221 657,231 703,244 755,245 843,248 881,248", "alchemy": "186,161 229,162 280,161 314,164 348,154", "forge": "611,151 646,161 715,163 773,164", "summit": "348,154 377,128 414,129 480,129 549,129 585,129 611,151", "hall": "445,104 480,103 517,104"};
  const paths=Object.fromEntries(Object.entries(lanes).map(([k,s])=>[k,line(s)]));
  const walks=Object.values(paths);
  const stairs=["480,456 480,431", "480,431 480,322", "480,322 480,223", "480,223 480,129", "480,129 480,103", "299,366 283,338 316,316 335,306 367,322", "610,319 640,305 680,307 706,279 727,245", "224,244 229,258 272,281 335,306", "321,230 340,199 313,164", "657,231 642,194 651,161", "706,279 683,314 660,346"].map(line);
  const gate=point(480,431);
  const passages=[
    {name:'山门石道',from:{...point(463,431),name:'山门西廊'},to:{...point(458,322),name:'杂物厅前'}},
    {name:'后山栈道',from:{...point(722,244),name:'天工坊'},to:{...point(760,356),name:'御兽峰'}}
  ];

  function height(lane,x) {
    const p=paths[lane];
    for(let i=1;i<p.length;i++){
      const [a,b]=[p[i-1],p[i]];
      if(x>=a[0] && x<=b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
    }
    return null;
  }
  // Index order matches AutumnSect district IDs, its fifteen NPC homes and their destinations.
  // [support lane, support left/right, painted building bounds at proof resolution].
  const sites=[["east", 736, 776, 736, 203.0340909090909, 776, 245.0340909090909], ["gateStreet", 460, 500, 460, 389.0, 500, 431.0], ["square", 462, 502, 462, 181.0, 502, 223.0], ["herbs", 135, 175, 135, 314.3333333333333, 175, 356.3333333333333], ["herbs", 224, 264, 224, 325.61764705882354, 264, 367.61764705882354], ["summit", 394, 434, 394, 87.0, 434, 129.0], ["gateStreet", 371, 411, 371, 389.5970149253731, 411, 431.5970149253731], ["forge", 686, 726, 686, 120.7391304347826, 726, 162.7391304347826], ["herbs", 259, 299, 259, 324.5882352941176, 299, 366.5882352941176], ["alchemy", 255, 295, 255, 119.09803921568627, 295, 161.09803921568627], ["summit", 545, 585, 545, 87.0, 585, 129.0], ["gateFoot", 488, 528, 488, 414.0, 528, 456.0], ["office", 460, 500, 460, 281.0, 500, 323.0], ["west", 199, 239, 199, 201.80582524271844, 239, 243.80582524271844], ["east", 835, 875, 835, 206.0, 875, 248.0], ["square", 530, 570, 530, 181.9855072463768, 570, 223.9855072463768], ["beasts", 777, 817, 777, 313.1276595744681, 817, 355.1276595744681], ["alchemy", 191, 231, 191, 119.58139534883722, 231, 161.58139534883722], ["beasts", 703, 743, 703, 313.4590163934426, 743, 355.4590163934426], ["hall", 460, 500, 460, 61.0, 500, 103.0]];

  const byId=(records,id)=>records.find(obj=>obj.id===id);
  const platforms=sites.map(([lane,l,r],i)=>{
    const x=(l+r),old=byId(sect.platforms,13901+i);
    return {...old,x:l*2,y:height(lane,x),w:(r-l)*2,h:16};
  });
  const buildings=sites.map(([, , ,l,t,r,b],i)=>{
    const old=byId(sect.buildings,13901+i);
    return {...old,...point(l,t),w:(r-l)*2,h:(b-t)*2,flip:false,link:13901+i};
  });
  const ornaments=[[792,200,57,53],[1084,200,57,53],[728,614,37,93],[1160,614,37,93],[790,400,29,89],[1116,400,29,89],[758,858,73,69],[1102,858,73,69],[1206,828,29,45],[698,828,29,45],[850,242,25,65],[1060,242,25,65],[232,406,77,101],[362,832,29,49],[1538,832,29,49],[994,370,113,125]];
  for(const [i,old] of sect.decorations.entries()){
    const [x,y,w,h]=ornaments[i];
    buildings.push({...old,x,y,w,h,link:null});
  }
  const baseline=new Map(buildings.map(b=>[b.id,b]));
  const same=(a,b)=>Math.abs(a-b)<.05;
  function baked(b){
    const n=baseline.get(b?.id);
    return !!n&&b.key===n.key&&['x','y','w','h'].every(k=>same(b[k],n[k]))&&
      !!b.flip===n.flip&&(b.alpha??1)===1;
  }
  function stockSupport(p){const n=byId(platforms,p.id);return !!n&&['x','y','w','h'].every(k=>same(p[k],n[k]));}
  function pose(person,layout,time){
    const result=sect.pose(person,layout,time);
    if(!result || result.flying)return result;
    const support=layout.find(p=>(p.id===person.home||p.id===person.destination)&&
      result.x>=p.x && result.x<=p.x+p.w && same(result.y,p.y));
    if(support&&stockSupport(support))result.y=height(sites[support.id-13901][0],result.x)??result.y;
    return result;
  }
  const bound=(v,l,r)=>Math.max(l,Math.min(r,v));
  // Compact collision and art baselines from the original seven-realm illustration.
  // Editor overrides are transferred by their offset from the previous stock item.
  const previousGeometry=values=>{
    const result=[];
    for(let i=0;i<values.length;i+=5){
      const [id,x,y,w,h]=values.slice(i,i+5);
      result.push({id,x,y,w,h});
    }
    return result;
  };
  const originalPlatforms=previousGeometry([
    13901,336,688.3861386138614,282,16,
    13902,724,957.8823529411765,378,16,
    13903,768,693.7254901960785,378,16,
    13904,1308,692,240,16,
    13905,120,639.1694915254237,186,16,
    13906,644,255.0204081632653,140,16,
    13907,1250,916.9430894308944,232,16,
    13908,292,506.16923076923075,286,16,
    13909,1310,646,230,16,
    13910,1374,507.23333333333335,234,16,
    13911,1142,255.7872340425532,134,16,
    13912,472,917.2715231788079,200,16,
    13913,1606,682,248,16,
    13914,1430,308.34615384615387,174,16,
    13915,1712,286.2083333333333,106,16,
    13916,888,494,220,16,
    13917,288,304.3673469387755,256,16,
    13918,1628,504.6862745098039,138,16,
    13919,490,164,68,16,
    13920,852,250,218,16
  ]);
  const originalBuildings=previousGeometry([
    13901,316,552,318,136,
    13902,704,694,512,250,
    13903,650,600,622,96,
    13904,1280,606,304,88,
    13905,92,584,232,66,
    13906,646,188,150,68,
    13907,1224,850,290,68,
    13908,230,360,364,150,
    13909,1294,574,266,74,
    13910,1334,356,296,154,
    13911,1114,176,174,82,
    13912,452,858,230,60,
    13913,1574,526,294,156,
    13914,1408,92,226,218,
    13915,1698,216,126,74,
    13916,752,376,424,124,
    13917,214,184,364,122,
    13918,1618,396,152,110,
    13919,486,62,86,104,
    13920,756,18,404,236,
    14201,800,213.2,24,40,
    14202,1098,213.2,24,40,
    14203,740,653.2,24,40,
    14204,1168,653.2,24,40,
    14205,814,461.2,24,40,
    14206,1100,461.2,24,40,
    14207,816,905.2,24,40,
    14208,1080,905.2,24,40,
    14209,258,271.2,24,40,
    14210,552,269.2,24,40,
    14211,480,129.2,24,40,
    14212,548,131.2,24,40,
    14213,260,467.2,24,40,
    14214,552,473.2,24,40,
    14215,1360,469.2,24,40,
    14216,1724,469.2,24,40
  ]).map(rect=>({...baseline.get(rect.id),...rect}));
  const prior161Platforms=previousGeometry([13901,350,698.4897959183673,272,16,13902,762,976,420,16,13903,780,712,384,16,13904,1320,702,252,16,13905,96,638,200,16,13906,646,262.8,152,16,13907,1264,928.2467532467532,230,16,13908,282,516.1549295774648,278,16,13909,1338,642,216,16,13910,1414,518,226,16,13911,1148,262.40816326530614,140,16,13912,458,926,206,16,13913,1626,696,240,16,13914,1436,310,192,16,13915,1740,290,86,16,13916,854,506.8,260,16,13917,298,304,244,16,13918,1650,517.25,112,16,13919,452,170,88,16,13920,870,260.0483870967742,218,16]);
  const prior161Buildings=previousGeometry([13901,316,532,322,168,13902,706,702,526,274,13903,636,612,684,104,13904,1304,606,294,96,13905,82,580,234,70,13906,630,188,172,76,13907,1240,838,278,90,13908,230,360,356,158,13909,1312,602,262,48,13910,1354,340,414,178,13911,1130,182,186,82,13912,428,840,260,86,13913,1576,538,330,156,13914,1424,74,220,238,13915,1730,208,112,82,13916,754,334,442,176,13917,314,190,264,118,13918,1612,388,158,130,13919,444,46,130,126,13920,724,12,508,252,14201,848,225.2,24,40,14202,1090,227.2,24,40,14203,758,677.2,24,40,14204,1170,677.2,24,40,14205,796,473.2,24,40,14206,1132,473.2,24,40,14207,850,937.2,24,40,14208,1074,937.2,24,40,14209,284,269.2,24,40,14210,524,271.2,24,40,14211,440,135.2,24,40,14212,530,137.2,24,40,14213,274,477.2,24,40,14214,544,483.2,24,40,14215,1372,483.2,24,40,14216,1714,483.2,24,40]).map(b=>({...baseline.get(b.id),...b}));
  function migrate(data){
    if(!data||data.sectIslandVersion>=3)return data;
    const scene=data.sectScene;
    if(!scene){
      const player=data.player?.area==='sect'
        ? {...data.player,x:gate.x-14,y:gate.y-44,onGround:true,sword:false} : data.player;
      return {...data,player,sectIslandVersion:3,sectScene:structuredClone({platforms,buildings,nodes:[]})};
    }
    // Some newly created geometry may be loaded through a configuration written without the new flag.
    if(scene.platforms?.length&&scene.platforms.every(stockSupport))return {...data,sectIslandVersion:3};
    const oldPs=scene.platforms||sect.platforms;
    function nearestSet(a,b){
      const loss=list=>oldPs.reduce((sum,p)=>{
        const q=byId(list,p.id);return sum+(q?Math.abs(q.x-p.x)+Math.abs(q.y-p.y):0);
      },0);
      return loss(b)<loss(a)?b:a;
    }
    const oldBase=data.sectIslandVersion===2?prior161Platforms:data.sectIslandVersion===1?originalPlatforms:nearestSet(originalPlatforms,nearestSet(sect.platforms,sect.previousPlatforms));
    const verticalScale=oldBase===originalPlatforms||oldBase===prior161Platforms?1:.60;
    function nearest(x,y,linked) {
      const anchor=byId(oldBase,linked);
      if(anchor)return anchor;
      const dist=p=>Math.hypot(Math.max(p.x-x,x-(p.x+p.w),0),y-p.y)+
        Math.abs(x-p.x-p.w/2)*.0001;
      return oldBase.reduce((a,b)=>dist(a)<=dist(b)?a:b);
    }
    function transfer(x,y,linked){
      const p=nearest(x,y,linked),n=byId(platforms,p.id);
      return {x:bound(n.x+(x-p.x)*n.w/p.w,0,1920),y:bound(n.y+(y-p.y)*verticalScale,0,1080)};
    }
    const migratedPlatforms=oldPs.map(p=>{
      const ref=byId(oldBase,p.id),n=byId(platforms,p.id);
      if(ref&&n)return {...p,x:n.x+(p.x-ref.x)*n.w/ref.w,y:n.y+(p.y-ref.y)*verticalScale,
        w:n.w*p.w/ref.w,h:n.h*p.h/ref.h};
      const pos=transfer(p.x+p.w/2,p.y);return {...p,x:bound(pos.x-p.w/2,0,Math.max(0,1920-p.w)),y:pos.y};
    });
    function migrateBuilding(b) {
      const n=baseline.get(b.id);
      const candidates=(oldBase===prior161Platforms?[prior161Buildings]:[originalBuildings,sect.buildings,sect.decorations,sect.fullBuildings,sect.previousSectBuildings,sect.previousBuildings,sect.legacy])
        .map(list=>byId(list,b.id)).filter(a=>a&&a.key===b.key);
      if(n&&candidates.length){
        const distance=a=>Math.abs(a.x-b.x)+Math.abs(a.y-b.y)+Math.abs(a.w-b.w)+Math.abs(a.h-b.h);
        const a=candidates.reduce((a,c)=>distance(a)<=distance(c)?a:c);
        return {...n,...b,x:n.x+(b.x-a.x)*n.w/a.w,y:n.y+(b.y-a.y)*n.h/a.h,
          w:n.w*b.w/a.w,h:n.h*b.h/a.h,flip:!!b.flip!==!!a.flip?!n.flip:n.flip,alpha:b.alpha??1,
          link:b.link??n.link};
      }
      const p=byId(oldPs,b.link),newP=byId(migratedPlatforms,b.link);
      const foot=b.y+b.h*sect.deck,cx=b.x+b.w/2;
      const anchor=p&&newP?{x:newP.x+(cx-p.x)*newP.w/p.w,y:newP.y+foot-p.y}:transfer(cx,foot);
      return {...b,x:bound(anchor.x-b.w/2,0,Math.max(0,1920-b.w)),y:bound(anchor.y-b.h*sect.deck,0,Math.max(0,1080-b.h))};
    }
    const migratedBuildings=(scene.buildings||[...sect.buildings,...sect.decorations]).map(migrateBuilding);
    let player=data.player;
    if(player?.area==='sect'){
      const x=player.x+14,feet=player.y+44;
      const p=oldPs.find(p=>Math.abs(feet-p.y)<5&&x>=p.x&&x<=p.x+p.w);
      const n=p&&byId(migratedPlatforms,p.id);
      const atOldGate=(oldBase===originalPlatforms&&Math.abs(x-960)<5&&Math.abs(feet-958)<5)||
        (p?.id===13902&&Math.abs(x-p.x-p.w/2)<5);
      const at=n?{x:n.x+(x-p.x)*n.w/p.w,y:n.y}:transfer(x,feet);
      if(n&&stockSupport(n))at.y=height(sites[n.id-13901][0],at.x)??at.y;
      if(!n&&(oldBase===originalPlatforms||oldBase===prior161Platforms)){
        at.x=x;at.y=feet;
        if(player.onGround && !player.sword){
          const surface=window.DongfuFootpaths?.closest('sect',x,feet,80);
          if(surface!=null)at.y=surface;
        }
      }
      const pos=atOldGate?gate:at;
      player={...player,x:bound(pos.x-14,0,1892),y:bound(pos.y-44,0,1036)};
    }
    return {...data,sectIslandVersion:3,sectScene:{...scene,platforms:migratedPlatforms,buildings:migratedBuildings},player};
  }
  function moveSect(data){
    if(!data || data.sectIslandVersion>=4)return data;
    const normalized=previousLayout.migrate(data), scene=normalized.sectScene;
    if(!scene)return {...normalized,sectIslandVersion:4};
    const near=(a,b)=>Math.abs(a-b)<.1;
    const match=(a,b)=>b&&['x','y','w','h'].every(key=>near(a[key],b[key]));
    const nextPlatforms=(scene.platforms||[]).map(p=>match(p,byId(previousLayout.platforms,p.id))?
      {...p,...byId(platforms,p.id),res:p.res}:p);
    const nextBuildings=(scene.buildings||[]).map(b=>match(b,byId(previousLayout.buildings,b.id))?
      {...b,...byId(buildings,b.id),flip:b.flip,alpha:b.alpha}:b);
    const player=normalized.player?.area==='sect'?
      {...normalized.player,x:gate.x-14,y:gate.y-44,onGround:true,sword:false,stair:false}:normalized.player;
    return {...normalized,player,sectIslandVersion:4,sectScene:{...scene,platforms:nextPlatforms,buildings:nextBuildings}};
  }
  window.DongfuSectIsland=Object.freeze({walks,stairs,gate,passages,platforms,buildings,baked,stockSupport,pose,migrate:moveSect});
})();
