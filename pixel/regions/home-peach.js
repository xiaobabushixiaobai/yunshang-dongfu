// The painting is surveyed at 1200 × 675, then scaled to the game's world coordinates.
(() => {
  const prior=window.DongfuHomeTerrain;
  const unit=n=>Math.round(n*16)/10;
  const point=(x,y)=>({x:unit(x),y:unit(y)});
  const rect=(x,y,w,h)=>({...point(x,y),w:unit(w),h:unit(h)});
  const site=(x,y,bounds)=>({...point(x,y),rect:rect(...bounds)});
  const lines=paths=>paths.map(path=>path.map(([x,y])=>[unit(x),unit(y)]));
  const previousWalks=lines([
    [[180,542],[265,542],[387,544],[493,544],[612,541],[760,542],[880,541],[1009,542]],
    [[21,499],[125,498],[170,499]],[[1024,484],[1092,482],[1155,484]],
    [[24,267],[76,265],[120,266]],
    [[22,351],[108,347],[204,346],[274,345],[355,350],[426,346],[519,345],[648,345],[726,348],[789,356],[871,356],[886,355],[1007,355],[1118,357]],
    [[355,398],[382,402],[432,402]],
    [[683,266],[739,263],[798,263],[913,263],[982,263],[1041,267]],
    [[315,187],[405,183],[492,182],[587,182],[688,183],[760,184],[791,187]],
    [[971,166],[1038,165],[1073,165],[1169,167]],
    [[78,115],[147,114],[217,115]],[[813,92],[863,90],[917,92]]
  ]);
  const previousCloud=lines([
    [[180,542],[170,499]],[[1009,542],[1024,484]],
    [[387,544],[400,489],[432,402]],[[880,541],[865,474],[871,408],[871,356]],
    [[108,347],[120,266]],[[726,348],[715,307],[739,263]],
    [[982,263],[994,215],[1038,165]],[[683,266],[661,226],[688,183]],
    [[315,187],[265,155],[217,115]],[[760,184],[788,135],[813,92]]
  ]);
  const previousStairs=[...previousCloud,...lines([[[355,350],[362,368],[369,379],[382,402]]])];
  function makeDecks(walks){
  const decks=[];
  for(const path of walks)for(let i=1;i<path.length;i++){
    const [x,y]=path[i-1],[nx,ny]=path[i],count=Math.max(1,Math.ceil(Math.abs(ny-y)/4));
    for(let j=0;j<count;j++)decks.push({id:decks.length?71000+decks.length:1,
      x:x+(nx-x)*j/count,y:y+(ny-y)*(j+.5)/count,w:(nx-x)/count,h:16,res:null});
  }
  return decks;
  }
  const previousSites={
    gate:site(612,541,[510,403,208,139]),
    farm:site(886,355,[847,291,208,65]),
    home:site(587,182,[499,93,181,90]),
    forge:site(648,345,[573,246,134,100]),
    alchemy:site(519,345,[460,258,114,88]),
    bagua:site(1073,165,[1024,49,98,118]),
    terrace:site(274,345,[210,262,134,84])
  };
  // Native survey of the treeless cloud-sea illustration (1200 × 675 reference).
  const previousMap={decks:makeDecks(previousWalks),walks:previousWalks,stairs:previousStairs,sites:previousSites};
  const walks=lines([
    [[181,544],[265,543],[387,544],[493,543],[550,543],[612,542],[760,543],[880,543],[1009,541]],
    [[72,500],[125,500],[167,500]],[[1027,485],[1092,484],[1153,485]],
    [[22,268],[76,267],[120,268]],
    [[70,353],[108,352],[204,351],[274,351],[318,352],[426,352],[519,352],[648,352],[726,354],[789,358],[871,358],[886,358],[1007,355],[1126,354]],
    [[351,401],[382,401],[431,401]],
    [[647,272],[683,269],[739,267],[798,267],[913,267],[982,268],[1052,271]],
    [[290,194],[315,192],[405,190],[492,190],[587,190],[688,190],[760,190],[795,192]],
    [[978,171],[1038,167],[1073,167],[1166,170]],[[84,115],[147,113],[216,115]],[[817,89],[863,87],[915,89]],
    [[470,594],[505,592],[536,592]]
  ]);
  const cloudStairs=lines([
    [[181,544],[167,500]],[[1009,541],[1027,485]],[[387,544],[400,489],[431,401]],
    [[880,543],[865,474],[871,408],[871,358]],[[108,352],[120,268]],[[726,354],[715,308],[739,267]],
    [[982,268],[994,215],[1038,167]],[[683,269],[661,226],[688,190]],[[315,192],[265,155],[216,115]],
    [[760,190],[788,135],[817,89]]
  ]);
  const stairs=[...cloudStairs,...lines([[[318,352],[345,366],[360,380],[375,401]],[[550,543],[536,557],[519,578],[505,592]]])];
  // Split both painted stair mouths into the walk lines so keyboard navigation joins cleanly.
  walks[5].splice(1,0,[unit(375),unit(401)]);
  const decks=makeDecks(walks);
  // Each position is on an outer island's walk, away from the cloud-stair landing.
  const isletResources=new Map();
  for(const [x,y,type] of [
    [116,114,'wood'],[847,88,'herb'],
    [52,267,'ore'],[990,170,'herb'],
    [98,500,'ore'],[1120,485,'wood']
  ]){
    const deck=decks.find(p=>unit(x)>=p.x && unit(x)<p.x+p.w && Math.abs(p.y-unit(y))<4);
    isletResources.set(deck.id,type);
  }
  const sites=Object.fromEntries(Object.entries(previousSites).map(([key,s])=>{
    const offset={gate:1,farm:3,home:8,forge:7,alchemy:7,bagua:2,terrace:6}[key]*1.6;
    return [key,{...s,y:s.y+offset,rect:{...s.rect,y:s.rect.y+offset}}];
  }));
  const field=rect(917,325,137,32);
  const nurserySections=[rect(774,214,67,54),rect(865,185,91,83),rect(838,247,137,21)];
  function upgradeRoutes(paths,old){
    if(!paths||!Array.isArray(paths.walks)||!Array.isArray(paths.stairs))return paths;
    const candidates=old?[old]:[previousMap,prior,prior.previousFor(5),prior.previousFor(4),prior.previousFor(3)];
    for(const map of candidates){
      if(map===previousMap){
        const adjusted={};
        for(const k of ['walks','stairs']){
          const updated=k==='walks'?walks:stairs;
          const byLine=new Map(map[k].map((line,i)=>[JSON.stringify(line),updated[i]]));
          adjusted[k]=paths[k].map(line=>byLine.get(JSON.stringify(line))||line);
          if(paths[k].length===map[k].length && paths[k].every(line=>byLine.has(JSON.stringify(line))))adjusted[k].push(...updated.slice(map[k].length));
        }
        if(old || ['walks','stairs'].some(k=>paths[k].some(line=>map[k].some(o=>JSON.stringify(o)===JSON.stringify(line)))))return adjusted;
        continue;
      }
      const original=Object.fromEntries(['walks','stairs'].map(k=>[k,new Set(map[k].map(line=>JSON.stringify(line)))]));
      if(!['walks','stairs'].some(k=>paths[k].some(line=>original[k].has(JSON.stringify(line)))))continue;
      return Object.fromEntries(['walks','stairs'].map(k=>{
        const custom=paths[k].filter(line=>!original[k].has(JSON.stringify(line)));
        return [k,custom.length===paths[k].length?paths[k]:[...(k==='walks'?walks:stairs),...custom]];
      }));
    }
    return paths;
  }
  window.DongfuHomeTerrain={previous:previousMap,previousFor:v=>v>=7?previousMap:v>=6?prior:prior.previousFor(v),upgradeRoutes,
    decks,isletResources,walks,stairs,cloudStairs,sites,field,fieldBeds:[field],nurseryDoor:point(913,267),nurserySections,
    forgeFire:{...point(651,326),rx:7,ry:4},alchemySteam:point(497,258),
    workshopSigns:{alchemy:point(519,334),forge:point(648,334)}};
})();
