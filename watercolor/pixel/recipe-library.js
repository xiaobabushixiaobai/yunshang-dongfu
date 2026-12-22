// Shared by the game and the standalone recipe editor. Prices are in spirit stones per piece.
window.DongfuRecipeLibrary=(()=>{
  'use strict';
  const materialLimit=4;
  const storageKey='dongfu.workshop.recipes.v1';
  const tracks={alchemy:'炼丹',forge:'炼器',talismans:'制符'};
  const generatedIcons=new Map();
  const base=new Map();
  for(const [track,rows] of Object.entries(DongfuWorkshop.recipes)){
    for(const row of rows)base.set(row.key,{track,row});
  }
  const originalSell=Object.getOwnPropertyDescriptors(DongfuMarket.sellPrices);
  const originalItems=[...SectTrades.goods,...DongfuWorkshop.goods,...DongfuMarket.items,...DongfuRecipeMaterials.miscGoods];
  const originalNames=new Map(originalItems.map(d=>[d,d.name]));
  const applied=new Map();
  const partId=p=>p.type+':'+(p.key??p.lv);
  const customKey=k=>/^custom_[a-f0-9]{32}$/.test(k);
  const integer=(v,min,max)=>Number.isSafeInteger(v)&&v>=min&&v<=max;
  function withYears(r){
    if(!r||Object.hasOwn(r,'years')||!Object.hasOwn(r,'hours'))return r;
    const {hours,...rest}=r;
    return {...rest,years:hours};
  }
  const retired=new Set(DongfuProduction.retired.map(([key])=>key));
  function normalize(r){
    const row=withYears(r);
    if(!Array.isArray(row?.cost))return row;
    const cost=[];
    for(const c of row.cost){
      if(c?.type!=='plant'){cost.push(c);continue;}
      const key=DongfuProduction.cropKey(c.key),prev=cost.find(p=>p?.type==='plant'&&p.key===key);
      if(prev&&row.cost.some(p=>p?.type==='plant'&&DongfuProduction.cropAliases[p.key]))prev.n+=c.n;
      else cost.push({...c,key});
    }
    return {...row,cost};
  }
  function read(){
    const text=localStorage.getItem(storageKey);
    if(!text)return [];
    const data=JSON.parse(text);
    if(data?.version!==1||!Array.isArray(data.recipes))throw Error('配方数据格式有误。');
    return data.recipes.map(normalize);
  }
  function snapshot(){return {version:1,recipes:read()};}
  function list(records=read()){
    const rows=new Map(Array.from(base,([key,b])=>[key,{...b.row,price:b.row.price,track:b.track}]));
    for(const r of records)rows.set(r.key,r);
    return [...rows.values()];
  }
  function materials(records=read()){
    const out=new Map(),names={wood:'木材',ore:'矿石',herb:'花草',sky:'空中灵兽掉落',land:'陆地灵兽掉落'};
    function add(part,label,group,price){
      out.set(partId(part),{id:partId(part),part,label,group,price});
    }
    for(const [type,entries] of Object.entries(DongfuRecipeMaterials.harvestCatalog)){
      entries.forEach((r,i)=>add({type,lv:i+1},r.material,names[type],DongfuMarket.materialPrice(type,i+1)));
    }
    const usedCrops=new Set(records.flatMap(r=>Array.isArray(r?.cost)?r.cost.filter(p=>p?.type==='plant').map(p=>p.key):[]));
    for(const p of DongfuRecipeMaterials.allPlants){
      if(DongfuRecipeMaterials.PLANT_DEFS.includes(p)||usedCrops.has(p.key))
        add({type:'plant',key:p.key},p.product,'灵田收成',DongfuRecipeMaterials.cropPrice(p.key));
    }
    add({type:'plant',key:'spiritHerb'},'灵草','灵田收成',GameRules.get('shop.harvest'));
    const item=(key,label,group,price)=>add({type:'item',key},label,group,price);
    for(const {loot,tier,name} of DongfuWildSpirits.wild){
      item(loot.key,loot.name+' · '+tier+'阶 '+name,'野怪掉落',DongfuMarket.rawPrices[tier-1]);
    }
    for(const [key,,price] of [...SectTrades.stock.arrays,...DongfuRecipeMaterials.breakthroughStock(),...DongfuRecipeMaterials.legacyJades()]){
      const def=originalItems.find(d=>d.key===key);
      // Do not offer permanent scrolls as consumable ingredients. Preserve pre-existing custom recipes.
      if((def.formula||def.kind==='旧版材料')&&!records.some(r=>r?.cost?.some?.(c=>c?.type==='item'&&c.key===key)))continue;
      item(key,def.name,def.kind,price);
    }
    for(const key of Object.keys(originalSell)){
      const def=originalItems.find(d=>d.key===key);
      if(def)item(key,def.name,def.kind||'丹药与符箓',DongfuMarket.sellPrices[key]);
    }
    for(const r of list(records))item(r.key,r.name,tracks[r.track]+'成品',r.price);
    return out;
  }
  function quote(cost,out,multiplier,catalog){
    if(!Array.isArray(cost)||!cost.length)throw Error('请至少选择一种材料。');
    const used=new Set();
    let total=0;
    for(const part of cost){
      const id=partId(part),mat=catalog.get(id);
      if(!mat)throw Error('请选择有效的材料。');
      if(used.has(id))throw Error('同一种材料只需一行，请合并数量。');
      if(!integer(part.n,1,1000000))throw Error('材料数量须为 1 至 1000000 的整数。');
      used.add(id);total+=mat.price*part.n;
    }
    if(!integer(out,1,1000000))throw Error('每批产量须为正整数，最多 1000000 件。');
    if(!Number.isFinite(multiplier)||multiplier<=0||multiplier>10000)throw Error('价格倍率须大于 0，最高 10000。');
    const price=Math.max(1,Math.round(total*multiplier/out));
    if(!Number.isSafeInteger(total)||!Number.isSafeInteger(price))throw Error('金额过大，请调低数量或倍率。');
    return {total,price};
  }
  function productName(draft,catalog,rows){
    const typed=draft.name?.trim();
    if(typed)return typed;
    const primary=draft.cost.filter(p=>catalog.has(partId(p))&&p.n>0)
      .sort((a,b)=>b.n-a.n||partId(a).localeCompare(partId(b),'en'))[0];
    if(!primary)return '';
    const label=catalog.get(partId(primary)).label;
    const stem=(label.replace(/(?:嫩枝|木条|方材|根须|花瓣|矿砂|铁矿|稻谷|叶|绒)$/u,'')||label).slice(0,8);
    const suffix=draft.track==='alchemy'?'丹':draft.track==='talismans'?'符':primary.type==='ore'?'环':'佩';
    const name=stem+suffix;
    const used=new Set(rows.filter(r=>r.key!==draft.key).map(r=>r.name));
    let n=2,result=name;
    while(used.has(result))result=name+' · '+n++;
    return result;
  }
  function iconSource(recipe){
    if(recipe.drawIcon||recipe.iconVersion===1||customKey(recipe.key))return DongfuRecipeIcons.render(recipe);
    const def=originalItems.find(d=>d.key===recipe.key&&d.artKey);
    return 'pixel/xianlou/items/'+(def?.artKey||recipe.key)+'.webp';
  }
  function check(records){
    const catalog=materials(records),rows=list(records),byKey=new Map(rows.map(r=>[r.key,r]));
    const seen=new Set();
    for(const r of records){
      if(!r||(!base.has(r.key)&&!retired.has(r.key)&&!customKey(r.key))||seen.has(r.key))throw Error('配方编号无效或重复。');
      seen.add(r.key);
      if(!Object.hasOwn(tracks,r.track)||(base.has(r.key)&&base.get(r.key).track!==r.track))throw Error('工坊类型无效。');
      if(typeof r.name!=='string'||!r.name.trim()||r.name.length>60||/[<>]/.test(r.name))throw Error('请输入有效的配方名称，最多 60 字。');
      if(rows.some(other=>other.key!==r.key&&other.name===r.name))throw Error('已有同名配方，请换一个名称。');
      if(!Number.isFinite(r.years)||r.years<=0||r.years>1000000)throw Error('制作时间须大于 0，最多 1000000 游戏年。');
      if(!integer(r.rank,1,5))throw Error('配方阶位须在 1 至 5 之间。');
      if(!integer(r.price,1,Number.MAX_SAFE_INTEGER))throw Error('成品价格无效。');
      quote(r.cost,r.out,r.multiplier,catalog);
    }
    const done=new Set(),visiting=new Set();
    function visit(key){
      if(visiting.has(key))throw Error('材料形成循环，成品不能直接或间接用于制作自身。');
      if(done.has(key))return;
      visiting.add(key);
      for(const c of byKey.get(key).cost)if(c.type==='item'&&byKey.has(c.key))visit(c.key);
      visiting.delete(key);done.add(key);
    }
    for(const key of byKey.keys())visit(key);
  }
  function merge(data){
    if(data?.version!==1||!Array.isArray(data.recipes))throw Error('请选择有效的配方文件。');
    if(!data.recipes.length)return;
    const rows=new Map(read().map(r=>[r.key,r])),incoming=new Set();
    for(const input of data.recipes){
      const r=normalize(input);
      if(!r||incoming.has(r.key))throw Error('导入的配方编号重复或无效。');
      // Keep older local overrides readable, but require all new writes to fit the editor.
      if(r.cost?.length>materialLimit)throw Error('每张配方最多使用 '+materialLimit+' 种材料，请先精简「'+r.name+'」。');
      if(rows.has(r.key)&&rows.get(r.key).track!==r.track)throw Error('已有配方不能更换工坊。');
      incoming.add(r.key);rows.set(r.key,r);
    }
    const recipes=Array.from(rows.values());
    check(recipes);
    localStorage.setItem(storageKey,JSON.stringify({version:1,recipes}));
  }
  function save(draft){
    const key=draft.key||'custom_'+Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('');
    const {track,rank,years,out,multiplier}=draft;
    const catalog=materials(),cost=draft.cost.map(p=>({...catalog.get(partId(p))?.part,n:p.n}));
    const {price}=quote(cost,out,multiplier,catalog);
    const name=productName(draft,catalog,list());
    const record={key,track,name,autoName:!draft.name?.trim(),iconVersion:1,rank,years,out,multiplier,cost,price};
    merge({version:1,recipes:[record]});
    return record;
  }
  function upsert(rows,row){
    const i=rows.findIndex(x=>x.key===row.key);
    if(i===-1)rows.push(row);
    else rows[i]=row;
  }
  function remove(rows,key){
    const i=rows.findIndex(r=>r.key===key);
    if(i!==-1)rows.splice(i,1);
  }
  function apply(itemDefs){
    let records;
    try{records=read();check(records);}catch(error){console.warn('配方读取失败',error);return;}
    const keys=new Set(records.map(r=>r.key));
    for(const [key,old] of applied){
      if(keys.has(key))continue;
      const group=DongfuWorkshop.recipes[old.track],b=base.get(key);
      if(b){
        upsert(group,b.row);upsert(DongfuProduction.all,b.row);
        Object.defineProperty(DongfuMarket.sellPrices,key,originalSell[key]);
        for(const d of originalItems)if(d.key===key)d.name=originalNames.get(d);
      }else{
        for(const rows of [group,DongfuProduction.all,DongfuMarket.items,itemDefs])remove(rows,key);
        delete DongfuMarket.sellPrices[key];
      }
      applied.delete(key);
      generatedIcons.delete(key);
    }
    for(const record of records){
      const key=record.key,existing=base.get(key);
      const desc=existing?.row.desc||('由'+tracks[record.track]+'工坊制作，可用于交易或继续加工。');
      const row={...existing?.row,...record,desc};
      upsert(DongfuWorkshop.recipes[row.track],row);upsert(DongfuProduction.all,row);
      Object.defineProperty(DongfuMarket.sellPrices,key,{value:row.price,enumerable:true,configurable:true});
      if(existing){
        for(const def of originalItems)if(def.key===key)def.name=row.name;
      }else{
        const def=DongfuMarket.items.find(d=>d.key===key)||{key,kind:'工坊商品',desc};
        def.name=row.name;
        upsert(DongfuMarket.items,def);upsert(itemDefs,def);
      }
      applied.set(key,row);
      if(row.iconVersion===1||customKey(key))generatedIcons.set(key,iconSource(row));
      else generatedIcons.delete(key);
    }
  }
  return {storageKey,materialLimit,tracks,partId,snapshot,list,materials,quote,productName,iconSource,
    generatedIcon(key){
      const entry=base.get(key);
      if(!generatedIcons.has(key)&&entry?.row.drawIcon)
        generatedIcons.set(key,iconSource({...entry.row,track:entry.track}));
      return generatedIcons.get(key);
    },save,merge,apply};
})();
