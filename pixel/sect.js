(() => {
  'use strict';
  const sites = [
    [3880,2030,310,'grass'], [4230,2010,345,'gate'], [4630,2040,360,'woodland'],
    [5050,2010,350,'farm'], [5460,2050,380,'garden'], [5910,2010,410,'home'],
    [4090,1715,320,'woodland'], [4510,1710,315,'forge'], [4920,1700,360,'farm'],
    [5360,1720,370,'alchemy'], [5810,1680,410,'garden'],
    [4300,1390,320,'grass'], [4700,1390,340,'home'], [5130,1360,350,'terrace'],
    [5560,1390,360,'woodland'], [5990,1330,340,'forge'],
    [4550,1050,330,'garden'], [4990,1000,350,'alchemy'], [5470,940,390,'terrace'],
    [5920,800,445,'home']
  ];
  const art = {
    gate:['u:sprite_1795675981515_8',.642], home:['u:sprite_1795675981336_4',.597],
    terrace:['u:sprite_1795675981241_1',.598], woodland:['u:sprite_1795675981192_0',.645],
    garden:['u:sprite_1795680161214_0',.589], grass:['u:sprite_394173_1_0',.553],
    alchemy:['u:sprite_1795675981419_6',.663], forge:['u:sprite_1795675981378_5',.644],
    farm:['u:sprite_1795675981467_7',.647]
  };
  const oldDistrict = [
    ['迎客别院','service'],['天岚宗山门','gate','gate'],['问道广场','square'],
    ['引灵田','service','farm'],['丹霞药圃','service'],['外门弟子院','service'],
    ['外门习剑坪','square'],['天工器坊','service','forge'],['内门灵田','service','farm'],
    ['丹霞丹房','service','alchemy'],['藏经台','terrace'],
    ['外门演武坪','square'],['执事院','service'],['观星台','terrace','cultivate'],
    ['试炼塔','terrace'],['问剑台','arena'],
    ['后山入口','backmountain'],['内门丹房','terrace','alchemy'],
    ['后山静修洞','backmountain','cultivate'],['天岚大殿','hall']
  ];
  const uniqueArt=['guest','gate','square','nursery','herbs','dorm','practice','forge','greenhouse',
    'alchemy','library','martial','office','observatory','watchtower','arena','retreat','inner-alchemy','backmountain','hall'];
  const guilds={
    guest:['天工坊','repair'],alchemy:['仙丹炉','alchemy'],forge:['天兵坊','forge'],
    nursery:['神农院','seeds'],retreat:['御兽峰','beasts'],observatory:['阵法阁','arrays'],office:['杂物厅','orders']
  };
  const district=oldDistrict.map(([name,,role],i)=>[guilds[uniqueArt[i]]?.[0] || name,uniqueArt[i],role]);
  // The game-ready assets share a deck at 75% of their image height.
  const deck = .75;
  const spriteDefs=district.map(([name,art])=>({
    key:'sect:'+art,name,w:380,h:214,src:'pixel/sect/'+art+'.webp'
  }));
  const decorationNames={bell:'钟楼',lantern:'灯亭',tablet:'碑亭',incense:'香亭'};
  const decorationDefs=Object.entries(decorationNames).map(([key,name])=>({
    key:'sect-decor:'+key,name,w:142,h:110,src:'pixel/sect/decor-'+key+'.webp'
  }));
  function zone(building) {
    const info=district[Number(building?.id)-13901];
    return info && building.key==='sect:'+info[1] ? {name:info[0],role:info[2]} : null;
  }
  const platformId = index => 13901 + index;
  const center = 3200;
  // Each group mirrors around the main hall, plaza, arena and gate.
  const tiers = [
    [550,[[19,0,1120]]],
    [880,[[16,-795,665],[18,795,665]]],
    [1280,[[10,-1630,575],[13,-890,590],[15,0,960],[17,890,590],[14,1630,575]]],
    [1660,[[8,-1590,570],[7,-905,585],[2,0,1030],[9,905,585],[12,1590,570]]],
    [2040,[[6,-2020,470],[4,-1410,500],[0,-795,560],[1,0,825],[3,795,560],[5,1410,500],[11,2020,470]]]
  ];
  const ordered = tiers.flatMap(([y,row])=>row.map(([index,offset,w])=>[index,center+offset,y,w]));
  const platforms=ordered.map(([index,cx,y,w])=>({id:platformId(index),x:cx-w/2,y,w,h:30,res:null}));
  const previousPlatforms=sites.map(([x,y,w],i)=>({id:platformId(i),x,y,w,h:24}));
  const legacy=sites.map(([x,y,w,type],index)=>{
    const [key,deck]=art[type], width=w+18, height=Math.round(width*9/16);
    return {id:13901+index,key,x:x-9,y:Math.round(y-height*deck),w:width,h:height,flip:false,alpha:1,link:null};
  });
  legacy.push({id:13921,key:'b:palace',x:5995,y:592,w:280,h:205,flip:false,alpha:1,link:null});
  legacy.push({id:13922,key:'b:tower',x:6110,y:1150,w:95,h:180,flip:false,alpha:1,link:null});
  const previousArt=['terrace','gate','square','service','terrace','service','terrace','service',
    'service','service','service','square','service','terrace','terrace','arena','backmountain',
    'service','backmountain','hall'];
  const previousBuildings=sites.map(([x,y,w],index)=>{
    const width=w+54, height=Math.round(width*9/16);
    return {id:13901+index,key:'sect:'+previousArt[index],x:x-27,y:y-height*deck,
      w:width,h:height,flip:false,alpha:1,link:null};
  });
  const fullBuildings=ordered.map(([index,cx,y,w])=>{
    const width=w+88, height=Math.round(width*9/16);
    return {id:platformId(index),key:'sect:'+district[index][1],x:cx-width/2,y:y-height*deck,
      w:width,h:height,flip:cx>center,alpha:1,link:null};
  });
  const previousSectBuildings=fullBuildings.map(b=>({...b,key:'sect:'+oldDistrict[b.id-13901][1]}));
  function halfBuilding(b) {
    return {...b,x:b.x+b.w/4,y:b.y+b.h*deck/2,w:b.w/2,h:b.h/2};
  }
  const buildings=fullBuildings.map(halfBuilding);
  const decorations=[];
  for (const [i,[index,keys]] of [
    [19,['bell','incense']], [2,['tablet','lantern']], [15,['lantern','tablet']],
    [1,['lantern','lantern']], [16,['tablet','bell']], [18,['incense','lantern']],
    [7,['bell','tablet']], [9,['tablet','incense']]
  ].entries()) {
    const p=platforms.find(p=>p.id===platformId(index));
    for (const [side,key] of keys.entries()) {
      const w=Math.min(142,p.w*.20), h=w*.8;
      const cx=p.x+p.w*(side===0?.15:.85);
      decorations.push({id:14201+i*2+side,key:'sect-decor:'+key,x:cx-w/2,y:p.y-h*.87,
        w,h,flip:side===1,alpha:1,link:null});
    }
  }
  const wildKeys={ grass:art.grass, woodland:art.woodland, garden:art.garden };
  const wildBands = [
    ['云麓外围', [[2320,2020],[2370,1650],[2470,1270]]],
    ['落叶谷', [[3120,1990],[3200,1610],[3270,1210]]],
    ['栖霞岭', [[3940,1890],[4010,1510],[4100,1080]]],
    ['玄石涧', [[4750,1760],[4850,1370],[4920,930]]],
    ['天罡绝壁', [[5560,1620],[5670,1190],[5780,650]]]
  ];
  const wildPlatforms=[], wildBuildings=[], wildNames={};
  for (const [tier,[region,positions]] of wildBands.entries()) {
    const lv=tier+1;
    for (const [i,[x,y]] of positions.entries()) {
      const id=14101+tier*3+i,w=540,h=320;
      const [biome,types,suffix]=[
        ['grass',['ore','wood'],'矿脊'], ['woodland',['wood','herb','land'],'林地'], ['garden',['herb','sky'],'云泽']
      ][i];
      const res=Object.fromEntries(types.map(type=>[type,{on:true,min:lv,max:lv,count:type==='land'||type==='sky'?1:2}]));
      if (res.sky) res.sky.range={w:410,h:95,dy:110};
      const [key,base]=wildKeys[biome];
      wildPlatforms.push({id,x,y,w,h:24,res});
      wildBuildings.push({id,key,x:x-10,y:Math.round(y-h*base),w:w+20,h,flip:i===1,alpha:1,link:null});
      wildNames[id]='Lv'+lv+' · '+region+' · '+suffix;
    }
  }

  const people = [
    ['闻照川','山门执事','从山门沿云阶上行可到问道广场，大殿在广场正上方。神农院在左下，御兽峰在右下。',1,2,8],
    ['叶青梧','灵植师','灵种在这里选。带回药园，先松土、播种，再注灵。成熟的灵植我也收。',3,4,54],
    ['黎小满','药童','我在左下药圃与西侧仙丹炉之间送药，有时也下野外采花。',4,9,324],
    ['陶炉生','掌炉丹师','西侧这座丹炉归我管。可来炼丹，也可补配丹材。',9,17,30],
    ['桑铁衣','炼器师','东侧炉火旺。手头有矿石和灵木，就能在天兵坊炼器。',7,15,180],
    ['白栖云','御兽师','右下灵兽园每块陆地只养一只。带灵兽蛋来找我，可以进去孵化。',16,18,208],
    ['谢疏桐','守林人','我守着东峰试炼塔外的栈道，也会御剑去野外查看木料。',14,6,99],
    ['苏照雪','阵师','阵法阁在大殿东侧的浑天仪旁。备齐阵材，我便可替你升级洞府的修炼阵。',13,10,248],
    ['温迟','掌事执事','杂物厅设于大殿西侧，掌管宗门物资征收。委托可在此登记，备齐物资后依单领取奖励。',12,2,291],
    ['江泊月','试剑教习','东峰的试炼塔共一百层。每层肃清妖兽可领一次灵石，离塔后从下一层继续。',14,11,15],
    ['葛青禾','天工坊长老','天工坊设于宗门东侧水车旁，掌管洞府营造。各项工事均有用料清单，备齐后即可开工。',0,7,48],
    ['林清弦','掌库弟子','我在大殿西侧的亭廊清点物资，偶尔会到杂物厅核对委托。',5,12,131],
    ['顾长风','御剑教习','有些云阶绕得远。我从广场御剑巡到后山，也会去野外查看云路。',2,18,200],
    ['裴晚照','内门弟子','我在大殿东廊与后山之间轮值。御剑落地前先看看脚下。',10,18,348],
    ['秋闻鹤','天岚宗掌门','天岚以草木养剑。宗门职司各守一处，有事便去对应的堂口。',19,19,73],
    ['柳砚秋','木作匠','我是柳砚秋。挑件合眼缘的家具，回洞府住宅就能摆上。各处房间的家具都可收回再用。',1,1,31]
  ].map(([name,role,line,home,destination,hue],index)=>{
    const duties = {
      0:['bigmap','查看宗门地图'], 1:['farm','管理灵田'], 3:['alchemy','打开炼丹炉'],
      4:['forge','打开炼器台'], 7:['bigmap','查阅宗门峰位'], 8:['skill','查看术诀与采集等级'],
      9:['skill','查看切磋术诀'], 11:['bag','查看物资']
    };
    const service=index===15?'furnish':index===9?'tower':guilds[uniqueArt[home]]?.[1];
    const duty=service?['guild',service==='furnish'?'木作铺':service==='tower'?'试炼塔':district[home][0]]:duties[index];
    const resident=!!service||[0,14].includes(index);
    return {name,role,line,resident,home:platformId(home),destination:platformId(destination),hue,index,duty,service};
  });
  const ease=t=>t*t*(3-2*t);
  const across=(a,b,t)=>a+(b-a)*t;
  function pose(person,layout,time) {
    const a=layout.find(p=>p.id===person.home), b=layout.find(p=>p.id===person.destination);
    if (!a) return null;
    if (person.resident || person.duty) return {x:a.x+a.w*(person.index===0?.30:.54),y:a.y,face:1,stationary:true,flying:false,frame:0};
    if (!b) return null;
    const seconds=time/1000, span=18+(person.index%4)*2;
    const phase=((seconds+person.index*5.73)%span+span)%span/span;
    const go=phase>=.28 && phase<.50, back=phase>=.76;
    const anchorA=a.x+a.w*(.32+(person.index%3)*.12);
    const anchorB=b.x+b.w*(.37+(person.index%4)*.09);
    if (go || back) {
      const t=go?(phase-.28)/.22:(phase-.76)/.24;
      const u=ease(Math.max(0,Math.min(1,t)));
      return {x:across(anchorA,anchorB,go?u:1-u),y:across(a.y,b.y,go?u:1-u)-Math.sin(t*Math.PI)*86,
        face:Math.sign(anchorB-anchorA)*(go?1:-1)||1,flying:true,frame:Math.floor(seconds*29)%16};
    }
    const atHome=phase<.28, platform=atHome?a:b;
    const walk=(atHome?phase/.28:(phase-.50)/.26)*Math.PI*2;
    const mid=atHome?anchorA:anchorB;
    const width=Math.min(platform.w*.16,54);
    return {x:mid+Math.sin(walk)*width,y:platform.y,face:Math.cos(walk)>=0?1:-1,
      flying:false,frame:Math.floor(seconds*23)%16};
  }
  window.AutumnSect=Object.freeze({platforms,buildings,decorations,legacy,previousPlatforms,previousBuildings,
    previousSectBuildings,fullBuildings,halfBuilding,wildPlatforms,wildBuildings,wildNames,
    people,pose,zone,spriteDefs,decorationDefs,deck});
})();
