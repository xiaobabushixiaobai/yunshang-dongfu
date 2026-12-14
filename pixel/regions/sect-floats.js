// Coordinates are measured on a 1200 × 675 proof of the sect painting.
(() => {
  const previous=window.DongfuSectIsland, scale=1.6;
  const lanes=[
    [390,775,588],[25,175,574],[224,345,596],[810,990,590],[1020,1168,593],
    [85,251,436],[257,510,480],[665,901,472],[932,1141,451],
    [425,742,345],[200,413,331],[20,185,326],[766,1015,345],[1053,1180,331],
    [65,249,224],[267,445,233],[696,901,230],[930,1150,230],
    [382,778,145],[196,327,116],[825,1000,107],[22,120,83],[1062,1168,107]
  ];
  const point=(x,y)=>({x:x*scale,y:y*scale});
  const walks=lanes.map(([l,r,y])=>[[l*scale,y*scale],[r*scale,y*scale]]);
  // Link the painted ledges at the foot of each cloud stair.
  const links=[
    [1,165,2,232],[2,337,0,401],[0,758,3,819],[3,984,4,1028],
    [0,463,6,473],[0,702,7,707],[5,242,6,292],[7,891,8,947],
    [6,450,9,475],[7,696,9,688],[5,150,11,152],[8,1054,13,1095],
    [11,178,10,208],[10,404,9,440],[9,731,12,780],[12,1001,13,1060],
    [11,124,14,129],[10,322,15,332],[9,552,18,550],[12,816,16,810],
    [13,1100,17,1085],[14,242,15,273],[16,895,17,939],
    [14,166,19,217],[19,319,18,394],[18,766,20,834],
    [19,201,21,113],[20,994,22,1070]
  ];
  const stairs=links.map(([a,x,b,u])=>[[x*scale,lanes[a][2]*scale],[u*scale,lanes[b][2]*scale]]);
  // Platform, building footprint, roof line. IDs match the services and NPC schedules.
  const sites=[[5,105,232,362],[0,455,708,474],[9,470,676,290],[6,304,412,418],
    [6,414,493,452],[20,878,970,52],[12,776,835,302],[16,736,866,161],
    [6,268,303,450],[15,298,367,172],[17,970,1105,154],[12,840,895,304],
    [10,237,388,254],[14,106,215,127],[19,229,291,17],[12,900,988,296],
    [7,704,866,394],[15,370,418,185],[13,1083,1145,280],[18,466,682,48]];
  const platforms=sites.map(([lane,l,r],i)=>({...previous.platforms[i],...point(l,lanes[lane][2]),w:(r-l)*scale,h:16}));
  const buildings=sites.map(([lane,l,r,t],i)=>({...previous.buildings[i],...point(l,t),w:(r-l)*scale,h:(lanes[lane][2]-t)*scale}));
  const props=[[18,446],[18,703],[10,212],[10,397],[9,482],[9,671],[0,482],[0,692],[7,714],[7,862],[19,221],[19,298],[14,89],[14,232],[16,715],[16,875]];
  previous.buildings.slice(sites.length).forEach((b,i)=>{
    const [lane,x]=props[i];buildings.push({...b,...point(x-7,lanes[lane][2]-24),w:22.4,h:38.4});
  });
  const byId=(list,id)=>list.find(p=>p.id===id);
  const matches=(a,b)=>a&&b&&['x','y','w','h'].every(k=>Math.abs(a[k]-b[k])<.06);
  const gate=point(583,588),passages=[
    {name:'山门云渡',from:{...point(418,588),name:'山门西侧'},to:{...point(436,345),name:'问道广场'}},
    {name:'东峰云渡',from:{...point(761,145),name:'大殿东侧'},to:{...point(888,472),name:'御兽峰'}}
  ];
  function layout(before,art,version){
    function migrate(data){
      if(!data||data.sectIslandVersion>=version)return data;
      const d=before.migrate(data),scene=d.sectScene||{platforms:before.platforms,buildings:before.buildings,nodes:[]};
      const moved={...scene};
      for(const key of ['platforms','buildings']){
        moved[key]=(scene[key]||[]).map(b=>{
          if(!matches(b,byId(before[key],b.id)))return b;
          const {x,y,w,h}=byId(art[key],b.id);
          return {...b,x,y,w,h};
        });
      }
      const player=d.player?.area==='sect'?{...d.player,x:art.gate.x-14,y:art.gate.y-44,onGround:true,sword:false,stair:false}:d.player;
      return {...d,player,sectIslandVersion:version,sectScene:moved};
    }
    function upgradeRoutes(routes,from=0){
      if(from>=version)return routes;
      if(before.upgradeRoutes)routes=before.upgradeRoutes(routes,from);
      if(!routes||(!routes.walks.length&&!routes.stairs.length&&from<5))return {walks:art.walks,stairs:art.stairs};
      const result={...routes};
      for(const key of ['walks','stairs']){
        const old=new Set(before[key].map(line=>JSON.stringify(line)));
        if(routes[key].some(line=>old.has(JSON.stringify(line))))result[key]=art[key].concat(routes[key].filter(line=>!old.has(JSON.stringify(line))));
      }
      return result;
    }
    return {...art,version,migrate,upgradeRoutes,pose:window.AutumnSect.pose,
      baked(b){const n=byId(art.buildings,b?.id);return matches(b,n)&&b.key===n.key&&!!b.flip===!!n.flip&&(b.alpha??1)===1;},
      stockSupport:p=>matches(p,byId(art.platforms,p.id))};
  }
  const floating=layout(previous,{gate,walks,stairs,passages,platforms,buildings},5);
  const courts=layout(floating,window.DongfuSectCourts(floating,6),6);
  const terraces=layout(courts,window.DongfuSectCourts(courts,7),7);
  window.DongfuSectIsland=layout(terraces,window.DongfuSectRidge(terraces),8);
})();
