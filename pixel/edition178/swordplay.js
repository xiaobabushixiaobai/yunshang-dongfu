// Positions on the painted cels are relative to the front boot, in atlas pixels.
window.DongfuSwordplay=(()=>{
  const base=new URL('./sequences/',document.currentScript.dataset.moduleUrl||document.currentScript.src);
  const atlas=new Image(),boar=new Image();
  atlas.src=new URL('five-hit.webp',base).href;
  const prepareBoar=()=>{if(!boar.src)boar.src=new URL('sparring-boar.webp',base).href;};
  const cell=384,columns=6;
  // [start in ms, atlas index, forward boot offset, height above the ground].
  // Translate the whole painted cel between positions. Its proportions stay fixed.
  const forms=[
    {name:'横斩',power:1,wind:105,cut:83,end:292,
      poses:[[0,12,25,0],[52,0,19,0],[94,1,15,0],[135,2,59,0],[215,2,49,0],[265,3,30,0]],
      blade:[[105,-26,-93,-53,-97],[135,82,-103,160,-103],[188,79,-103,157,-103]]},
    {name:'反手回斩',power:1,wind:78,cut:108,end:280,
      poses:[[0,3,30,0],[65,3,22,0],[109,4,58,0],[180,5,52,0],[250,5,29,0]],
      blade:[[78,-44,-116,-99,-142],[109,69,-69,133,-30],[180,17,-49,86,-16]]},
    {name:'低身突刺',power:1.12,wind:103,cut:103,end:305,
      poses:[[0,6,26,0],[55,7,18,0],[92,8,23,0],[129,9,72,0],[182,10,70,0],[249,11,37,0]],
      blade:[[103,-20,-68,69,-73],[129,109,-81,185,-83],[182,80,-79,162,-80],[206,72,-79,154,-80]]},
    {name:'上挑浮空',power:1.12,wind:104,cut:116,end:304,launch:true,
      poses:[[0,13,29,0],[53,14,25,0],[93,15,32,0],[137,16,63,0],[187,17,59,0],[256,17,32,0]],
      blade:[[104,45,-67,118,-20],[137,96,-106,151,-151],[187,93,-161,131,-221],[220,80,-161,118,-221]]},
    {name:'跃起下劈',power:1.55,wind:134,cut:121,end:545,finisher:true,
      poses:[[0,18,32,0],[53,19,33,52],[106,20,37,117],[151,21,63,109],[202,21,69,53],[240,22,67,0],
        [298,24,60,0],[352,23,56,0],[395,25,50,0],[445,26,50,0],[488,27,50,0]],
      blade:[[134,-5,-232,-84,-247],[151,134,-31,193,14],[202,140,-31,199,14],[240,81,-36,145,3],[255,79,-36,143,3]]}
  ];
  function between(keys,time){
    let i=0;
    while(i+1<keys.length&&keys[i+1][0]<=time)i++;
    const a=keys[i],b=keys[Math.min(i+1,keys.length-1)];
    return [a,b,b===a?0:Math.max(0,(time-a[0])/(b[0]-a[0]))];
  }
  const mix=(a,b,k)=>a+(b-a)*k;
  function pose(form,time){
    const [a,b,k]=between(form.poses,time),ease=k*k*(3-2*k);
    return {cel:a[1],x:mix(a[2],b[2],ease),lift:mix(a[3],b[3],ease)};
  }
  function blade(form,time){
    const [a,b,k]=between(form.blade,time),lift=pose(form,time).lift;
    return [mix(a[1],b[1],k),mix(a[2],b[2],k)-lift,mix(a[3],b[3],k),mix(a[4],b[4],k)-lift];
  }
  function drawCel(c,image,index,x,y,scale,face){
    if(!image.naturalWidth)return false;
    c.save();c.translate(x,y);c.scale(face*scale,scale);c.imageSmoothingEnabled=true;
    c.drawImage(image,index%columns*cell,Math.floor(index/columns)*cell,cell,cell,-192,-280,cell,cell);
    c.restore();return true;
  }
  function actorPose(action,time,h){
    const p=pose(forms[action.stage],time),s=h/220;
    return {cel:p.cel,x:action.face*p.x*s,lift:p.lift*s};
  }
  function draw(c,x,y,h,action,time){
    const f=forms[action.stage],p=actorPose(action,time,h),s=h/220,face=action.face;
    if(!drawCel(c,atlas,p.cel,x+p.x,y-p.lift,s,face))return false;
    if(time<f.wind||time>f.wind+f.cut)return true;
    const first=Math.max(f.wind,time-52);
    c.save();c.translate(x,y);c.scale(face*s,s);
    c.globalAlpha*=Math.sin(Math.PI*(time-f.wind)/f.cut)*.8;
    c.lineCap='round';c.lineJoin='round';c.beginPath();
    for(let i=0;i<=7;i++){
      const [, ,tx,ty]=blade(f,mix(first,time,i/7));
      if(i===0)c.moveTo(tx,ty);else c.lineTo(tx,ty);
    }
    c.strokeStyle='#91c5ba';c.lineWidth=action.stage===2?6:11;c.stroke();
    c.strokeStyle='#fff5d5';c.lineWidth=3;c.stroke();c.restore();
    return true;
  }
  // Sweep the guard-to-tip segment in both time and space, including skipped frames.
  function contact(action,from,to,h,origin,box){
    const f=forms[action.stage],start=Math.max(from,f.wind),end=Math.min(to,f.wind+f.cut);
    if(end<start||(action.face>0?box.x+box.w<origin.x:box.x>origin.x))return null;
    const steps=Math.max(1,Math.ceil((end-start)/5)),s=h/220;
    for(let i=0;i<=steps;i++){
      const [gx,gy,tx,ty]=blade(f,mix(start,end,i/steps));
      for(let j=12;j>=0;j--){
        const x=origin.x+action.face*s*mix(gx,tx,j/12),y=origin.y+s*mix(gy,ty,j/12);
        if(x>=box.x-1&&x<=box.x+box.w+1&&y>=box.y-1&&y<=box.y+box.h+1)return {x,y};
      }
    }
    return null;
  }
  // The launcher continues across the input window. A connecting finisher drives
  // the target down from its current airborne height, even on a delayed input.
  function lift(reaction,now){
    if(!reaction)return 0;
    const t=Math.max(0,(now-reaction.at)/reaction.scale);
    if(reaction.stage===3){
      const k=Math.min(1,t/575);
      return 4*k*(1-k)*28;
    }
    if(reaction.stage===4)return reaction.height*Math.max(0,1-t/90);
    return 0;
  }
  function drawBoar(c,target,now,r,strike){
    const age=r?(now-r.at)/r.scale:Infinity;
    let cel=0,offset=0,face=target.face;
    if(r?.stage===4&&target.state==='fading'&&age>=95)cel=11;
    else if(r&&age<(r.stage===3?575:r.stage===4?420:155))cel=6+([0,1,2,3,age<95?4:5][r.stage]);
    else if(target.strikeAt!==undefined){
      cel=2;face=target.aimX<target.x?1:-1;
      offset=face*3*Math.min(1,(now-target.braceAt)/180);
    }else if(strike&&now-strike.at<245){
      const t=(now-strike.at)/245;face=-strike.face;
      cel=t<.5?3:4;offset=strike.face*9*Math.sin(t*Math.PI);
    }
    else cel=[0,1,2,1][Math.floor(now/225)%4];
    return drawCel(c,boar,cel,target.x+offset,target.y-lift(r,now),52/220,face);
  }
  return {forms,draw,actorPose,contact,lift,drawBoar,prepareBoar};
})();
