(() => {
  'use strict';
  const scrapByType = {ore:'stoneChips', wood:'woodChips', herb:'tenderLeaf'};
  const items = [
    {key:'stoneChips',name:'碎石',kind:'采集杂料',desc:'矿脉边缘敲下的小石子，宗门收作铺路石料。'},
    {key:'woodChips',name:'碎木',kind:'采集杂料',desc:'削下的木片，可作炉薪锻造铁钉、赤铜环和各阶锻材。'},
    {key:'tenderLeaf',name:'嫩叶',kind:'采集杂料',desc:'灵草尚未凝聚药性的嫩叶，可售与宗门。'},
    {key:'foundationCore',name:'赤霄筑基丹方',formula:true,kind:'突破丹方',artKey:'book_water',desc:'炼气圆满筑基。购入即学会赤霄筑基丹的炼法，永久有效。'},
    {key:'foundationPill',name:'筑基丹',kind:'破境丹药',artKey:'starElixir',desc:'凝聚丹田真元的灵丹。宗门收购的成丹，可出售换取灵石。'}
  ];
  items.push({key:'herbPill',name:'百草丸',kind:'丹房商品',artKey:'pill10',desc:'以枫露叶和嫩叶炼成的商品丹丸，可出售换取灵石。'},
    {key:'realmGift2',name:'二层引气玉',kind:'旧版材料',artKey:'arrayJade',desc:'突破已无需此物，可在仙丹炉出售。'},
    {key:'realmGift3',name:'青篁破境丹方',formula:true,kind:'突破丹方',artKey:'book_water',desc:'炼气二层升三层。购入即学会青篁破境丹的炼法，永久有效。'},
    {key:'realmGift4',name:'四层聚元玉',kind:'旧版材料',artKey:'arrayJade',desc:'突破已无需此物，可在仙丹炉出售。'},
    {key:'realmGift5',name:'澄心破境丹方',formula:true,kind:'突破丹方',artKey:'book_water',desc:'炼气四层升五层。购入即学会澄心破境丹的炼法，永久有效。'},
    {key:'realmGift6',name:'六层灵泉玉',kind:'旧版材料',artKey:'arrayJade',desc:'突破已无需此物，可在仙丹炉出售。'},
    {key:'realmGift7',name:'月华破境丹方',formula:true,kind:'突破丹方',artKey:'book_water',desc:'炼气六层升七层。购入即学会月华破境丹的炼法，永久有效。'},
    {key:'realmGift8',name:'八层玄霜玉',kind:'旧版材料',artKey:'arrayJade',desc:'突破已无需此物，可在仙丹炉出售。'},
    {key:'realmGift9',name:'凝霜破境丹方',formula:true,kind:'突破丹方',artKey:'book_water',desc:'炼气八层升九层。购入即学会凝霜破境丹的炼法，永久有效。'});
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
    icons[animal.key]??=animal.key;
    const fineKey=animal.key+'Fine';
    fineByKey.set(animal.key,fineKey);
    items.push({key:animal.key,name:animal.name,kind:'养殖材料',artKey:icons[animal.key],
      desc:animal.beast+'成年后每年进食产出两份。习得御兽诀后有机会增产或收获上品。'});
    items.push({key:fineKey,name:'上品·'+animal.name,kind:'养殖材料',artKey:icons[animal.key],baseMaterial:animal.key,
      desc:animal.beast+'产出的上品材料。可高价出售，也可代替普通'+animal.name+'，制作时优先使用普通材料。'});
    sellPrices[animal.key]=40;
    sellPrices[fineKey]=65;
  }
  // The guild pays the full material valuation on orders, even when cash buyback is lower.
  const previousRaw=[25,40,60,100,145],rawPrices=[25,50,100,200,400];
  const gatherPrices=[15,20,30,50,90];
  const isGathered=type=>type==='wood'||type==='ore'||type==='herb';
  const materialPrice=(type,lv)=>(isGathered(type)?gatherPrices:rawPrices)[lv-1];
  const productKeys=new Set(DongfuProduction.all.map(r=>r.key));
  function orderUnit(part,price){
    // A crafted item's higher sale price is already included in the order.
    if(part.type==='item'&&productKeys.has(part.key))return price*1.25;
    const base=isGathered(part.type)?Math.max(rawPrices[part.lv-1],price):price;
    return base*8;
  }

  const fees={product:[0,50,100,200,400],gear:[0,1000,2000,4000,8000]};
  const isBreakthrough=recipe=>!!recipe.formulaKey;
  function craftFee(recipe){
    if(isBreakthrough(recipe))return 0;
    const row=recipe.gear?fees.gear:fees.product;
    return row[(recipe.lv||recipe.rank||1)-1]||0;
  }
  function craftedPrice(d){
    // The smith pays the crafting fee back once. Quality scales the value of the finished piece.
    return craftFee({gear:true,lv:d.gearLevel})+500*2**(d.gearLevel-1)*(1+d.quality/2);
  }
  for(const [key,name,price] of DongfuProduction.retired){
    sellPrices[key]=price;
    if(!['sealBlank'].includes(key))items.push({key,name,kind:'旧版商品',artKey:icons[key]||'starElixir',desc:'旧版工坊成品，可在宗门出售。'});
  }
  for(const r of DongfuProduction.all){
    sellPrices[r.key]=r.price;
    Object.defineProperty(r,'price',{enumerable:false,get:()=>sellPrices[r.key]});
    if(r.mana||['returnTalisman','qiTalisman'].includes(r.key))continue;
    const def=items.find(d=>d.key===r.key)||{key:r.key};
    if(!items.includes(def))items.push(def);
    Object.assign(def,{name:r.name,kind:r.intermediate?'工坊材料':r.boost?'增益符箓':r.tradeOnly?'商货':'工坊商品',artKey:icons[r.key],desc:r.desc});
  }
  // Earlier saves exported the single-piece defaults. Keep manually edited prices.
  GameRules.priceDefaults?.('market.sale',{ironNail:2150,copperRing:4500},8);
  GameRules.priceDefaults?.('forge.recipe.ironNail',{out:1,years:1},8);
  GameRules.priceDefaults?.('forge.recipe.copperRing',{out:1,years:1},8);
  // Old exports include per-ingredient defaults as well as the sale table.
  for(let lv=1;lv<=5;lv++)GameRules.priceDefaults?.('forge.recipe.forgeBase'+lv+'.cost.ore-'+lv,{n:2},8);
  GameRules.priceDefaults?.('alchemy.recipe.commercePill2.cost.pinkLotus',{n:12},8);
  GameRules.priceDefaults?.('alchemy.recipe.commercePill4.cost.iceLotus',{n:16},8);
  GameRules.priceDefaults?.('market.raw',previousRaw);
  GameRules.priceDefaults?.('market.sale',{grassDewPill:110,snowDewPill:190,herbPill:150,qiTalisman:230},3);
  const former={grassDewPill:1320,herbPill:1800,mapleDewPowder:1080,snowDewPill:2880,dewPill3:6300,dewPill4:13560,dewPill5:30480,
    ironNail:540,copperRing:1140,carvedBox3:18540,carvedBox4:39120,carvedBox5:86100,qiTalisman:2760,mapleFireCharm:4020,
    lightCharm3:9840,lightCharm4:21360,lightCharm5:46020,pill10:100,pill30:100,pill50:160,returnTalisman:1500};
  for(const [i,a] of DongfuProduction.animals.entries()){
    former[a.key]=40*2**Math.floor(i/2);
    former[a.key+'Fine']=65*2**Math.floor(i/2);
  }
  GameRules.priceDefaults?.('market.sale',former,7);
  GameRules.table('market.production','每批加工费',fees.product);
  GameRules.table('market.equipment','每件装备打造费',fees.gear);
  // Keep price indices for saved settings. The even layers are buyback only.
  const jadePrices=[1200,3000,4500,7200,11500,18400,29500,47200];
  GameRules.table('market.jade','仙丹炉丹方与旧玉估价（二层起）',jadePrices);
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
  GameRules.priceDefaults?.('market',{core:800},5);
  GameRules.define('market.core','赤霄筑基丹方售价','宗门市集',75400,1,100000,1);
  GameRules.table('market.sale','成品与杂料收购价',sellPrices);
  GameRules.table('market.raw','妖兽材料及采集委托基价',rawPrices);
  GameRules.table('market.gather','木材、矿石、灵草直接售价',gatherPrices);
  GameRules.table('market.gear','装备收购价',gearPrices);
  window.DongfuMarket={
    items,scrapByType,sellPrices,rawPrices,gatherPrices,materialPrice,orderUnit,gearPrices,fineByKey,craftFee,craftedPrice,isBreakthrough,jadePrices,
    get qualityPercent(){return GameRules.get('market.quality');},
    get corePrice(){return GameRules.get('market.core');}
  };
})();
