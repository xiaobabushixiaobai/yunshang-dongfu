// Years and output are per batch. Prices are per finished piece.
window.DongfuProduction=(()=>{
  'use strict';
  const animals=[
    {kind:'rabbit',key:'rabbitFiber',name:'桃枝兔绒',beast:'桃枝玉兔'},
    {kind:'crane',key:'craneFeather',name:'流云鹤羽',beast:'流云仙鹤'},
    {kind:'deer',key:'deerVelvet',name:'霜松鹿茸',beast:'霜松灵鹿'},
    {kind:'fox',key:'foxSilk',name:'丹枫狐绒',beast:'丹枫灵狐'},
    {kind:'panda',key:'pandaDown',name:'翠竹熊绒',beast:'翠竹灵熊'},
    {kind:'turtle',key:'turtleShell',name:'莲池玄甲',beast:'莲池玄龟'},
    {kind:'wolf',key:'wolfHair',name:'白花狼毫',beast:'白花苍狼'},
    {kind:'lion',key:'lionMane',name:'青岚狮鬃',beast:'青岚石狮'},
    {kind:'dragon',key:'dragonScale',name:'沧浪龙鳞',beast:'沧浪青龙'},
    {kind:'phoenix',key:'phoenixPlume',name:'丹羽凰翎',beast:'丹羽灵凰'}
  ];
  const eggPrice=()=>GameRules.get('shop.egg');
  // The growth pattern is independent of realm, habitat and recipe rank.
  const crops=['goldTree','iceLotus','redFruit','jadeOrchid','jadeLotus','thornVine','purpleLotus','pinkLotus','sunFlower','iceGrass'];
  const cropAliases={violetStar:'redFruit',frostLotus:'jadeOrchid',frostStar:'iceLotus',solarBloom:'jadeLotus',goldenBough:'sunFlower'};
  const cropKey=key=>Object.hasOwn(cropAliases,key)?cropAliases[key]:key;
  const alchemy=[],forge=[],talismans=[];
  // Use stable item keys: moving a species in its atlas must not change recipes.
  const raw=(type,lv,n=1)=>({type,lv,n});
  const plant=(key,n=1)=>({type:'plant',key,n});
  const item=(key,n=1)=>({type:'item',key,n});
  const processed=(track,rank,n=1)=>item(track+'Base'+rank,n);
  const spiritTiers=new Map(DongfuWildSpirits.wild.map(s=>[s.loot.key,s.tier]));
  function localDrop(rank,key,n=1){
    if(spiritTiers.get(key)!==rank)throw Error('灵材与产地不匹配 '+rank+' / '+key);
    return item(key,n);
  }
  // Assign each reagent by effect in the five regions, not by the monster's row.
  const catalysts={
    heal:['redSpiritCap','lotusPearl','lunarTuft','snowHeart','amberNectar'],
    mana:['lanternMothDust',null,'batDust',null,'magmaCore'],
    atk:['brookScute','bellShell','violetSpark','iceHorn','emberMane'],
    def:['jadeBambooJoint','carpScale','astralQuill','wolfShard','flameScute'],
    speed:['cloudRayScale','jadeWing','batDust','frostPlume','ashPlume']
  };
  const cures=[
    ['gardenPill_goldTree','轻身丹','slow','减速','goldTree',item('craneFeather')],
    ['gardenPill_iceLotus','定神丹','stun','眩晕','iceLotus',plant('purpleLotus',2)],
    ['gardenPill_redFruit','醒梦丹','sleep','睡眠','redFruit',plant('jadeOrchid',2)],
    ['gardenPill_jadeOrchid','祛寒丹','freeze','冰冻','jadeOrchid',plant('iceGrass',2)],
    ['gardenPill_jadeLotus','清火丹','burn','灼烧','jadeLotus',plant('iceLotus',2)],
    ['herbPill','百草丸','poison','中毒','thornVine',raw('herb',1,2)],
    ['gardenPill_purpleLotus','通脉丹','numb','麻痹','purpleLotus',item('deerVelvet')],
    ['mapleDewPowder','枫露散','bind','束缚','pinkLotus',raw('herb',1,2)],
    ['gardenPill_sunFlower','澄心丹','confuse','混乱','sunFlower',plant('jadeOrchid',2)],
    ['gardenPill_iceGrass','回春解禁丹','sealed','禁疗','iceGrass',item('deerVelvet')]
  ];
  for(const [key,name,cure,label,herb,aux] of cures){
    alchemy.push({key,name,cure,flat:true,rank:1,cost:[plant(herb,4),aux],price:120,years:.25,out:2,drawIcon:true,
      desc:'手动解除'+label+'，解除后免疫该状态 5 秒。'});
  }
  talismans.push({key:'returnTalisman',name:'回城符',flat:true,rank:1,years:.5,out:2,price:125,
    cost:[processed('talismans',1),item('craneFeather')],desc:'停步引符，回到洞府山门。'});
  const healing=[['grassDewPill','草露丸'],['snowDewPill','雪参草露丹'],['dewPill3','珊珠丸'],['dewPill4','星兰丸'],['dewPill5','金莲丸']];
  const mana=[['pill10','小灵丹',10],null,['pill30','中灵丹',30],null,['pill50','大灵丹',50]];
  const boosts=[['atk','破军','攻击'],['def','金刚','防御'],['hp','长生','生命上限'],['speed','御风','移速']];
  // Finished wares, with a distinct purpose for each input. Bulk hardware
  // goes straight to the hearth. Boxes need a board, fittings and a finish.
  const hardware=[
    ['ironNail','铁钉',.25,4,80,[raw('ore',1,2),item('woodChips')],'碎木生火，将溪纹铁矿烧红锻成铁钉。'],
    ['copperRing','赤铜环',.5,2,650,[raw('ore',2,2),item('woodChips')],'碎木作炉薪，每份赤纹铜弯合成一环。'],
    ['carvedBox3','紫焰木匣',1,1,9600,[raw('wood',3,4),processed('forge',3),localDrop(3,'violetSpark')],'云松方材做匣，锻材制扣，以紫焰灵火烙纹。'],
    ['carvedBox4','霜晶桐匣',1,1,20400,[raw('wood',4,4),processed('forge',4),localDrop(4,'wolfShard')],'星纹桐心做匣，锻材制扣，嵌入白狼霜晶。'],
    ['carvedBox5','炽鬃金匣',1,1,43200,[raw('wood',5,4),processed('forge',5),localDrop(5,'emberMane',2)],'金轮木心做匣，锻材包边，炽鬃刚毛编作衬里。']
  ];
  const tradePills=[
    ['凝香丹','purpleLotus','jadeOrchid'],['流霞丹','pinkLotus','redFruit'],
    ['星辉丹','jadeOrchid','purpleLotus'],['冰魄丹','iceLotus','jadeLotus'],['焚金丹','sunFlower','iceGrass']
  ];
  const tradeSigils=[
    ['qiTalisman','聚气符',raw('herb',1,2),item('wolfHair')],
    ['mapleFireCharm','枫纹引火符',raw('wood',2,2),plant('redFruit',3)],
    ['lightCharm3','鸦瞳照影符',localDrop(3,'ravenEye'),plant('purpleLotus',4)],
    ['lightCharm4','雪鸮明镜符',localDrop(4,'owlPlume'),plant('iceLotus',4)],
    ['lightCharm5','赤金焚霞符',localDrop(5,'amberNectar'),item('phoenixPlume')]
  ];
  const finishingGoods=new Set();
  for(let i=0;i<5;i++){
    const rank=i+1,scale=2**i;
    const [key,name]=healing[i],heal=20+10*i;
    alchemy.push({key,name,rank,heal,years:.5,out:2,price:180*scale,cost:[processed('alchemy',rank),localDrop(rank,catalysts.heal[i])],drawIcon:i>1,
      desc:'手动恢复最大生命的 '+heal+'%，满血时保留。'});
    finishingGoods.add(key);
    if(mana[i]){
      const [key,name,value]=mana[i];
      alchemy.push({key,name,rank,mana:value,years:.5,out:2,price:130*scale,cost:[processed('alchemy',rank),localDrop(rank,catalysts.mana[i])],
        desc:'手动恢复 '+value+' 点灵力。'});
    }
    for(const [stat,title,label] of boosts){
      const key='sigil_'+stat+rank,percent=10+i*5;
      talismans.push({key,name:title+'符·'+'一二三四五'[i],rank,years:.5,out:2,price:180*scale,
        boost:{stat,label,percent,ms:60000},cost:[processed('talismans',rank),localDrop(rank,catalysts[stat==='hp'?'heal':stat][i])],drawIcon:true,
        desc:label+'提高 '+percent+'%'+(stat==='speed'?'':'（向上取整，至少 1 点）')+'，持续 60 秒。同类取较高值，不叠加。'});
      if(stat==='def')finishingGoods.add(key);
    }
    const price=[2150,4500,9600,20400,43200][i];
    const [pill,main,aux]=tradePills[i], [charm,label,ink,brush]=tradeSigils[i];
    const [part,partName,years,out,partPrice,cost,detail]=hardware[i];
    const trade={rank,tradeOnly:true,drawIcon:true,years:1,out:1,price,desc:'可出售给宗门或交付委托。'};
    alchemy.push({...trade,key:'commercePill'+rank,name:pill,cost:[processed('alchemy',rank),plant(main,6+2*i),plant(aux,4)]});
    forge.push({...trade,key:part,name:partName,years,out,price:partPrice,cost,desc:detail+trade.desc});
    talismans.push({...trade,key:charm,name:label,cost:[processed('talismans',rank),ink,brush]});
  }
  const tracks={alchemy,forge,talismans};
  const baseNames=['药引','锻材','符纸'];
  // Common stock is made in batches. Specialty reagents enter at the final step.
  function prepare(track,rank){
    if(track==='alchemy')return [raw('herb',rank,2),plant(['redFruit','jadeOrchid','pinkLotus','iceLotus','jadeLotus'][rank-1],3)];
    if(track==='forge')return [raw('ore',rank,3),item('woodChips',2)];
    return [raw('wood',rank,2),plant('goldTree',2)];
  }
  for(const [j,[track,group]] of Object.entries(tracks).entries()){
    for(let rank=1;rank<=5;rank++){
      const name=['青篁','澄溪','星辉','霜华','赤霄'][rank-1]+baseNames[j];
      if(track==='forge')finishingGoods.add(processed(track,rank).key);
      group.push({key:processed(track,rank).key,name,rank,intermediate:true,drawIcon:true,
        years:.25,out:3,price:65*2**(rank-1),
        cost:prepare(track,rank),
        desc:'每批制成 3 份，供同阶'+['丹药合炼','装备打造、法宝强化和器物加工','符箓绘制'][j]+'使用。'});
    }
  }
  const all=[...alchemy,...forge,...talismans];
  const boostByKey=new Map(talismans.filter(r=>r.boost).map(r=>[r.key,r.boost]));
  // Retain stock and reserved batch outputs without offering retired recipes.
  const retired=[
    ["velvetPill","鹿茸养元丹",3420],
    ["redGinsengPaste","丹露参膏",4020],
    ["ginsengVelvetPill","参茸养元丹",5220],
    ["phoenixDew","凤翎露",3720],
    ["jadeDew3","月狐凝露",7740],
    ["yuanPill3","玄月还元丹",14400],
    ["mistPowder3","星渡散",8220],
    ["jadeDew4","冰心玉露",16320],
    ["yuanPill4","霜翎还元丹",30240],
    ["mistPowder4","凝雪散",18000],
    ["jadeDew5","赤鳞灵露",37740],
    ["yuanPill5","烬羽还元丹",68880],
    ["mistPowder5","流火散",40440],
    ["sealBlank","锻铁符坯",1200],
    ["craneArrow","鹤羽箭",1200],
    ["willowBell","烟柳铃",1140],
    ["mapleChest","铜箍木匣",7080],
    ["copperDisk","嵌铜符盘",7500],
    ["phoenixClasp","凤翎扣",2280],
    ["spiritNail3","银锋钉",3120],
    ["runicDisk3","星棘符盘",14820],
    ["sunPendant3","流星佩",7440],
    ["spiritNail4","紫微晶钉",6840],
    ["runicDisk4","冰角符盘",32160],
    ["sunPendant4","凝雪佩",15600],
    ["spiritNail5","日熔金钉",15240],
    ["runicDisk5","熔心符盘",74520],
    ["sunPendant5","赤阳佩",34440],
    ["fireCharm","引火符",1740],
    ["greenLeafCharm","青叶符",1080],
    ["copperWard","铜纹护身符",2640],
    ["ironQiCharm","铁胎聚气符",11280],
    ["moonRippleCharm","月涟符",2340],
    ["windCharm3","云松御风符",6300],
    ["protectionCharm3","星纹护身符",7620],
    ["focusCharm3","月华聚气符",16800],
    ["windCharm4","星桐御风符",13920],
    ["protectionCharm4","冰纹护身符",16440],
    ["focusCharm4","霜华聚气符",37200],
    ["windCharm5","金轮御风符",31140],
    ["protectionCharm5","炎纹护身符",37080],
    ["focusCharm5","纯阳聚气符",80820],
    ["gardenPill_thornVine","翠纹益气丹",2400],
    ["gardenPill_pinkLotus","粉霞驻颜丹",3890],
    ["gardenPill_violetStar","幽星安魂丹",4790],
    ["gardenPill_frostLotus","冰心定神丹",5650],
    ["gardenPill_frostStar","霜晶澄心丹",7770],
    ["gardenPill_solarBloom","曜阳化灵丹",15530],
    ["gardenPill_goldenBough","金枝归真丹",19130]
  ].filter(([key])=>!all.some(r=>r.key===key));
  return {animals,eggPrice,crops,cropKey,cropAliases,raw,plant,item,localDrop,processed,alchemy,forge,talismans,finishingGoods,all,boostByKey,retired};
})();
