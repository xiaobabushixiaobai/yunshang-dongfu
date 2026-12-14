window.DongfuRecipeMaterials=(()=>{
  'use strict';
  GameRules.define("shop.harvest","灵田收成售价","宗门",50,1,100000,1);
  // Price differences are relative to the player's base rice prices.
  GameRules.define('shop.seedFlowerExtra','月白灵花种子加价','宗门',35,0,100000);
  GameRules.define('shop.seedFruitExtra','丹露朱果种子加价','宗门',70,0,100000);
  GameRules.define('shop.flowerExtra','月白花瓣收购加价','宗门',15,0,100000);
  GameRules.define('shop.fruitExtra','丹露果收购加价','宗门',30,0,100000);
  const seedPrice=key=>GameRules.get('shop.seed')+
    (key==='iceLotus'?GameRules.get('shop.seedFlowerExtra'):key==='redFruit'?GameRules.get('shop.seedFruitExtra'):0);
  const cropPrice=key=>GameRules.get('shop.harvest')+
    (key==='iceLotus'?GameRules.get('shop.flowerExtra'):key==='redFruit'?GameRules.get('shop.fruitExtra'):0);
  const harvestCatalog = {
    ore: [
      {source:'溪纹铁脉',material:'溪纹铁矿',desc:'溪纹铁矿可锻铁钉，也可制成锻铁符坯。'},
      {source:'赤纹铜脉',material:'赤纹铜',desc:'可制赤铜环，也可用于铸造嵌铜符盘。'},
      {source:'银锋石簇',material:'银锋矿砂',desc:'采自银锋石簇，可用于升级飞剑或扩充储物戒。'},
      {source:'紫微晶簇',material:'紫微晶髓',desc:'紫微晶簇深处凝出的晶髓，用裂岩术采得。'},
      {source:'日熔金脉',material:'日熔金晶',desc:'日熔金脉深处的五级矿料，可交由宗门收购。'}
    ],
    wood: [
      {source:'垂烟柳',material:'烟柳嫩枝',desc:'取自垂烟柳的直枝，可用作鹤羽箭的箭杆。'},
      {source:'霜燃枫',material:'丹枫木条',desc:'取自霜燃枫，可用于升级飞剑或修缮住宅。'},
      {source:'偃云松',material:'云松方材',desc:'取自偃云松的三级木材，可用于洞府扩建。'},
      {source:'繁星花桐',material:'星纹桐心',desc:'繁星花桐的芯材，用御木诀采得。'},
      {source:'金心银杏',material:'金轮木心',desc:'金心银杏的芯材，用御木诀采得。'}
    ],
    herb: [
      {source:'枫露草',material:'枫露叶',desc:'采自枫露草，可与金穗稻谷合炼草露丸。'},
      {source:'雪岭红参',material:'雪参根须',desc:'雪参根须可与草露丸复炼为雪参草露丹。'},
      {source:'珊珠果丛',material:'珊珠果',desc:'采自珊珠果丛的三级药材，宗门按品阶收购。'},
      {source:'夜织星兰',material:'星兰花瓣',desc:'采自夜织星兰的四级药材，宗门按品阶收购。'},
      {source:'照烬金莲',material:'金莲心瓣',desc:'采自照烬金莲的五级药材，宗门按品阶收购。'}
    ],
    sky: [
      {source:'丹顶云鹤',material:'丹顶鹤羽',desc:'丹顶云鹤掉落的翎羽，宗门按品阶收购。'},
      {source:'流火炽凤',material:'流火凤翎',desc:'流火炽凤褪下的翎羽，宗门按品阶收购。'},
      {source:'赤鳞云龙',material:'赤金龙鳞',desc:'击败赤鳞云龙可得，鳞面有赤金色纹路。'},
      {source:'巡天星鲲',material:'星鲲银鳞',desc:'巡天星鲲的银鳞，宗门按品阶收购。'},
      {source:'流光月蝶',material:'月华蝶粉',desc:'击败流光月蝶可得，是它双翼上的细粉。'}
    ],
    land: [
      {source:'青角瑞麒',material:'瑞麒灵角',desc:'青角瑞麒的灵角，宗门按品阶收购。'},
      {source:'苍纹玄虎',material:'苍纹虎毫',desc:'苍纹玄虎的硬毫，宗门按品阶收购。'},
      {source:'衔花玉兔',material:'玉兔软绒',desc:'击败衔花玉兔可得，是轻软的兽绒。'},
      {source:'金枝灵鹿',material:'金枝鹿茸',desc:'击败金枝灵鹿可得，是鹿角上的嫩茸。'},
      {source:'负岳福龟',material:'古纹龟甲',desc:'击败负岳福龟可得，甲片带有天然纹路。'}
    ]
  };
  // Keep historical identities for planted beds, inventory and authored recipes.
  const allPlants = [
    { key:'iceLotus', name:'月白灵花', product:'月白花瓣',desc:'花瓣可研成符墨，用于绘制聚气符。' },
    { key:'jadeOrchid', name:'青铃花', product:'青铃花冠',desc:'形似小铃的花冠，可在宗门出售。' },
    { key:'redFruit', name:'丹露朱果', product:'丹露果',desc:'可与枫露叶、嫩叶合炼百草丸，也可调制引火符墨。' },
    { key:'iceGrass', name:'绯焰彼岸花', product:'绯焰花蕊',desc:'色泽如火的花蕊，可在宗门出售。' },
    { key:'jadeLotus', name:'玉露仙荷', product:'玉露莲子',desc:'玉露仙荷结出的莲子，可在宗门出售。' },
    { key:'pinkLotus', name:'粉霞牡丹', product:'粉霞花瓣',desc:'神农院收购的灵植花瓣，亦可交付药圃收成委托。' },
    { key:'purpleLotus', name:'紫穗香草', product:'紫穗花序',desc:'可出售给神农院，亦可交付药圃收成委托。' },
    { key:'thornVine', name:'翠纹灵瓜', product:'翠纹瓜',desc:'可出售给神农院，亦可交付药圃收成委托。' },
    { key:'sunFlower', name:'金盏灵菊', product:'金盏菊瓣',desc:'可出售给神农院，亦可交付药圃收成委托。' },
    { key:'goldTree', name:'金穗灵稻', product:'金穗稻谷',desc:'每只灵兽每年食用一份稻谷。稻谷磨粉可制草露丸，米浆亦可用于绘制回城符。' }
  ];
  const PLANT_DEFS=['goldTree','iceLotus','redFruit'].map(key=>allPlants.find(p=>p.key===key));
  const miscGoods=[
    {key:'qiTalisman',name:'聚气符',kind:'工坊商品',art:'pixel/xianlou/items/qiTalisman.webp',desc:'绘有聚气纹的商品符箓，可出售换取灵石。'},
    {key:'returnTalisman',talisman:true,name:'回城符',art:'pixel/xianlou/items/returnTalisman.webp',get desc(){return '在外停步引符'+GameRules.get('item.recall')/1000+'秒，即可返回洞府山门。';}},
    { key:'pill10', name:'小灵丹', value:10, get desc(){return '服用恢复'+this.value+'点灵力。';}, color:'#5fd0a0', frame:0 },
    { key:'pill30', name:'中灵丹', value:30, get desc(){return '服用恢复'+this.value+'点灵力，也可留作境界突破用丹。';}, color:'#5aa8ff', frame:1 },
    { key:'pill50', name:'大灵丹', value:50, get desc(){return '服用恢复'+this.value+'点灵力，也可留作境界突破用丹。';}, color:'#c07cf0', frame:2 },
    { key:'verdantDew',name:'催芽灵露',value:0,color:'#9deb91',frame:0,kind:'工坊商品',desc:'以草木萃取的灵露，可出售换取灵石。'},
    { key:'sensePill',name:'寻灵丹',value:0,color:'#a6d7ff',frame:1,kind:'工坊商品',desc:'带有草木清香的商品丹丸，可出售换取灵石。'}
  ];
  const breakthroughStock=()=>[['realmGift2',0,1200],['realmGift3',0,3000],['realmGift4',0,4500],['foundationCore',0,DongfuMarket.corePrice]];
  return {seedPrice,cropPrice,harvestCatalog,PLANT_DEFS,allPlants,miscGoods,breakthroughStock};
})();
