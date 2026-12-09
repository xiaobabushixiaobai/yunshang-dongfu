// The guide owns the sword. Only this visual pose and the camera move during the tour.
window.createHomeTour=function({camera,anchor,ground,arrived}){
  const stops={mountainGate:'gate',altar:'terrace',alchemy:'alchemy',forge:'forge',
    garden:'farm',nursery:'nursery',talisman:'bagua',house:'home'};
  const mix=(a,b,t)=>a+(b-a)*t;
  const ease=t=>t*t*(3-2*t);
  let leg=null,pose=null,view=null,last=0;
  function cameraAt(x,y,z){
    view={x,y,z};camera(x,y,z);
  }
  function start(id){
    const gate=anchor('gate');
    if(id==='landing'){
      const target=anchor('landing'),y=ground(target.x,target.y);
      if(!pose){pose={x:target.x-92,y:y-57,face:1,clock:0};cameraAt(target.x,target.y-66,1.5);}
      leg={id,from:{...pose},view:{...view},x:target.x+16,y,elapsed:0,duration:2050};
      last=performance.now();document.body.classList.add('guided-tour');return;
    }
    if(id==='vista'||!pose){
      pose={x:gate.x-64,y:gate.y-34,face:1,clock:0};
      cameraAt(gate.x,gate.y-72,1.5);
    }
    const target=anchor(stops[id]||'gate');
    const face=target.x>=pose.x?1:-1;
    const x=target.x-92*face,y=target.y-57;
    leg={id,elapsed:0,from:{...pose},view:{...view},target,x,y,face,
      duration:id==='vista'?7800:Math.min(3300,Math.max(1500,Math.hypot(x-pose.x,y-pose.y)*3.4))};
    last=performance.now();
    document.body.classList.add('guided-tour');
  }
  function escort(id,hero,elder,target,currentView){
    const face=target.x>=hero.x?1:-1;
    const riderX=target.heroX??target.x-33,spacing=(target.x-riderX)/2;
    const x=riderX+spacing,y=target.heroY??ground(riderX,target.y);
    pose={x:hero.x,y:hero.y,face,clock:0,heroX:hero.x,heroY:hero.y,elderX:elder.x,elderY:elder.y,swordAlpha:0};
    leg={id,from:{...hero},elder:{...elder},view:{...currentView},target,x,y,face,spacing,elapsed:0,duration:3600};
    last=performance.now();document.body.classList.add('guided-tour');
  }
  function tick(now){
    if(!pose)return;
    const dt=document.hidden?0:Math.min(180,Math.max(0,now-last));last=now;pose.clock+=dt;
    if(!leg)return;
    leg.elapsed+=dt;
    const {id,from,view:v,target,x,y,face,duration}=leg,t=Math.min(1,leg.elapsed/duration),s=ease(t);
    if(leg.elder){
      const ascent=ease(Math.min(1,t/.22)),travel=ease(Math.min(1,Math.max(0,(t-.15)/.68))),land=ease(Math.min(1,Math.max(0,(t-.76)/.24)));
      const lift=36*ascent*(1-land)+Math.sin(Math.PI*travel)*34;
      pose.x=mix(from.x+leg.spacing,x,travel);pose.y=mix(from.y,y,travel)-lift;
      pose.heroX=mix(from.x,pose.x-leg.spacing,ascent);pose.heroY=pose.y;
      pose.elderX=mix(leg.elder.x,pose.x+leg.spacing,ascent);
      pose.elderY=pose.y+(leg.elder.y-from.y)*(1-ascent)+(target.y-y)*land;
      pose.swordAlpha=ascent*(1-land);pose.landing=land;
      cameraAt(mix(v.x,pose.x,ascent),mix(v.y,pose.y-28,ascent),mix(v.z,1.5,s));
    }else if(id==='vista'){
      // Reveal the western islands, sweep across to the eastern peak, then hold the whole estate.
      const frames=[[0,v.x,v.y,v.z],[.27,620,626,1.02],[.68,1285,395,1.02],[.91,960,540,2/3],[1,960,540,2/3]];
      const i=frames.findIndex((f,j)=>j>0&&f[0]>=t);
      const a=frames[i-1],b=frames[i],p=ease((t-a[0])/(b[0]-a[0]));
      cameraAt(mix(a[1],b[1],p),mix(a[2],b[2],p),mix(a[3],b[3],p));
    }else if(id==='landing'){
      const approach=ease(Math.min(1,t/.82));
      pose.x=mix(from.x,x,approach);pose.y=mix(from.y,y,approach);
      pose.landing=Math.max(0,(t-.82)/.18);
      pose.stance=mix(from.face,1,approach);
      cameraAt(mix(v.x,x-16,s),mix(v.y,y-16,s),mix(v.z,1.5,s));
    }else{
      pose.face=face;pose.x=mix(from.x,x,s);pose.y=mix(from.y,y,s)-Math.sin(s*Math.PI)*Math.min(84,Math.abs(x-from.x)*.12+14);
      cameraAt(mix(v.x,target.x,s),mix(v.y,target.y-66,s)-Math.sin(s*Math.PI)*24,mix(v.z,1.5,s));
    }
    if(t===1){leg=null;arrived(id);}
  }
  function stop(){
    pose=leg=view=null;document.body.classList.remove('guided-tour');
  }
  return {start,escort,tick,stop,isStop:id=>Object.hasOwn(stops,id),get pose(){return pose;}};
};
