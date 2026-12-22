(() => {

  'use strict';

  const terrain = window.DongfuRegionTerrain;

  const wildIds = Object.keys(terrain);

  const ids = ['world', 'sect', ...wildIds];
  const playable = ['world','sect','wild2','wildMoon','wildNight','wildSnow','wildLava'];

  const version = "seven-realms-1";

  const bounds = id => id==='sect'?DongfuSectIsland.bounds:terrain[id]?.bounds || {w:1920,h:1080};

  const title = id => terrain[id]?.name || (id === 'sect' ? '天岚宗' : '云上洞府');

  const limit = (n,min,max) => Math.max(min,Math.min(n,max));

  const grade = id => terrain[id]?.grade ?? (wildIds.indexOf(id)+1);
  const baseId = id => terrain[id]?.baseId ?? 200000+1000*(wildIds.indexOf(id)+1);

  // Spread the missing patrols over level walk surfaces. Use a stable id range
// outside the original gathering sites so migration keeps existing clocks intact.
const extraPatrols=new Map();
for(const id of playable.slice(2)){
  const map=terrain[id];
  if(!map?.spiritSites)continue;
  const extra=[],taken=[],roster=new Map();
  for(const d of map.decks){
    const site=map.spiritSites[baseId(id)+d.sourceIndex];
    if(!site)continue;
    const [type,key]=site;
    const record=roster.get(key)||{key,type,count:0};
    record.count++;roster.set(key,record);
    taken.push([d.x+d.w/2,d.y]);
  }
  const choices=[];
  map.walks.forEach((line,walk)=>{
    const [[left,y],[right,b]]=line;
    if(y!==b||right-left<184)return;
    for(let cx=left+92;cx<=right-92;cx+=32){
      if([map.gate,map.exit].some(pt=>pt&&Math.abs(pt.y-y)<120&&Math.abs(pt.x-cx)<285))continue;
      choices.push({cx,y,walk});
    }
  });
  for(let pass=1;pass<=3;pass++)for(const entry of roster.values()){
    if(entry.count>=pass||!choices.length)continue;
    let best=-1,index=0;
    choices.forEach(({cx,y},i)=>{
      const space=Math.min(...taken.map(([x,h])=>Math.hypot(cx-x,(h-y)*1.5)));
      if(space>best){best=space;index=i;}
    });
    const {cx,y,walk}=choices.splice(index,1)[0],sourceIndex=701+extra.length;
    map.decks.push({sourceIndex,x:cx-92,y,w:184,walk,level:grade(id),types:[entry.type],count:1});
    map.spiritSites[baseId(id)+sourceIndex]=[entry.type,entry.key];
    extra.push(baseId(id)+sourceIndex);taken.push([cx,y]);entry.count++;
  }
  extraPatrols.set(id,extra);
}

const sitesFor = id => terrain[id]?.spiritSites;
  function spiritKey(region,pid,type){
    const site=sitesFor(region)?.[pid];
    return site&&site[0]===type ? site[1] : null;
  }
  function addSpiritSite(region,p){
    const site=sitesFor(region)?.[p.id];
    if(!site||p.res?.[site[0]]?.on)return p;
    return {...p,res:{...p.res,[site[0]]:{on:true,min:grade(region),max:grade(region),count:1}}};
  }
  function harvestLocation(type,level) {
    const id=playable.slice(2).find(id=>grade(id)===level);
    if(!id)return '野外产地暂未开放';
    return (level===1&&['ore','wood','herb'].includes(type)?title('world')+'外围浮岛、':'')+title(id);
  }

  function landscape(id) {

    const lv = grade(id);

    return {platforms:terrain[id].decks.map((d,i) => {

      const res = {};

      for (const t of d.types || []) {
        if(t==='land'||t==='sky')continue;

        const count = ['land','sky'].includes(t) ? 1 : limit(Math.floor(d.w/120),1,3);

        const rank=playable.includes(id)?lv:(d.level??lv);
        res[t] = {on:true,min:rank,max:rank,count:d.count??count};

      }

      return addSpiritSite(id,{id:baseId(id)+(d.sourceIndex??i),x:d.x,y:d.y,w:d.w,h:16,res:d.types ? res : null});

    }), buildings:[], nodes:[]};

  }

  function newWilds() {return Object.fromEntries(wildIds.map(id=>[id,landscape(id)]));}

  function freshBase(sectScene) {

    const {platforms,buildings,spriteNames,spriteAssets}=DongfuHome.geometry();

    return withIsletResources({app:'wb-2d-game-config',v:1,worldEdition:version,baseSceneBuild:156,homeLayoutVersion:DongfuHomeTerrain.version,baguaVersion:1,sectIslandVersion:DongfuSectIsland.version,regionVersion:1,homeIslandVersion:1,walkVersion:3,wildIllustrationVersion:2,bambooGroveVersion:3,bambooSuppliesVersion:1,

      wildGradeVersion:1,bambooSpiritsVersion:1,platforms,buildings,sectScene,wildScenes:newWilds(),backgrounds:{},spriteNames,

      gridSize:40,bgDim:0,bgFit:'cover',worldFit:'stretch',worldBg:{type:'asset',key:'realm:sky'},resEnabled:true,

      assets:{spriteAssets,bgAssets:{'realm:sky':'paper111/sky-background.webp'}}});

  }

  const oldCounts=[132,165,183,164,167];

  const terrains=new Map();

  function survey(id) {

    if (terrains.has(id)) return terrains.get(id);

    const t=terrain[id], base=baseId(id);

    const entries=id==='sect'?DongfuSectIsland.platforms.map(p=>[p.id,p]):id==='world'?DongfuHomeTerrain.decks.map(p=>[p.id,p]):t?t.decks.map((d,i)=>[base+(d.sourceIndex??i),d]):[];

    const byId=new Map(entries);terrains.set(id,byId);return byId;

  }

  function stockSupport(id,p) {

    const d=survey(id).get(p.id);

    return d && Math.abs(d.x-p.x)<.05 && Math.abs(d.y-p.y)<.05 && Math.abs(Math.max(1,d.w)-p.w)<.05;

  }

  function groundForNode(id,p,x) {

    const d=survey(id).get(p.id);

    if (!d||!stockSupport(id,p)) return p.y;

    const line=terrain[id]?.walks?.[d.walk];

    if(line) for(let i=1;i<line.length;i++){

      const [ax,ay]=line[i-1],[bx,by]=line[i];

      if(ax!==bx && (x-ax)*(x-bx)<=0) return ay+(by-ay)*(x-ax)/(bx-ax);

    }

    return DongfuFootpaths.closest(id,x,p.y,65)??p.y;

  }

  function plantedOffsets(id,p,type) {
    if(id==='world'&&DongfuHomeTerrain.isletResources.get(p.id)===type&&stockSupport(id,p)&&p.res?.[type]?.count===1){
      return [DongfuHomeTerrain.isletOffset(p)];
    }
    if (id!=='wild2')return null;
    const deck=survey(id).get(p.id);
    const rule=p.res?.[type],sites=deck?.centres;
    if(!sites||!deck.types.includes(type)||!rule?.on||rule.count!==sites.length||
       rule.min!==grade(id)||rule.max!==grade(id)||!stockSupport(id,p))return null;
    const width=26+grade(id)*4;
    return sites.map(x=>(x-p.x-width/2)/(p.w-width));
  }

  // Build 158 stock supports, keyed by region and the stock platform id suffix.

  // Edited supports, deleted supports and resource settings belong to the save.

  const earlierDecks={

    wild1:[[0,778,535.5972,64],[6,358,556.8529,316],[8,934,548.413,278],[12,1432,528.9123,296],[13,38,264.697,202],[29,570,296,342],[126,688,847.0256,488],[131,338,815.4615,190]],

    wild2:[[0,454,637.8382,64],[1,566.5,656,151.5],[2,730,648.7692,364],[3,1102,650.4375,340],[4,1520,646.2941,338],[84,1004,120.4667,124],[93,1504,195.7179,346],[105,1302,392,174],[117,1300,500,490],[127,428,835.9,226],[132,720,860.4444,376]],

    wild3:[[0,896,511.4245,64],[1,294,559.3182,310],[6,742,528.9821,101],[45,754,132,124],[72,1214,370,274],[77,1598,344,192],[121,732,851.4483,314],[146,1430,739.3,158],[168,836,752.75,314]],

    wild4:[[0,692,519.2013,64],[1,406,533.1413,233],[2,809,530.7703,277],[3,1100,532,298],[31,292,430,276],[54,1282,387.1905,324],[55,1610,382.0909,232],[154,1386,667.8333,234],[163,1716,611.2333,170]],

    wild5:[[0,606,636.4002,64],[1,296,655.119,258],[2,722,655.6591,270],[3,998,656,312],[4,1322,655.9333,286],[17,208,232,354],[19,850,291.7353,318],[36,1084,354,398],[75,964,508,192],[76,1316,503.0882,302],[124,400,852.2963,200],[152,1444,782.2424,232]]

  };

  const illustratedDecks={"wild1":[[0,796,565.4126140926641,64],[6,348,579.3620689655172,322],[8,930,579.918918918919,254],[12,1424,555.1896551724138,278],[13,40,288.39285714285717,174],[29,574,318,322],[126,696,889.8214285714286,496],[131,408,862.829268292683,178]],"wild2":[[0,828,652.9453269140441,64],[1,296,672,416],[2,980,672,200],[3,1202,674,266],[4,1508,672.2830188679245,342],[84,1010,143.33333333333334,148],[93,1500,221.48888888888888,338],[105,1280,424.61538461538464,160],[117,1300,525.2272727272727,496],[127,434,861.8214285714286,226],[132,708,876.1538461538462,354]],"wild3":[[0,840,518.2369804440245,64],[1,290,563.7777777777778,340],[6,980,534.1428571428571,194],[45,734,144,142],[72,1216,366,266],[77,1586,343.02702702702703,204],[121,722,864,308],[146,1458,747.0344827586207,148],[168,814,756,330]],"wild4":[[0,958,519.20128,64],[1,354,532.7894736842105,344],[2,700,534,182],[3,1104,534,304],[31,258,436,324],[54,1276,392,326],[55,1610,389.1621621621622,226],[154,1400,677.6551724137931,218],[163,1722,622,158]],"wild5":[[0,812,672.4001712895378,64],[1,288,686,392],[2,950,690,230],[3,1190,690,258],[4,1464,689.3255813953489,250],[17,208,268.8235294117647,356],[19,846,328.5853658536585,320],[36,1084,364,398],[75,968,534.4411764705883,206],[76,1324,532.9428571428572,334],[124,408,890,178],[152,1444,810,260]]};

  function migratePastoral(d,previous=earlierDecks) {

    const wildScenes={...d.wildScenes};

    let player=d.player;

    for(const id of wildIds) {

      const scene=wildScenes[id];

      if(!previous[id]||!Array.isArray(scene?.platforms))continue;

      const base=200000+1000*(wildIds.indexOf(id)+1);

      const earlier=new Map(previous[id].map(([n,x,y,w])=>[base+n,{x,y,w}]));

      const current=new Map(terrain[id].decks.map(p=>[base+p.sourceIndex,p]));

      const moves=new Map(),custom=[];

      const platforms=scene.platforms.map(p=>{

        const old=earlier.get(p.id), next=current.get(p.id);

        if(!old||!next||Math.abs(old.x-p.x)>.001||Math.abs(old.y-p.y)>.001||Math.abs(old.w-p.w)>.001||p.h!==16){

          custom.push(p);

          return p;

        }

        moves.set(p.id,{old,next});

        return {...p,x:next.x,y:next.y,w:next.w};

      });

      const buildings=(scene.buildings||[]).map(b=>{

        const move=moves.get(b.link);

        if(!move)return b;

        const {old,next}=move;

        return {...b,x:b.x+next.x-old.x,y:b.y+next.y-old.y};

      });

      wildScenes[id]={...scene,platforms,buildings};

      if(player?.area!==id||player.sword||!player.onGround)continue;

      const x=player.x+14,y=player.y+44;

      if(custom.some(p=>p.x<=x&&x<=p.x+p.w&&Math.abs(y-p.y)<3))continue;

      const oldGate=earlier.get(base),onSeal=Math.abs(x-(oldGate.x+oldGate.w/2))<8&&Math.abs(y-oldGate.y)<16;

      const ground=onSeal?null:DongfuFootpaths.closest(id,x,y,115);

      const point=ground===null?terrain[id].gate:{x,y:ground};

      player={...player,x:point.x-14,y:point.y-44};

    }

    return {...d,player,wildScenes,walkVersion:3};

  }

  function relocateWild(data){
    if(data.wildIllustrationVersion>=2)return data;
    const scenes={...data.wildScenes};
    let player=data.player;
    for(const [id,old] of Object.entries(DongfuPreviousWildIllustration)){
      const previous=scenes[id], next=landscape(id);
      if(previous){
        const oldDecks=new Map(old.decks.map(d=>[200000+1000*(wildIds.indexOf(id)+1)+d.sourceIndex,d]));
        const originalDecks=new Map(DongfuPreviousWild[id].decks.map(d=>[200000+1000*(wildIds.indexOf(id)+1)+d.sourceIndex,d]));
        const fresh=new Map(next.platforms.map(d=>[d.id,d]));
        const platforms=(previous.platforms||[]).map(p=>{
          const b=fresh.get(p.id);
          return b&&[oldDecks.get(p.id),originalDecks.get(p.id)].some(a=>a&&Math.abs(a.x-p.x)+Math.abs(a.y-p.y)+Math.abs(a.w-p.w)<.1)?
            {...p,...b,res:p.res}:p;
        });
        scenes[id]={...previous,platforms};
      }
      if(player?.area===id){
        const gate=terrain[id].gate;
        player={...player,x:gate.x-14,y:gate.y-44,onGround:true,sword:false,stair:false};
      }
    }
    return {...data,player,wildScenes:scenes,wildIllustrationVersion:2};
  }
  function withIsletResources(data) {
    if(data.homeIsletResources>=1 || !Array.isArray(data.platforms))return data;
    const platforms=data.platforms.map(p=>{
      const type=DongfuHomeTerrain.isletResources.get(p.id);
      if(!type || p.res!=null)return p;
      const stock=DongfuHomeTerrain.decks.find(d=>d.id===p.id);
      if(['x','y','w','h'].some(k=>Math.abs(p[k]-stock[k])>.05))return p;
      return {...p,res:{[type]:{on:true,min:1,max:1,count:1}}};
    });
    return {...data,platforms,homeIsletResources:1};
  }
  function withExtraPatrols(data){
    if(data.patrolVersion>=2)return data;
    const wildScenes={...data.wildScenes};
    // Append only the new patrol anchors, leaving edited sites and existing cooldowns alone.
    for(const [id,index] of Object.entries({wild2:210,wildMoon:39,wildNight:36,wildSnow:36,wildLava:36})){
      const scene=wildScenes[id],pid=baseId(id)+index;
      if(!scene?.platforms||scene.platforms.some(p=>p.id===pid))continue;
      const anchor=landscape(id).platforms.find(p=>p.id===pid);
      if(anchor)wildScenes[id]={...scene,platforms:[...scene.platforms,anchor]};
    }
    for(const [id,ids] of extraPatrols){
    const scene=wildScenes[id];
    if(!scene?.platforms)continue;
    const additions=landscape(id).platforms.filter(p=>ids.includes(p.id)&&!scene.platforms.some(s=>s.id===p.id));
    if(additions.length)wildScenes[id]={...scene,platforms:scene.platforms.concat(additions)};
  }
  return {...data,patrolVersion:2,wildScenes};
  }
  function migrate(data) {
    const result=withExtraPatrols(migrateSpirits(data));
    if(result.wildGradeVersion>=1)return result;
    // Only upgrade the former stock min/max values. Keep edited layouts and respawn clocks.
    const wildScenes={...result.wildScenes};
    for(const id of ['wild2','wildMoon']){
      const scene=wildScenes[id],lv=grade(id),changed=new Map();
      if(!Array.isArray(scene?.platforms))continue;
      const platforms=scene.platforms.map(p=>{
        if(!stockSupport(id,p)||!p.res)return p;
        const deck=survey(id).get(p.id),res={...p.res};
        for(const [type,rule] of Object.entries(res)){
          const was=spiritKey(id,p.id,type)?1:deck.types?.includes(type)?deck.level:null;
          if(was==null||was===lv||rule?.min!==was||rule.max!==was)continue;
          res[type]={...rule,min:lv,max:lv};
          changed.set(p.id+':'+type,was);
        }
        return {...p,res};
      });
      const nodes=scene.nodes?.map(n=>changed.get(n.pid+':'+n.type)===n.lv?{...n,lv}:n);
      wildScenes[id]={...scene,platforms,nodes};
    }
    return {...result,wildGradeVersion:1,wildScenes};
  }
  function migrateSpirits(data) {
    const result=migrateBambooSupplies(data),scene=result.wildScenes?.wild2;
    if(result.bambooSpiritsVersion>=1||!Array.isArray(scene?.platforms))return result;
    const platforms=scene.platforms.map(p=>stockSupport('wild2',p)?addSpiritSite('wild2',p):p);
    return {...result,bambooSpiritsVersion:1,wildScenes:{...result.wildScenes,wild2:{...scene,platforms}}};
  }
  function migrateBambooSupplies(data) {
    const result=migrateBambooRoutes(data);
    const scene=result.wildScenes?.wild2;
    if(result.bambooSuppliesVersion>=1||!Array.isArray(scene?.platforms))return result;
    const ids=new Set(scene.platforms.map(p=>p.id));
    const extra=landscape('wild2').platforms.filter(p=>[207,208,209].includes(p.id%1000)&&!ids.has(p.id));
    return {...result,bambooSuppliesVersion:1,wildScenes:{...result.wildScenes,wild2:{...scene,platforms:[...scene.platforms,...extra]}}};
  }
  function migrateBambooRoutes(data) {
    const result=withIsletResources(migrateRoutes(data));
    if(result.bambooGroveVersion>=3)return result;
    // Keep inventory and node state. Only move untouched supports and characters
    // that were inside the previous painting, never unrelated player positions.
    const {previous,gate}=terrain.wild2,base=baseId('wild2');
    const player=result.player?.area==='wild2'?
      {...result.player,x:gate.x-14,y:gate.y-44,onGround:true,sword:false,stair:false}:result.player;
    const scene=result.wildScenes?.wild2;
    if(!Array.isArray(scene?.platforms))return {...result,player,bambooGroveVersion:3};
    const prior=[previous,previous.previous].map(map=>new Map(map.decks.map(d=>[base+d.sourceIndex,d])));
    const fresh=new Map(landscape('wild2').platforms.map(p=>[p.id,p]));
    const moves=new Map();
    const platforms=scene.platforms.map(p=>{
      const target=fresh.get(p.id);
      const d=prior.map(m=>m.get(p.id)).find(old=>old&&['x','y','w'].every(k=>Math.abs(p[k]-old[k])<=.05));
      if(!d||!target||p.h!==16)return p;
      if(p.x===target.x&&p.y===target.y&&p.w===target.w)return p;
      const type=d.types?.[0],cfg=p.res?.[type],stock=target.res?.[type];
      const distribute=cfg?.on && stock && ['min','max','count'].every(k=>cfg[k]===stock[k]);
      moves.set(p.id,{dx:target.x-p.x,dy:target.y-p.y,type,count:distribute?stock.count:0});
      return {...p,x:target.x,y:target.y,w:target.w};
    });
    if(!result.bambooGroveVersion&&platforms.some(p=>stockSupport('wild2',p))){
      const occupied=new Set(platforms.map(p=>p.id));
      for(const d of terrain.wild2.previous.decks)
        if(d.level&&fresh.has(base+d.sourceIndex)&&!occupied.has(base+d.sourceIndex))platforms.push(fresh.get(base+d.sourceIndex));
    }
    const buildings=(scene.buildings||[]).map(b=>{
      const move=moves.get(b.link);
      return move?{...b,x:b.x+move.dx,y:b.y+move.dy}:b;
    });
    const positions=new Map();
    const nodes=(scene.nodes||[]).map(n=>{
      const move=moves.get(n.pid);
      if(!move?.count||move.type!==n.type)return n;
      const index=positions.get(n.pid)||0;
      positions.set(n.pid,index+1);
      return index<move.count?{...n,off:(index+.5)/move.count}:n;
    });
    const wild2={...scene,platforms,buildings,nodes};
    return {...result,player,wildScenes:{...result.wildScenes,wild2},bambooGroveVersion:3};
  }
  function migrateRoutes(data) {

    let d=DongfuHome.relocate(DongfuHome.withBagua(DongfuSectIsland.migrate(DongfuHome.migrate(data))));

    if (d.walkVersion>=3) return relocateWild(d);

    if (d.walkVersion===2) return relocateWild(migratePastoral(d,illustratedDecks));

    if (d.walkVersion===1) return relocateWild(migratePastoral(d));

    const wildScenes={};let player=d.player;

    for (const [i,id] of wildIds.entries()) {

      const scene=d.wildScenes?.[id], fresh=landscape(id), base=201000+i*1000;
      if(i>=oldCounts.length){wildScenes[id]=scene||fresh;continue;}

      const byId=new Map((scene?.platforms||[]).map(p=>[p.id,p]));

      const platforms=fresh.platforms.map(p=>{

        const old=byId.get(p.id);

        return old && p.res && old.res?{...p,res:old.res}:p;

      });

      platforms.push(...(scene?.platforms||[]).filter(p=>p.id<base || p.id>=base+oldCounts[i]));

      wildScenes[id]={platforms,buildings:scene?.buildings||[],nodes:scene?.nodes||[]};

      if (player?.area===id && !player.sword && player.onGround) {

        const x=player.x+14,feet=player.y+44;

        const oldGates=[[152,524],[146,658],[136,552],[308,534],[162,654]],oldGate=oldGates[i];

        const atOldGate=Math.abs(x-oldGate[0])<5 && Math.abs(feet-oldGate[1])<12;

        const y=atOldGate?null:DongfuFootpaths.closest(id,x,feet,80);

        const pos=y===null?terrain[id].gate:{x,y};

        player={...player,x:pos.x-14,y:pos.y-44};

      }

    }

    return relocateWild({...d,wildScenes,player,walkVersion:3});

  }

  window.DongfuRegions={stockSupport,groundForNode,plantedOffsets,spiritKey,migrate,ids,playable,wildIds,title,bounds,grade,version,landscape,freshBase,harvestLocation};

})();

