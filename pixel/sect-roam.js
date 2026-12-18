(() => {
  'use strict';
  // Each job visits two regions on alternate rounds and seeks a matching resource terrace.
  const errands=[
    [1,4,'sky','巡视传送阵与来往云路。'],[3,1,'herb','察看灵草花期，留取饱满的种子。'],
    [1,3,'herb','给药圃采药，顺便看看药篓里的莲子。'],[2,5,'herb','辨一辨今季入炉的药性。'],
    [5,2,'ore','查看矿脉，挑几块试锤的好料。'],[3,1,'land','巡看灵兽幼崽的栖息地。'],
    [1,5,'wood','给林台的老树验一验木纹。'],[4,2,'ore','测量阵眼，记录地脉流向。'],
    [5,1,'wood','核对野外委托所需的材料。'],[2,4,'sky','来此试剑，也查看云路的风势。'],
    [1,5,'wood','替天工坊勘选梁木。'],[3,2,'ore','清点矿材，登记下批入库的物资。'],
    [4,3,'sky','巡视御剑航路，留意安全落点。'],[5,3,'herb','替内门送药，沿途补采药草。'],
    [4,1,'wood','行走诸峰，察看草木与地脉。']
  ];
  const cycle=230, homeFraction=[.23,.56,.55,.53,.58,.52,.82,.55,.58,.17,.55,.54,.48,.77,.32,.95];
  const frame=(time,ms)=>Math.floor(time/ms)%16;
  function height(path,x) {
    if(!path)return null;
    for(let i=1;i<path.length;i++){
      const [a,b]=[path[i-1],path[i]];
      if (x>=a[0] && x<=b[0])return a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]||1);
    }
    return null;
  }
  function laneHeight(lanes,x,nearY){
    let y=nearY,d=Infinity;
    for(const lane of lanes){
      const v=height(lane,x);
      if(v!==null && Math.abs(v-nearY)<d){d=Math.abs(v-nearY);y=v;}
    }
    return y;
  }
  function desk(person,layout,buildings=DongfuSectIsland.buildings){
    const p=layout.find(v=>v.id===person.home);
    if(!p)return null;
    const b=person.service==='furnish'?null:buildings.find(b=>b.id===person.home);
    const door=b && DongfuXianlouLandmarks.interaction(b);
    if(door && !(DongfuSectIsland.stockSupport(p)&&DongfuSectIsland.baked(b))){
      const onStock=DongfuSectIsland.stockSupport(p) && DongfuSectIsland.baked(b);
      const at=xx=>onStock?laneHeight(DongfuSectIsland.walks,xx,door.y):door.y;
      return {x:door.x,y:at(door.x),left:door.x-30,right:door.x+30,at};
    }
    const x=p.x+p.w*homeFraction[person.index];
    const at=xx=>DongfuSectIsland.stockSupport(p)?laneHeight(DongfuSectIsland.walks,xx,p.y):p.y;
    return {x,y:at(x),left:p.x+8,right:p.x+p.w-8,at};
  }

  function fly(a,b,t,time){
    const s=t*t*(3-2*t), dx=b.x-a.x;
    const lift=Math.min(68,Math.max(14,Math.abs(dx)*.18));
    return {x:a.x+dx*s,y:a.y+(b.y-a.y)*s-Math.sin(Math.PI*t)*lift,
      face:Math.sign(dx)||1,flying:true,stationary:false,frame:frame(time,78)};
  }
  function walk(a,b,t,at){
    const x=a+(b-a)*t;
    // A full painted gait covers approximately 38 world units at the hero's scale.
    return {x,y:at(x),face:Math.sign(b-a)||1,flying:false,stationary:false,frame:Math.floor(Math.abs(x-a)*16/38)%16};
  }
  function patrol(site,radius,time,period){
    const left=Math.max(site.left,site.x-radius),right=Math.min(site.right,site.x+radius);
    const span=right-left;
    if(span<=0)return {x:site.x,y:site.y,face:1,stationary:true,flying:false,frame:0};
    const origin=Math.max(left,Math.min(right,site.x));
    const offset=((time%period)/period*2*span+origin-left)%(2*span);
    const face=offset<span?1:-1;
    const x=left+(face===1?offset:2*span-offset);
    return {x,y:site.at(x)??site.y,face,stationary:false,flying:false,frame:Math.floor(time/period*2*span*16/38)%16};
  }
  const destinations=new Map();
  function destination(index,area,type){
    const key=area.name+'-'+index;
    if(destinations.has(key))return destinations.get(key);
    const sites=area.spawns.filter(p=>p.type===type);
    const site=sites[index%sites.length]||area.spawns[0];
    const lane=area.walks[site.walk];
    const x=site.x+site.w*(.41+.08*(index%3));
    const result={x,y:height(lane,x),left:site.x+2,right:site.x+site.w-2,at:px=>height(lane,px)};
    destinations.set(key,result);
    return result;
  }
  function pose(person,region,layout,time,buildings){
    if(region!=='sect' && !DongfuRegionTerrain[region])return null;
    const index=person.index, errand=errands[index];
    if(person.resident){
      if(region!=='sect')return null;
      const home=desk(person,layout,buildings);
      if(home&&person.service==='tower')return {...home,stationary:true,face:1,frame:0};
      if(home&&person.service==='furnish')return {...home,stationary:true,face:-1,frame:0};
      return home?patrol(home,person.service?24:34,time/1000+index*.83,5.8+index%4*.4):null;
    }
    // A coprime offset staggers craftsmen, students and elders throughout the day.
    const clock=Math.max(0,time)/1000+((index*7)%15)*cycle/15;
    const t=clock%cycle,id='wild'+(1+(errand[Math.floor(clock/cycle)%2]-1)%2);
    const outside=t>=130 && t<212;
    if(region!==(outside?id:'sect'))return null;
    if(!outside){
      const home=desk(person,layout,buildings);
      if(!home)return null;
      if(t>=118 && t<130)return fly(home,DongfuSectIsland.gate,(t-118)/12,time);
      if(t>=212 && t<224)return fly(DongfuSectIsland.gate,home,(t-212)/12,time);
      return t<118?patrol(home,32,t,118/18):patrol(home,32,t-224,6);
    }
    const area=DongfuRegionTerrain[id], target=destination(index,area,errand[2]), gate=area.gate;
    const gateLane=area.walks.find(lane=>Math.abs((height(lane,gate.x)??Infinity)-gate.y)<.1);
    const at=x=>height(gateLane,x)??gate.y;
    const edge={x:gate.x+(target.x>=gate.x?44:-44),y:0};edge.y=at(edge.x);
    if(t<132)return walk(gate.x,edge.x,(t-130)/2,at);
    if(t<142)return fly(edge,target,(t-132)/10,time);
    if(t<200)return patrol(target,Math.min(64,(target.right-target.left)*.4),t-142,58/8);
    if(t<210)return fly(target,edge,(t-200)/10,time);
    return walk(edge.x,gate.x,(t-210)/2,at);
  }
  function hint(person){return errands[person.index][3];}
  window.DongfuSectRoam=Object.freeze({pose,desk,hint});
})();
