// Voice lines by quest phase. Counts and rewards come from the live ledger.
window.DongfuTaskVoice=(()=>{
 const lines={
  'main-study':['葛青禾','先拆开入门礼。三本薄册，正好教你认得这山里的草木和石头。','读罢一本就试一试。看，柳枝随风摆动，顺着它的力道使御木诀。','三术都学会了？来，看看这座旧阵，正好让你试试手。'],
  'main-timber':['葛青禾','阵眼松了，得拿溪纹铁矿垫稳。再用烟柳嫩枝接上断纹，枫露叶调墨。','枝条别折得太短，续纹时两头得搭上。照着清单备齐了，就回来找我。','你瞧，阵墨沿着枝条走到头了。这枚补阵灵枢，交给你亲手安上。'],
  'main-meditate':['葛青禾','走，随我御剑去阵前。先安好灵枢，再到阵心坐下。','肩膀松一松。听见风声渐轻时，就随呼吸引灵气入丹田。','这一息比先前长多了。随我去园里，看看这点灵气还能做什么。'],
  'main-garden':['葛青禾','给你一把金穗灵稻的种子。先学沃土诀和注灵诀，我在园门口等你。','先松土，再播种。看见种子落进盆里，才好使注灵诀。','瞧，第一点绿意已经冒头了。去杂物厅问问温迟，他正收稻谷。'],
  'main-rice-order':['温迟','头一回种稻？我先给你留一张收购单，等穗子沉了再来交。','在杂物厅接下金穗稻谷的单子就好，今日不用带稻谷来。','单子收好。掌门在天岚大殿等你，别误了时辰。'],
  'main-realm':['秋闻鹤','你能引气入体了。下一步，回修炼阵静坐，把这口灵气留住。','修为圆满，备好引气丹，再试着突破。到了炼气二层，回来让我瞧瞧。','气息绵长，根基已稳。去东边的水车旁找葛青禾，他替你看过工坊了。'],
  'main-harvest':['葛青禾','你种下的金穗灵稻，该去瞧瞧了。','每年记得注灵。等稻穗熟透了，施采灵诀，谷粒就能颗颗归仓。','好沉的一把稻穗！把交单的份留出来，多的还可拿去换灵石。'],
  'main-trade':['温迟','神农院收灵植，我这里有宗门委托。两处都去走一趟吧。','售卖找叶青梧，交单找我。接了单别忘了带齐货物回来。','账目都对上了。这趟攒下的灵石，正好够你去挑挑新种子。'],
  'main-seed':['叶青梧','稻子种得好，也试试别的吧。青铃花一开，风一吹就响。','挑一粒金穗灵稻以外的种子。你若拿不定主意，我就推荐青铃花。','把种子收好。日后有了收成，记得给自己留一份炼丹用。'],
  'main-pill':['陶炉生','想炼草露丸？先收好鹤羽和稻谷，听竹林里还有三样材料，照着丹方找就好。','枫露叶、山兔角片、朱纹菌盖都齐了？来仙丹炉借炉，先制青篁药引，再炼草露丸。','闻见草叶的清香了么？火候刚好。记住这一炉的香气，下次就知道何时收丹了。'],
  'workshop-first-repair':['葛青禾','水车还能转，旧屋也有救。你想先修炼丹房，还是炼器房？','来天工坊找我，选一间工坊修缮。有了自己的炉子，往后就方便多了。','屋梁已经架稳，炉火也生起来了。回洞府瞧瞧你的新工坊吧。'],
  'sect-first-leaves':['叶青梧','这味药总差一点清苦。能帮我去采些枫露叶吗？','带露的叶子最好。用采灵诀取下，别让叶尖的汁液沾了土。','正是这股清香！我这就去试药，劳你跑这一趟。'],
  'sect-beast-ration':['白栖云','新来的小家伙挑食，唯独肯吃金穗稻谷。能不能匀些给我？','我要的是收好的谷粒。等稻穗熟了，记得用采灵诀收下。','听，它认得谷粒落在碗里的声音。今夜总算肯吃饱了。'],
  'sect-array-stones':['苏照雪','昨夜阵盘轻轻一晃，西边的阵脚松了。得用溪纹铁矿补一补。','用裂岩术取些溪纹铁矿，选纹路连贯的，才压得住阵脚。','严丝合缝。你看，阵盘上的光又连成一圈了。'],
  'sect-first-rice':['温迟','伙房想尝尝今年的新米。你先把这张收购单带上，稻谷熟了再交。','谷仓给你留了位置。等金穗稻谷收齐了，拿到杂物厅来。','粒粒饱满，隔着袋子都闻得见稻香。这是说好的报酬。']
 };
 return (id,state,quote=false)=>{
   const line=lines[id],i={available:1,active:2,ready:3}[state];
   return line&&i?(quote?line[0]+'「'+line[i]+'」':line[i]):'';
 };
})();

window.createDongfuQuestBook=function(dialog,pane,api){
  const TYPES={errand:'同门委托',initiation:'入门修习',visit:'探索地点',material:'持有材料',item:'持有道具',crop:'持有灵植',realm:'达到境界',building:'升级设施',skill:'研习法术'};
  const main=[
    ['study','第一课 · 初习三术','外门弟子以采集三术为入门功课。开启储物戒，研读入门礼中的《御木诀》《采灵诀》《裂岩术》。习得三术后，在住宅右侧向葛青禾复命。','initiation','lessons',3,6],
    ['timber','第二课 · 重续阵纹','洞府旧阵有三处阵纹断裂，灵气由此逸散。烟柳嫩枝用以续纹，溪纹铁矿用以固持阵眼，枫露叶汁可调制阵墨。按清单备齐三类一级阵材，在住宅右侧交予葛青禾，领取补阵灵枢。','initiation','supplies',6,8],
    ['meditate','第三课 · 引气入阵','随葛青禾御剑前往修炼阵，在阵前使用补阵灵枢续接阵纹。听取长老传授的引气法门，在阵心打坐，将阵中灵气转为修为。收功后向阵旁的葛青禾复命。','initiation','meditate',1,8],
    ['garden','第四课 · 种下灵种','在灵植园门前向葛青禾领取《沃土诀》与《注灵诀》。习得两术并将其置入法术栏后，入园施沃土诀开垦灵田，播下金穗灵稻种子，再施注灵诀。','initiation','plant',1,12],
    ['rice-order','杂物厅的收购单','杂物厅收购首季金穗稻谷。前往杂物厅，向温迟接取收购委托。本阶段仅需接取，稻谷成熟后再行交付。','initiation','bookRice',1,0],
    ['realm','道途初进','前往天岚大殿向掌门秋闻鹤领取修行任务。备好引气丹，修为圆满后突破至炼气二层，再向掌门复命。','realm','1',1,20],
    ['harvest','第一把稻穗','每年为金穗灵稻施一次注灵诀。灵稻仅在当年已注灵时生长。稻穗成熟后，施采灵诀收获稻谷，可用于交付委托、售卖或饲养灵兽。','initiation','harvest',1,15],
    ['trade','初识市集','神农院收购灵植，完成杂物厅的委托也能领取奖励。向叶青梧售出一份灵植收成，再向温迟交付一份已接取的宗门委托。','initiation','trade',2,12],
    ['seed','换种新花','前往神农院，向叶青梧购买一粒金穗灵稻以外的种子。神农院的十种灵种和御兽峰的十种灵兽蛋都可自由选购。','initiation','seed',1,6],
    ['pill','初次开炉','修好灵兽园，养流云仙鹤。备好流云鹤羽、金穗稻谷和听竹林的枫露叶、山兔角片、朱纹菌盖。向陶炉生借炉，先制青篁药引，再炼草露丸。','initiation','pill',1,10]
  ].map(([id,title,description,type,target,amount,reward],i,rows)=>({id:'main-'+id,title,description,type,target,amount,reward:Math.ceil(reward*12/5)*5,requires:i?'main-'+rows[i-1][0]:''}));
  const previousCopy={
    'main-realm':['道途初进','在修炼阵打坐积累修为，备好引气丹，修为圆满后突破至炼气二层。'],
    'main-pill':['初次开炉','小灵丹可恢复灵力。备齐丹方所列的灵田收成、一级灵草及借炉费，前往仙丹炉，向陶炉生借炉炼成小灵丹。'],
    'main-study':['第一课 · 初习五术','打开入门礼，逐本研读五门一级秘籍。学齐后，到住宅前找葛青禾交谈。'],
    'main-timber':['第二课 · 重续阵纹','洞府修炼阵已经损坏。用刚学的法术收集一级木材、矿材和灵草各两份，交给住宅前的葛青禾修复阵基。'],
    'main-meditate':['第三课 · 引气入阵','站到修好的修炼阵上，交互选择打坐一季或闭关一年。阵法会自行聚气，打坐可以吸收阵中灵气，将其转成修为。'],
    'main-garden':['第四课 · 种下灵种','到洞府中层长坪东侧的灵植园，进入主园。对最下排的花盆施沃土诀，把月白灵花种子拖到快捷背包，选中播种，再施注灵诀。'],
    'main-harvest':['第一朵灵花','每年为月白灵花注灵。待花开成熟，使用采灵诀收获月白花瓣，留一些做交易或炼丹。'],
    'main-seed':['换种新花','回神农院找叶青梧，购买一粒月白灵花以外的种子。青铃花种子也适合在药园栽培。']
  };
  // Recognize the exact shipped descriptions in previously exported editor configurations.
  const priorDescriptions={
    'main-study':'打开储物戒，研读御木诀、采灵诀和裂岩术。学齐后，到住宅右侧找葛青禾交谈。',
    'main-timber':'旧阵留不住灵气，阵心三处断纹要重新接合。烟柳嫩枝可续纹，溪纹铁矿能稳住阵眼，枫露叶的汁液正好调墨。照清单备齐三样材料，到住宅右侧找葛青禾配制补阵灵枢。',
    'main-meditate':'与葛青禾同乘飞剑到修炼阵，在阵前使用补阵灵枢。修好后听长老讲解如何恢复灵力、转化修为，再到阵心打坐，起身后在阵旁向他复命。',
    'main-garden':'向灵植园门旁的葛青禾领取沃土诀和注灵诀秘籍。研读并装入法术栏后，去灵植园松土，种下金穗灵稻，再施注灵诀。',
    'main-rice-order':'温迟为你的第一批金穗稻谷留了一份收购单，稻谷成熟前就能接取。',
    'main-harvest':'每年为金穗灵稻注灵。待稻穗成熟，使用采灵诀收获金穗稻谷，留一些做交易或炼丹。',
    'main-trade':'在神农院找叶青梧，选择售卖，把任意一份灵植收成换成灵石。再到杂物厅找温迟，接取并交付本轮任意一份委托。灵植也能交给宗门，可按手头的收成选择去处。',
    'main-seed':'回神农院找叶青梧，购买一粒金穗灵稻以外的种子。青铃花种子也适合在药园栽培。',
    'main-pill':'去仙丹炉找陶炉生，借炉炼成一炉小灵丹。备好任意灵田收成一份、一级灵草一份，以及借炉所需的灵石。小灵丹可以恢复灵力。',
    'main-realm':'在修炼阵积累修为，备好引气丹，突破至炼气二层。'
  };
  const mainIds=new Set(main.map(x=>x.id));
  const errands=api.errands.map(j=>({id:j.id,title:j.title,description:j.description,type:'errand',target:j.key,amount:j.amount,reward:j.reward,requires:j.key==='first-rice'?'main-garden':'main-rice-order'}));
  const rewardFor=d=>d.type==='errand'?api.errandReward(jobFor(d),d.amount,d.reward):d.reward;
  const jobFor=d=>api.errands.find(j=>j.key===d.target);
  const repairGuide={id:'workshop-first-repair',title:'天工坊 · 重开工坊',description:'宗门委托所需物资，日后亦可在洞府加工。前往宗门东侧水车旁的天工坊拜访葛青禾，从炼丹房与炼器房中择一修缮。',type:'initiation',target:'basicRepair',amount:1,reward:0,requires:''};
  const lockedToNpc=d=>d.type==='errand'||d.id==='main-rice-order'||d.id==='main-realm'||d.id===repairGuide.id;
  const defaults=[...main,...errands,repairGuide];
  const retired=new Set(["main-report-master","visit-sect","gather-timber","realm-two","sect-gate-post","sect-herb-basket","sect-mend-stove","sect-mend-forge","sect-trail-stakes","sect-practice-post","sect-repair-timber","sect-store-ore","sect-sword-weight","sect-watch-herbs","sect-tea-offering"]);
  const list=dialog.querySelector('[data-quest-list]');
  const feedback=dialog.querySelector('[data-quest-feedback]');
  let definitions=new Map(),progress=new Map();
  const elderTargets=new Set(['lessons','supplies']);
  const reportInPerson=def=>def?.type==='initiation'&&['lessons','supplies','meditate','plant'].includes(def.target);
  const needsElder=def=>def?.type==='initiation'&&elderTargets.has(def.target);
  const thresholdType=type=>type==='visit'||type==='realm';
  const statusNames={available:'可接取',active:'进行中',ready:'可领取',claimed:'已完成',locked:'未解锁'};
  const number=(value,min,max)=>Number.isInteger(value)&&value>=min&&value<=max;
  function normalize(def){
    if(!def||typeof def.id!=='string'||!/^[a-z0-9-]{1,72}$/.test(def.id)||
      typeof def.title!=='string'||!def.title.trim()||!Object.hasOwn(TYPES,def.type)||
      !api.catalog(def.type).some(choice=>choice[0]===def.target)||
      !number(def.amount,1,def.type==='building'?5:99999)||!number(def.reward,0,99999))return null;
    return {id:def.id,title:def.title.trim().replaceAll('秋岚宗','天岚宗').slice(0,60),description:String(def.description??'').trim().replaceAll('秋岚宗','天岚宗').slice(0,500),
      type:def.type,target:def.target,amount:thresholdType(def.type)?1:def.target==='supplies'?Math.ceil(def.amount/3)*3:def.amount,reward:def.reward,
      requires:typeof def.requires==='string'?def.requires:'',enabled:def.enabled!==false};
  }
  function hasCycle(def,collection){
    const seen=new Set([def.id]);
    for(let id=def.requires;id;id=collection.get(id)?.requires){
      if(seen.has(id))return true;
      seen.add(id);
    }
    return false;
  }
  function restoreDefinitions(snapshot){
    const source=snapshot?.version===1&&Array.isArray(snapshot.entries)?snapshot.entries:defaults;
    definitions=new Map();
    for(const entry of [...source.slice(0,120),...defaults]){
      // Update previously bundled objectives; keep separately authored quests and edited text.
      if(!entry||retired.has(entry.id))continue;
      if(entry.id==='main-stone'&&entry.title==='石中取材')continue;
      const bundled=defaults.find(d=>d.id===entry.id);
      const old=['第一课 · 识木','山居用材','辟一方药圃','第二课 · 备料交差','第三课 · 种下灵种'].includes(entry.title)||
        entry.id==='main-harvest'&&entry.title==='第一朵灵花'&&entry.type==='crop';
      const prior=previousCopy[entry.id];
      const updated={...entry};
      if(bundled){
        const job=bundled.type==='errand'?jobFor(bundled):null;
        const priorText=job?'到宗门找'+job.owner+'接取和交付。':priorDescriptions[entry.id];
        if(entry.id==='main-seed'&&entry.description==='前往神农院，向叶青梧购买一粒金穗灵稻以外的种子。入门可选月白灵花或丹露朱果。每隔两层，神农院增加三种灵种，御兽峰增加两种灵兽蛋。')updated.description=bundled.description;
      if(entry.id==='main-pill'&&entry.description==='在听竹林采集两份枫露叶，击败地面野怪取得一份瑞麒灵角。备好借炉费，前往仙丹炉，向陶炉生借炉炼成一批草露丸。')updated.description=bundled.description;
      if(entry.id==='main-realm'&&['前往天岚大殿向掌门秋闻鹤领取修行任务。在修炼阵打坐积累修为，备好二层引气玉，突破至炼气二层后向掌门复命。','前往天岚大殿向掌门秋闻鹤领取修行任务。在修炼阵打坐，修为圆满后直接突破至炼气二层，再向掌门复命。'].includes(entry.description))updated.description=bundled.description;
        if(entry.id==='main-harvest'&&entry.description==='每年为金穗灵稻施一次注灵诀。灵稻仅在当年已注灵时生长。稻穗成熟后，施采灵诀收获稻谷，可用于交付委托、售卖或炼丹。')
          updated.description=bundled.description;
        if(entry.id==='main-seed'&&entry.description==='前往神农院，向叶青梧购买一粒金穗灵稻以外的种子。初入药园可选月白灵花或青铃花。')updated.description=bundled.description;
        if(entry.id==='main-pill'&&entry.description==='金穗稻谷磨粉可用作丸衣，枫露叶取汁入药。备齐两种材料与借炉费，前往仙丹炉，向陶炉生借炉炼成一批草露丸。')
          updated.description=bundled.description;
        if(prior&&entry.title===prior[0])updated.title=bundled.title;
        if((prior&&entry.description===prior[1])||(entry.target===bundled.target&&entry.description===priorText))
          updated.description=bundled.description;
      }
      if(entry.id==='main-timber'&&entry.target==='supplies'){
        const revision=snapshot?.repairMaterialsVersion??0;
        if((revision<3&&updated.amount===3)||(revision<2&&updated.amount===9))updated.amount=bundled.amount;
        if(entry.description==='洞府修炼阵已经损坏。在法术界面把学会的图标拖到快捷栏，按对应数字选中，点击目标施放。交给葛青禾一级木材、矿材、灵草各两份，领取补阵灵枢。')updated.description=bundled.description;
      }
      if(entry.id==='main-meditate'&&entry.description==='到残阵前使用补阵灵枢，待阵纹合拢，在阵上选择自由打坐、打坐一季或闭关一年。阵法会自行聚气，打坐可以吸收阵中灵气，将其转成修为。')updated.description=bundled.description;
      if(bundled&&entry.id==='main-study'&&entry.target==='lessons'){
        if(updated.amount===5)updated.amount=3;
        if(updated.description=== '打开储物戒，拆开入门礼，逐本研读五门一级秘籍。学齐后，到住宅前找葛青禾交谈。')updated.description=bundled.description;
      }
      if(bundled&&entry.id==='main-garden'&&entry.description==='到洞府中层长坪东侧的灵植园，进入主园。对最下排的花盆施沃土诀，把金穗灵稻种子拖到快捷背包，选中播种，再施注灵诀。')updated.description=bundled.description;
      if(entry.id==='main-garden'&&entry.description===bundled?.description?.replace('开垦灵田','开垦花盆'))updated.description=bundled.description;
      if(entry.id==='main-garden'&&entry.description==='向住宅旁的葛青禾领取沃土诀和注灵诀秘籍。研读并装入法术栏后，去灵植园松土，种下金穗灵稻，再施注灵诀。')updated.description=bundled.description;
      if(updated.requires==='main-report-master'||(entry.id==='main-harvest'&&updated.requires==='main-garden'))updated.requires='main-rice-order';
      if(entry.id==='main-harvest'&&updated.requires==='main-rice-order')updated.requires='main-realm';
      if(entry.id==='main-realm'&&['main-harvest','main-pill'].includes(updated.requires))updated.requires='main-rice-order';
      if(entry.id==='sect-first-rice' && entry.target==='first-rice' && updated.amount===1)updated.amount=10;
      const def=normalize(old&&bundled?{...bundled,enabled:entry.enabled}:updated);
      if(def&&!definitions.has(def.id))definitions.set(def.id,def);
    }
    for(const def of definitions.values()){
      if(def.requires&&(!definitions.has(def.requires)||hasCycle(def,definitions)))def.enabled=false;
    }
    if(pane.classList.contains('on'))renderEditor(true);
  }
  function restoreProgress(snapshot){
    progress=new Map();
    if(snapshot?.version!==1||!Array.isArray(snapshot.entries))return;
    for(const row of snapshot.entries){
      if(!row||retired.has(row.id)||typeof row.id!=='string'||!/^[a-z0-9-]{1,72}$/.test(row.id))continue;
      progress.set(row.id,{claimed:row.claimed===true,planted:row.planted===true,visits:Array.isArray(row.visits)
        ?row.visits.filter(value=>api.catalog('visit').some(([id])=>id===value)):[]});
    }
    if(progress.has('main-harvest')||progress.has('main-trade')){
      for(const id of ['main-rice-order'])if(!progress.has(id))progress.set(id,{claimed:true,visits:[]});
    }
    if(progress.has('sect-first-rice')&&progress.get('main-garden')?.claimed)
      progress.set('main-rice-order',{claimed:true,visits:[]});
    // These chapters were inserted before milestones already reached by older saves.
    if(progress.has('main-garden')&&!progress.has('main-meditate'))progress.set('main-meditate',{claimed:true,visits:[]});
    if(!snapshot.riceRealmOrder&&progress.has('main-realm'))for(const id of ['main-trade','main-seed','main-pill']){
      if(!progress.has(id))progress.set(id,{claimed:true,visits:[]});
    }
  }
  function state(def){
    const record=progress.get(def.id);
    if(record?.claimed)return 'claimed';
    if(!record&&def.id===repairGuide.id)return 'locked';
    if(!record&&mainIds.has(def.id)&&!api.mainAvailable())return 'locked';
    if(!record)return def.requires&&!progress.get(def.requires)?.claimed?'locked':'available';
    return amount(def)>=def.amount?'ready':'active';
  }
  function amount(def){
    if(def.type==='errand')return api.errandReady(jobFor(def),def.amount)?def.amount:0;
    if(def.type==='visit')return Number(progress.get(def.id)?.visits.includes(def.target)||false);
    if(def.type==='initiation'&&def.target==='plant'&&progress.get(def.id)?.planted)return 1;
    return api.value(def.type,def.target,def.amount);
  }
  function visit(region){
    let changed=false;
    for(const def of definitions.values()){
      const record=progress.get(def.id);
      if(def.enabled&&def.type==='visit'&&def.target===region&&record&&!record.claimed&&!record.visits.includes(region)){
        record.visits.push(region);
        changed=true;
      }
    }
    if(changed)api.changed();
  }
  function currentMain(){
    if(!api.mainAvailable())return null;
    const chapters=main.map(({id})=>definitions.get(id)).filter(d=>d?.enabled);
    const pendingMaster=definitions.get('main-realm');
    if(pendingMaster?.enabled&&state(pendingMaster)==='available')return pendingMaster;
    return chapters.find(def=>['active','ready'].includes(state(def)))||chapters.find(def=>state(def)==='available')||null;
  }
  function recordPlanting(){
    for(const def of definitions.values()){
      const p=progress.get(def.id);
      if(def.type==='initiation'&&def.target==='plant'&&p&&!p.claimed&&!p.planted){p.planted=true;api.changed();}
    }
  }
  function startMain(){
    if(!api.mainAvailable())return;
    for(const {id} of main){
      const def=definitions.get(id);
      if(def?.enabled&&state(def)==='available'){
        if(def.id==='main-garden'||def.id==='main-realm')return null;
        progress.set(id,{claimed:false,visits:def.type==='visit'?[api.region()]:[]});
        api.changed();return def;
      }
    }
  }
  function activate(id,atElder=false){
    const def=definitions.get(id);
    if(!def?.enabled)return;
    const current=state(def);
    if(lockedToNpc(def)&&!atElder)return false;
    if(current==='available'){
      if(id==='main-garden'&&!atElder)return false;
      progress.set(id,{claimed:false,visits:def.type==='visit'?[api.region()]:[]});
      if(id==='main-garden')api.gardenBooks();
      api.changed();
      feedback.textContent='已接取「'+def.title+'」';
    }else if(current==='ready'){
      if(reportInPerson(def)&&!atElder)return;
      if(def.type==='initiation'&&def.target==='supplies'&&!api.deliver(def.amount))return;
      if(def.type==='errand'&&!api.settleErrand(jobFor(def),def.amount))return false;
      progress.get(id).claimed=true;
      const reward=rewardFor(def);
      api.reward(reward);
      api.changed();
      const next=mainIds.has(id)&&startMain();
      feedback.textContent='已完成「'+def.title+'」'+(reward?'，获得灵石 '+reward:'')+(next?' · 已接取「'+next.title+'」':'');
    }
    if(dialog.open)renderPlayer(id);
    return true;
  }
  function element(tag,text='',className=''){
    const node=document.createElement(tag);
    node.textContent=text;node.className=className;
    return node;
  }
  function goal(def){
    if(def.id==='main-realm'&&state(def)==='available')return '前往天岚大殿向掌门秋闻鹤领命';
    if(def.id==='main-realm'&&state(def)==='ready')return '向天岚大殿的掌门秋闻鹤复命';
    const target=api.catalog(def.type).find(([key])=>key===def.target)?.[1];
    if(def.type==='errand')return '向'+jobFor(def).owner+'交付';
    if(def.type==='initiation')return target;
    if(def.type==='visit')return '前往'+target;
    if(def.type==='realm')return '达到'+target;
    if(def.type==='skill')return '掌握'+target+' '+def.amount+' 级';
    if(def.type==='building')return target+'达到 '+def.amount+' 级';
    return '持有'+target+' ×'+def.amount;
  }
  function renderPlayer(focusId){
    const cards=[],filter=dialog.querySelector('[data-quest-filter]').value;
    let nextFocus;
    const visibleMain=currentMain()?.id;
    const ordered=filter==='guide'?main.map(d=>definitions.get(d.id)).filter(Boolean):[...definitions.values()].sort((a,b)=>Number(b.id===visibleMain)-Number(a.id===visibleMain));
    for(const def of ordered){
      const current=state(def);
      if(def.id===repairGuide.id&&current==='locked')continue;
      const chapter=main.findIndex(d=>d.id===def.id);
      if(filter==='guide'&&chapter<0)continue;
      if((chapter>=0&&def.id!==visibleMain&&filter!=='claimed'&&filter!=='guide')||(!def.enabled&&current!=='claimed')||
        filter==='claimed'&&current!=='claimed'||filter==='active'&&!['active','ready'].includes(current)||
        filter==='available'&&!['available','locked'].includes(current))continue;
      const card=element('article','','quest-card');
      const header=element('header');
      header.append(element('h3',(chapter>=0?'入门 '+(chapter+1)+'/'+main.length+' · ':'')+def.title),element('span',statusNames[current],'quest-state quest-state-'+current));
      card.append(header);
      const copy=def.description||(chapter>=0?main[chapter].description:'');
      if(copy)card.append(element('p',copy,'quest-description'));
      const line=DongfuTaskVoice(def.id,current,true);
      if(line)card.append(element('p',line,'quest-voice'));
      if(def.type==='errand')for(const line of api.errandDetail(jobFor(def),def.amount))card.append(element('p',line));
      const objectiveText=goal(def);
      const objective=element('p',objectiveText,'quest-objective');
      card.append(objective);
      if(def.type==='initiation'&&current!=='locked'&&current!=='claimed')for(const line of api.detail(def.target,def.amount,current))card.append(element('p',line));
      if(current==='active'||current==='ready'){
        const done=Math.min(def.amount,amount(def));
        const bar=document.createElement('progress');
        bar.max=def.amount;bar.value=done;bar.setAttribute('aria-label',objectiveText);
        objective.append(element('span',done+' / '+def.amount));
        card.append(bar);
      }
      const reward=rewardFor(def);
      const footer=element('footer',reward?'奖励 · 灵石 '+reward:'');
      if(current==='locked')footer.append(element('span','前置任务为「'+(definitions.get(def.requires)?.title||'前置任务')+'」'));
      const npcOnly=lockedToNpc(def);
      if(!npcOnly&&current==='available'&&def.id==='main-garden')footer.append(element('span','在灵植园门前向葛青禾接取'));
      else if(!npcOnly&&current==='ready'&&reportInPerson(def)){
        const location={plant:'灵植园门旁',meditate:'修炼阵旁'}[def.target]||'住宅右侧';
        footer.append(element('span','在'+location+'向葛青禾复命'));
      }
      else if(!npcOnly&&(current==='ready'||current==='available')){
        const button=element('button',current==='ready'?'领取奖励':'接取任务','quest-primary');
        button.type='button';button.onclick=()=>activate(def.id);
        footer.append(button);
        if(def.id===focusId)nextFocus=button;
      }
      card.append(footer);cards.push(card);
    }
    list.replaceChildren(...(cards.length?cards:[element('p','当前分类暂无任务。','quest-empty')]));
    if(focusId)(nextFocus||dialog.querySelector('[data-quest-filter]')).focus();
  }
  dialog.querySelector('[data-quest-filter]').onchange=()=>renderPlayer();
  dialog.querySelector('[data-quest-close]').onclick=()=>dialog.close();

  const pick=pane.querySelector('[data-quest-edit-pick]'),form=pane.querySelector('form');
  const fields=form.elements,editorNotice=pane.querySelector('output');
  for(const [key,name] of Object.entries(TYPES))fields.type.add(new Option(name,key));
  function targets(selected){
    const type=fields.type.value;
    fields.target.replaceChildren(...api.catalog(type).map(([key,name])=>new Option(name,key)));
    if([...fields.target.options].some(option=>option.value===selected))fields.target.value=selected;
    fields.amount.max=type==='building'?5:99999;
    fields.amount.disabled=thresholdType(type);
    if(fields.amount.disabled)fields.amount.value=1;
    else fields.amount.value=Math.min(fields.amount.max,Number(fields.amount.value)||1);
  }
  function renderEditor(reset=false){
    const chosen=reset?'':pick.value;
    pick.replaceChildren(new Option('新建任务',''),...[...definitions.values()].map(def=>new Option(
      def.title+(def.enabled?'':'（下架）'),def.id)));
    pick.value=definitions.has(chosen)?chosen:'';
    loadForm();
  }
  function loadForm(){
    const def=definitions.get(pick.value);
    fields.title.value=def?.title||'';fields.description.value=def?.description||'';
    fields.type.value=def?.type||'visit';
    fields.amount.value=def?.amount||1;targets(def?.target);
    fields.reward.value=def?.reward??0;fields.enabled.checked=def?.enabled??true;
    fields.requires.replaceChildren(new Option('无',''),...[...definitions.values()]
      .filter(entry=>entry.id!==def?.id).map(entry=>new Option(entry.title,entry.id)));
    fields.requires.value=def?.requires||'';
  }
  fields.type.onchange=()=>targets();
  pick.onchange=()=>{editorNotice.textContent='';loadForm();};
  form.onsubmit=async event=>{
    event.preventDefault();
    if(!form.reportValidity())return;
    if(!pick.value&&definitions.size>=120){editorNotice.textContent='最多可保存 120 个任务。';return;}
    const id=pick.value||'quest-'+Array.from(crypto.getRandomValues(new Uint32Array(4)),value=>value.toString(16).padStart(8,'0')).join('');
    const def=normalize({id,title:fields.title.value,description:fields.description.value,type:fields.type.value,
      target:fields.target.value,amount:fields.amount.disabled?1:fields.amount.valueAsNumber,
      reward:fields.reward.valueAsNumber,requires:fields.requires.value,enabled:fields.enabled.checked});
    if(!def){editorNotice.textContent='请填写有效的任务名称、目标和奖励。';return;}
    if(hasCycle(def,definitions)){editorNotice.textContent='前置任务不能互相依赖。';return;}
    if(def.enabled&&def.requires&&!definitions.get(def.requires)?.enabled){editorNotice.textContent='请先上架选定的前置任务。';return;}
    if(!def.enabled&&[...definitions.values()].some(entry=>entry.enabled&&entry.requires===id)){
      editorNotice.textContent='请先调整依赖这个任务的前置条件。';return;
    }
    definitions.set(id,def);
    if(!pick.value)pick.add(new Option(def.title,id));
    pick.value=id;renderEditor();
    editorNotice.textContent=await api.saveDefinitions()?'已保存「'+def.title+'」':'本机保存失败，可在「底层数据」导出配置。';
  };
  return {
    open(){feedback.textContent='';dialog.querySelector('[data-quest-filter]').value='all';renderPlayer();dialog.showModal();},
    elderTask(){const def=currentMain();return needsElder(def)?{...def,ready:state(def)==='ready'}:null;},
    report(id){const def=currentMain();return def?.id===id&&needsElder(def)&&state(def)==='ready'&&activate(id,true);},
    inspect(id){const d=definitions.get(id);return d&&{id,title:d.title,enabled:d.enabled,state:state(d)};},
    forOwner(owner){
      const job=api.errands.find(j=>j.owner===owner),d=job&&definitions.get(job.id);
      if(!d?.enabled||d.type!=='errand'||!['available','active','ready'].includes(state(d)))return null;
      return {id:d.id,title:d.title,description:d.description,amount:d.amount,reward:rewardFor(d),state:state(d),goal:goal(d),lines:api.errandDetail(jobFor(d),d.amount)};
    },
    takeErrand(id,owner,expected){const d=definitions.get(id);return d?.enabled&&d.type==='errand'&&jobFor(d)?.owner===owner&&state(d)===expected&&activate(id,true);},
    beginRepairGuide(){
      if(!definitions.get(repairGuide.id)?.enabled||progress.has(repairGuide.id))return false;
      progress.set(repairGuide.id,{claimed:false,visits:[]});
      api.changed();return true;
    },
    finishRepairGuide(){
      const d=definitions.get(repairGuide.id);
      return !!d?.enabled&&state(d)==='ready'&&activate(d.id,true);
    },
    currentId(){return currentMain()?.id;},
    tracking(){
      const mainQuest=currentMain();
      const defs=[mainQuest,...[...progress.keys()].filter(id=>!mainIds.has(id)).map(id=>definitions.get(id))
        .filter(d=>d?.enabled&&!progress.get(d.id).claimed)].filter(Boolean);
      return defs.map(d=>({id:d.id,title:d.title,state:state(d),done:Math.min(d.amount,amount(d)),total:d.amount,goal:goal(d),lines:d.type==='initiation'?api.detail(d.target,d.amount,state(d)):d.type==='errand'?api.errandDetail(jobFor(d),d.amount):[]}));
    },
    npcAction(id){const d=currentMain();return d?.id===id&&['available','ready'].includes(state(d))&&activate(id,true);},
    plantingActive(){const record=progress.get('main-garden');return !!record&&!record.claimed&&definitions.get('main-garden')?.target==='plant';},
    recordPlanting,startMain,visit,restoreDefinitions,restoreProgress,renderEditor,
    definitionSnapshot:()=>({version:1,repairMaterialsVersion:3,entries:[...definitions.values()]}),
    progressSnapshot:()=>({version:1,riceRealmOrder:true,entries:[...progress].map(([id,record])=>({id,claimed:record.claimed,...(record.planted?{planted:true}:{}),visits:[...record.visits]}))})
  };
};
