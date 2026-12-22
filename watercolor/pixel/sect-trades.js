(() => {
  'use strict';
  const stock={
    alchemy:[['herb',1,3],['herb',2,6],['ore',1,3],['wood',1,3],['herb',4,24]],
    forge:[['ore',1,3],['ore',2,6],['ore',3,12],['wood',1,3],['wood',2,6],['wood',3,12]],
    seeds:[['spiritSeed',0,6]],beasts:[['craneChick',0,18],['qilinCub',0,22]],
    arrays:[['arraySand',0,5],['arrayJade',0,8]]
  };
  window.GameRules?.priceDefaults?.('trade.forge',{'2.2':100,'5.2':100});
  for(const rows of Object.values(stock))for(const row of rows)row[2]*=10;
  const goods=[
    {key:'craneChick',name:'云鹤幼雏',kind:'灵兽幼崽',beast:'sky',desc:'御兽峰出售的幼鹤，可收入储物戒收藏。'},
    {key:'qilinCub',name:'瑞麒幼崽',kind:'灵兽幼崽',beast:'land',desc:'御兽峰出售的小瑞麒，可收入储物戒收藏。'},
    {key:'arraySand',name:'朱砂阵粉',kind:'阵法材料',icon:['herb',4],desc:'阵法阁布置聚灵阵所需的灵砂。'},
    {key:'arrayJade',name:'引气阵玉',kind:'阵法材料',icon:['ore',2],desc:'阵法阁布置聚灵阵所需的阵眼。'}
  ];
  const jobs=[['wood','修廊备木'],['herb','丹房征草'],['ore','剑胚备矿']];
  function commission(index,season) {
    const [type,title]=jobs[index],lv=1+(Math.floor(season/2)+index)%3,n=2+(season+index)%3;
    return {title,type,lv,n,pay:n*(lv*4+2)*12};
  }
  const materialNames={wood:'修廊备木',herb:'丹房征草',ore:'剑胚备矿',sky:'征集飞羽',land:'征集兽材'};
  const rank=n=>Number.isInteger(n)?Math.max(0,Math.min(5,n)):0;
  const rankKeys=[...Object.keys(materialNames),'till','water'];
  const historyKeys=['meditate','harvest','sold','order','seed','pill','swordReport'];
  function ranks(source){return Object.fromEntries(rankKeys.map(k=>[k,rank(source?.[k])]));}
  function boardAt(book,round,skills,salePrice,allowed,cropTier=1){
    if(book.board?.round===round)return book.board;
    const levels=ranks(Object.fromEntries(rankKeys.map(k=>[k,skills[k]?.lv])));
    if(!Object.keys(materialNames).some(k=>levels[k]))return null;
    const pool=DongfuProduction.all.filter(r=>r.tradeOnly&&(!allowed||allowed(r)));
    if(!pool.length)return null;
    const product=pool[round%pool.length];
    // One workstation can supply the featured goods in up to five of the six years.
    const batches=Math.max(1,Math.min(2,Math.floor(5/product.years)));
    const productCount=Math.min(10,product.out*batches);
    return book.board={round,levels,cropTier,salePrice,productKey:product.key,productCount,states:Array(6).fill('open')};
  }
  // Append a seventh slot without moving the six saved requests. A six-year craft needs stock on hand.
  function addGearRequest(board,eligible,stocked){
    if(!board||board.gearKey)return false;
    const pool=DongfuMountainGear.recipes.filter(r=>eligible(r)&&(r.years<=5||stocked(r)));
    if(!pool.length)return false;
    const held=pool.filter(stocked),choices=held.length?held:pool;
    board.gearKey=choices[board.round%choices.length].key;
    board.states[6]='open';
    return true;
  }
  function premium(job,round,i){
    if(job.type==='gear')return 1.85;
    if(job.type==='item')return 1.85;
    if(job.type==='plant')return 1.75;
    if(job.type==='crop')return 1.65;
    return [1.35,1.5,1.65][(round+i)%3];
  }
  function requests(board,plants){
    const {levels,round}=board,types=Object.keys(materialNames).filter(k=>levels[k]);
    const farm=levels.till&&levels.water&&levels.herb;
    return board.states.map((_,i)=>{
      if(i===6){
        const recipe=DongfuMountainGear.recipes.find(r=>r.key===board.gearKey);
        return {type:'gear',key:recipe.key,title:recipe.name+'收购',lv:recipe.lv,n:1};
      }
      if(i===5){
        const product=DongfuProduction.all.find(r=>r.key===board.productKey);
        if(product)return {type:'item',key:product.key,title:product.name+'收购',n:board.productCount??10};
        const [key,title]=[['herbPill','百草丸收购'],['ironNail','铁钉收购'],['qiTalisman','聚气符收购']][round%3];
        return {type:'item',key,title,n:10};
      }
      if(farm&&i===0)return {title:'药圃收成',type:'crop',n:10};
      if(farm&&i===4){
        // Freeze the selection when the board opens, including across breakthroughs and reloads.
        const pool=plants;
        const key=pool[round%pool.length].key;
        return {title:'时令灵植',type:'plant',key,n:10};
      }
      const type=types[(round+i-(farm?1:0))%types.length];
      const lv=1+(round+Math.floor(i/types.length))%levels[type],n=2+i+round%2;
      return {title:materialNames[type],type,lv,n};
    });
  }
  function ledger(raw) {
    const uint=n=>Number.isSafeInteger(n)&&n>=0;
    const orders=jobs.map((_,i)=>{
      const j=raw?.orders?.[i];
      return j && uint(j.season) && ['accepted','paid'].includes(j.state)?{season:j.season,state:j.state}:null;
    });
    const stored=raw?.board,levels=ranks(stored?.levels);
    const board=uint(stored?.round)&&Object.keys(materialNames).some(k=>levels[k])?
      {round:stored.round,levels,cropTier:uint(stored.cropTier)?Math.max(1,Math.min(5,stored.cropTier)):1,productKey:stored.productKey,
       productCount:uint(stored.productCount)&&stored.productCount>0?stored.productCount:undefined,
       salePrice:uint(stored.salePrice)&&stored.salePrice>0?stored.salePrice*(raw.currencyVersion===2?1:10):50,states:Array.from({length:6},(_,i)=>['accepted','paid'].includes(stored.states?.[i])?stored.states[i]:'open')}:null;
    if(board&&stored.gearKey&&window.DongfuMountainGear?.recipes.some(r=>r.key===stored.gearKey)){
      board.gearKey=stored.gearKey;
      if(uint(stored.gearPaid))board.gearPaid=stored.gearPaid;
      board.states[6]=['accepted','paid'].includes(stored.states?.[6])?stored.states[6]:'open';
    }
    const milestones=Object.fromEntries(historyKeys.map(k=>[k,raw?.milestones?.[k]===true]));
    const supply=raw?.materialSupply;
    const materialSupply=uint(supply?.year)?{year:supply.year,bought:Object.fromEntries(
      Object.entries(supply.bought||{}).filter(([key,n])=>/^(wood|ore|herb)\/[1-5]$/.test(key)&&uint(n)&&n<=3)
    )}:null;
    const bambooChests=Array.from({length:3},(_,i)=>uint(raw?.bambooChests?.[i])?raw.bambooChests[i]:null);
    const bambooSeed=uint(raw?.bambooSeed)?raw.bambooSeed:(raw?.currencyVersion||raw?.coins?0x42acbe19:crypto.getRandomValues(new Uint32Array(1))[0]);
    return {currencyVersion:2,plantersBought:uint(raw?.plantersBought)?raw.plantersBought:0,materialSupply,bambooChests,bambooSeed,coins:uint(raw?.coins)?raw.coins*(raw.currencyVersion===2?1:10):300,orders,board,milestones,arrayUntil:uint(raw?.arrayUntil)?raw.arrayUntil:0};
  }
  window.SectTrades=Object.freeze({stock,goods,jobs,commission,ledger,boardAt,addGearRequest,requests,premium});
})();
