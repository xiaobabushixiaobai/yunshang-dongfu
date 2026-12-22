// Survey of the blue-roofed sect, in coordinates of a 1200 × 675 reference.
window.DongfuSectCourts=(previous,version=6)=>{
  const scale=1.6,point=(x,y)=>({x:x*scale,y:y*scale});
  // Version 6 is still needed to recognize default geometry in existing saves.
  const terraces=version===7;
  const lanes=terraces?{
    entrance:[[20,588],[87,585],[202,587],[334,591],[463,589],[536,593],[666,593],[749,589],[888,588],[1045,586],[1179,588]],
    yard:[[12,460],[80,458],[215,458],[291,461],[397,461],[504,461],[598,462],[721,461],[862,459],[1004,460],[1177,460]],
    crafts:[[10,334],[106,333],[213,331],[355,331],[463,330],[505,337],[549,340],[600,341],[648,340],[704,335],[736,330],[908,330],[1037,332],[1189,335]],
    summit:[[49,214],[105,210],[216,211],[315,210],[455,211],[560,212],[598,215],[640,212],[744,211],[876,209],[994,211],[1106,211],[1127,213]],
    pavilion:[[75,54],[114,53],[169,54]],arch:[[272,56],[318,55],[370,57]],
    crystals:[[762,53],[804,52],[840,53]],cherry:[[899,77],[950,75],[992,77]],
    spire:[[1082,40],[1111,39],[1135,40]],halo:[[1123,114],[1161,113],[1187,114]]
  }:{
    entrance:[[23,517],[75,506],[262,506],[290,516],[305,532],[334,537],[784,537],[837,523],[865,510],[1123,510],[1174,515]],
    yard:[[22,406],[119,406],[140,413],[420,413],[445,407],[479,403],[548,400],[653,400],[720,403],[759,414],[786,419],[1038,419],[1080,415]],
    crafts:[[13,340],[63,340],[211,340],[247,338],[411,338],[438,334]],
    altar:[[476,316],[538,316],[562,311],[632,311],[664,316],[710,316]],
    studies:[[733,328],[780,329],[861,329],[889,326],[1044,326],[1088,328]],
    summit:[[61,229],[117,224],[159,225],[201,227],[302,227],[349,227],[395,225],[447,215],[516,214],[550,215],[650,215],[708,214],[765,217],[805,225],[853,226],[916,226],[958,225]],
    tower:[[1064,262],[1106,258],[1148,258],[1182,262]],
    cloudTree:[[68,84],[105,83],[177,84]],moonArch:[[249,65],[281,65],[373,65]],
    highPavilion:[[752,66],[803,66],[845,66]],crystals:[[878,91],[928,91],[957,91]],
    ring:[[1014,76],[1072,75],[1120,76]],
    lowerPine:[[401,626],[460,622],[531,626],[571,628]]
  };
  function yAt(lane,x){
    const path=lanes[lane];
    for(let i=1;i<path.length;i++){
      const [a,b]=[path[i-1],path[i]];
      if(x>=a[0]&&x<=b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
    }
    throw Error('Sect position outside '+lane+' at '+x);
  }
  const world=coords=>coords.map(([x,y])=>[x*scale,y*scale]);
  const walks=Object.values(lanes).map(world);
  function link(a,x,b,u,via=[]){return world([[x,yAt(a,x)],...via,[u,yAt(b,u)]]);}
  const cloudStairs=terraces?[
    link('entrance',441,'yard',522,[[461,549],[494,506]]),
    link('entrance',752,'yard',681,[[742,549],[710,504]]),
    link('summit',75,'pavilion',110),link('summit',232,'arch',286),
    link('summit',756,'crystals',781),link('summit',998,'cherry',976),
    link('summit',1120,'halo',1145),link('halo',1144,'spire',1119)
  ]:[
    link('entrance',334,'yard',390,[[355,475]]),link('entrance',857,'yard',797,[[832,462]]),
    link('entrance',403,'lowerPine',462),
    link('yard',181,'crafts',219),link('yard',902,'studies',881),
    link('crafts',437,'altar',480),link('altar',708,'studies',738),
    link('crafts',249,'summit',287),link('studies',937,'summit',905),
    link('studies',1048,'tower',1096),link('tower',1135,'ring',1087),
    link('summit',122,'cloudTree',147),link('summit',301,'moonArch',320),
    link('summit',754,'highPavilion',784),link('summit',898,'crystals',916)
  ];
  const altarStair=terraces?undefined:link('yard',598,'altar',598);
  const stairs=terraces?[...cloudStairs,link('yard',602,'crafts',600),link('crafts',600,'summit',598)]:
    [...cloudStairs,link('entrance',600,'yard',598),altarStair,link('altar',589,'summit',607,[[588,273]])];
  // Existing district IDs own the NPCs, services and resources. Coordinates move their doors and feet together.
  const sites=terraces?[
    ['crafts',348,498,242],['entrance',497,705,455],['crafts',521,681,322],['entrance',86,169,516],
    ['entrance',184,266,551],['yard',803,985,364],['yard',74,144,401],['crafts',791,939,244],
    ['entrance',277,330,560],['crafts',29,160,242],['summit',857,985,123],['yard',161,257,357],
    ['crafts',202,331,248],['summit',264,405,106],['summit',1020,1103,55],['yard',300,485,401],
    ['entrance',868,1115,505],['yard',1005,1161,368],['summit',81,225,136],['summit',463,736,40]
  ]:[
    ['yard',797,1016,339],['entrance',468,727,386],['yard',504,694,341],['entrance',98,232,431],
    ['entrance',42,95,456],['summit',106,168,171],['yard',154,222,364],['crafts',47,228,243],
    ['entrance',235,280,453],['crafts',257,359,261],['studies',901,1066,235],['yard',230,320,360],
    ['summit',234,408,144],['summit',811,935,143],['tower',1083,1161,92],['yard',330,413,360],
    ['entrance',906,1116,428],['crafts',361,431,265],['studies',767,881,254],['summit',474,714,69]
  ];
  const platforms=sites.map(([lane,l,r],i)=>({...previous.platforms[i],...point(l,yAt(lane,(l+r)/2)),w:(r-l)*scale,h:16}));
  const buildings=sites.map(([lane,l,r,t],i)=>({...previous.buildings[i],...point(l,t),w:(r-l)*scale,h:(yAt(lane,(l+r)/2)-t)*scale}));
  const props=terraces?[
    ['summit',458],['summit',736],['crafts',202],['crafts',336],['crafts',517],['crafts',685],
    ['entrance',449],['entrance',750],['entrance',870],['entrance',1110],['summit',1011],['summit',1115],
    ['summit',263],['summit',406],['crafts',779],['crafts',958]
  ]:[['summit',459],['summit',736],['summit',240],['summit',400],['yard',490],['yard',710],
    ['entrance',482],['entrance',723],['entrance',921],['entrance',1101],['tower',1095],['tower',1147],
    ['summit',822],['summit',923],['crafts',54],['crafts',222]];
  previous.buildings.slice(sites.length).forEach((b,i)=>{
    const [lane,x]=props[i];buildings.push({...b,...point(x-7,yAt(lane,x)-24),w:22.4,h:38.4});
  });
  const marker=(lane,x,name)=>({...point(x,yAt(lane,x)),name});
  return {walks,stairs,cloudStairs,altarStair,platforms,buildings,gate:point(600,yAt('entrance',600)),passages:terraces?[
    {name:'山门云渡',from:marker('entrance',435,'山门西廊'),to:marker('crafts',515,'问道广场')},
    {name:'东峰云渡',from:marker('summit',1115,'巡山高塔'),to:marker('entrance',1139,'御兽峰')}
  ]:[
    {name:'山门云渡',from:marker('entrance',430,'山门西廊'),to:marker('yard',466,'问道广场')},
    {name:'东峰云渡',from:marker('tower',1172,'巡山高塔'),to:marker('entrance',1139,'御兽峰')}
  ]};
};
