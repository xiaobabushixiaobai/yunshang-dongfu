window.DongfuRecipeMaterials=(()=>{
  'use strict';
  GameRules.define("shop.harvest","灵田委托估价","宗门",50,1,100000,1);
  GameRules.priceDefaults?.('shop',{seedFlowerExtra:35,seedFruitExtra:70},6);
  GameRules.define('shop.seedFlowerExtra','晚熟种子加价','宗门',5,0,100000);
  GameRules.define('shop.seedFruitExtra','连收种子加价','宗门',10,0,100000);
  GameRules.define('shop.flowerExtra','晚熟收成委托加价','宗门',15,0,100000);
  GameRules.define('shop.fruitExtra','连收产物委托加价','宗门',30,0,100000);
  function farmPrice(key,base,flower,fruit){
    const plant=plantsByKey.get(key);
    const extra=plant?.variety===1?flower:plant?.variety===2?fruit:null;
    return (GameRules.get(base)+(extra?GameRules.get(extra):0));
  }
  const seedPrice=key=>farmPrice(key,'shop.seed','shop.seedFlowerExtra','shop.seedFruitExtra');
  // At seasonal yields a full cycle returns 64 / 72 / 80 before seed costs of 60 / 65 / 70.
  const direct=[16,12,8];
  GameRules.table('market.crop','灵植直售价（早熟、晚熟、连收）',direct);
  function cropPrice(key){
    const p=plantsByKey.get(key);
    return direct[p?.variety||0];
  }
  const cropOrderPrice=key=>farmPrice(key,'shop.harvest','shop.flowerExtra','shop.fruitExtra');
  const harvestCatalog = {
    ore: [
      {source:'溪纹铁脉',material:'溪纹铁矿',desc:'配碎木可锻成铁钉，也可先炼成青篁锻材。'},
      {source:'赤纹铜脉',material:'赤纹铜',desc:'可制赤铜环，也可用于打造沧浪剑。'},
      {source:'银锋石簇',material:'银锋矿砂',desc:'采自银锋石簇，可用于升级飞剑或扩充储物戒。'},
      {source:'紫微晶簇',material:'紫微晶髓',desc:'紫微晶簇深处凝出的晶髓，用裂岩术采得。'},
      {source:'日熔金脉',material:'日熔金晶',desc:'日熔金脉深处的五级矿料，可交由宗门收购。'}
    ],
    wood: [
      {source:'垂烟柳',material:'烟柳嫩枝',desc:'取自垂烟柳的直枝，可用于制符和炼器。'},
      {source:'霜燃枫',material:'丹枫木条',desc:'取自霜燃枫，可用于升级飞剑或修缮住宅。'},
      {source:'偃云松',material:'云松方材',desc:'取自偃云松的三级木材，可用于洞府扩建。'},
      {source:'繁星花桐',material:'星纹桐心',desc:'繁星花桐的芯材，用御木诀采得。'},
      {source:'金心银杏',material:'金轮木心',desc:'金心银杏的芯材，用御木诀采得。'}
    ],
    herb: [
      {source:'枫露草',material:'枫露叶',desc:'采自枫露草，可制青篁药引，再配朱纹菌盖炼成草露丸。'},
      {source:'雪岭红参',material:'雪参根须',desc:'雪参根须可用于炼制雪参草露丹。'},
      {source:'珊珠果丛',material:'珊珠果',desc:'采自珊珠果丛的三级药材，宗门按品阶收购。'},
      {source:'夜织星兰',material:'星兰花瓣',desc:'采自夜织星兰的四级药材，宗门按品阶收购。'},
      {source:'照烬金莲',material:'金莲心瓣',desc:'采自照烬金莲的五级药材，宗门按品阶收购。'}
    ],
    sky: beastMaterials('空中',['丹顶鹤羽','流火凤翎','赤金龙鳞','星鲲银鳞','月华蝶粉']),
    land: beastMaterials('地面',['瑞麒灵角','苍纹虎毫','玉兔软绒','金枝鹿茸','古纹龟甲'])
  };
  function beastMaterials(group,names){
    const zones=['听竹林','月铃涧','星眠渡','霜雪岭','赤熔谷'];
    return names.map((material,i)=>({
      source:zones[i]+' · '+group+'野怪',material,
      desc:'击败'+zones[i]+'的'+group+'野怪可得，可用于'+(i+1)+'阶工坊配方。'
    }));
  }
  // Keep historical identities for planted beds, inventory and authored recipes.
  const plantCatalog = [
    { key:'iceLotus', name:'月白灵花', product:'月白花瓣',desc:'可交付药圃委托，亦可售予神农院。' },
    { key:'jadeOrchid', name:'青铃花', product:'青铃花冠',desc:'形似小铃的花冠，可在宗门出售。' },
    { key:'redFruit', name:'丹露朱果', product:'丹露果',desc:'可出售给神农院，亦可用于宗门订单。' },
    { key:'iceGrass', name:'绯焰彼岸花', product:'绯焰花蕊',desc:'色泽如火的花蕊，可在宗门出售。' },
    { key:'jadeLotus', name:'玉露仙荷', product:'玉露莲子',desc:'玉露仙荷结出的莲子，可在宗门出售。' },
    { key:'pinkLotus', name:'粉霞牡丹', product:'粉霞花瓣',desc:'神农院收购的灵植花瓣，亦可交付药圃收成委托。' },
    { key:'purpleLotus', name:'紫穗香草', product:'紫穗花序',desc:'可出售给神农院，亦可交付药圃收成委托。' },
    { key:'thornVine', name:'翠纹灵瓜', product:'翠纹瓜',desc:'可出售给神农院，亦可交付药圃收成委托。' },
    { key:'sunFlower', name:'金盏灵菊', product:'金盏菊瓣',desc:'可出售给神农院，亦可交付药圃收成委托。' },
    { key:'violetStar', name:'幽星紫莲', product:'幽星莲蕊',desc:'夜色中泛着星光的紫色花蕊，可交付委托或在宗门出售。' },
    { key:'frostLotus', name:'冰心雪莲', product:'冰心莲瓣',desc:'瓣缘凝霜的雪莲花瓣，可交付委托或在宗门出售。' },
    { key:'frostStar', name:'霜晶草', product:'霜晶草芯',desc:'细叶间结出的冰晶草芯，可交付委托或在宗门出售。' },
    { key:'solarBloom', name:'曜阳葵', product:'曜阳葵籽',desc:'向阳成熟的灵葵籽，可交付委托或在宗门出售。' },
    { key:'goldenBough', name:'金枝灵树', product:'鎏金灵叶',desc:'灵树秋日凝成的金叶，可交付委托或在宗门出售。' },
    { key:'goldTree', name:'金穗灵稻', product:'金穗稻谷',desc:'每只灵兽每年食用一份稻谷。余粮可以出售或交付委托。' }
  ];
  const allPlants=DongfuProduction.crops.map(key=>plantCatalog.find(p=>p.key===key));
  const plantsByKey=new Map(allPlants.map(p=>[p.key,p]));
  const cycles=[
    {trait:'早熟',stages:{seed:1,sprout:1,young:1},bonus:0,picks:1},
    {trait:'晚熟高产',stages:{seed:1,sprout:2,young:2},bonus:2,picks:1},
    {trait:'留根连收',stages:{seed:1,sprout:2,young:1},bonus:0,picks:3}
  ];
  const PLANT_DEFS=allPlants.map((p,i)=>Object.assign(p,{variety:i%3,cycle:cycles[i%3]}));
  const cycleFor=key=>plantsByKey.get(key)?.cycle||cycles[0];
  // Subsequent flushes start at the last growth stage and yield one fewer portion.
  const yieldBonus=(key,picks)=>picks?-1:cycleFor(key).bonus;
  const miscGoods=[
    {key:'qiTalisman',name:'聚气符',kind:'工坊商品',art:'pixel/xianlou/items/qiTalisman.webp',desc:'绘有聚气纹的商品符箓，可出售换取灵石。'},
    {key:'returnTalisman',talisman:true,name:'回城符',art:'pixel/xianlou/items/returnTalisman.webp',get desc(){return '在外停步引符'+GameRules.get('item.recall')/1000+'秒，即可返回洞府山门。';}},
    { key:'pill10', name:'小灵丹', value:10, get desc(){return '服用恢复'+this.value+'点灵力。';}, color:'#5fd0a0', frame:0 },
    { key:'pill30', name:'中灵丹', value:30, get desc(){return '服用恢复'+this.value+'点灵力。';}, color:'#5aa8ff', frame:1 },
    { key:'pill50', name:'大灵丹', value:50, get desc(){return '服用恢复'+this.value+'点灵力，满灵力时保留。';}, color:'#c07cf0', frame:2 },
    { key:'verdantDew',name:'催芽灵露',value:0,color:'#9deb91',frame:0,kind:'工坊商品',desc:'以草木萃取的灵露，可出售换取灵石。'},
    { key:'sensePill',name:'寻灵丹',value:0,color:'#a6d7ff',frame:1,kind:'工坊商品',desc:'带有草木清香的商品丹丸，可出售换取灵石。'}
  ];
  const realmOffer=level=>['realmGift'+level,0,DongfuMarket.jadePrices[level-2]];
  const breakthroughStock=()=>[...[3,5,7,9].map(realmOffer),['foundationCore',0,DongfuMarket.corePrice]];
  const legacyJades=()=>[2,4,6,8].map(realmOffer);
  // One full batch of primer, one trial core and a matched pair of garden / animal reagents.
  const ritePairs=[
    ['jadeOrchid','deerVelvet'],['jadeLotus','turtleShell'],['purpleLotus','foxSilk'],
    ['iceLotus','dragonScale'],['iceGrass','phoenixPlume']
  ];
  function breakthroughRecipes(rank,core,key,name,formulaKey){
    const [herb,beast]=ritePairs[rank-1];
    const cost=[DongfuProduction.plant(herb,20*rank),DongfuProduction.item(beast,4*rank)];
    const recipe={key,name,rank,formulaKey,out:1,years:rank+1,
      cost:[{type:'item',key:core,n:1},DongfuProduction.processed('alchemy',rank,3),...cost]};
    return {recipe};
  }
  return {seedPrice,cropPrice,cropOrderPrice,harvestCatalog,PLANT_DEFS,allPlants,cycleFor,yieldBonus,miscGoods,breakthroughStock,legacyJades,breakthroughRecipes};
})();
