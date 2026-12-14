// Garden coordinates use the 1600 × 900 canvas. Plot IDs run left to right, top to bottom.
window.DongfuGardenLayout = (() => {
  const floors = [329, 530, 729];
  const platforms = [
    {left: 142, right: 1558, y: floors[0]},
    {left: 142, right: 1558, y: floors[1]},
    {left: 209, right: 1555, y: floors[2]}
  ];
  const bankSize=8,cells = [];
  for (const y of floors) {
    for (const [left, right] of [[225, 741], [928, 1482]]) {
      const w = (right - left) / bankSize;
      // The illustrated road edge is three units below its walkable surface.
      for (let col = 0; col < bankSize; col++) cells.push({x: left + col * w, y: y + 1, w});
    }
  }
  // Anchors are measured up from the bottom of the side-view planter.
  const potArt={src:"pixel/garden-pot-side.webp",aspect:832/121,plantingHeight:130/121,soilHeight:1.21};
  const plantStageScale=[1.5,1.4,1,1];
  const potImages={
    empty:new Image(),tilled:new Image(),watered:new Image()
  };
  potImages.empty.src='pixel/garden-pot-side-untilled.webp';
  potImages.tilled.src='pixel/garden-pot-side-tilled.webp';
  potImages.watered.src='pixel/garden-pot-side-watered.webp';
  function drawPlanter(ctx,plot,cx,base,width){
    const image=plot.w?potImages.watered:plot.t||plot.s?potImages.tilled:potImages.empty;
    if(!image.complete||!image.naturalWidth)return;
    const height=width*image.naturalHeight/image.naturalWidth;
    ctx.drawImage(image,cx-width/2,base-height,width,height);
  }
  function drawPlant(ctx,image,stage,cx,base,potHeight,size){
    const frame=image.naturalWidth/4;
    const width=size*plantStageScale[stage];
    // Cut the bottom of the painted root clump at the centre of the planter's soil band.
    const aboveSoil=480/512, visibleHeight=width*aboveSoil;
    const soil=base-potHeight*potArt.plantingHeight;
    ctx.drawImage(image,stage*frame,0,frame,image.naturalHeight*aboveSoil,cx-width/2,soil-visibleHeight,width,visibleHeight);
  }
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const qiSrc='pixel/garden-infusion-qi.webp?v=motes';
  function drawQi(ctx,im,cx,rim,width,time,index){
    if(!im?.naturalHeight)return;
    const side=im.naturalHeight,frames=im.naturalWidth/side;
    const frame=reducedMotion.matches?0:(Math.floor(time/105)+index*5)%frames;
    ctx.drawImage(im,frame*side,0,side,side,cx-width/2,rim-width*101/128,width,width);
  }
  return {floors, platforms, cells, bankSize, potArt, plantStageScale, drawPlanter, drawPlant, qiSrc, drawQi, gate: {x: 99, y: 830}};
})();
window.openDongfuGarden=api=>{
  const room=document.createElement('section');room.id='sideGarden';
  room.innerHTML='<button type="button" data-map hidden></button>'+
    '<div class="garden-stage"><canvas width="1600" height="900"></canvas></div><output>左右移动 · 空格跳跃 · V 御剑 · ~ 切换快捷栏 · 选法术或灵种后点击花盆</output>';
  document.body.append(room);
  const canvas=room.querySelector('canvas'),ctx=canvas.getContext('2d'),output=room.querySelector('output');
  const {floors,platforms,cells,gate,potArt}=DongfuGardenLayout;
  const load=src=>{const im=new Image();im.src=src;return im;},ready=im=>im.complete&&im.naturalWidth;
  const background=api.theme.background;
  const view=api.view(canvas,background,'#f5eed9',api.theme),actorH=view.heroHeight;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const roomGate={x:1500,y:floors[2]};
  const qi=load(DongfuGardenLayout.qiSrc);
  const gesture=load('pixel/edition176/gesture.webp'),hero=load('pixel/edition178/hero-body-rig.webp');
  const flying=load('pixel/hero-flight-wind-16.webp?v=165'),sword=load(api.swordImage);
  sword.decode().then(()=>api.prepareSword(sword)).catch(()=>{});
  flying.decode().catch(()=>{});
  const crops=new Map(),keys=new Set(),p={x:247,y:floors[2],face:1,fly:false,grounded:true,vy:0,step:0};
  let overview=false;let last=api.now(),animate,tool=null,cast=null,impact=null,aim=null,flightClock=0;
  function drawPot(ctx,i){
    const cell=cells[i],state=api.plot(i);
    if(!state.placed)return;
    const width=cell.w-6,height=width/potArt.aspect,base=cell.y+2;
    const center=cell.x+cell.w/2;
    DongfuGardenLayout.drawPlanter(ctx,state,center,base,width);
    if(state.s){
      const path=api.crop(state.pl);
      if(!crops.has(path))crops.set(path,load(path));
      const image=crops.get(path);
      if(ready(image))DongfuGardenLayout.drawPlant(ctx,image,api.stage(i),center,base,height,Math.min(74,width*.9));
    }
    if(state.w)DongfuGardenLayout.drawQi(ctx,qi,center,base-height*potArt.soilHeight,width,api.now(),i);
  }
  const motion={vx:0,vy:0};
  const atGate=()=>Math.abs(p.x-gate.x)<=93&&p.y>=gate.y-240&&p.y<=gate.y+30;
  const atRoomGate=()=>Math.abs(p.x-roomGate.x)<=64&&Math.abs(p.y-roomGate.y)<=76;
  const portals=[{...gate,label:'离开药园'}];
  if(api.roomPortal)portals.push({...roomGate,label:'切换房间'});
  const map=makeEstateMap(room,api.keys().bigmap,{
    title:'灵植园 · '+api.theme.label,theme:api.theme,background,size:[1600,900],player:()=>p,portals,
    cells:cells.map(cell=>({x:cell.x+cell.w/2,y:cell.y-8})),drawCell:drawPot,
    summary:()=> '第 '+api.year()+' 年 · '+api.ripeCount()+' 盆可收获',
    read(i){
      const p=api.plot(i);
      if(!p.placed)return null;
      const stage=api.stage(i),soil=p.w?'已注灵':p.t?'待注灵':'待松土';
      return {name:p.s?api.plantName(p.pl):'空盆',status:p.s?['种子','幼苗','成长中','可收获'][stage]+' · '+soil:soil,
        image:p.s?api.crop(p.pl):null,stage,tone:p.s&&stage===3?'ready':p.w?'watered':p.t?'tilled':'empty'};
    },
    showReturn:false,
    onOpen(){keys.clear();cast=null;pointer=null;}
  });
  function close(legacy=false){
    map.destroy();
    cancelAnimationFrame(animate);view.close();
    document.removeEventListener('keydown',down,true);document.removeEventListener('keyup',up,true);
    window.removeEventListener('blur',clear);room.remove();api.exit(legacy);
  }
  function down(e){

    if(api.studying()||api.paused()||document.querySelector('#gardenRoomChooser[open]'))return;
    const k=e.key.toLowerCase(),a=api.keys(),index=api.hotkeyIndex(e),hot=index>=0,swap=api.swapKey(e);
    if((k===' '||k==='enter')&&e.target.closest?.('#quickBar button'))return;
    if(map.handle(e))return;
    const moves=[a.left,a.right,a.up,a.down,'arrowleft','arrowright','arrowup','arrowdown'];
    if(!hot&&!swap&&!moves.includes(k)&&![' ','escape',a.interact,a.bag,a.skill,a.sword].includes(k)){
      if(!e.ctrlKey&&!e.metaKey)e.stopImmediatePropagation();return;
    }
    e.preventDefault();e.stopImmediatePropagation();
    if(e.repeat&&!moves.includes(k))return;
    if(k===a.skill){if(overview)toggleOverview(false);keys.clear();api.skill();return;}
    if(k===a.bag){if(overview)toggleOverview(false);api.bag();keys.clear();return;}
    if(k==='escape'){if(api.bagOpen())api.bag();else if(overview)toggleOverview(false);return;}
    if(api.bagOpen())return;
    if(swap){api.swap();return;}
    if(hot){api.slot(index);return;}
    if(overview)return;
    if(k===' '){if(!p.fly&&p.grounded){p.vy=-400;p.grounded=false;}return;}
    if(k===a.interact){
      if(atGate())api.leave(close);
      else if(api.roomPortal&&atRoomGate()){clear();api.roomPortal();}
      else if(tool==='seed')act(nearbyPlot());
      else api.useArmed();
      return;
    }
    if(k===a.sword){if(p.fly||api.canFly()){p.fly=!p.fly;p.grounded=false;api.flying(p.fly);p.vy=motion.vy=0;flightClock=0;}return;}
    keys.add(k);
  }
  function up(e){if(keys.delete(e.key.toLowerCase()))e.stopImmediatePropagation();}
  const clear=()=>keys.clear();
  document.addEventListener('keydown',down,true);document.addEventListener('keyup',up,true);
  function toggleOverview(on){overview=on;room.hidden=on;keys.clear();api.overview(on);}
  window.addEventListener('blur',clear);
  api.back(()=>toggleOverview(false));
  let pointer=null;
  function hit(point){
    if(!point)return -1;
    const {x,y}=view.worldPoint(point);
    return cells.findIndex((c,i)=>(api.plot(i).placed||api.supply()>0)&&x>=c.x&&x<=c.x+c.w&&y>=c.y-(api.plot(i).s?95:32)&&y<=c.y+8);
  }
  canvas.onpointermove=e=>{pointer=view.screenPoint(e);};
  canvas.onpointerleave=()=>{pointer=null;aim=null;};
  canvas.onclick=e=>{
    if(api.paused()||api.bagOpen())return;
    const point=view.screenPoint(e),pos=view.worldPoint(point);
    const onPortal=g=>Math.hypot(pos.x-g.x,pos.y-g.y+40)<28;
    if(atGate()&&onPortal(gate))api.leave(close);
    else if(api.roomPortal&&atRoomGate()&&onPortal(roomGate)){clear();api.roomPortal();}
    else {
      const index=hit(point);
      if(index>=0&&!api.plot(index).placed){
        if(!cast&&api.place(index))output.value='花盆已摆好 · 背包剩余 '+api.supply()+' 个';
      }else act(index);
    }
  };
  function act(index){
    if(cast||api.paused()||api.bagOpen()||index<0)return;
    if(!tool){output.value='先从快捷栏选择法术或灵种。';return;}
    const cell=cells[index];
    if(Math.hypot(cell.x+cell.w/2-p.x,cell.y-p.y)>api.reach(tool)){output.value='请靠近这块灵田。';return;}
    const reason=api.reason(index,tool);
    if(reason){output.value=reason;return;}
    
    p.face=cell.x+cell.w/2>=p.x?1:-1;
    const targets=(tool==='till'||tool==='water')?api.span(index,tool).map(j=>{
      const c=cells[j],w=c.w-6;
      return {x:c.x+c.w/2,y:c.y+2-w/potArt.aspect*potArt.soilHeight,w};
    }):null;
    cast={index,face:p.face,type:tool,rank:api.rank(tool),plots:targets,plant:api.selected(),at:api.now(),duration:DongfuCasting.durationFor(tool),resolved:false,x:p.x+p.face*18*view.actorScale,y:p.y-30*view.actorScale,
      feetDistance:p.step,fxScale:Math.min(1.25,(cell.w-6)/68),hitX:cell.x+cell.w/2,
      hitY:cell.y+2-(cell.w-6)/potArt.aspect*potArt.soilHeight-(tool==='herb'?8:0)};
  }
  function nearbyPlot(){
    const distance=c=>Math.hypot(c.x+c.w/2-p.x,c.y-p.y);
    const pointed=hit(pointer);
    if(pointed>=0&&api.plot(pointed).placed&&distance(cells[pointed])<=api.reach(tool))return pointed;
    let nearest=-1,available=-1,best=Infinity,validBest=Infinity;
    cells.forEach((c,i)=>{
      if(!api.plot(i).placed)return;
      const d=distance(c);
      if(d<best){best=d;nearest=i;}
      if(d<=api.reach(tool)&&d<validBest&&!api.reason(i,tool)){validBest=d;available=i;}
    });
    return available>=0?available:nearest;
  }
  api.connect((next,immediate=false)=>{
    if(next==='place'&&immediate){
      const pos=cells.map((c,i)=>({i,d:Math.hypot(c.x+c.w/2-p.x,c.y-p.y)}))
        .filter(v=>!api.plot(v.i).placed&&v.d<=api.reach('seed')).sort((a,b)=>a.d-b.d)[0];
      output.value=pos&&api.place(pos.i)?'花盆已摆好':'靠近空盆位，或点击虚线盆位摆放。';
      return;
    }
    tool=next;
    if(immediate)act(nearbyPlot());
    else if(api.plantingHint?.())output.value=api.plantingHint();
    else output.value=api.supply()>0?'点击虚线盆位摆放花盆 · 背包剩余 '+api.supply()+' 个':next==='seed'?'点击附近已松土的花盆，或按 '+api.keys().interact.toUpperCase()+' 播种。':next?'点击附近花盆施法。':'选择灵种或法术后点击花盆。青釉花盆可在神农院购买。';
  });
  function frame(){
    const now=api.now(),dt=Math.min(2.2/60,(now-last)/1000);last=now;
    if(api.paused()){keys.clear();animate=requestAnimationFrame(frame);return;}
    if(overview||map.isOpen()||api.bagOpen()){animate=requestAnimationFrame(frame);if(cast)cast=null;return;}
    if(api.studying()){keys.clear();motion.vx=motion.vy=0;cast=null;}
    if(p.fly&&!api.bagOpen()){
      flightClock+=dt;
      if(flightClock>=1){
        flightClock-=1;
        if(!api.flyDrain()){p.fly=false;api.flying(false);p.vy=0;output.value='灵力耗尽，已收剑。';}
      }
    }
    const key=api.keys(),axis=(a,b,c,d)=>Number(keys.has(a)||keys.has(b))-Number(keys.has(c)||keys.has(d));
    const dx=axis(key.right,'arrowright',key.left,'arrowleft'),dy=axis(key.down,'arrowdown',key.up,'arrowup');
    const beforeX=p.x;
    api.moveVelocity(motion,dx,dy,p.fly,dt*60);
    p.x=Math.max(28,Math.min(1572,p.x+motion.vx*dt*60*view.actorScale));
    if(dx)p.face=dx;
    if(p.fly)p.y=Math.max(95,Math.min(gate.y,p.y+motion.vy*dt*60*view.actorScale));
    else{
      p.vy+=dt*1100;
      const next=p.y+p.vy*dt*view.actorScale;
      const land=platforms.find(deck=>p.x>=deck.left && p.x<=deck.right && p.y<=deck.y && next>=deck.y);
      p.grounded=Boolean(land)||next>=gate.y;
      if(p.grounded){p.y=land?.y??gate.y;p.vy=0;}
      else p.y=next;
    }
    const groundTravel=!p.fly&&p.vy===0?Math.abs(p.x-beforeX)/view.actorScale:0;
    p.step+=groundTravel;
    if(cast)cast.feetDistance+=groundTravel*dx*cast.face;
    view.frame(p.x,p.y,dt);
    DongfuSeasonGarden.court(ctx,platforms,api.season(),now,view.visible,true);
    // Keep the upper two rows of the right bank clickable under the quest tracker.
    room.classList.toggle('near-tracker',p.x>1100&&p.y<floors[1]+100);
    const hovered=hit(pointer);aim=hovered<0?null:hovered;
    const focus=cast?.index??aim,anchor=cells[focus],activeTool=cast?.type??tool;
    const span=anchor&&activeTool&&Math.hypot(anchor.x+anchor.w/2-p.x,anchor.y-p.y)<=api.reach(activeTool)?api.span(focus,activeTool):[];
    for(const [i,c] of cells.entries()){
      if(!view.visible(c.x-40,c.y-80,c.w+80,108))continue;
      if(!api.plot(i).placed){
        if(api.supply()>0){
          ctx.save();ctx.strokeStyle=i===hovered?'#3c6756':'#746d56';ctx.lineWidth=1;
          ctx.setLineDash([3,2]);ctx.strokeRect(c.x+3,c.y-7,c.w-6,9);ctx.restore();
        }
        continue;
      }
      drawPot(ctx,i);
      if(span.includes(i)){ctx.strokeStyle='#fce7ad';ctx.lineWidth=2;ctx.strokeRect(c.x+1,c.y-22,c.w-2,22);}
    }
    drawEstatePortal(ctx,gate.x,gate.y,now,true,atGate());
    if(api.roomPortal)drawEstatePortal(ctx,roomGate.x,roomGate.y,now,false,atRoomGate());
    ctx.save();ctx.translate(p.x,p.y);ctx.scale(p.face,1);
    if(p.fly&&ready(sword)){
      ctx.save();ctx.scale(view.actorScale,view.actorScale);api.drawSword(ctx,sword);ctx.restore();
    }
    const gait=groundTravel>.01?DongfuHeroSequence.runPhase(p.step):undefined;
    const seed=cast?.type==='seed'?{key:'seed_'+cast.plant,mode:'播种',progress:(now-cast.at)/cast.duration,
      target:{x:(cast.hitX-p.x)*p.face,y:cast.hitY-p.y}}:null;
    const held=(!cast||seed)&&api.drawHeldHero(ctx,0,0,actorH,1,gait,seed);
    const jumped=!held&&!cast&&!p.fly&&!p.grounded&&DongfuHeroSequence.drawJump(ctx,0,0,actorH,1,p.vy/400,true,reducedMotion.matches);
    if(!held&&cast){
      const gait=groundTravel>.01?DongfuHeroSequence.runPhase(cast.feetDistance):undefined;
      DongfuCasting.actor(ctx,gesture,0,0,actorH,cast.face*p.face,(now-cast.at)/cast.duration,gait);
    }else if(!held&&p.fly&&ready(flying)){
      const i=Math.floor(now/70)%16;
      const size=actorH*256/224;
      if(!DongfuHeroSequence.draw(ctx,'flight',0,0,actorH,1,now/1050))
        ctx.drawImage(flying,i%4*256,Math.floor(i/4)*256,256,256,-size/2,-size*252/256,size,size);
    }else if(!held&&!jumped&&ready(hero)){
      const moving=groundTravel>.01;
      DongfuHeroSequence.draw(ctx,moving?'run':'idle',0,0,actorH,1,moving?DongfuHeroSequence.runPhase(p.step):now/1600);
    }
    ctx.restore();
    if(impact){
      const age=(now-impact.at)/400;
      if(age<1)DongfuCasting.impact(ctx,impact,Math.max(0,age));
      else impact=null;
    }
    if(cast){
      const progress=Math.min(1,(now-cast.at)/cast.duration);
      cast.x=p.x+cast.face*18*view.actorScale;cast.y=p.y-30*view.actorScale;
      if(cast.type!=='seed')DongfuCasting.flight(ctx,cast,progress);
      DongfuCasting.label(ctx,api.name(cast.type),p.x,p.y-actorH-5,progress);
      if(!cast.resolved&&DongfuCasting.phase(progress)==='recovery'){
        cast.resolved=true;
        const cell=cells[cast.index],inReach=Math.hypot(cell.x+cell.w/2-p.x,cell.y-p.y)<=api.reach(cast.type);
        const reason=inReach?api.reason(cast.index,cast.type):'距离过远，吟唱已中断。';
        if(reason)output.value=reason;
        else {
          const message=api.action(cast.index,cast.type,cast.plant);
          output.value=[message,api.plantingHint?.()].filter(Boolean).join(' · ');
          impact={type:cast.type,x:cast.hitX,y:cast.hitY,face:cast.face,fxScale:cast.fxScale,plots:cast.plots,at:now};
        }
      }
      if(progress===1)cast=null;
    }
    animate=requestAnimationFrame(frame);
  }
  animate=requestAnimationFrame(frame);return close;
};
