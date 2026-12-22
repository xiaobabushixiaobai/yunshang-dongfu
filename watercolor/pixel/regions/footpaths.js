(() => {
  'use strict';
  const routesByRegion=new Map();
  function measure(points,isStair) {
    let length=0;
    const segments=[];
    for(let i=1;i<points.length;i++) {
      const [x,y]=points[i-1],[ex,ey]=points[i],dx=ex-x,dy=ey-y,len=Math.hypot(dx,dy);
      if(len) {segments.push({x,y,ex,ey,dx,dy,len,start:length,isStair,line:points});length+=len;}
    }
    return {segments,length,up:points.at(-1)[1]<points[0][1]?1:-1};
  }
  const overrides=new Map();
let additions;
function extendHome(value){
  additions=value;
  routesByRegion.delete('world');
}
  function defaults(id){
    return id==='world'?DongfuHomeTerrain:id==='sect'?DongfuSectIsland:DongfuRegionTerrain[id];
  }
  function geometry(id){
    const source=overrides.get(id)||defaults(id);
    return source&&{walks:source.walks,stairs:source.stairs};
  }
  function override(id,paths){
    overrides.set(id,paths);routesByRegion.delete(id);
  }
  function routes(id) {
    if (routesByRegion.has(id)) return routesByRegion.get(id);
    let area=geometry(id);
  if(id==='world'&&additions&&area)area={walks:area.walks.concat(additions.walks),stairs:area.stairs.concat(additions.stairs)};
    if (!area?.walks) return null;
    const stairs=area.stairs.map(path=>measure(path,true));
    const walks=area.walks.flatMap(path=>measure(path,false).segments);
    const segments=walks.concat(stairs.flatMap(r=>r.segments.filter(s=>Math.abs(s.dx)>=1 && Math.abs(s.dy/s.dx)<1.85)));
    const result={stairs,segments,network:DongfuPathNetwork.build(area)};
    routesByRegion.set(id,result);return result;
  }
  function height(s,x) {
    if (!s.dx || (x-s.x)*(x-s.ex)>.001) return null;
    return s.y+s.dy*(x-s.x)/s.dx;
  }
  function closest(id,x,refY,maxDistance=Infinity) {
    const surface=routes(id);
    let found=null,best=maxDistance;
    if (surface) for (const s of surface.segments) {
      const y=height(s,x);
      if (y===null) continue;
      const delta=Math.abs(y-refY);
      if (delta<best) {best=delta;found=y;}
    }
    return found;
  }
  function landing(id,x0,x1,feet,nextFeet,grounded,allowStairs=true) {
    const surface=routes(id); if (!surface) return null;
    const contacts=[];
    let crossed=Infinity;
    for(const s of surface.segments) {
      if(!allowStairs&&s.isStair)continue;
      const before=height(s,x0), after=height(s,x1);
      if (grounded && before!==null && Math.abs(before-feet)<1.2) contacts.push(s);
      if (after===null) continue;
      if (feet<=after+.06 && nextFeet>=after && (before===null || feet<=before+1.1)) crossed=Math.min(crossed,after);
    }
    for(const s of contacts) {
      const y=height(s,x1);
      if(y!==null) return y;
      if (!s.isStair) {
        for (const n of surface.segments) if(n.line===s.line) {
          const connected=height(n,x1);if(connected!==null)return connected;
        }
      }
      // Join only adjacent ends of painted treads; a genuine break opens into air.
      const forward=x1>x0, right=s.ex>s.x, end=(forward===right)?[s.ex,s.ey]:[s.x,s.y];
      for(const n of surface.segments) {
        if(!allowStairs&&n.isStair)continue;
        const ny=height(n,x1); if(ny===null)continue;
        const next=(forward===(n.ex>n.x))?[n.x,n.y]:[n.ex,n.ey];
        if(Math.abs(end[0]-next[0])<1.1 && Math.abs(end[1]-next[1])<=(id==='world'?9:3)) return ny;
      }
    }
    return Number.isFinite(crossed)?crossed:null;
  }
  function enterStair(id,x,y,input) {
    let chosen=null,best=24;
    for (const r of routes(id)?.stairs || []) for (const s of r.segments) {
      const t=Math.max(0,Math.min(1,((x-s.x)*s.dx+(y-s.y)*s.dy)/(s.len*s.len)));
      const at=s.start+t*s.len, dir=input<0?r.up:-r.up;
      if ((at<.1 && dir<0) || (at>r.length-.1 && dir>0)) continue;
      const gap=Math.hypot(s.x+s.dx*t-x,s.y+s.dy*t-y);
      if(gap<best) {best=gap;chosen={route:r,at};}
    }
    return chosen;
  }
  function step(stair,dy,dt) {
    const r=stair.route;
    stair.at=Math.max(0,Math.min(r.length,stair.at-r.up*dy*2.9*dt));
    const s=r.segments.find(s=>s.start+s.len>=stair.at) || r.segments.at(-1);
    const t=(stair.at-s.start)/s.len;
    return {x:s.x+s.dx*t,y:s.y+s.dy*t,end:stair.at===0 || stair.at===r.length};
  }
  window.DongfuFootpaths={routes,closest,landing,enterStair,step,geometry,defaults,override,extendHome};
})();
