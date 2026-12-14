// Build travel edges from the painted polylines without changing the saved terrain.
window.DongfuPathNetwork=(()=>{
  const EPS=1e-6,BUCKET=64;
  const cross=(x,y,u,v)=>x*v-y*u;
  function project(x,y,a,b){
    const dx=b[0]-a[0],dy=b[1]-a[1],square=dx*dx+dy*dy;
    const t=square?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/square)):0;
    return {t,x:a[0]+dx*t,y:a[1]+dy*t};
  }
  function buckets(x0,y0,x1,y1,visit){
    for(let x=Math.floor(Math.min(x0,x1)/BUCKET);x<=Math.floor(Math.max(x0,x1)/BUCKET);x++)
      for(let y=Math.floor(Math.min(y0,y1)/BUCKET);y<=Math.floor(Math.max(y0,y1)/BUCKET);y++)visit(x+','+y);
  }
  function cut(a,b){
    const dx=b.a[0]-a.a[0],dy=b.a[1]-a.a[1];
    const denom=cross(a.dx,a.dy,b.dx,b.dy);
    if(Math.abs(denom)>EPS){
      const t=cross(dx,dy,b.dx,b.dy)/denom,u=cross(dx,dy,a.dx,a.dy)/denom;
      if(t>=-EPS && t<=1+EPS && u>=-EPS && u<=1+EPS){
        a.cuts.push(Math.min(1,Math.max(0,t)));b.cuts.push(Math.min(1,Math.max(0,u)));
      }
    }else if(Math.abs(cross(dx,dy,a.dx,a.dy))<EPS){
      // Split the shared portion so duplicate strokes form a single traversable edge.
      for(const p of [a.a,a.b])b.cuts.push(project(...p,b.a,b.b).t);
      for(const p of [b.a,b.b])a.cuts.push(project(...p,a.a,a.b).t);
    }
  }
  function build(paths){
    const raw=[],index=new Map(),nodes=new Map(),edges=new Map(),spatial=new Map();
    for(const kind of ['walks','stairs'])for(const line of paths[kind]){
      for(let i=1;i<line.length;i++){
        const a=line[i-1],b=line[i],dx=b[0]-a[0],dy=b[1]-a[1];
        if(Math.hypot(dx,dy)<EPS)continue;
        const s={a,b,dx,dy,line,stair:kind==='stairs',cuts:[0,1]},seen=new Set();
        buckets(...a,...b,key=>{
          if(!index.has(key))index.set(key,[]);
          const list=index.get(key);
          for(const other of list)if(!seen.has(other)){seen.add(other);cut(s,other);}
          list.push(s);
        });
        raw.push(s);
      }
    }
    // Some older stairs end a couple of world units short of their landing.
    // Join only a free stair tip to the interior of a crossing walkway.
    function stairLanding(s,tip,t){
      const radius=3,seen=new Set(),len=Math.hypot(s.dx,s.dy);
      if(s.cuts.some(c=>Math.abs(t-c)>EPS && Math.abs(t-c)*len<=radius))return tip;
      let best=radius,point=tip,connected=false;
      buckets(tip[0]-radius,tip[1]-radius,tip[0]+radius,tip[1]+radius,key=>{
        for(const other of index.get(key)||[]){
          if(other.line===s.line||seen.has(other))continue;
          seen.add(other);
          const q=project(...tip,other.a,other.b),dist=Math.hypot(tip[0]-q.x,tip[1]-q.y);
          if(dist<EPS){connected=true;continue;}
          if(other.stair||q.t<=EPS||q.t>=1-EPS||dist>best)continue;
          if(Math.abs(cross(s.dx,s.dy,other.dx,other.dy))<.2*len*Math.hypot(other.dx,other.dy))continue;
          best=dist;point={other,q};
        }
      });
      if(connected||!point.q)return tip;
      point.other.cuts.push(point.q.t);
      return [point.q.x,point.q.y];
    }
    for(const s of raw)if(s.stair){
      if(s.a===s.line[0])s.start=stairLanding(s,s.a,0);
      if(s.b===s.line.at(-1))s.end=stairLanding(s,s.b,1);
    }
    function node(x,y){
      const key=Math.round(x*1e5)+','+Math.round(y*1e5);
      if(!nodes.has(key))nodes.set(key,{id:nodes.size,x,y,ways:[]});
      return nodes.get(key);
    }
    for(const s of raw){
      const cuts=s.cuts.sort((a,b)=>a-b);
      let a=node(...(s.start||s.a));
      for(const t of cuts){
        const b=t===0?a:t===1&&s.end?node(...s.end):node(s.a[0]+s.dx*t,s.a[1]+s.dy*t);
        if(a===b)continue;
        const key=Math.min(a.id,b.id)+':'+Math.max(a.id,b.id)+':'+s.stair;
        if(!edges.has(key)){
          const len=Math.hypot(b.x-a.x,b.y-a.y);
          const edge={a,b,len,ux:(b.x-a.x)/len,uy:(b.y-a.y)/len,stair:s.stair,up:s.line.at(-1)[1]<s.line[0][1]?1:-1,line:s.line};
          edges.set(key,edge);a.ways.push({edge,dir:1});b.ways.push({edge,dir:-1});
          buckets(a.x,a.y,b.x,b.y,key=>{
            if(!spatial.has(key))spatial.set(key,[]);
            spatial.get(key).push(edge);
          });
        }
        a=b;
      }
    }
    return {spatial,junctions:[...nodes.values()].filter(n=>n.ways.length>2)};
  }
  function locate(net,x,y,radius=1,stairsOnly=false){
    let nearest=null,best=radius*radius;
    buckets(x-radius,y-radius,x+radius,y+radius,key=>{
      for(const e of net.spatial.get(key)||[]){
        if(stairsOnly&&!e.stair)continue;
        const at=Math.min(e.len,Math.max(0,(x-e.a.x)*e.ux+(y-e.a.y)*e.uy));
        const d=(e.a.x+at*e.ux-x)**2+(e.a.y+at*e.uy-y)**2;
        // At shared endpoints prefer ground unless restoring an explicit mid-climb save.
        if(d<=best && (!nearest||d<best-EPS||nearest.edge.stair||!e.stair)){
          best=d;nearest={net,edge:e,at};
        }
      }
    });
    return nearest;
  }
  // Up/down follows the whole stair stroke, including treads and switchbacks.
  // Left/right follows the connected edge that actually leads in that direction.
  function choose(ways,h,v,current,previous){
    let best=null,bestScore=-Infinity;
    for(const way of ways){
      const {edge,dir}=way,x=edge.ux*dir,y=edge.uy*dir;
      const hx=h*x,vy=v*y;
      let score;
      if(edge.stair){
        if(v){
          if(dir!==-v*edge.up)continue;
          score=5+vy+hx*.35;
        }else{
          if(!h||hx<=EPS)continue;
          score=hx+(current.stair?(edge.line===current.line?2:0):-2);
        }
      }else{
        if(!h||hx<=EPS)continue;
        score=hx+(v?vy*2:0);
      }
      if(previous){
        if(edge.line===previous.edge.line)score+=v?1e-5:2;
        score+=(x*previous.edge.ux+y*previous.edge.uy)*previous.dir*1e-6;
      }
      if(score>bestScore){bestScore=score;best=way;}
    }
    return best;
  }
  function position(state){
    const {edge,at}=state;
    return {x:edge.a.x+edge.ux*at,y:edge.a.y+edge.uy*at};
  }
  function nearbyStair(edge,at,v,extraWidth){
    const x=edge.a.x+edge.ux*at,y=edge.a.y+edge.uy*at;
    // Keep the first ground step to an entrance within reach. Starting a climb
    // beside a stair must not teleport the player to the first tread.
    const queue=at<EPS?[{node:edge.a}]:edge.len-at<EPS?[{node:edge.b}]:[
      {node:edge.a,first:{edge,dir:-1}},{node:edge.b,first:{edge,dir:1}}
    ];
    const seen=new Set();let best=null,score=Infinity;
    for(let i=0;i<queue.length;i++){
      const {node,first}=queue[i];if(seen.has(node))continue;seen.add(node);
      const dx=node.x-x,dy=node.y-y;
      if(Math.abs(dx)>8+extraWidth||Math.abs(dy)>8)continue;
      const d=dx*dx+dy*dy;
      const way=choose(node.ways,0,v,edge,null);
      if(way?.edge.stair&&d<score){best=first||way;score=d;}
      for(const link of node.ways)if(!link.edge.stair)
        queue.push({node:link.dir>0?link.edge.b:link.edge.a,first:first||link});
    }
    return best;
  }
  function advance(cursor,h,v,runDistance,climbDistance,entryWidth=0,stepOntoLedge=false){
    let {net,edge,at}=cursor,previous=cursor.dir?{edge,dir:cursor.dir}:null,time=1,moved=false;
    // Time is carried across short edges so movement does not depend on frame rate.
    while(time>EPS){
      let node=at<EPS?edge.a:edge.len-at<EPS?edge.b:null;
      const ways=node?node.ways:[{edge,dir:-1},{edge,dir:1}];
      let way;
      if(stepOntoLedge&&node&&edge.stair&&h&&!v)
        way=choose(ways.filter(w=>!w.edge.stair),h,0,edge,previous);
      way=way||choose(ways,h,v,edge,previous);
      const approaching=!edge.stair&&v&&!way;
      if(approaching)way=nearbyStair(edge,at,v,entryWidth);
      if(edge.stair && !node && !way && v){
        // A key pressed slightly before the landing can still enter the other terrain type.
        const ends=at<=edge.len-at?[edge.a,edge.b]:[edge.b,edge.a];
        for(const end of ends){
          const gap=end===edge.a?at:edge.len-at;
          if(gap>8)break;
          const turn=choose(end.ways,h,v,edge,null);
          if(turn&&turn.edge.stair!==edge.stair){way=turn;node=end;break;}
        }
      }
      if(!way){
        if(!moved && h && node && node.ways.length===1 && !edge.stair)return null; // walk off a ledge
        break;
      }
      edge=way.edge;
      if(node)at=way.dir===1?0:edge.len;
      const distance=edge.stair||approaching?climbDistance:runDistance/Math.max(.2,Math.abs(edge.ux));
      if(distance<=EPS)break;
      const left=way.dir===1?edge.len-at:at,travel=Math.min(left,time*distance);
      at+=way.dir*travel;time-=travel/distance;previous=way;moved=true;
      if(travel<left || travel<EPS)break;
    }
    if(edge.stair && v){
      const node=at<EPS?edge.a:edge.len-at<EPS?edge.b:null;
      const ground=node?.ways.find(w=>!w.edge.stair);
      if(ground&&!choose(node.ways,0,v,edge,previous)){
        return {net,edge:ground.edge,at:ground.dir>0?0:ground.edge.len};
      }
    }
    return {net,edge,at,dir:previous?.dir};
  }
  return {build,locate,advance,position,project};
})();
