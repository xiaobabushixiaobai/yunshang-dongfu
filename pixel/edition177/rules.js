window.GameRules=(()=>{
  const store='dongfu.base.rules.v1', specs=new Map();let values={};
  const previousPrices=new Map();
  const previousRealmExp=Object.freeze([2880,4320,6480,14400,18000,21600,43200,54000,64800]);
  let marketVersion=0;
  // Price tables register after the stored configuration is read. Only migrate exact
  // historical defaults, whether the configuration came from storage or an import.
  function priceDefaults(prefix,table,version=1){
    for(const [id,prior] of Object.entries(table)){
      const key=prefix+'.'+id;
      if(!previousPrices.has(key))previousPrices.set(key,[]);
      previousPrices.get(key).push({version,prior});
      if(marketVersion<version&&values[key]===prior)delete values[key];
    }
  }
  function upgradeDefaults(snapshot,importing=false){
    const next={...snapshot?.values};
    const version=snapshot?.marketVersion||0;
    if(!importing)marketVersion=version;
    // The deer moved from the starter shop to the second farm tier in V81.
    if((snapshot?.marketVersion||0)<2){
      if(next['market.sale.deerVelvet']===40)delete next['market.sale.deerVelvet'];
      if(next['market.sale.deerVelvetFine']===65)delete next['market.sale.deerVelvetFine'];
    }
    if(!snapshot?.recipeCatalogVersion){
      const replacements={
        'alchemy.recipe.herbPill.out':[1,2],'forge.recipe.sealBlank.hours':[8,6],
        'paper.recipe.returnTalisman.hours':[2,3],'paper.recipe.returnTalisman.out':[1,2],
        'paper.recipe.returnTalisman.cost.woodChips.n':[3,2],
        'market.sale.herbPill':[180,150],'market.sale.qiTalisman':[170,230],'market.sale.returnTalisman':[170,125]
      };
      for(const [key,[prior,current]] of Object.entries(replacements))if(next[key]===prior)next[key]=current;
    }
    // Old full exports also contain unchanged default thresholds. Individual edits
    // and other explicit values take precedence, even when imported without metadata.
    if(!snapshot?.realmCurveVersion && (!importing||previousRealmExp.every((_,i)=>Object.hasOwn(next,'realm.exp.'+i)))){
      previousRealmExp.forEach((prior,i)=>{
        const key='realm.exp.'+i;
        if(next[key]!==prior)return;
        if(importing&&specs.has(key))next[key]=specs.get(key).base;
        else delete next[key];
      });
    }
    if(version<3){
      // Before V82 a custom raw price applied to both gathering and monster loot.
      const prior=version?[25,50,100,200,400]:[25,40,60,100,145];
      prior.forEach((base,i)=>{
        const price=next['market.raw.'+i];
        if(price!=null&&price!==base)next['market.gather.'+i]??=price;
      });
    }
    if(importing)for(const [key,history] of previousPrices){
      if(specs.has(key)&&history.some(v=>version<v.version&&next[key]===v.prior))next[key]=specs.get(key).base;
    }
    for(const key of Object.keys(next)){
      if(!/^(alchemy|forge|paper)\.recipe\.[^.]+\.hours$/.test(key))continue;
      const yearsKey=key.slice(0,-5)+'years';
      if(!Object.hasOwn(next,yearsKey))next[yearsKey]=next[key];
      delete next[key];
    }
    if(snapshot?.altarTimingVersion>=1||(importing&&!Object.hasOwn(next,'core.mana_gather')))return next;
    const oldRates=[[2,4,1],[3,6,1.25],[4,9,1.5],[6,12,1.75]];
    for(const [tier,rates] of oldRates.entries())for(const [i,field] of ['gather','absorb','conversion'].entries()){
      const key='altar.'+tier+'.'+field;
      if(next[key]===rates[i])delete next[key];
    }
    delete next['core.mana_gather'];
    return next;
  }
  try{values=upgradeDefaults(JSON.parse(localStorage.getItem(store)));}catch{}
  function define(key,label,group,base,min=0,max=1000000,step=1){
    if(!specs.has(key))specs.set(key,{key,label,group,base,min,max,step});
    return get(key);
  }
  function valid(s,v){return Number.isFinite(v)&&v>=s.min&&v<=s.max&&(s.step!==1||Number.isInteger(v));}
  function get(k){const s=specs.get(k);return s&&(valid(s,values[k])?values[k]:s.base);}
  function snapshot(){return {schema:1,altarTimingVersion:1,recipeCatalogVersion:1,marketVersion:8,realmCurveVersion:2,values:{...Object.fromEntries(Array.from(specs.keys(),k=>[k,get(k)])),...values}};}
  function put(next){
    if(next?.schema!==1||!next.values||typeof next.values!=='object'||Array.isArray(next.values))throw Error('基础数值格式无效');
    const incoming=upgradeDefaults(next,true);
    for(const [k,v] of Object.entries(incoming))if(!Number.isFinite(v)||specs.has(k)&&!valid(specs.get(k),v))throw Error('数值超出范围：'+(specs.get(k)?.label||k));
    const merged={...values,...incoming};
    localStorage.setItem(store,JSON.stringify({schema:1,altarTimingVersion:1,recipeCatalogVersion:1,marketVersion:8,realmCurveVersion:2,values:merged}));values=merged;
  }
  const names={minYears:'累计修行年限',years:'每批制作时间（游戏年）',realmLayer:'可用炼气层数',cost:'用料',n:'数量',lv:'材料等级',atk:'攻击',def:'防御',hp:'生命',value:'效力',rank:'工坊阶位',out:'产量',speed:'移速倍率',drain:'每秒耗气',slots:'容量',capacity:'容量',absorb:'每秒吸收',gather:'每秒聚气',bonus:'加成',price:'售价',altar:'阵阶',harvest:'收获',seconds:'秒'};
  const bound=new WeakSet();
  function table(id,group,obj,label=group){
    if(!obj||typeof obj!=='object'||bound.has(obj))return;bound.add(obj);
    const rowKey=row=>row?.key||row?.type&&row.type+'-'+(row.lv||1);
    const counts=new Map();
    if(Array.isArray(obj))for(const row of obj){const key=rowKey(row);counts.set(key,(counts.get(key)||0)+1);}
    for(const [k,v] of Object.entries(obj)){
      const isRow=Array.isArray(obj)&&v&&typeof v==='object';
      const named=isRow&&rowKey(v),stable=named&&counts.get(named)===1?named:k;
      const path=id+'.'+stable,caption=label+' / '+(isRow?(v.name||v.key||v.type||('第 '+(+k+1)+' 项')):(names[k]||(/^\d+$/.test(k)?'第 '+(+k+1)+' 项':k)));
      if(typeof v==='number' && !['frame','row'].includes(k)){
        const min=k==='years'?.000001:id==='realm.exp'||['lv','out','slots','capacity','speed','rank','realmLayer','n'].includes(k)?1:0;
        define(path,caption,group,v,Math.min(v,min),k==='realmLayer'?9:k==='lv'||k==='rank'?5:1000000,k==='years'||k==='conversion'||!Number.isInteger(v)?.01:1);
        Object.defineProperty(obj,k,{enumerable:true,configurable:true,get:()=>get(path)});
      }else if(v&&typeof v==='object')table(path,group,v,caption);
    }
  }
  return {define,get,put,snapshot,table,specs,priceDefaults,previousRealmExp};
})();
