(() => {
  'use strict';
  const mat=(type,lv,n)=>({type,lv,n}), crop=(key,n)=>({type:'plant',key,n}), item=(key,n)=>({type:'item',key,n});
  const goods=[
    ['herbalBinder','百草丹砂','以丹露果和枫露叶研成的丹砂，可供下一道配方投料。'],
    ['moonInk','月华灵墨','用月白花瓣研成的灵墨，可供高阶配方投料。'],
    ['starElixir','星髓还真丹','宗门收购的高阶丹品。'],
    ['sealBlank','锻铁符坯','锻打成形的符坯，可供高阶配方投料。'],
    ['frostCore','寒晶符胆','淬炼成形的符胆，可供高阶配方投料。'],
    ['starCore','星纹炉心','铸有星纹的炉心，可供高阶配方投料。'],
    ['rainSeal','注灵符','绘有雨纹的商品符箓。'],
    ['harvestSeal','丰登符','绘有谷穗纹样的商品符箓。'],
    ['veinSeal','地脉符','绘有山川纹样的商品符箓。']
  ].map(([key,name,detail])=>({key,name,kind:'工坊商品',desc:detail+'可出售换取灵石。',art:'pixel/xianlou/items/'+key+'.webp'}));
  const {alchemy,forge,talismans}=DongfuProduction;
  const recipes={alchemy,forge,talismans};
  // Only settle batches reserved before the eighteen-recipe catalogue. These rows cannot be started.
  const oldBatchOutput={
    alchemy:{herbPill:1,pill10:2,verdantDew:1,pill30:2,sensePill:1,pill50:2,foundationPill:1,herbalBinder:2,moonInk:2,starElixir:2},
    forge:{sealBlank:2,frostCore:2,starCore:1},talismans:{returnTalisman:1,qiTalisman:1,rainSeal:1,harvestSeal:1,veinSeal:1}
  };
  const oldBatchRank={moonInk:3,starElixir:5,frostCore:2,starCore:4,rainSeal:2,harvestSeal:3,veinSeal:5};
  const plantSeasons={iceLotus:3,jadeOrchid:0,redFruit:1,iceGrass:3,jadeLotus:1,pinkLotus:1,purpleLotus:2,thornVine:0,sunFlower:2,goldTree:2};
  const limits=[0,6,20,48,108];
  // Longer jobs grant more practice per batch, capped for edited multi-year recipes.
  const batchXp=(rank,years)=>1+(rank||1)+Math.min(2,Math.floor(years/3));
  const names={farm:'灵植',alchemy:'丹道',forge:'器道',talismans:'符道'};
  const refineCosts=[
    [item('sealBlank',2),item('grassDewPill',2),mat('ore',2,2)],
    [item('copperRing',2),item('snowDewPill',1),mat('ore',3,3)],
    [item('copperDisk',1),item('snowDewPill',2),mat('ore',5,4)]
  ];
  const count=v=>Number.isFinite(v)?Math.max(0,Math.min(1e7,Math.floor(v))):0;
  function restore(raw) {
    const xp={};
    for(const key of Object.keys(names))xp[key]=Math.min(limits[4],count(raw?.xp?.[key]));
    const refined={};
    for(const key of Object.keys(raw?.refined||{}).filter(k=>/^eq:[a-zA-Z0-9_-]{1,60}$/.test(k))) {
      const tier=Math.min(3,count(raw?.refined?.[key]));if(tier)refined[key]=tier;
    }
    const jobs={};
    for(const track of ['alchemy','forge','talismans','alchemy2','forge2','talismans2']){
      const job=raw?.jobs?.[track];
      if(job && typeof job.key==='string' && ['product','gear','refine'].includes(job.kind) &&
        Number.isFinite(job.at) && job.at>=0 && Number.isSafeInteger(job.left) && job.left>0 &&
        Number.isFinite(job.step) && job.step>0)jobs[track]={...job};
    }
    return {xp,refined,jobs,orders:count(raw?.orders),harvest:count(raw?.harvest),vein:count(raw?.vein)};
  }
  const rank=(work,track)=>limits.filter(x=>x<=work.xp[track]).length;
  const label=(work,track)=>{
    const level=rank(work,track);
    return names[track]+' '+level+' 阶'+(level<limits.length?' · 熟练 '+work.xp[track]+'/'+limits[level]:' · 圆满');
  };
  const earn=(work,track,n)=>{work.xp[track]=Math.min(limits[4],work.xp[track]+n);};
  const commissions=[
    ['春耕备药',[crop('redFruit',6),item('herbPill',2)],32],
    ['铸坯开炉',[item('sealBlank',4),crop('redFruit',5)],45],
    ['符纸备货',[item('returnTalisman',2),crop('iceLotus',8)],70],
    ['北岭铸环',[item('copperRing',3),crop('goldTree',8)],95],
    ['秋收祭仪',[item('mapleFireCharm',2),item('redGinsengPaste',2)],140],
    ['重整符盘',[item('copperDisk',2),crop('goldTree',10)],175],
    ['护山备符',[item('copperWard',2),item('snowDewPill',3)],210],
    ['四艺会炼',[item('ginsengVelvetPill',2),item('ironQiCharm',1),item('mapleChest',2)],280]
  ];
  // Once the first commission book is complete, rotate its four master commissions.
  function order(index) {
    const repeat=Math.max(0,index-commissions.length);
    const row=commissions[index<commissions.length?index:4+repeat%4];
    const extra=index<commissions.length?0:Math.min(3,1+Math.floor(repeat/4));
    return {title:row[0],cost:row[1].map(c=>({...c,n:c.n+extra})),pay:Math.ceil((row[2]+30*extra)*12/5)*5};
  }
  GameRules.table('craft.threshold','工坊等级修为',limits);GameRules.table('craft.commissions','百工委托',commissions);window.DongfuWorkshop={goods,recipes,batchXp,oldBatchOutput,oldBatchRank,refineCosts,plantSeasons,restore,rank,label,earn,order};
})();
