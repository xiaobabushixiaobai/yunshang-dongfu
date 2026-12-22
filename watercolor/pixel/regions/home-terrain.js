// Digitized on a 1440 × 810 proof of the approved home illustration.
// All exported coordinates are in the same 1920 × 1080 world space as the player.
(() => {
  'use strict';
  const unit = n => Math.round(n * 4 / 3);
  const point = (x,y) => ({x:unit(x),y:unit(y)});
  const rect = (x,y,w,h) => ({...point(x,y),w:unit(w),h:unit(h)});
  const decks=[], walks=[];
  const line=nodes=>nodes.map(([x,y])=>[unit(x),unit(y)]);
  function deck(id, left, right, y) {
    decks.push({id,x:unit(left),y:unit(y),w:unit(right)-unit(left),h:16,res:null});
  }
  function street(id,left,right,y) {
    deck(id,left,right,y);
    walks.push(line([[left,y],[right,y]]));
  }
  // Piecewise horizontal one-way ledges follow the gentle grade of the cliff paths.
  // Each change in height stays inside the existing eight-pixel walking tolerance.
  let nextId=31700;
  function path(points) {
    walks.push(line(points));
    for (let i=1;i<points.length;i++) {
      const [x0,y0]=points[i-1],[x1,y1]=points[i];
      const steps=Math.max(1,Math.ceil(Math.abs(y1-y0)/4));
      for (let j=0;j<steps;j++) {
        deck(nextId++,x0+(x1-x0)*j/steps,x0+(x1-x0)*(j+1)/steps,y0+(y1-y0)*(j+.5)/steps);
      }
    }
  }
  street(2,10,545,495);
  street(7,545,988,495);
  street(1,988,1425,495);
  path([[135,310],[218,312],[278,317],[314,324]]);
  street(4,314,734,324);
  street(5,734,1180,324);
  path([[1180,324],[1226,316],[1290,308],[1353,314]]);

  path([[162,187],[221,173],[309,168],[407,163],[509,164],[563,174],[598,174]]);
  street(30621,598,620,174);
  street(30601,620,636,170);
  street(30602,636,652,165);
  street(30603,652,663,159);
  street(30607,663,674,155);
  street(6,674,803,150);
  street(30608,803,814,154);
  street(30604,814,828,159);
  street(30605,828,850,164);
  street(30606,850,872,170);
  path([[872,176],[908,172],[978,163],[1052,165],[1120,173],[1182,187]]);
  street(30610,161,215,641);
  path([[215,641],[273,652],[351,665],[431,672],[531,676],[647,678],[727,678],[848,678],[1000,675],[1105,665],[1195,652]]);
  street(30611,1195,1251,652);
  street(30612,87,128,592);
  street(30613,1268,1320,597);
  const stair=(...nodes)=>line(nodes);
  const stairs=[
    stair([489,495],[501,469],[518,435],[519,420],[491,386],[455,350],[430,324]),
    stair([1005,495],[993,468],[965,436],[958,420],[977,393],[1005,352],[1030,324]),
    stair([735,324],[734,268],[734,215],[735,180],[736,162],[737,150]),
    stair([184,641],[155,620],[132,600],[114,592]),
    stair([114,592],[107,577],[111,556],[132,536],[149,521],[149,495]),
    stair([1211,652],[1235,635],[1260,608],[1289,597]),
    stair([1289,597],[1289,577],[1279,558],[1258,542],[1243,524],[1239,495])
  ];
  function site(x,y,support,bounds) {
    return {...point(x,y),support,rect:rect(...bounds)};
  }
  const sites={
    gate:site(728,678,null,[627,554,194,124]),
    farm:site(311,495,2,[83,354,390,141]),
    home:site(734,495,7,[550,348,368,147]),
    alchemy:site(456,324,4,[320,176,276,148]),
    forge:site(1011,324,5,[845,177,339,147]),
    terrace:site(737,150,6,[587,27,301,153])
  };
  const wheel={...point(449,443),rx:unit(21),ry:unit(44)};
  window.DongfuHomeTerrain={decks,walks,stairs,sites,wheel,field:rect(88,431,111,57),
    forgeFire:{...point(1070,298),rx:unit(15),ry:unit(9)},alchemySteam:point(456,277),
    fieldBeds:[rect(104,439,91,15),rect(96,454,100,15),rect(88,470,108,17)],
    workshopSigns:{alchemy:point(510,301),forge:point(915,300)}};
})();


// Landmarks traced on the attached 16:9 illustration in world coordinates.
(() => {
  const previous=window.DongfuHomeTerrain;
  const decks=[], walks=[], stairs=[];
  let id=41000;
  function path(points, ladder=false) {
    (ladder?stairs:walks).push(points);
    if(ladder)return;
    for(let i=1;i<points.length;i++){
      const [x,y]=points[i-1], [endX,endY]=points[i];
      const count=Math.max(1,Math.ceil(Math.abs(endY-y)/4));
      for(let j=0;j<count;j++){
        const left=x+(endX-x)*j/count, right=x+(endX-x)*(j+1)/count;
        decks.push({id:id++,x:left,y:y+(endY-y)*(j+.5)/count,w:right-left,h:16,res:null});
      }
    }
  }
  path([[635,244],[840,239],[978,224],[1130,235],[1320,239]]);
  path([[943,189],[1009,189]]);
  path([[250,340],[435,359],[640,376],[790,390],[978,389],[1190,393],[1340,377],[1500,379],[1745,355]]);
  path([[158,565],[250,572],[369,557],[455,540]]);
  path([[211,651],[380,667],[500,656],[630,631],[716,607]]);
  path([[765,577],[847,567],[978,576],[1090,568],[1190,580]]);
  path([[841,654],[980,653],[1102,647]]);
  path([[1220,609],[1340,635],[1495,652],[1685,644],[1760,600]]);
  path([[1500,553],[1618,552],[1744,574]]);
  path([[404,789],[560,777],[668,799],[815,815],[951,799],[1000,782],[1045,773],[1100,787],[1200,805],[1390,793]]);
  path([[935,224],[971,204],[974,188]],true);
  path([[977,389],[978,428],[946,449]],true);
  path([[978,576],[976,610],[978,653]],true);
  path([[1340,377],[1298,417],[1395,478],[1368,518],[1280,560],[1220,609]],true);
  path([[432,664],[436,689],[501,714],[541,746],[560,777]],true);
  path([[1390,793],[1403,747],[1367,697],[1340,635]],true);
  path([[365,558],[340,589],[320,620],[315,663]],true);
  path([[716,607],[782,638],[841,654]],true);
  path([[1190,580],[1218,601],[1230,611]],true);
  path([[1500,553],[1465,583],[1410,604],[1340,635]],true);
  function rect(x,y,w,h){return {x,y,w,h};}
  function site(x,y,bounds){return {x,y,rect:rect(...bounds)};}
  const sites={
    gate:site(978,389,[786,245,388,144]),
    home:site(974,189,[749,20,454,169]),
    alchemy:site(438,359,[318,184,260,175]),
    forge:site(1501,379,[1342,210,283,169]),
    terrace:site(978,576,[776,424,413,152]),
    farm:site(1618,552,[1490,476,235,76]),
    bagua:site(1295,802,[1240,740,110,62])
  };
  decks.reduce((a,b)=>Math.abs(a.x+a.w/2-1295)+Math.abs(a.y-802)<
    Math.abs(b.x+b.w/2-1295)+Math.abs(b.y-802)?a:b).id=1;
  window.DongfuHomeTerrain={previous,decks,walks,stairs,sites,
    wheel:{x:1703,y:614,rx:26,ry:31},field:rect(1378,560,270,83),
    fieldBeds:[rect(1385,564,114,20),rect(1510,588,122,20),rect(1388,614,225,23)],
    forgeFire:{x:1495,y:334,rx:14,ry:12},alchemySteam:{x:403,y:185},
    workshopSigns:{alchemy:{x:438,y:330},forge:{x:1501,y:350}}};
})();

// Coordinates are feet positions on the 1920 x 1080 projection of the courtyard painting.
(() => {
  const previous=window.DongfuHomeTerrain;
  const walks=[
    [[670,919],[810,901],[900,900],[950,900],[1040,903],[1140,920]],
    [[67,592],[193,606],[297,620],[389,649],[425,654],[485,654],[552,675],[667,676],[756,657]],
    [[1055,678],[1145,666],[1200,663],[1245,663],[1370,692],[1501,721],[1640,726],[1814,703]],
    [[158,406],[299,415],[399,407],[452,407],[556,426],[651,440],[765,421],[829,442],[904,458],[950,460],[1025,460],[1100,473],[1185,505],[1250,515],[1365,529],[1522,524],[1618,524],[1738,535]],
    [[346,265],[508,257],[658,268],[749,257],[863,251],[951,245],[1010,245],[1120,259],[1240,265],[1300,282]],
    [[1300,282],[1374,315],[1460,305],[1540,295],[1621,295],[1705,309],[1808,301]]
  ];
  const stairs=[
    [[925,460],[918,421],[958,371],[981,327],[987,284],[984,245]],
    [[1520,295],[1438,338],[1341,364],[1314,401],[1257,451],[1250,515]],
    [[552,675],[522,628],[498,593],[453,555],[497,505],[527,469],[556,426]],
    [[1365,529],[1430,560],[1493,588],[1457,621],[1395,656],[1370,692]],
    [[810,901],[752,851],[694,816],[660,772],[667,676]],
    [[1040,903],[1091,856],[1134,813],[1173,766],[1145,666]]
  ];
  const decks=[];
  let id=51000;
  for(const route of walks)for(let i=1;i<route.length;i++){
    const [x,y]=route[i-1],[ex,ey]=route[i];
    const count=Math.max(1,Math.ceil(Math.abs(ey-y)/4));
    for(let k=0;k<count;k++){
      decks.push({id:id++,x:x+(ex-x)*k/count,y:y+(ey-y)*(k+.5)/count,w:(ex-x)/count,h:16,res:null});
    }
  }
  decks.find(p=>p.x===1540 && p.y===295).id=1;
  function rect(x,y,w,h){return {x,y,w,h};}
  function site(x,y,bounds){return {x,y,rect:rect(...bounds)};}
  const sites={
    gate:site(925,900,[712,697,426,203]),
    farm:site(450,654,[208,482,390,188]),
    home:site(984,245,[682,96,558,165]),
    alchemy:site(426,407,[259,272,309,144]),
    forge:site(1575,524,[1322,358,391,174]),
    terrace:site(988,460,[805,397,348,109]),
    bagua:site(1580,295,[1440,145,280,150])
  };
  window.DongfuHomeTerrain={previous,decks,walks,stairs,sites,nurseryDoor:{x:1223,y:663},
    // Gate, central pen and pond frontage, stepped down along the illustrated island.
    nurserySections:[rect(1150,571,142,105),rect(1291,602,212,113),rect(1501,623,220,119)],
    wheel:{x:404,y:569,rx:28,ry:36},field:rect(345,617,240,71),
    fieldBeds:[rect(354,618,95,22),rect(463,620,110,25),rect(392,659,117,23)],
    forgeFire:{x:1579,y:498,rx:14,ry:10},alchemySteam:{x:415,y:281},
    workshopSigns:{alchemy:{x:426,y:382},forge:{x:1575,y:500}}};
})();


// Locations are traced on a 1200 x 675 proof and scaled into the 1920 x 1080 world.
(() => {
  const previous=window.DongfuHomeTerrain, scale=n=>Math.round(n*16)/10;
  const point=(x,y)=>({x:scale(x),y:scale(y)});
  const rect=(x,y,w,h)=>({...point(x,y),w:scale(w),h:scale(h)});
  const site=(x,y,bounds)=>({...point(x,y),rect:rect(...bounds)});
  const routes=lines=>lines.map(line=>line.map(([x,y])=>[scale(x),scale(y)]));
  const walks=routes([
    [[337,580],[423,578],[526,582],[599,583],[675,582],[756,578],[850,580]],
    [[34,592],[143,587],[212,590],[286,592]],
    [[945,582],[1038,580],[1136,584]],
    [[795,506],[850,504],[942,506]],
    [[34,430],[107,432],[190,432],[262,431],[339,431],[393,429]],
    [[851,429],[935,429],[1016,428],[1105,428],[1180,430]],
    [[415,362],[493,362],[539,352],[600,344],[657,352],[707,361],[783,362]],
    [[193,296],[239,296],[324,298],[403,296],[462,295]],
    [[731,296],[795,296],[863,298],[930,296],[993,295]],
    [[30,255],[109,256],[188,256]],
    [[955,217],[1013,218],[1074,216],[1136,217],[1189,215]],
    [[236,154],[334,153],[430,153],[499,156],[544,152],[598,155],[689,154],[755,154]],
    [[68,105],[155,105],[213,105]],
    [[898,105],[953,106],[1008,105]]
  ]);
  // Cloud steps connect the separated islands at their painted edges.
  const stairs=routes([
    [[337,580],[315,585],[286,592]],
    [[850,580],[898,584],[945,582]],
    [[423,578],[414,548],[390,516],[372,483],[339,431]],
    [[756,578],[773,546],[795,506]],
    [[942,506],[949,480],[935,452],[935,429]],
    [[393,429],[422,412],[450,393],[493,362]],
    [[851,429],[829,406],[809,382],[783,362]],
    [[493,362],[484,338],[472,314],[462,295]],
    [[707,361],[718,340],[725,316],[731,296]],
    [[193,296],[179,278],[188,256]],
    [[993,295],[1009,270],[1016,242],[1013,218]],
    [[239,296],[219,260],[211,226],[220,193],[236,154]],
    [[213,105],[222,124],[236,154]],
    [[755,154],[804,140],[851,127],[898,105]],
    [[1008,105],[1037,137],[1031,175],[1013,218]]
  ]);
  const decks=[];
  let next=61000;
  for(const line of walks)for(let i=1;i<line.length;i++){
    const [x,y]=line[i-1],[endX,endY]=line[i],n=Math.max(1,Math.ceil(Math.abs(endY-y)/4));
    for(let j=0;j<n;j++)decks.push({id:next++,x:x+(endX-x)*j/n,y:y+(endY-y)*(j+.5)/n,w:(endX-x)/n,h:16,res:null});
  }
  decks[0].id=1;
  const sites={
    gate:site(599,583,[401,405,397,181]),
    farm:site(190,432,[91,338,262,96]),
    home:site(544,152,[396,38,255,119]),
    forge:site(324,298,[224,179,178,120]),
    alchemy:site(863,298,[755,194,192,106]),
    bagua:site(1074,216,[1010,76,128,142]),
    terrace:site(600,344,[499,215,204,141])
  };
  const field=rect(111,398,154,34);
  const nurserySections=[rect(866,356,105,74),rect(964,331,115,98),rect(1063,347,80,83)];
  function previousFor(version){
    return version>=5?previous:version>=4?previous.previous:previous.previous.previous;
  }
  // Update stored stock paths and retain all hand-drawn additions. Completely custom layouts stay editable.
  function upgradeRoutes(lines,old=previous){
    if(!lines)return lines;
    const kinds=['walks','stairs'];
    const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
    if(!kinds.every(k=>Array.isArray(lines[k])&&old[k].every(l=>lines[k].some(p=>same(l,p)))))return lines;
    return Object.fromEntries(kinds.map(k=>[k,[...(k==='walks'?walks:stairs),...lines[k].filter(p=>!old[k].some(l=>same(l,p)))]]));
  }
  window.DongfuHomeTerrain={previous,previousFor,upgradeRoutes,decks,walks,stairs,sites,field,fieldBeds:[field],
    nurseryDoor:point(1016,428),nurserySections,forgeFire:{...point(324,281),rx:12,ry:7},
    alchemySteam:point(853,195),workshopSigns:{alchemy:point(863,287),forge:point(324,287)}};
})();
