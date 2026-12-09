// Timings, blade paths and grip positions are shared by the renderer and hit detection.
window.DongfuSwordplay=(()=>{
  const forms=[
    {name:'横掠',wind:125,cut:168,recover:125,reach:33,power:1,angles:[-48,-142,-128,-49,-2,17,24,-42],
      shift:[0,-2,-3,5,8,8,4,0],lift:[0,0,0,1,1,0,0,0]},
    {name:'挑月',wind:140,cut:170,recover:120,reach:35,power:1.12,angles:[-42,48,68,22,-38,-82,-101,-42],
      shift:[0,-2,-2,3,6,7,4,0],lift:[0,0,0,5,8,4,1,0]},
    {name:'破云',wind:205,cut:128,recover:150,reach:40,power:1.55,angles:[-72,-138,-151,-85,-30,19,33,-42],
      shift:[0,-3,-5,5,11,12,8,0],lift:[0,3,5,2,0,0,0,0]}
  ];
  const limit=(v,l,h)=>Math.max(l,Math.min(h,v));
  const duration=f=>f.wind+f.cut+f.recover;
  // Atlas frames at the start and end of the existing hit window for each form.
  const poseFrames=[[8,19],[10,22],[14,24]];
  // Guard coordinates and blade angles traced on the 30-frame attack poses.
  // Coordinates are relative to the crop at (140, 95) in each 384-pixel cell.
  const bladePoses=[
    [
      [30,172,38],[29,172,38],[25,166,35],[3,145,24],[8,142,24],[1,140,25],
      [1,136,20],[34,144,20],[31,145,19],[89,137,4],[91,142,0],[97,139,0],
      [100,135,-1],[103,132,-2],[106,130,-3],[110,128,-4],[111,130,-8],[106,142,24],
      [91,140,31],[78,160,42],[74,158,47],[49,164,46],[46,163,45],[42,164,43],
      [32,166,44],[22,167,45],[25,171,42],[29,173,40],[30,172,38],[30,172,38]
    ],
    [
      [30,172,38],[23,172,42],[-2,168,160],[-3,168,161],[-8,164,157],[-4,164,154],
      [-8,160,153],[-10,160,154],[-3,157,157],[6,151,157],[12,148,159],[85,119,-40],
      [81,118,-34],[89,112,-51],[87,105,-49],[90,98,-52],[93,93,-53],[92,80,-64],
      [92,73,-62],[89,61,-71],[89,54,-74],[95,45,-71],[95,45,-71],[95,45,-71],
      [91,53,-76],[87,75,-66],[78,104,-50],[32,163,42],[30,172,38],[30,172,38]
    ],
    [
      [30,172,38],[29,172,38],[78,134,-7],[76,138,-13],[78,138,-14],[93,113,-50],
      [98,98,-52],[100,95,-52],[94,94,-49],[42,53,-169],[37,53,-172],[73,39,-145],
      [67,38,-146],[69,17,-166],[66,14,-168],[92,52,-139],[99,58,-137],[90,145,-22],
      [88,151,-18],[96,167,14],[77,164,9],[78,194,-2],[76,194,2],[93,143,-10],
      [85,146,-14],[80,139,-10],[72,142,-16],[70,146,-18],[30,171,39],[30,172,38]
    ]
  ];
  const bladeLengths=[108,111,117];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // Trace the outer third of the painted blade through the actual swing frames.
  function drawWake(c,x,y,height,face,stage,frame,first,cut){
    const last=Math.floor(frame),begin=Math.max(first,last-(reduced.matches?1:4));
    if(last<=begin)return;
    const length=bladeLengths[stage],s=height/224;
    c.save();c.translate(x,y);c.scale(face*s,s);c.translate(140-174,95-305);
    c.lineJoin='round';c.lineCap='round';
    function edge(i,r,move){
      const [gx,gy,a]=bladePoses[stage][i],angle=a*Math.PI/180;
      const px=gx+r*Math.cos(angle),py=gy+r*Math.sin(angle);
      if(move)c.moveTo(px,py);else c.lineTo(px,py);
    }
    c.globalAlpha*=Math.sin(Math.PI*cut)*.76;
    c.fillStyle=stage===1?'#f0c38a':'#df986c';c.beginPath();
    for(let i=begin;i<=last;i++)edge(i,length,i===begin);
    for(let i=last;i>=begin;i--)edge(i,length*(1-.23*(i-begin)/(last-begin)),false);
    c.closePath();c.fill();
    c.strokeStyle='#fae6b7';c.lineWidth=3;c.beginPath();
    for(let i=begin;i<=last;i++)edge(i,length-2,i===begin);
    c.stroke();c.restore();
  }
  function drawBlade(c,x,y,height,face,stage,frame){
    const [guardX,guardY,angle]=bladePoses[stage][frame],length=bladeLengths[stage],scale=height/224;
    c.save();
    c.translate(x,y);c.scale(face<0?-scale:scale,scale);
    c.translate(guardX+140-174,guardY+95-305);c.rotate(angle*Math.PI/180);
    c.lineJoin='round';c.strokeStyle='#504944';c.lineWidth=2.4;
    c.fillStyle='#dce5e6';
    c.beginPath();c.moveTo(2,-7.2);c.lineTo(length-16,-5.5);c.lineTo(length,0);
    c.lineTo(length-16,5.5);c.lineTo(2,7.2);c.closePath();c.fill();c.stroke();
    c.fillStyle='#92a6af';
    c.beginPath();c.moveTo(3,0);c.lineTo(length,0);c.lineTo(length-16,5);c.lineTo(3,6);c.closePath();c.fill();
    c.strokeStyle='#f9f3df';c.lineWidth=1.25;
    c.beginPath();c.moveTo(6,-.5);c.lineTo(length-8,-.5);c.stroke();
    c.restore();
  }
  function sample(stage,ms,height){
    const f=forms[stage],t=limit(ms,0,duration(f));
    const frame=t<f.wind?2*t/f.wind:t<f.wind+f.cut?2+3*(t-f.wind)/f.cut:5+2*(t-f.wind-f.cut)/f.recover;
    const i=Math.min(7,Math.floor(frame)),j=Math.min(i+1,7),k=frame-i;
    const s=height/224,ease=k*k*(3-2*k);
    const smooth=p=>p*p*(3-2*p);
    const wind=t<f.wind?smooth(t/f.wind):t<f.wind+f.cut?1-smooth((t-f.wind)/f.cut):0;
    const drive=t<f.wind?0:t<f.wind+f.cut?smooth((t-f.wind)/f.cut):1-smooth((t-f.wind-f.cut)/f.recover);
    const handX=drive*[.162,.112,.138][stage]-wind*[.08,.066,.035][stage];
    const handY=drive*[.0,-.085,.118][stage]-wind*[.015,-.044,.166][stage];
    const offsetX=f.shift[i]+(f.shift[j]-f.shift[i])*ease,offsetY=-f.lift[i]-(f.lift[j]-f.lift[i])*ease;
    const x=49*s+offsetX+handX*height*.78,y=-77*s+offsetY+handY*height*.78;
    const angle=(f.angles[i]*(1-ease)+f.angles[j]*ease)*Math.PI/180;
    return {x,y,angle,endX:x+f.reach*Math.cos(angle),endY:y+f.reach*Math.sin(angle)};
  }
  function draw(c,x,y,h,action,elapsed,feetProgress){
    const name='swing'+action.stage,f=forms[action.stage];
    const t=limit(elapsed,0,duration(f)),[ready,followThrough]=poseFrames[action.stage];
    let frame;
    if(t<f.wind){
      frame=ready*t/f.wind;
    }else if(t<f.wind+f.cut){
      const cut=(t-f.wind)/f.cut;
      frame=ready+(followThrough-ready)*(cut+.35*cut*(1-cut));
    }else{
      frame=followThrough+(DongfuHeroSequence.count-followThrough)*(t-f.wind-f.cut)/f.recover;
    }
    const progress=frame/DongfuHeroSequence.count;
    const drew=feetProgress===undefined
      ?DongfuHeroSequence.draw(c,name,x,y,h,action.face,progress)
      :DongfuHeroSequence.movingSwing(c,name,x,y,h,action.face,progress,feetProgress);
    if(drew&&t>=f.wind&&t<f.wind+f.cut){
      drawWake(c,x,y,h,action.face,action.stage,frame,ready,(t-f.wind)/f.cut);
    }
    if(drew)drawBlade(c,x,y,h,action.face,action.stage,Math.min(DongfuHeroSequence.count-1,Math.floor(frame)));
    return drew;
  }
  // Sweep both time and distance so a narrow target survives only if the blade misses it.
  function intersects(action,from,to,h,origin,box){
    const f=forms[action.stage],start=Math.max(from,f.wind),end=Math.min(to,f.wind+f.cut);
    if(end<start)return false;
    const count=Math.max(1,Math.ceil((end-start)/8));
    for(let i=0;i<=count;i++){
      const p=sample(action.stage,start+(end-start)*i/count,h);
      for(let j=0;j<=12;j++){
        const x=origin.x+action.face*(p.x+(p.endX-p.x)*j/12),y=origin.y+p.y+(p.endY-p.y)*j/12;
        if(x>=box.x-2&&x<=box.x+box.w+2&&y>=box.y-2&&y<=box.y+box.h+2)return true;
      }
    }
    return false;
  }
  return {forms,duration,draw,intersects};
})();
