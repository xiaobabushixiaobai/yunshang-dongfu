// Persistent plot IDs run left to right, top to bottom. The four banks on
// each side reuse all 48 IDs, including plots in expanded rooms.
window.DongfuGardenLayout = (() => {
  const floors = [329, 530, 731, 930];
  const bankSize=6,cells = [];
  const extra=floors[1]-floors[0],size=[1600,900+extra];
  const bottom=floors.at(-1),gate={x:99,y:830+extra};
  const platforms=floors.map(y=>({left:y===bottom?209:142,right:y===bottom?1555:1558,y}));
  const pillar=837,landings=[...floors,gate.y];
  // All four painted floors share the same coordinates as the walking and planting layers.
  function scenery(image){
    image.className='garden-terraces';
    image.style.cssText='position:absolute;inset:0;width:100%;height:100%;max-width:none;max-height:none;pointer-events:none';
    return image;
  }
  function miniature(c,image,w,h){c.drawImage(image,0,0,w,h);}
  function clouds(c){
    for(let i=1;i<landings.length;i++){
      const top=landings[i-1],gap=landings[i]-top,steps=Math.round(gap/39);
      for(let j=0;j<steps;j++){
        const x=pillar+(j%2?6:-6),y=top+(j+.5)*gap/steps;
        DongfuHomeDetails.cloudStep(c,x,y,50+(j%3)*3,(i+j)%3);
      }
    }
  }
  for (const y of floors) {
    for (const [left, right] of [[222, 732], [942, 1452]]) {
      const w = (right - left) / bankSize;
      // The illustrated road edge is three units below its walkable surface.
      for (let col = 0; col < bankSize; col++) cells.push({x: left + col * w, y: y + 1, w});
    }
  }
  // Keep the art, spell contact point and root line inside the stone coping.
  const potArt={src:"pixel/regions/gardens/tilled.webp",aspect:5,plantingHeight:.61,soilHeight:.59};
  const plantStageScale=[1.5,1.4,1,1];
  const potImages={
    empty:new Image(),tilled:new Image(),watered:new Image()
  };
  potImages.empty.src='pixel/regions/gardens/dry.webp';
  potImages.tilled.src='pixel/regions/gardens/tilled.webp';
  potImages.watered.src='pixel/regions/gardens/watered.webp';
  function drawPlanter(ctx,plot,cx,base,width,joins=0){
    const image=plot.w?potImages.watered:plot.t||plot.s?potImages.tilled:potImages.empty;
    if(!image.complete||!image.naturalWidth)return;
    const height=width*image.naturalHeight/image.naturalWidth;
    // Only expose the rounded ends on the outer edges of a run of tilled plots.
    const left=joins&1?image.naturalWidth*.07:0,right=joins&2?image.naturalWidth*.07:0;
    ctx.drawImage(image,left,0,image.naturalWidth-left-right,image.naturalHeight,
      cx-width/2-(left?.45:0),base-height,width+(left?.45:0)+(right?.45:0),height);
  }
  function drawPlant(ctx,image,stage,cx,base,potHeight,size,now){
    const frame=image.naturalWidth/4;
    const width=size*plantStageScale[stage];
    if(!frame||!image.naturalHeight)return;
    // The old plants have a soil mound ending on row 504. The five rare
    // plants have bare roots ending on 495. Keep all 512 rows in the frame.
    const bare=stage>0&&/(violetStar|frostLotus|frostStar|solarBloom|goldenBough)\.webp/.test(image.src);
    const ground=base-potHeight*(bare?.66:.61);
    const root=width*(bare?495:504)/512;
    ctx.save();ctx.translate(cx,ground);
    if(stage&&now!=null&&!reducedMotion.matches){
      const t=now*.001,phase=cx*.041+base*.009;
      const wind=.036*Math.sin(1.86*t+phase)+.014*Math.sin(3.1*t+phase*.71)+.019*Math.sin(t+cx*.006);
      ctx.transform(1,0,-wind,1,0,0);
    }
    ctx.drawImage(image,stage*frame,0,frame,image.naturalHeight,-width/2,-root,width,width);
    ctx.restore();
  }
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const qiSrc='pixel/garden-infusion-qi.webp?v=motes';
  function drawQi(ctx,im,cx,rim,width,time,index){
    if(!im?.naturalHeight)return;
    const side=im.naturalHeight,frames=im.naturalWidth/side;
    const frame=reducedMotion.matches?0:(Math.floor(time/105)+index*5)%frames;
    ctx.drawImage(im,frame*side,0,side,side,cx-width/2,rim-width*101/128,width,width);
  }
  return {floors,platforms,cells,bankSize,potArt,plantStageScale,drawPlanter,drawPlant,qiSrc,drawQi,
    size,gate,bottom,pillar,landings,scenery,miniature,clouds};
})();
window.openDongfuGarden=api=>{
  const room=document.createElement('section');room.id='sideGarden';
  room.innerHTML='<button type="button" data-map hidden></button>'+
    '<div class="garden-stage"><canvas></canvas></div><output aria-live="polite"></output>';
  document.body.append(room);
  const canvas=room.querySelector('canvas'),ctx=canvas.getContext('2d'),output=room.querySelector('output');
  const {platforms,cells,gate,potArt,size,bottom,pillar,landings,clouds}=DongfuGardenLayout;
  [canvas.width,canvas.height]=size;
  const load=src=>{const im=new Image();im.src=src;return im;},ready=im=>im.complete&&im.naturalWidth;
  const background=api.theme.background;
  const view=api.view(canvas,background,'#f5eed9',api.theme),actorH=view.heroHeight;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const roomGate={x:1516,y:bottom};
  const qi=load(DongfuGardenLayout.qiSrc);
  const gesture=load('pixel/edition176/gesture.webp'),hero=load('pixel/edition178/hero-body-rig.webp');
  const flying=load('pixel/hero-flight-wind-16.webp?v=165'),sword=load(api.swordImage);
  sword.decode().then(()=>api.prepareSword(sword)).catch(()=>{});
  flying.decode().catch(()=>{});
  const crops=new Map(),keys=new Set(),p={x:cells[0].x+cells[0].w/2,y:bottom,face:1,fly:false,grounded:true,vy:0,step:0};
  let overview=false;let last=api.now(),animate,tool=null,cast=null,impact=null,aim=null,flightClock=0;
  function drawPot(ctx,i,now){
    const cell=cells[i],state=api.plot(i);
    if(!state.placed)return;
    const width=cell.w,height=width/potArt.aspect,base=cell.y+1;
    const center=cell.x+cell.w/2;
    const col=i%DongfuGardenLayout.bankSize;
    const joins=(col>0&&api.plot(i-1).placed?1:0)|(col+1<DongfuGardenLayout.bankSize&&api.plot(i+1).placed?2:0);
    DongfuGardenLayout.drawPlanter(ctx,state,center,base,width,joins);
    if(state.s){
      const path=api.crop(state.pl);
      if(!crops.has(path))crops.set(path,load(path));
      const image=crops.get(path);
      if(ready(image))DongfuGardenLayout.drawPlant(ctx,image,api.stage(i),center,base,height,Math.min(94,width*.94),now);
    }
    if(state.w)DongfuGardenLayout.drawQi(ctx,qi,center,base-height*potArt.soilHeight,width,api.now(),i);
  }
  const motion={vx:0,vy:0};
  const atGate=()=>Math.abs(p.x-gate.x)<=93&&p.y>=gate.y-240&&p.y<=gate.y+30;
  const atRoomGate=()=>Math.abs(p.x-roomGate.x)<=64&&Math.abs(p.y-roomGate.y)<=76;
  const portals=[{...gate,label:'离开药园'}];
  if(api.roomPortal)portals.push({...roomGate,label:'切换房间'});
  const map=makeEstateMap(room,api.keys().bigmap,{
    title:'灵植园 · '+api.theme.label,theme:api.theme,background,size,drawBase:clouds,player:()=>p,portals,
    cells:cells.map(cell=>({x:cell.x+cell.w/2,y:cell.y-8})),drawCell:drawPot,
    summary:()=> '第 '+api.year()+' 年 · '+api.ripeCount()+' 块可收获',
    read(i){
      const p=api.plot(i);
      if(!p.placed)return null;
      const stage=api.stage(i),soil=p.w?'已注灵':p.t?'待注灵':'待松土';
      return {name:p.s?[api.plantName(p.pl),api.harvestStage(p)].filter(Boolean).join(' · '):'空田',status:p.s?['种子','幼苗','成长中','可收获'][stage]+' · '+soil:soil,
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
    if(ride&&(k===' '||k===a.sword||k===a.interact))return;
    if(k===' '){if(!p.fly&&p.grounded){p.vy=-400;p.grounded=false;}return;}
    if(k===a.interact){
      if(atGate())api.leave(close);
      else if(api.roomPortal&&atRoomGate()){clear();api.roomPortal();}
      else if(tool==='seed')act(nearbyPlot());
      else api.useArmed();
      return;
    }
    if(k===a.sword){if(p.fly||api.canFly()){p.fly=!p.fly;p.grounded=false;api.flying(p.fly);p.vy=motion.vy=0;flightClock=0;}return;}
    // Catch taps that start and end between two animation frames.
    if(!e.repeat&&!ride){
      if(k===a.up||k==='arrowup')ascend(-1,0);
      else if(k===a.down||k==='arrowdown')ascend(1,0);
    }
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
    if(ride||api.paused()||api.bagOpen())return;
    const point=view.screenPoint(e),pos=view.worldPoint(point);
    const onPortal=g=>Math.hypot(pos.x-g.x,pos.y-g.y+40)<28;
    if(atGate()&&onPortal(gate))api.leave(close);
    else if(api.roomPortal&&atRoomGate()&&onPortal(roomGate)){clear();api.roomPortal();}
    else {
      const index=hit(point);
      if(index>=0&&!api.plot(index).placed){
        if(!cast&&api.place(index))output.value='已铺设灵田 · 剩余灵壤 '+api.supply()+' 份';
      }else act(index);
    }
  };
  function act(index){
    if(ride||cast||api.paused()||api.bagOpen()||index<0)return;
    if(!tool){output.value='先从快捷栏选择法术或灵种。';return;}
    const cell=cells[index];
    if(Math.hypot(cell.x+cell.w/2-p.x,cell.y-p.y)>api.reach(tool)){output.value='请靠近这块灵田。';return;}
    const reason=api.reason(index,tool);
    if(reason){output.value=reason;return;}
    
    p.face=cell.x+cell.w/2>=p.x?1:-1;
    const targets=(tool==='till'||tool==='water')?api.span(index,tool).map(j=>{
      const c=cells[j],w=c.w;
      return {x:c.x+c.w/2,y:c.y+1-w/potArt.aspect*potArt.soilHeight,w};
    }):null;
    cast={index,face:p.face,type:tool,rank:api.rank(tool),plots:targets,plant:api.selected(),at:api.now(),duration:DongfuCasting.durationFor(tool),resolved:false,x:p.x+p.face*18*view.actorScale,y:p.y-30*view.actorScale,
      feetDistance:p.step,fxScale:Math.min(1.25,(cell.w-6)/68),hitX:cell.x+cell.w/2,
      hitY:cell.y+1-cell.w/potArt.aspect*potArt.soilHeight-(tool==='herb'?8:0)};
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
      if(ride)return;
      const pos=cells.map((c,i)=>({i,d:Math.hypot(c.x+c.w/2-p.x,c.y-p.y)}))
        .filter(v=>!api.plot(v.i).placed&&v.d<=api.reach('seed')).sort((a,b)=>a.d-b.d)[0];
      output.value=pos&&api.place(pos.i)?'已铺设灵田':'靠近空位，或点击虚线铺设灵田。';
      return;
    }
    tool=next;
    if(immediate)act(nearbyPlot());
    else if(api.plantingHint?.())output.value=api.plantingHint();
    else output.value=api.supply()>0?'培灵壤 ×'+api.supply():'';
  });
  // A tap rides to the adjacent landing. Holding a direction continues from
  // there. The column is usable before sword flight unlocks and costs no mana.
  let ride=null;
  function ascend(dy,dt){
    if(!ride){
      if(!dy||cast||p.fly||!p.grounded||Math.abs(p.x-pillar)>74)return false;
      const floor=landings.indexOf(p.y),to=landings[floor+dy];
      if(floor<0||to===undefined)return false;
      ride={from:p.y,to,x:p.x,elapsed:0,duration:Math.abs(to-p.y)/255};
      motion.vx=motion.vy=p.vy=0;p.grounded=false;
    }
    ride.elapsed+=dt;
    const t=Math.min(1,ride.elapsed/ride.duration),u=Math.min(1,t*2.8);
    p.x=ride.x+(pillar-ride.x)*u*u*(3-2*u);
    p.y=ride.from+(ride.to-ride.from)*t*t*(3-2*t);
    if(t===1){p.y=ride.to;p.grounded=true;ride=null;}
    return true;
  }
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
    const onCloud=ascend(dy,dt);
    if(!onCloud){
      api.moveVelocity(motion,dx,dy,p.fly,dt*60);
      p.x=Math.max(28,Math.min(size[0]-28,p.x+motion.vx*dt*60*view.actorScale));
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
    }
    const groundTravel=!onCloud&&!p.fly&&p.vy===0?Math.abs(p.x-beforeX)/view.actorScale:0;
    p.step+=groundTravel;
    if(cast)cast.feetDistance+=groundTravel*dx*cast.face;
    view.frame(p.x,p.y,dt,platforms);
    CourtRegions.room(ctx,view.image,platforms,api.season(),now,view.visible,true);
    clouds(ctx);
    room.classList.toggle('below-beds',p.y>bottom+12);
    room.classList.toggle('near-tracker',p.x>1100&&p.y<bottom-60);
    const hovered=hit(pointer);aim=hovered<0?null:hovered;
    const focus=cast?.index??aim,anchor=cells[focus],activeTool=cast?.type??tool;
    const span=anchor&&activeTool&&Math.hypot(anchor.x+anchor.w/2-p.x,anchor.y-p.y)<=api.reach(activeTool)?api.span(focus,activeTool):[];
    for(const [i,c] of cells.entries()){
      if(!view.visible(c.x-40,c.y-80,c.w+80,108))continue;
      if(!api.plot(i).placed){
        if(api.supply()>0){
          ctx.save();ctx.strokeStyle=i===hovered?'#3c6756':'#746d56';ctx.lineWidth=1;
          ctx.setLineDash([3,2]);ctx.strokeRect(c.x+3,c.y-14,c.w-6,14);ctx.restore();
        }
        continue;
      }
      drawPot(ctx,i,now);
      if(span.includes(i)||i===hovered){
        ctx.save();ctx.strokeStyle='#ffe7a4';ctx.lineWidth=2;ctx.shadowColor='#8c531e';ctx.shadowBlur=3;
        ctx.beginPath();ctx.moveTo(c.x+3,c.y-2);ctx.lineTo(c.x+6,c.y+1);
        ctx.lineTo(c.x+c.w-6,c.y+1);ctx.lineTo(c.x+c.w-3,c.y-2);ctx.stroke();ctx.restore();
      }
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
    const riding=ride&&DongfuHeroSequence.drawCloudRide(ctx,0,0,actorH,1,now,
      Math.min(Math.abs(p.y-ride.from),Math.abs(p.y-ride.to)),reducedMotion.matches);
    const held=riding||(!cast||seed)&&api.drawHeldHero(ctx,0,0,actorH,1,gait,seed);
    const jumped=!held&&!cast&&!p.fly&&!p.grounded&&DongfuHeroSequence.drawJump(ctx,0,0,actorH,1,p.vy/400,true,reducedMotion.matches);
    const idling=DongfuHeroSequence.flourish(ctx,0,0,actorH,1,now,!held&&!jumped&&!cast&&!p.fly&&p.grounded&&groundTravel<=.01);
    if(!held&&cast){
      const gait=groundTravel>.01?DongfuHeroSequence.runPhase(cast.feetDistance):undefined;
      DongfuCasting.actor(ctx,gesture,0,0,actorH,cast.face*p.face,(now-cast.at)/cast.duration,gait);
    }else if(!held&&p.fly&&ready(flying)){
      const i=Math.floor(now/70)%16;
      const size=actorH*256/224;
      if(!DongfuHeroSequence.draw(ctx,'flight',0,0,actorH,1,now/1050))
        ctx.drawImage(flying,i%4*256,Math.floor(i/4)*256,256,256,-size/2,-size*252/256,size,size);
    }else if(!held&&!jumped&&!idling&&ready(hero)){
      const moving=groundTravel>.01;
      DongfuHeroSequence.draw(ctx,moving?'run':'idle',0,0,actorH,1,moving?DongfuHeroSequence.runPhase(p.step):now/1600);
    }
    ctx.restore();
    CourtRegions.front(ctx);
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
