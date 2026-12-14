(() => {
  'use strict';
  const scrapByType = {ore:'stoneChips', wood:'woodChips', herb:'tenderLeaf'};
  const items = [
    {key:'stoneChips',name:'碎石',kind:'采集杂料',desc:'矿脉边缘敲下的小石子，宗门收作铺路石料。'},
    {key:'woodChips',name:'碎木',kind:'采集杂料',desc:'枝干上削落的木片，可卖给宗门添作炉薪。'},
    {key:'tenderLeaf',name:'嫩叶',kind:'采集杂料',desc:'灵草尚未凝聚药性的嫩叶，可售与宗门。'},
    {key:'foundationCore',name:'筑基丹引',kind:'炼丹材料',artKey:'arrayJade',desc:'与赤焰夔牛的夔牛焰角合炼赤霄筑基丹，用于炼气圆满时突破筑基。'},
    {key:'foundationPill',name:'筑基丹',kind:'破境丹药',artKey:'starElixir',desc:'凝聚丹田真元的灵丹。宗门收购的成丹，可出售换取灵石。'}
  ];
  items.push({key:'herbPill',name:'百草丸',kind:'丹房商品',artKey:'pill10',desc:'以枫露叶和嫩叶炼成的商品丹丸，可出售换取灵石。'},
    {key:'realmGift2',name:'二层引气玉',kind:'破境材料',artKey:'arrayJade',desc:'宗门专售，炼气一层升二层时消耗一枚。'},
    {key:'realmGift3',name:'三层凝元玉',kind:'破境材料',artKey:'arrayJade',desc:'宗门专售，与啸风白虎的风虎灵牙合炼青篁破境丹，用于炼气二层升三层。'},
    {key:'realmGift4',name:'四层聚元玉',kind:'破境材料',artKey:'arrayJade',desc:'宗门专售，炼气三层升四层时消耗一枚。'});
  const sellPrices = {
    stoneChips:15,woodChips:15,tenderLeaf:15,
    herbPill:180,pill10:100,pill30:100,pill50:160,verdantDew:75,sensePill:120,
    returnTalisman:170,qiTalisman:170,sealBlank:100,frostCore:135,starCore:315,
    herbalBinder:110,moonInk:195,starElixir:410,rainSeal:195,harvestSeal:315,veinSeal:505,
    foundationPill:720
  };
  const icons={
    rabbitFiber:'tenderLeaf',craneFeather:'genericCrop',deerVelvet:'woodChips',
    mapleDewPowder:'herbalBinder',greenLeafCharm:'harvestSeal',
    grassDewPill:'pill10',herbPill:'pill10',velvetPill:'pill30',snowDewPill:'sensePill',
    redGinsengPaste:'verdantDew',ginsengVelvetPill:'starElixir',ironNail:'sealBlank',craneArrow:'woodsword',
    copperRing:'frostCore',mapleChest:'starCore',copperDisk:'sealBlank',fireCharm:'rainSeal',
    mapleFireCharm:'harvestSeal',copperWard:'veinSeal',ironQiCharm:'qiTalisman'
  };
  const fineByKey=new Map();
  for(const animal of DongfuProduction.animals){
    const fineKey=animal.key+'Fine';
    fineByKey.set(animal.key,fineKey);
    items.push({key:animal.key,name:animal.name,kind:'养殖材料',artKey:icons[animal.key],
      desc:animal.beast+'成年后每年进食产出两份。习得御兽诀后有机会增产或收获上品。'});
    items.push({key:fineKey,name:'上品·'+animal.name,kind:'养殖材料',artKey:icons[animal.key],baseMaterial:animal.key,
      desc:animal.beast+'产出的上品材料。可高价出售，也可代替普通'+animal.name+'，制作时优先使用普通材料。'});
    sellPrices[animal.key]=40;
    sellPrices[fineKey]=65;
  }
  for(const r of DongfuProduction.all){
    sellPrices[r.key]=r.price;
    // The sale-price table is also used by orders and the numeric editor.
    Object.defineProperty(r,'price',{enumerable:false,get:()=>sellPrices[r.key]});
    if(['sealBlank','returnTalisman','qiTalisman'].includes(r.key))continue;
    const def=items.find(d=>d.key===r.key)||{key:r.key};
    if(!items.includes(def))items.push(def);
    Object.assign(def,{name:r.name,kind:'工坊商品',artKey:icons[r.key],desc:r.desc+'可出售或交付委托。'});
  }
  const rawPrices=[25,40,60,100,145];
  const gearPrices={
    'eq:woodsword':100,'eq:stormsword':230,'eq:riverblade':530,'eq:duskblade':890,'eq:cloudblade':1430,
    'eq:hempcoat':110,'eq:willowcoat':255,'eq:ironarmor':265,'eq:mistcoat':890,'eq:starcoat':1430,
    'eq:relicSeal':135,'eq:relicPearl':290,'eq:fieldcharm':205,'eq:jade':505,
    'eq:flightQingfeng':85,'eq:flightChixia':325,'eq:flightShuanghua':700,
    'eq:flightZidian':1320,'eq:flightJinque':2270
  };
  GameRules.define('market.quality','采集获得本级正材概率（%）','采集',58,0,100,1);
  for(const [type,name,count] of [['wood','木材',3],['ore','矿石',3],['herb','花草',2]]){
    for(let lv=1;lv<=5;lv++){
      const label=name+' '+lv+'级';
      GameRules.define('gather.count.'+type+':'+lv,label+' · 采尽掉落件数','采集',count,1,999,1);
      GameRules.define('gather.quality.'+type+':'+lv,label+' · 每件正材概率 %（-1 随通用值）','采集',-1,-1,100,1);
    }
  }
  GameRules.define('market.core','筑基丹引售价','宗门市集',800,1,100000,1);
  GameRules.table('market.sale','成品与杂料收购价',sellPrices);
  GameRules.table('market.raw','各级原料收购价',rawPrices);
  GameRules.table('market.gear','装备收购价',gearPrices);
  window.DongfuMarket={
    items,scrapByType,sellPrices,rawPrices,gearPrices,fineByKey,
    get qualityPercent(){return GameRules.get('market.quality');},
    get corePrice(){return GameRules.get('market.core');}
  };
})();
