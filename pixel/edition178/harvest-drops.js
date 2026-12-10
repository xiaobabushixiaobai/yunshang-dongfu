// A depleted gathering node rolls each item separately. Beasts use their own tables.
window.createHarvestDrops=function(sources,rewards,spiritRewards=new Map()){
  const choices=new Map(rewards),sourcesByKey=new Map(sources);
  let custom={};
  function gatheringRows(id){
    const type=id.split(':')[0],scrap=DongfuMarket.scrapByType[type];
    if(!scrap)return null;
    const override=GameRules.get('gather.quality.'+id);
    return {count:GameRules.get('gather.count.'+id),chance:override<0?DongfuMarket.qualityPercent:override,override,scrap};
  }
  function defaults(key){
    if(spiritRewards.has(key))return [{key:spiritRewards.get(key),qty:1,chance:50}];
    const [type,lv]=key.split(':');
    const bonus=type==='wood'?'seed_goldTree':type==='ore'?'mat:wood:'+lv:'pill10';
    return [{key:'mat:'+key,qty:type==='ore'||type==='wood'?2:1,chance:100},
      {key:bonus,qty:1,chance:35}, {key:type==='herb'?'seed_iceLotus':'qiTalisman',qty:1,chance:8}];
  }
  function restore(data){
    const next={};
    for(const [id,rows] of Object.entries(data||{})){
      if(!sourcesByKey.has(id)||!Array.isArray(rows)||gatheringRows(id))continue;
      const valid=rows.every(r=>r&&choices.has(r.key)&&Number.isInteger(r.qty)&&r.qty>=1&&r.qty<=999&&Number.isFinite(r.chance)&&r.chance>=0&&r.chance<=100);
      if(valid)next[id]=rows.map(({key,qty,chance})=>({key,qty,chance}));
    }
    custom=next;
  }
  function roll(id,bonus=0,random=Math.random){
    const gathering=gatheringRows(id);
    if(gathering){
      let primary=0;
      for(let i=0;i<gathering.count;i++)if(random()*100<gathering.chance)primary++;
      return [['mat:'+id,primary],[gathering.scrap,gathering.count-primary]]
        .filter(([,qty])=>qty>0).map(([key,qty])=>({key,qty,name:choices.get(key)}));
    }
    const result=new Map();
    for(const row of custom[id]||defaults(id)){
      if(random()*100>=row.chance)continue;
      const extra=row.key==='mat:'+id?bonus:0;
      if(extra)bonus=0;
      result.set(row.key,(result.get(row.key)||0)+row.qty+extra);
    }
    return Array.from(result,([key,qty])=>({key,qty,name:choices.get(key)}));
  }
  function edit(afterSave){
    const dlg=document.createElement('dialog');dlg.className='harvest-drop-editor';
    dlg.innerHTML='<form><header><h2>采集掉落表</h2><button type="button" data-close>关闭</button></header><label>采集物 <select data-source></select></label><p>每项独立判定，100% 必得，0% 停用。</p><div data-rows></div><footer><button type="button" data-add>添加产物</button><button type="submit">保存掉落表</button></footer></form>';
    const form=dlg.querySelector('form'),select=dlg.querySelector('[data-source]'),list=dlg.querySelector('[data-rows]');
    for(const [id,name] of sources)select.add(new Option(name,id));
    function add(row){
      const line=document.createElement('div');line.className='harvest-drop-row';
      line.innerHTML='<select aria-label="产物"></select><label>数量 <input aria-label="数量" type="number" min="1" max="999" step="1" required></label><label>概率 % <input aria-label="概率" type="number" min="0" max="100" step="any" required></label><button type="button">移除</button>';
      const pick=line.querySelector('select'),[qty,chance]=line.querySelectorAll('input');
      for(const [id,name] of rewards)pick.add(new Option(name,id));pick.value=row.key;qty.value=row.qty;chance.value=row.chance;
      line.querySelector('button').onclick=()=>line.remove();list.append(line);
    }
    function refresh(){
      const gathering=gatheringRows(select.value);
      list.replaceChildren();
      if(gathering){
        list.innerHTML='<label>采尽掉落件数 <input data-count type="number" min="1" max="999" step="1" required></label> <label>每件正材概率（%） <input data-quality type="number" min="0" max="100" step="1"></label><p data-odds></p>';
        const count=list.querySelector('[data-count]'),quality=list.querySelector('[data-quality]');
        count.value=gathering.count;quality.placeholder='通用 '+DongfuMarket.qualityPercent+'%';
        if(gathering.override>=0)quality.value=gathering.override;
        const odds=()=>{const p=quality.value===''?DongfuMarket.qualityPercent:quality.valueAsNumber;
          list.querySelector('[data-odds]').textContent=quality.validity.valid?choices.get('mat:'+select.value)+' '+p+'%　／　'+choices.get(gathering.scrap)+' '+(100-p)+'%':'';};
        quality.oninput=odds;odds();
      }else for(const row of custom[select.value]||defaults(select.value))add(row);
      dlg.querySelector('[data-add]').hidden=Boolean(gathering);
      dlg.querySelector('p').textContent=gathering?'采完一处才结算。每件单独抽取正材或杂料。概率留空时沿用通用设置。':'每项独立判定，100% 必得，0% 停用。';
    }
    select.onchange=refresh;dlg.querySelector('[data-add]').onclick=()=>add({key:spiritRewards.get(select.value)||'mat:'+select.value,qty:1,chance:100});
    dlg.querySelector('[data-close]').onclick=()=>dlg.close();
    form.onsubmit=e=>{e.preventDefault();
      if(gatheringRows(select.value)){
        const quality=list.querySelector('[data-quality]');
        GameRules.put({schema:1,values:{['gather.count.'+select.value]:list.querySelector('[data-count]').valueAsNumber,
          ['gather.quality.'+select.value]:quality.value===''?-1:quality.valueAsNumber}});
      }else custom[select.value]=Array.from(list.children,line=>{
      const [qty,chance]=line.querySelectorAll('input');
      return {key:line.querySelector('select').value,qty:qty.valueAsNumber,chance:chance.valueAsNumber};
    });afterSave();dlg.close();};
    refresh();document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.showModal();
  }
  return {roll,restore,edit,snapshot:()=>structuredClone(custom)};
};
