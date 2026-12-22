(()=>{
  'use strict';
  const lib=DongfuRecipeLibrary,$=id=>document.getElementById(id);
  for(const [id,label,data] of [
    ['alchemy.recipe','炼丹',DongfuWorkshop.recipes.alchemy],['forge.recipe','炼器',DongfuWorkshop.recipes.forge],
    ['paper.recipe','制符',DongfuWorkshop.recipes.talismans],['trade','宗门商品',SectTrades.stock]
  ])GameRules.table(id,label,data);
  let catalog,rows=[],selected=null,dirty=false,original='';
  if(location.protocol==='file:'){
    const script=document.createElement('script');script.src='pixel/recipes/offline.js';
    script.onload=()=>updateDownload($('productIcon').getAttribute('src'));
    document.head.append(script);
  }
  function updateDownload(src){
    if(!src?.endsWith('.png'))return;
    const link=$('downloadIcon'),bytes=window.recipePngs?.[src];
    link.href=bytes?'data:image/png;base64,'+bytes:src;
    link.hidden=location.protocol==='file:'&&!bytes;
  }
  const rowState=key=>JSON.stringify(lib.snapshot().recipes.find(r=>r.key===key)||null);
  function message(msg='',error=false){$('status').textContent=msg;$('status').classList.toggle('error',error);}
  function leave(){return !dirty||confirm('此配方尚未保存，要放弃本次编辑吗？');}
  function showList(){
    const query=$('search').value.trim().toLowerCase(),nav=$('list');
    rows=lib.list();
    nav.replaceChildren();
    for(const [track,title] of Object.entries(lib.tracks)){
      const matches=rows.filter(r=>r.track===track&&r.name.toLowerCase().includes(query));
      if(!matches.length)continue;
      const heading=document.createElement('h3');heading.textContent=title+' · '+matches.length;nav.append(heading);
      for(const r of matches){
        const b=document.createElement('button');b.type='button';b.textContent=r.name;
        b.setAttribute('aria-current',String(r.key===selected));b.onclick=()=>{if(r.key!==selected&&leave())open(r.key);};nav.append(b);
      }
    }
    if(!nav.childElementCount)nav.textContent='没有找到匹配的配方。';
  }
  function options(select,initial=''){
    select.replaceChildren(new Option('选择材料',''));
    const groups=new Map();
    for(const m of catalog.values()){
      if(selected&&m.id==='item:'+selected)continue;
      let group=groups.get(m.group);
      if(!group){group=document.createElement('optgroup');group.label=m.group;groups.set(m.group,group);select.append(group);}
      group.append(new Option(m.label+(m.part.lv?' · '+m.part.lv+'级':''),m.id));
    }
    select.value=initial;
  }
  function ingredient(part){
    const tr=$('ingredients').insertRow(),pick=document.createElement('select'),qty=document.createElement('input');
    pick.required=true;pick.setAttribute('aria-label','选择材料');options(pick,part?lib.partId(part):'');
    qty.type='number';qty.required=true;qty.min='1';qty.max='1000000';qty.step='1';qty.value=part?.n??1;qty.setAttribute('aria-label','材料数量');
    tr.insertCell().append(pick);tr.insertCell();tr.insertCell().append(qty);tr.insertCell();
    const b=document.createElement('button');b.type='button';b.className='remove';b.textContent='移除';b.setAttribute('aria-label','移除这一行材料');
    b.onclick=()=>{tr.remove();dirty=true;preview();};tr.insertCell().append(b);
    return pick;
  }
  function readCost(){return Array.from($('ingredients').rows,tr=>({
    ...catalog.get(tr.querySelector('select').value)?.part,n:tr.querySelector('input').valueAsNumber
  }));}
  function draft(){
    return {key:selected,name:$('name').value,track:$('track').value,rank:Number($('rank').value),
      cost:readCost(),years:$('years').valueAsNumber,out:$('out').valueAsNumber,multiplier:$('multiplier').valueAsNumber};
  }
  function preview(){
    for(const tr of $('ingredients').rows){
      const m=catalog.get(tr.querySelector('select').value),n=tr.querySelector('input').valueAsNumber;
      tr.cells[1].textContent=m?m.price:'—';tr.cells[3].textContent=m&&Number.isInteger(n)&&n>0?String(m.price*n):'—';
    }
    const input=draft(),current=rows.find(r=>r.key===selected);
    $('addBtn').disabled=input.cost.length>=lib.materialLimit;
    $('ingredientsTitle').textContent='所需材料（'+input.cost.length+' / '+lib.materialLimit+'）';
    const name=lib.productName(input,catalog,rows);
    const showIcon=!!name&&input.cost.some(p=>catalog.has(lib.partId(p)));
    $('productPreview').hidden=!showIcon;
    if(showIcon){
      const recipe=(!dirty&&current)?current:{...input,name,iconVersion:1};
      const src=lib.iconSource(recipe);
      if($('productIcon').getAttribute('src')!==src)$('productIcon').src=src;
      $('productName').textContent=recipe.name;
      const download=$('downloadIcon');
      const icon=$('productIcon');
      download.hidden=false;
      download.download=recipe.name.replace(/[\\/:*?"<>|]/g,'_')+'.png';
      if(src.endsWith('.png'))updateDownload(src);
      else if(location.protocol==='file:')download.hidden=true;
      else icon.decode().then(()=>{
        if(icon.getAttribute('src')!==src)return;
        const canvas=document.createElement('canvas');
        canvas.width=icon.naturalWidth;canvas.height=icon.naturalHeight;
        canvas.getContext('2d').drawImage(icon,0,0);
        download.href=canvas.toDataURL('image/png');download.hidden=false;
      }).catch(()=>{});
    }
    try{
      const q=lib.quote(input.cost,input.out,input.multiplier,catalog);
      $('total').textContent=q.total;$('price').textContent=q.price;
      const fee=DongfuMarket.craftFee(input);
      $('batchMargin').textContent='每批加工费 '+fee+' 灵石，按普售扣除材料和加工费后可得 '+(q.price*input.out-q.total-fee)+' 灵石'+
        (input.track==='alchemy'?'。宗门借炉另收费。':'。');
      if(dirty)message();
    }catch(e){
      $('batchMargin').textContent='';
      $('total').textContent='—';$('price').textContent='—';
      if(dirty)message(e.message,true);
    }
  }
  function open(key=null){
    catalog=lib.materials();const r=lib.list().find(row=>row.key===key);
    selected=r?.key??null;dirty=false;original=rowState(selected);
    $('formTitle').textContent=r?'编辑配方':'新增配方';$('saveBtn').textContent=r?'保存配方':'生成并保存配方';
    $('name').value=r?.autoName?'':(r?.name??'');$('track').value=r?.track??'alchemy';$('track').disabled=!!r;
    $('rank').value=r?.rank??1;$('years').value=r?.years??1;$('out').value=r?.out??1;
    const baseCost=r?.cost.reduce((sum,c)=>sum+catalog.get(lib.partId(c)).price*c.n,0);
    $('multiplier').value=r?.multiplier??(baseCost?Number((r.price*r.out/baseCost).toPrecision(12)):2);
    $('ingredients').replaceChildren();
    for(const c of r?.cost??[null])ingredient(c);
    showList();preview();message();
  }
  $('form').addEventListener('input',()=>{dirty=true;preview();});
  $('addBtn').onclick=()=>{dirty=true;ingredient().focus();preview();};
  $('newBtn').onclick=()=>{if(leave()){open();$('name').focus();}};
  $('search').oninput=showList;
  $('form').onsubmit=event=>{
    event.preventDefault();
    try{
      if(selected&&rowState(selected)!==original)throw Error('此配方已在其他页面更新，请重新打开后再编辑。');
      const r=lib.save(draft());
      $('search').value='';open(r.key);message('已保存「'+r.name+'」，单价 '+r.price+' 灵石。');
    }catch(e){message(e.message,true);}
  };
  $('exportBtn').onclick=()=>{
    try{
      const data=lib.snapshot();
      if(!data.recipes.length){message('尚无新增或修改的配方可导出。');return;}
      const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
      const a=document.createElement('a');a.href=url;a.download='云上洞府-工坊配方.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
      message('已导出 '+data.recipes.length+' 个新增或修改的配方。');
    }catch(e){message(e.message,true);}
  };
  $('importBtn').onclick=()=>{if(leave())$('importFile').click();};
  $('importFile').onchange=async()=>{
    const file=$('importFile').files[0];if(!file)return;
    try{const data=JSON.parse(await file.text());lib.merge(data);open(data.recipes[0]?.key);message('已导入 '+data.recipes.length+' 个配方。');}
    catch(e){message('导入失败。'+e.message,true);}
    finally{$('importFile').value='';}
  };
  window.addEventListener('storage',event=>{
    if(event.key!==lib.storageKey&&event.key!==null)return;
    if(!dirty){open(selected);return;}
    catalog=lib.materials();for(const tr of $('ingredients').rows){const s=tr.querySelector('select');options(s,s.value);}
    showList();preview();message('配方目录已更新，当前编辑内容已保留。');
  });
  try{open();}catch(e){message('无法读取配方。'+e.message,true);}
})();
