(() => {
  'use strict';
  const plan=window.DongfuHomeTerrain;
  // Asset keys are also used by farming, residence upgrades and the sect repair ledger.
  const lots=[
    ['gate',1,1,'1795675981515_8','gate','山门',1320,910,.65],
    ['farm',2,2,'1795675981467_7','farm','灵田',280,910,274/429],
    ['home',5,7,'1795675981336_4','home','住宅小屋',800,910,.597],
    ['alchemy',3,4,'1795675981419_6','alchemy','炼丹房',500,575,.663],
    ['forge',4,5,'1795675981378_5','forge','炼器房',1100,575,.644],
    ['terrace',7,6,'1795675981241_1','terrace','修仙台',800,240,.60]
  ];
  const baguaKey='b:bagua';
  // The talisman platform occupies the east end of the main street.
  function baguaBuilding(buildings,platforms) {
    const {x,y}=plan.sites.bagua, {w,h}=plan.sites.bagua.rect;
    const support=platforms.length?closestDeck(platforms,{x,y}):null;
    const id=buildings.some(b=>b.id===8)?Math.max(8,...buildings.map(b=>Number(b.id)||0))+1:8;
    return {id,key:baguaKey,x:x-w/2,y:y-h*(1424/1440),w,h,flip:false,alpha:1,link:support?.id??null};
  }
  function withBagua(data) {
    if(data.baguaVersion>=1)return data;
    const buildings=[...(data.buildings||[])];
    if(!buildings.some(b=>b.key===baguaKey))buildings.push(baguaBuilding(buildings,data.platforms||plan.decks));
    return {...data,buildings,baguaVersion:1};
  }
  // Prior stock map survey, for upgrading old local saves without moving editor placements.
  const prior={"decks":[[2,16,644,711],[7,727,644,590],[1,1317,644,584],[30700,193,398,90],[30701,283,399,42],[30702,325,403,43],[30703,368,408,26],[30704,394,412,26],[4,420,415,553],[5,973,415,592],[30705,1565,412,21],[30706,1586,407,20],[30707,1606,401,21],[30708,1627,397,40],[30709,1667,393,40],[30710,1707,392,34],[30711,1741,396,35],[30712,251,258,15],[30713,266,253,15],[30714,281,248,16],[30715,297,243,15],[30716,312,238,28],[30717,340,233,27],[30718,367,228,28],[30719,395,224,28],[30720,423,219,36],[30721,459,215,37],[30722,496,211,36],[30723,532,209,131],[30724,663,210,60],[30725,723,214,32],[30726,755,218,32],[30727,787,219,46],[30621,833,215,16],[30601,849,209,15],[30602,864,201,29],[6,893,193,176],[30603,1069,201,32],[30604,1101,209,31],[30728,1132,214,77],[30729,1209,210,42],[30730,1251,205,42],[30731,1293,204,84],[30732,1377,207,76],[30733,1453,212,24],[30734,1477,216,23],[30735,1500,221,11],[30736,1511,226,11],[30737,1522,230,11],[30738,1533,235,11],[30610,196,844,100],[30739,296,846,31],[30740,327,849,30],[30741,357,853,31],[30742,388,858,31],[30743,419,863,30],[30744,449,868,33],[30745,482,872,33],[30746,515,876,33],[30747,548,881,124],[30748,672,885,177],[30749,849,886,132],[30750,981,886,138],[30751,1119,885,138],[30752,1257,882,68],[30753,1325,878,67],[30754,1392,873,54],[30755,1446,868,54],[30756,1500,864,37],[30757,1537,860,36],[30611,1573,855,90],[30612,83,777,78],[30613,1708,784,72]],"sites":{"gate":{"x":843,"y":729,"w":235,"h":158},"farm":{"x":132,"y":459,"w":501,"h":185},"home":{"x":732,"y":448,"w":477,"h":196},"alchemy":{"x":448,"y":225,"w":352,"h":189},"forge":{"x":1101,"y":229,"w":453,"h":185},"terrace":{"x":780,"y":43,"w":389,"h":199}}};
  const previousDecks=prior.decks.map(([id,x,y,w])=>({id,x,y,w}));
  function relocate(data) {
    if(data.homeLayoutVersion>=3)return data;
    const byId=new Map((data.platforms||[]).map(p=>[p.id,p]));
    const oldById=new Map(previousDecks.map(p=>[p.id,p]));
    const matches=(a,b)=>a&&b&&Math.abs(a.x-b.x)<.1&&Math.abs(a.y-b.y)<.1&&Math.abs(a.w-b.w)<.1;
    const point=p=>({x:p.x+p.w/2,y:p.y});
    const platforms=[];
    const remap=new Map();
    for(const fresh of plan.decks){
      const constant=oldById.get(fresh.id);
      const previous=constant||closestDeck(previousDecks,point(fresh));
      const saved=byId.get(previous.id);
      if(!matches(saved,previous))continue;
      if(byId.has(fresh.id)&&!oldById.has(fresh.id))continue;
      const next={...saved,...fresh,res:saved.res};
      platforms.push(next);
      if(!remap.has(previous.id)||constant)remap.set(previous.id,next.id);
    }
    for(const saved of byId.values()){
      const previous=oldById.get(saved.id);
      if(!matches(saved,previous)){platforms.push(saved);continue;}
      if(!remap.has(saved.id)&&platforms.length)remap.set(saved.id,closestDeck(platforms,point(saved)).id);
    }
    const buildings=(data.buildings||[]).map(b=>{
      const key=siteOf(b),site=plan.sites[key],r=prior.sites[key];
      const standard=r&&Math.abs(b.x-r.x)<1&&Math.abs(b.y-r.y)<1;
      const oldGate=key==='gate'&&Math.abs(b.x-1433)<1&&Math.abs(b.y-449)<1;
      if(standard||oldGate){
        const sized=standard&&Math.abs(b.w-r.w)<1&&Math.abs(b.h-r.h)<1;
        const link=platforms.length?closestDeck(platforms,site).id:null;
        return {...b,x:site.rect.x,y:site.rect.y,w:sized||oldGate?site.rect.w:b.w,h:sized||oldGate?site.rect.h:b.h,link};
      }
      if(b.key===baguaKey){
        const cx=b.x+b.w/2,foot=b.y+b.h*(1424/1440);
        if((Math.abs(cx-1576)<1&&Math.abs(foot-644)<1)||(Math.abs(cx-1250)<1&&Math.abs(foot-884)<1)){
          const placed=baguaBuilding([],platforms);
          return {...b,x:1576-b.w/2,y:plan.decks.find(p=>p.id===1).y-b.h*(1424/1440),link:placed.link};
        }
      }
      return remap.has(b.link)?{...b,link:remap.get(b.link)}:b;
    });
    const nodes=data.nodes?.map(n=>remap.has(n.pid)?{...n,pid:remap.get(n.pid)}:n);
    let player=data.player;
    if(platforms.length && player&&(!player.area||player.area==='world')&&player.onGround&&!player.sword&&!player.indoor){
      const x=player.x+14,y=player.y+44;
      const prev=closestDeck(previousDecks,{x,y});
      if(x>=prev.x-3&&x<=prev.x+prev.w+3&&Math.abs(y-prev.y)<10&&remap.has(prev.id)){
        const target=closestDeck(platforms,{x,y});
        player={...player,x:Math.max(target.x,Math.min(x,target.x+target.w))-14,y:target.y-44};
      }
    }
    return {...data,platforms,buildings,nodes,player,homeLayoutVersion:3};
  }
  function geometry() {
    const platforms=plan.decks.map(p=>({...p}));
    const buildings=[],spriteAssets={},spriteNames={};
    for (const [site,id,,asset,art,name] of lots) {
      const marker=plan.sites[site], key='u:sprite_'+asset;
      const support=closestDeck(platforms,marker);
      buildings.push({id,key,...marker.rect,flip:false,alpha:1,link:support.id});
      spriteNames[key]=name;spriteAssets[key]='paper111/'+art+'.webp';
    }
    buildings.push(baguaBuilding(buildings,platforms));
    return {platforms,buildings,spriteNames,spriteAssets};
  }
  function closestDeck(decks,point) {
    const distance=p=>Math.abs(point.y-p.y)+Math.max(p.x-point.x,point.x-p.x-p.w,0);
    return decks.reduce((a,b)=>distance(a)<=distance(b)?a:b);
  }
  function siteOf(b) {
    const lot=b && lots.find(([,id,,asset])=>b.id===id && b.key==='u:sprite_'+asset);
    return lot?lot[0]:null;
  }
  function anchor(b) {
    const site=plan.sites[siteOf(b)];
    if (!site) return null;
    const r=site.rect,u=(site.x-r.x)/r.w;
    return {x:b.x+b.w*(b.flip?1-u:u),y:b.y+b.h*(site.y-r.y)/r.h};
  }
  function migrate(data) {
    if (!data || data.homeIslandVersion>=1) return data;
    const next=geometry(), byId=new Map(next.buildings.map(b=>[b.id,b]));
    const previous=new Map(lots.map(([site,bid,pid,,,,cx,y,floor])=>[pid,{site,bid,cx,y,floor}]));
    const translations=new Map();
    const platforms=next.platforms.slice();
    for (const p of data.platforms || []) {
      const old=previous.get(p.id);
      if (!old) {platforms.push(p);continue;}
      const now=plan.sites[old.site];
      const support=byId.get(old.bid).link;
      const canonical=p.x===old.cx-260 && p.y===old.y && p.w===520 && p.h===24;
      const dx=now.x-old.cx,dy=now.y-old.y;
      translations.set(p.id,{id:canonical?support:p.id,dx,dy});
      if (!canonical) {
        const id=platforms.some(q=>q.id===p.id)?400000+p.id:p.id;
        translations.get(p.id).id=id;
        platforms.push({...p,id,x:p.x+dx,y:p.y+dy});
      }
    }
    const buildings=[];
    for (const b of data.buildings || []) {
      const type=siteOf(b);
      if (type) {
        const fresh=byId.get(b.id),old=lots.find(row=>row[0]===type);
        const w=550.5,h=307.5;
        buildings.push({...b,x:fresh.x+b.x-(old[6]-w/2),y:fresh.y+b.y-(old[7]-h*old[8]),
          w:fresh.w*b.w/w,h:fresh.h*b.h/h,link:fresh.link});
      } else {
        const t=translations.get(b.link);
        buildings.push(t?{...b,x:b.x+t.dx,y:b.y+t.dy,link:t.id}:b);
      }
    }
    let player=data.player;
    if (player && (!player.area || player.area==='world')) {
      const old=lots.find(row=>Math.abs(player.y+44-row[7])<10 && Math.abs(player.x+14-row[6])<=260);
      const site=plan.sites[old?old[0]:'gate'];
      player={...player,area:'world',x:site.x-14,y:site.y-44,onGround:true,sword:false};
    }
    return {...data,platforms,buildings,player,homeIslandVersion:1,homeLayoutVersion:3};
  }

  window.DongfuHome={geometry,baguaKey,withBagua,relocate,siteOf,anchor,migrate};
})();


(() => {
  const home=window.DongfuHome, terrain=window.DongfuHomeTerrain;
  const close=(a,b)=>Math.abs(a-b)<1;
  // V9–11 used the same deck IDs. Move only stock decks, retaining custom
  // dimensions and resource offsets. Only move objects if they lose support.
  function realign(data,previous){
    const changes=[];
    const platforms=data.platforms?.map(p=>{
      const old=previous.decks.find(d=>d.id===p.id);
      if(!old||!close(old.x,p.x)||!close(old.y,p.y)||!close(old.w,p.w)||!close(old.h,p.h??16))return p;
      const next=terrain.decks.find(d=>d.id===p.id);
      if(!next||next.x===p.x&&next.y===p.y&&next.w===p.w)return p;
      changes.push({old,next});
      return {...p,x:next.x,y:next.y,w:next.w};
    });
    const anchor=(obj,dx=0,dy=0)=>{
      if(!obj)return obj;
      const x=obj.x+dx,y=obj.y+dy;
      const shift=changes.find(({old})=>x>=old.x&&x<=old.x+old.w&&Math.abs(y-old.y)<5);
      if(!shift)return obj;
      const {old,next}=shift;
      const supported=platforms.some(p=>p.y===next.y&&p.x<=x&&x<=p.x+p.w);
      return {...obj,x:supported?obj.x:next.x+(x-old.x)*next.w/old.w-dx,y:obj.y+next.y-old.y};
    };
    let {estate,player}=data;
    if(Array.isArray(estate?.scenery))estate={...estate,scenery:estate.scenery.map(item=>anchor(item))};
    if(player&&(!player.area||player.area==='world')&&!player.indoor&&!player.sword)player=anchor(player,14,44);
    if(previous.version!==13){
    return {...data,platforms,estate,player,homeLayoutVersion:terrain.version};
    }
    // Follow the same doorway or the same cloud stair when switching artwork.
    const hero=data.player;
    if(hero&&(!hero.area||hero.area==='world')&&!hero.indoor&&!hero.sword&&
       (previous.version===12||previous.version===13)){
      const x=hero.x+14,y=hero.y+44;
      if(hero.stair){
        const i=previous.stairs.findIndex(([[u,a],[,b]])=>
          Math.abs(u-x)<3 && y>=Math.min(a,b)-1 && y<=Math.max(a,b)+1);
        if(i>=0&&terrain.stairs[i]){
          const [[,a],[,b]]=previous.stairs[i],[[u,c],[,d]]=terrain.stairs[i];
          player={...hero,x:u-14,y:c+(y-a)*(d-c)/(b-a)-44};
        }
      }else if(hero.onGround){
        const byDoor=(p,q)=>{
          if(p&&q&&Math.abs(p.x-x)<54&&Math.abs(p.y-y)<3){
            player={...hero,x:hero.x+q.x-p.x,y:hero.y+q.y-p.y};
          }
        };
        for(const b of data.buildings||[]){
          const role=b.key===home.baguaKey?'bagua':home.siteOf(b),p=previous.sites[role];
          if(!p)continue;
          const baseY=role==='bagua'?p.y-p.rect.h*1424/1440:p.rect.y;
          if(close(b.x,p.rect.x)&&close(b.y,baseY)&&close(b.w,p.rect.w)&&close(b.h,p.rect.h)){
            byDoor(p,terrain.sites[role]);
          }
        }
        const pen=estate?.court?.nursery;
        if(!pen||(close(pen.x,previous.nurseryDoor.x)&&close(pen.y,previous.nurseryDoor.y))){
          byDoor(previous.nurseryDoor,terrain.nurseryDoor);
        }
      }
    }
    const fresh=home.geometry();
    const pen=estate?.court?.nursery;
    if(pen){
      const standard=previous.nurseryDoor||terrain.previous.nurseryDoor;
      const nursery=close(pen.x,standard.x)&&close(pen.y,standard.y)?{...pen,...terrain.nurseryDoor}:anchor(pen);
      estate={...estate,court:{...estate.court,nursery}};
    }
    const buildings=data.buildings?.map(b=>{
      const role=b.key===home.baguaKey?'bagua':home.siteOf(b),p=previous.sites[role];
      const to=fresh.buildings.find(item=>item.key===b.key);
      if(!p||!to)return b;
      const base=role==='bagua'?{...p.rect,y:p.y-p.rect.h*1424/1440}:p.rect;
      if(['x','y','w','h'].every(k=>close(b[k],base[k])))return {...b,x:to.x,y:to.y,link:to.link};
      return anchor(b,b.w/2,role==='bagua'?b.h*1424/1440:b.h);
    });
    const old=data.cultivationAltar;
    const cultivationAltar=old&&close(old.x,previous.sites.terrace.x)&&close(old.y,previous.sites.terrace.y)
      ?{...old,x:terrain.sites.terrace.x,y:terrain.sites.terrace.y}:anchor(old);
    const nodes=data.nodes?.map(node=>{
      if(node.pid!==71054||node.once)return node;
      const deck=terrain.decks.find(d=>d.id===node.pid);
      return {...node,off:terrain.isletOffset(deck)};
    });
    return {...data,platforms,buildings,estate,player,nodes,cultivationAltar,homeLayoutVersion:terrain.version};

  }
  function moveToIllustration(data) {
    if(data?.homeLayoutVersion===13)return realign(data,terrain.previousFor(13));
    if(!data || data.homeLayoutVersion>=terrain.version)return data;
    if(data.homeLayoutVersion>=9)return realign(data,terrain.previousFor(data.homeLayoutVersion));
    const previous=terrain.previousFor(data.homeLayoutVersion||0);
    const fresh=home.geometry();
    const oldById=new Map(previous.decks.map(p=>[p.id,p]));
    const isStock=p=>{
      const old=oldById.get(p.id);
      return old && close(p.x,old.x) && close(p.y,old.y) && close(p.w,old.w) && close(p.h??16,old.h);
    };
    const platform=[...fresh.platforms];
    const links=new Map();
    for(const p of data.platforms||[]){
      if(isStock(p)){
        const next=platform.find(q=>q.id===p.id&&terrain.isletResources.has(p.id))||
          fresh.platforms.reduce((a,b)=>distance(a,p)<=distance(b,p)?a:b);
        links.set(p.id,next.id);
        if(p.res!=null && (next.res==null||terrain.isletResources.has(p.id)))next.res=p.res;
      }else{
        const id=platform.some(q=>q.id===p.id)?400000+p.id:p.id;
        links.set(p.id,id);platform.push({...p,id});
      }
    }
    const buildings=(data.buildings||[]).map(b=>{
      const role=home.siteOf(b);
      const rect=previous.sites[role]?.rect;
      const canonical=rect&&['x','y','w','h'].every(k=>close(b[k],rect[k]));
      if(canonical || b.key===home.baguaKey && close(b.x+b.w/2,previous.sites.bagua?.x??1576) && (!previous.sites.bagua || close(b.y+b.h*1424/1440,previous.sites.bagua.y))){
        const placed=fresh.buildings.find(p=>p.key===b.key&&p.id===b.id) ||
          fresh.buildings.find(p=>p.key===b.key);
        if(placed)return {...b,...placed,id:b.id,flip:b.flip,alpha:b.alpha};
      }
      return {...b,link:links.get(b.link)??b.link};
    });
    const nodes=data.nodes?.map(n=>{
      // Keep in-progress starter harvests on their own row, without changing their IDs.
      const targets=n.id<=-2001?terrain.debris:terrain.legacy;
      const point=n.once&&targets[(n.id<=-2001?-2001:-1001)-n.id];
      if(point){
        const [x,y]=point;
        const deck=fresh.platforms.find(p=>p.y===y&&p.x<=x&&x<=p.x+p.w);
        if(deck)return {...n,pid:deck.id,off:Math.min(1,Math.max(0,(x-deck.x-15)/(deck.w-30)))};
      }
      const pid=links.get(n.pid)??n.pid;
      const deck=terrain.isletResources.get(pid)===n.type&&fresh.platforms.find(p=>p.id===pid);
      return deck&&deck.res?.[n.type]?.count===1?{...n,pid,off:terrain.isletOffset(deck)}:{...n,pid};
    });
    let player=data.player;
    if(player&&(!player.area||player.area==='world')&&!player.indoor){
      const gate=terrain.sites.gate;
      player={...player,x:gate.x-14,y:gate.y-44,onGround:true,sword:false,stair:false};
    }
    const oldAltar=data.cultivationAltar;
    const original=previous.sites.terrace;
    const cultivationAltar=oldAltar && close(oldAltar.x,original.x) && close(oldAltar.y,original.y)
      ? {...oldAltar,x:terrain.sites.terrace.x,y:terrain.sites.terrace.y}:oldAltar;
    const estate=Array.isArray(data.estate?.scenery)?{...data.estate,scenery:data.estate.scenery.map(item=>{
      if(!item||!previous.decks.some(p=>p.x<=item.x&&item.x<=p.x+p.w&&Math.abs(p.y-item.y)<5))return item;
      const beds=terrain.decks.filter(p=>p.x<=item.x&&item.x<=p.x+p.w);
      const chosen=beds.reduce((a,b)=>!a||Math.abs(b.y-item.y)<Math.abs(a.y-item.y)?b:a,null);
      return chosen?{...item,y:chosen.y}:item;
    })}:data.estate;
    return {...data,platforms:platform,buildings,nodes,player,cultivationAltar,estate,homeLayoutVersion:terrain.version};
  }
  function distance(a,b){const x=b.x+b.w/2;return Math.max(0,a.x-x,x-a.x-a.w)+Math.abs(a.y-b.y);}
  home.relocate=moveToIllustration;
})();
