window.openPasture=function(api){
  const el=document.createElement('section');el.id='beastNursery';
  el.innerHTML='<header><strong>洞府灵兽园</strong><span data-year></span><label>待孵灵兽蛋 <select></select></label><span data-feed></span><button data-map></button></header><div class="pasture-stage"><canvas width="1672" height="941"></canvas></div><output aria-live="polite"></output>';
  document.body.append(el);document.body.classList.add('pasture-open');
  const canvas=el.querySelector('canvas'),c=canvas.getContext('2d'),out=el.querySelector('output'),select=el.querySelector('select');
  const names=api.availableKinds,load=src=>{const im=new Image();im.src=src;return im;},root='pixel/edition177/';
  const background=api.theme.background,view=api.view(canvas,background,'#e0e8cc',api.theme),actorH=view.heroHeight;
  el.querySelector('strong').textContent='洞府灵兽园 · '+api.theme.label;
  const yearLabel=el.querySelector('[data-year]');
  const hero=load('pixel/edition178/hero-body-rig.webp');
  const sheets=new Map();
  const beastScale=Math.min(view.actorScale*.8,.84); // Leave headroom under the next deck and its status strip.
  const growthNames=['兽卵','幼兽','成长体','成兽'];
  const tending=load('pixel/edition176/gesture.webp');
  const ready=im=>im.complete&&im.naturalWidth>0;
  // Canvas coordinates follow the three stone decks from top to bottom.
  const decks=[
    {y:323,left:108,right:1597},
    {y:525,left:100,right:1590},
    {y:740,left:48,right:1620}
  ];
  const pens=decks.flatMap((deck,row)=>[437,1236].map(x=>({x,y:deck.y,row})));
  const obstructions=pens.flatMap((pen,i)=>['ore','wood'].map((type,j)=>{
    const scale=api.resourceScale(type,1);
    return {i,type,bit:1<<j,x:pen.x+(j?55:-55),y:pen.y,w:(j?83:59)*scale/1.75,h:(j?105:36)*scale/1.75};
  }));
  const blocked=o=>Boolean(api.debris(o.i)&o.bit);
  const fades=new Map();let clearing=null,impact=null,jumpHeight=0,jumpSpeed=0;
  function startClear(o){
    if(clearing||!blocked(o))return;
    if(Math.hypot(x-o.x,y-o.y)>155)return say('靠近障碍再清理');
    const tool=api.gatherTool();
    if(tool!==o.type)return say('选用'+(o.type==='ore'?'采矿':'伐木')+'法术，再点击障碍或按交互键');
    face=o.x<x?-1:1;
    clearing={o,type:o.type,rank:api.rank(o.type),face,t:0,duration:DongfuCasting.durationFor(o.type),resolved:false,x:x+face*14*view.actorScale,y:y-28*view.actorScale,fxScale:Math.max(.62,Math.min(1.4,o.h/(o.type==='wood'?74:48))),hitX:o.x,hitY:o.y-o.h*(o.type==='wood'?.30:.45)};
  }
  function drawObstacles(now){
    for(const o of obstructions){
      const age=fades.has(o)?(now-fades.get(o))/460:0;
      if(age>=1){fades.delete(o);continue;}
      if(!blocked(o)&&!fades.has(o))continue;
      c.save();c.translate(o.x,o.y);c.globalAlpha=1-age;
      c.rotate((o.type==='wood'?.25:-.08)*age);c.scale(1-age*.18,1-age*.22);
      api.drawDebris(c,o.type,0,0,o.w,o.h);c.restore();
    }
  }
  const landingX=836, lowest=decks.length-1, gateX=133;
  let x=217,y=decks[lowest].y,face=1,stage=lowest,transferTo=null,step=0,last=performance.now(),frame,announcement='',until=0,handAt=-5000;
  const keys=new Set(),animals=pens.map((pen,i)=>({x:pen.x+(i===0?25:-65),dir:1,clock:i*1.83,eating:0,hatching:0,phase:0,action:-1,motionKey:null,sheet:null}));
  for(const k of names)select.add(new Option(api.species[k]+'蛋',k));
  select.value=names.find(k=>api.stock(k)>0)||names[0];
  function say(s){announcement=s;until=performance.now()+2600;}
  const penIndex=()=>!grounded()?-1:pens.findIndex(pen=>pen.row===stage&&Math.abs(x-pen.x)<155);
  let flight=false,falling=false,flightClock=0;
  const flying=load('pixel/hero-flight-wind-16.webp'),sword=load(api.swordImage);
  sword.decode().then(()=>api.prepareSword(sword)).catch(()=>{});
  flying.decode().catch(()=>{});
  const grounded=()=>!flight&&!falling&&transferTo===null&&jumpHeight===0;
  const atFeeder=()=>grounded()&&Math.abs(x-landingX)<=102;
  const trough=load(root+'feed-trough.webp');
  function drawFeeder(y,filled){
    if(!ready(trough))return;
    const width=138,height=width*trough.naturalHeight/trough.naturalWidth;
    c.drawImage(trough,landingX-width/2,y-height,width,height);
    if(!filled)return;
    c.save();
    c.fillStyle='#be8a41';c.beginPath();
    c.ellipse(landingX,y-height*.83,width*.36,height*.09,0,0,Math.PI*2);c.fill();
    c.fillStyle='#efc576';
    for(let j=0;j<24;j++){
      const offset=((j*17)%25-12)/13;
      c.beginPath();c.ellipse(landingX+offset*width*.33,y-height*(.82+.07*Math.cos(j*3)*(1-offset*offset)),1.8,.9,j*.72,0,Math.PI*2);c.fill();
    }
    c.restore();
  }
  const tray=document.createElement('dialog');tray.className='feed-tray';tray.setAttribute('aria-label','饲料台');
  tray.innerHTML='<form><h2>饲料台</h2><p data-stock></p><label>放入数量 <input name="count" type="number" min="1" step="1" value="1" required></label><div><button type="submit">放入</button><button type="button">返回</button></div></form>';
  el.append(tray);
  const form=tray.querySelector('form'),amount=form.elements.count;
  let trayRow=0;
  function openTray(){
    if(!atFeeder()||tray.open)return;
    trayRow=stage;keys.clear();const available=api.foodStock();
    tray.querySelector('[data-stock]').textContent=api.foodName+' · 台上 '+api.feedAt(stage)+' 份 · 随身 '+available+' 份';
    amount.value=1;amount.max=available;form.querySelector('[type=submit]').disabled=!available;
    tray.showModal();
  }
  form.onsubmit=e=>{e.preventDefault();const n=amount.valueAsNumber;
    if(!api.deposit(trayRow,n))return;
    tray.close();say('已放入 '+n+' 份'+api.foodName);};
  tray.querySelector('[type=button]').onclick=()=>tray.close();
  const atGate=()=>Math.abs(y-decks[lowest].y)<=80&&Math.abs(x-gateX)<=88;
  const arch=load('pixel/regions/gardens/arch.webp'),archWidth=166,archHeight=172;
  const gate={x:gateX,y:decks[lowest].y},roomGate={x:1548,y:gate.y};
  const atRoomGate=()=>Math.abs(y-roomGate.y)<=80&&Math.abs(x-roomGate.x)<=65;
  const portals=[{...gate,label:'离开灵兽园'}];
  if(api.roomPortal)portals.push({...roomGate,label:'切换房间'});
  const careMs=2500;
  let careCast=null;
  function beginCare(i){
    if(careCast||clearing||api.studying())return;
    const pet=api.pens[i];
    if(!pet?.hatched)return say('请选择已破壳的灵兽');
    if(api.isCared(pet))return say('今年已经护养过了');
    if(!grounded()||stage!==pens[i].row||Math.abs(x-animals[i].x)>165)return say('靠近这只灵兽再施放'+api.nurtureName);
    face=animals[i].x<x?-1:1;
    careCast={i,t:0,resolved:false,face};
  }
  function careStatus(p){return (api.isCared(p)?' · 已护养':' · 待护养')+' · 好感 '+(p.affinity||0);}
  canvas.onclick=e=>{
    if(api.paused()||api.bagOpen())return;
    const pos=view.worldPoint(view.screenPoint(e));
    const targetPen=pens.findIndex(pen=>Math.abs(pos.x-pen.x)<94&&pos.y<=pen.y+34&&pos.y>=pen.y-142);
    if(targetPen>=0&&!api.debris(targetPen)&&!api.pens[targetPen]?.hatched){
      if(penIndex()!==targetPen)return say('请靠近这处兽栏。');
      return interact(true);
    }
    if(api.gatherTool()==='nurture'){
      const target=animals.findIndex((a,i)=>api.pens[i]&&Math.abs(pos.x-a.x)<72*beastScale&&pos.y<=pens[i].y+10&&pos.y>=pens[i].y-154*beastScale);
      if(target>=0){beginCare(target);return;}
    }
    const obstacle=obstructions.find(o=>blocked(o)&&Math.abs(pos.x-o.x)<=o.w/2&&pos.y>=o.y-o.h&&pos.y<=o.y+8);
    if(obstacle){startClear(obstacle);return;}
    const onPortal=g=>Math.hypot(pos.x-g.x,pos.y-g.y+40)<28;
    if(atFeeder()&&Math.abs(pos.x-landingX)<=105&&pos.y>=decks[stage].y-78&&pos.y<=decks[stage].y+12){openTray();return;}
    if(atGate()&&Math.abs(pos.x-gate.x)<=archWidth/2&&pos.y>=gate.y-archHeight&&pos.y<=gate.y+8)api.leave(close);
    else if(api.roomPortal&&atRoomGate()&&onPortal(roomGate)){keys.clear();api.roomPortal();}
  };
  const timeLeft=p=>Math.max(0,p.readyAt-Date.now());
  function state(i){
    const p=api.pens[i];
    if(api.debris(i))return {name:'待清理兽栏',status:obstructions.filter(o=>o.i===i&&blocked(o)).map(o=>o.type==='ore'?'一级岩石':'一级木材').join('、'),tone:'locked'};
    if(!p)return {name:'空栏',status:'可安放灵兽蛋',tone:'empty'};
    const left=Math.ceil(timeLeft(p)/1000);
    const fed=p.fedYear===api.year();
    return {name:api.species[p.kind],image:root+'spirits/'+p.kind+'.webp',stage:p.growth,
      status:p.hatched?growthNames[p.growth]+' · '+(fed?'今年已喂':'今年待喂')+careStatus(p)+' · 加产 '+api.extra(p)+'%':left?'孵化中 · '+left+' 秒':'可破壳',
      tone:(p.hatched?fed:!left)?'ready':'tilled'};
  }
  const statusMap=makeEstateMap(el,api.keys().bigmap,{
    gateArt:{src:arch.src,x:gate.x,y:gate.y,w:archWidth,h:archHeight},
    title:'灵兽园 · '+api.theme.label,theme:api.theme,background,size:[1672,941],cells:pens,player:()=>({x,y}),portals,read:state,onOpen:()=>keys.clear(),
    summary:()=> '第 '+(api.year()+1)+' 年 · '+api.foodName+' ×'+api.foodStock()
  });
  function interact(force){
    if(api.gatherTool()==='nurture'&&!force&&grounded()){
      const near=animals.map((a,i)=>({i,d:Math.abs(x-a.x)})).filter(({i,d})=>api.pens[i]?.hatched&&!api.isCared(api.pens[i])&&pens[i].row===stage&&d<=165).sort((a,b)=>a.d-b.d)[0];
      if(near)return beginCare(near.i);
    }
    if(atFeeder()){openTray();return;}
    const pen=penIndex();
    if(pen>=0&&api.debris(pen)){
      const list=obstructions.filter(o=>o.i===pen&&blocked(o)).sort((a,b)=>Math.abs(a.x-x)-Math.abs(b.x-x));
      return startClear(list.find(o=>o.type===api.gatherTool())||list[0]);
    }
    const armed=api.armed(),egg=typeof armed==='string'&&armed.startsWith('egg_')&&armed.slice(4);
    if(pen>=0&&api.pens[pen]&&!api.pens[pen].hatched)force=true;
    if(!force&&armed&&!egg&&armed!=='crop:goldTree'&&api.useArmed())return;
    if(!force&&armed==='crop:goldTree')return say('到本排中央的饲料台放入'+api.foodName+'。');
    if(!force&&egg&&names.includes(egg))select.value=egg;
    const i=penIndex();if(i<0)return say('请靠近兽栏或左下方的出口。');
    const p=api.pens[i];
    if(!p){if(!api.stock(select.value))return say('储物戒里没有这种灵兽蛋。');api.place(i,select.value);if(!api.pens[i])return;
      animals[i].clock=0;handAt=performance.now();say('已安放灵兽蛋');api.changed();return;}
    if(!p.hatched){if(timeLeft(p)>0)return say('灵兽蛋还在孵化');return hatch(i,p);}
    else {
      return say('把'+api.foodName+'放入本排中央饲料台，灵兽会自行取食。');
    }
  }
  function hatch(i,p){
    if(p.hatched)return;
    p.hatched=true;p.growth=1;p.fedYear=-1;
    const a=animals[i];a.x=pens[i].x;a.hatching=.92;a.clock=0;
    say(api.species[p.kind]+'破壳了');api.changed();
  }
  function down(e){
    if(tray.open)return;
    if(api.studying()||api.paused()||document.querySelector('#gardenRoomChooser[open]')||e.ctrlKey||e.metaKey||e.altKey||e.key==='F5')return;
    if(statusMap.handle(e))return;
    const k=e.key.toLowerCase();
    if((k===' '||k==='enter')&&e.target.closest?.('#quickBar button'))return;
    e.stopImmediatePropagation();
    if(e.target===select&&['arrowup','arrowdown',' ','enter','tab'].includes(k))return;
    if(k==='tab')return;e.preventDefault();
    const map=api.keys(),index=api.hotkeyIndex(e);
    if(k===map.skill){if(!e.repeat){keys.clear();api.skill();}return;}
    if(k===map.bag){if(!e.repeat){keys.clear();api.bag();}return;}
    if(api.bagOpen())return;
    if(api.swapKey(e)){if(!e.repeat)api.swap();return;}
    if(index>=0){if(!e.repeat)api.slot(index);return;}
    if(k===' '&&grounded()&&!e.repeat){jumpSpeed=270;jumpHeight=.01;return;}
    if(k===map.sword){if(!e.repeat&&(flight||api.canFly())){flight=!flight;jumpHeight=jumpSpeed=0;motion.vy=0;flightClock=0;api.flying(flight);transferTo=null;falling=!flight;}return;}
    if(k===map.interact){
      if(e.repeat)return;
      if(atGate())api.leave(close);
      else if(api.roomPortal&&atRoomGate()){keys.clear();api.roomPortal();}
      else interact(e.shiftKey);
      return;
    }
    keys.add(k);
  }
  function up(e){if(keys.delete(e.key.toLowerCase()))e.stopImmediatePropagation();}
  const clear=()=>keys.clear();
  window.addEventListener('keydown',down,true);window.addEventListener('keyup',up,true);window.addEventListener('blur',clear);
  // Measure HUD in canvas fractions only when its layout changes. The camera can pan every frame.
  const hud=[document.getElementById('rightTop'),document.getElementById('questTracker')].filter(Boolean);
  let exclusions=[],firstFrame=true;
  function measureHud(){
    const box=canvas.getBoundingClientRect();
    if(!box.width||!box.height)return;
    exclusions=hud.map(el=>el.getBoundingClientRect()).filter(r=>r.width&&r.height).map(r=>({
      left:(r.left-box.left)/box.width,top:(r.top-box.top)/box.height,bottom:(r.bottom-box.top)/box.height
    }));
  }
  measureHud();
  const layout=new ResizeObserver(measureHud);
  for(const target of [canvas,...hud])layout.observe(target);
  function close(){layout.disconnect();statusMap.destroy();cancelAnimationFrame(frame);view.close();window.removeEventListener('keydown',down,true);window.removeEventListener('keyup',up,true);window.removeEventListener('blur',clear);document.body.classList.remove('pasture-open');el.remove();api.exit();}
  function text(s,px,py){if(!view.visible(px-200,py-20,400,30))return;c.font='600 16px GameUI,Microsoft YaHei UI,sans-serif';c.textAlign='center';const w=c.measureText(s).width+20;
    const m=c.getTransform(),top=(m.d*(py-18)+m.f)/canvas.height,bottom=top+25*m.d/canvas.height;
    let limit=1;
    for(const r of exclusions)if(bottom>r.top&&top<r.bottom)limit=Math.min(limit,r.left);
    px=Math.max(9+w/2-m.e/m.a,Math.min(px,(limit*canvas.width-m.e)/m.a-9-w/2));
    c.fillStyle='#324c41e8';c.beginPath();c.roundRect(px-w/2,py-18,w,25,7);c.fill();c.fillStyle='#fff7db';c.fillText(s,px,py);}
  const motionProfiles={
    fox:{pace:1.04,cycle:.64,bob:3,style:'trot'}, turtle:{pace:.30,cycle:1.48,bob:1,style:'crawl'},
    crane:{pace:.80,cycle:1.08,bob:12,style:'wing',stride:[17,43,65]}, deer:{pace:1.08,cycle:.73,bob:4,style:'trot',stride:[24,37,58]},
    panda:{pace:0,cycle:1.36,bob:1,style:'sit'}, dragon:{pace:.86,cycle:1.55,bob:9,style:'float'},
    rabbit:{pace:.84,cycle:.85,bob:21,style:'hop',stride:[27,43,60]}, lion:{pace:.76,cycle:.91,bob:3,style:'trot'},
    phoenix:{pace:.94,cycle:.82,bob:15,style:'wing'}, wolf:{pace:1.13,cycle:.65,bob:3,style:'trot'}
  };
  // Progress in distance and height at the boundaries of the eight drawn hop poses.
  const hopDistance=[0,.01,.08,.27,.55,.82,.97,1,1],hopHeight=[0,0,.32,.86,1,.48,0,0,0];
  function sampleHop(curve,phase){
    const position=(phase-Math.floor(phase))*8,frame=Math.floor(position);
    return curve[frame]+(curve[frame+1]-curve[frame])*(position-frame);
  }
  function drawEgg(im,model,p,cx,gy){
    if(!ready(im))return;
    const ripe=timeLeft(p)===0;
    const beat=model.clock%(ripe?1.8:4.2);
    const wobble=beat<.60?Math.sin(beat/.60*Math.PI*4)*Math.sin(beat/.60*Math.PI):0;
    c.save();c.translate(cx,gy);c.scale(beastScale,beastScale);c.rotate(wobble*(ripe?.14:.045));
    c.drawImage(im,0,0,512,512,-87,-171,174,174);c.restore();
  }
  function drawHatch(a,gy){
    if(a.hatching<=0)return;
    const t=1-a.hatching/.92;
    c.save();c.globalAlpha=Math.min(1,(1-t)*2);
    for(let n=0;n<8;n++){
      const dir=n%2?1:-1, spread=11+Math.floor(n/2)*7;
      const px=a.x+dir*(6+spread*t),py=gy-8-Math.sin(Math.PI*t)*(16+spread*.6);
      c.save();c.translate(px,py);c.rotate(dir*t*5+n);
      c.fillStyle=n%3?'#fff1cd':'#e7c58e';c.strokeStyle='#a5885f';c.lineWidth=.9;
      c.beginPath();c.moveTo(-3,-3);c.lineTo(3,-1);c.lineTo(1,3);c.closePath();c.fill();c.stroke();c.restore();
    }
    c.restore();
  }
  function drawAnimal(i,dt){
    const p=api.pens[i],pen=pens[i],a=animals[i];
    if(!p)return;
    a.clock+=dt;
    if(!sheets.has(p.kind))sheets.set(p.kind,load(root+'spirits/'+p.kind+'.webp'));
    const still=sheets.get(p.kind);
    if(!p.hatched){
      if(timeLeft(p)>0||api.paused()){drawEgg(still,a,p,pen.x,pen.y);return;}
      hatch(i,p);
    }
    // Sitting bamboo bears and sleeping cubs have a stationary activity loop.
    const resting=p.kind==='panda'||(p.growth===1&&(p.kind==='fox'||p.kind==='wolf'));
    if(resting){a.x=pen.x;a.dir=i%2?-1:1;}
    const key=p.kind+'-'+p.growth;
    if(a.motionKey!==key){
      a.motionKey=key;a.sheet=load(root+'spirits/motion/'+key+'.webp'+(motionProfiles[p.kind].stride?'?v=drawn8':''));
    }
    const profile=motionProfiles[p.kind];
    const newborn=a.hatching>0;
    const hungry=!newborn&&p.fedYear<api.year()&&api.feedAt(pen.row)>0;
    const foodX=landingX+(i%2?1:-1)*(42+16*p.growth)*beastScale;
    if(hungry&&(resting||Math.abs(a.x-foodX)<2)&&api.eat(i)){a.eating=3;a.dir=i%2?-1:1;}
    const feeding=a.eating>0,returning=!hungry&&Math.abs(a.x-pen.x)>111;
    const seeking=hungry||returning;
    const active=careCast?.i!==i&&!newborn&&!feeding&&(seeking||a.clock%12<7);
    const moving=active&&!resting;
    const action=feeding?2:active?1:0;
    if(a.action!==action){a.action=action;a.phase=0;}
    const pace=seeking?Math.max(1.8,profile.pace):profile.pace;
    const speed=GameRules.get('pet.walk')*pace;
    const stride=profile.stride ? profile.stride[p.growth-1]*beastScale : 0;
    const footed=profile.style==='trot'||profile.style==='crawl';
    const rate=footed&&moving?Math.max(.7,Math.min(1.85,pace/profile.pace)):1;
    const before=a.phase,cycles=moving&&stride?dt*speed/stride:dt/(feeding?1.04:moving?profile.cycle/rate:2.35);
    a.phase=(before+cycles)%1;
    const phase=a.phase*2*Math.PI;
    const wave=(1-Math.cos(phase))*.5;
    const hop=profile.style==='hop'||profile.style==='wing'&&!profile.stride&&p.growth===1;
    let lift=0;
    if(moving){
      const travel=hop&&stride?stride*(Math.floor(before+cycles)+sampleHop(hopDistance,a.phase)-sampleHop(hopDistance,before)):dt*speed*(hop?2*wave:1);
      if(seeking){
        const target=hungry?foodX:pen.x,distance=target-a.x;
        a.dir=Math.sign(distance)||a.dir;
        a.x+=a.dir*Math.min(Math.abs(distance),travel);
      }else{
        a.x+=travel*a.dir;
        // Keep the upper pair clear of the side panels while wandering.
        const left=i===0?pen.x-9:pen.x-111,right=i===1?pen.x+9:pen.x+111;
        if(a.x<left||a.x>right){a.x=Math.max(left,Math.min(right,a.x));a.dir=a.x===left?1:-1;}
      }
      if(stride){
        if(hop)lift=(6+3*p.growth)*beastScale*sampleHop(hopHeight,a.phase);
        else if(profile.style==='wing'&&p.growth>1)lift=(p.growth===3?10:9)*beastScale+(3+2*p.growth)*beastScale*wave;
      }else if(hop)lift=(p.growth===1?10:profile.bob)*wave;
      else if(profile.style==='float'||profile.style==='wing')lift=6*beastScale+profile.bob*wave;
      // Grounded frames already contain the weight shift and paw lift.
    }else if(!feeding && profile.style==='float')lift=3+2*wave;
    if(!newborn){
      c.save();c.fillStyle='rgba(72,65,37,'+Math.max(.06,.17-lift*.004)+')';
      c.beginPath();c.ellipse(a.x,pen.y,(17+11*p.growth)*beastScale,4*beastScale,0,0,2*Math.PI);c.fill();c.restore();
    }
    if(newborn)lift+=Math.sin(Math.PI*(1-a.hatching/.92))*12;
    if(feeding){
      c.save();c.fillStyle='#779052';
      for(let j=0;j<5;j++){
        const px=a.x+a.dir*(19+9*p.growth+j*2)*beastScale;
        c.beginPath();c.ellipse(px,pen.y-2+(j%2),5-j*.35,1.9,j*.29,0,Math.PI*2);c.fill();
      }
      c.restore();
    }
    c.save();c.translate(a.x,pen.y-lift);c.scale(-a.dir*beastScale,beastScale);
    if(ready(a.sheet)){
      const cell=a.sheet.naturalHeight/3,frames=a.sheet.naturalWidth/cell;
      const size=174*256/228;
      c.drawImage(a.sheet,Math.floor(a.phase*frames)*cell,action*cell,cell,cell,-size/2,-size*242/256,size,size);
    }else if(ready(still)){
      c.drawImage(still,p.growth*512,0,512,512,-87,-171,174,174);
    }
    c.restore();drawHatch(a,pen.y);
    a.eating=Math.max(0,a.eating-dt);a.hatching=Math.max(0,a.hatching-dt);
  }
  const motion={vx:0,vy:0};
  function tick(now){
    const dt=Math.max(0,Math.min((now-last)/1000,2.2/60));last=now;
    if(api.studying()){keys.clear();motion.vx=motion.vy=0;clearing=null;careCast=null;}
    if(tray.open||api.paused()||api.bagOpen()||statusMap.isOpen()){keys.clear();frame=requestAnimationFrame(tick);return;}
    api.tick(dt*1000);
    const k=api.keys(),axis=(plus,alt,minus,alt2)=>Number(keys.has(plus)||keys.has(alt))-Number(keys.has(minus)||keys.has(alt2));
    const dx=axis(k.right,'arrowright',k.left,'arrowleft'),dy=axis(k.down,'arrowdown',k.up,'arrowup');
    api.moveVelocity(motion,dx,dy,flight,dt*60);
    let groundTravel=0;
    if(grounded() && Math.abs(x-landingX)<64 && dy && decks[stage+dy])transferTo=stage+dy;
    if(flight){
      x=Math.max(decks[lowest].left,Math.min(decks[lowest].right,x+motion.vx*dt*60*view.actorScale));y=Math.max(92,Math.min(decks[lowest].y,y+motion.vy*dt*60*view.actorScale));
      if(dx)face=dx;flightClock+=dt;
      if(flightClock>=1){flightClock-=1;if(!api.flyDrain()){flight=false;api.flying(false);falling=true;say('灵力耗尽，已收剑。');}}
    }else if(falling){
      x=Math.max(decks[lowest].left,Math.min(decks[lowest].right,x+motion.vx*dt*60*view.actorScale));
      const row=decks.findIndex(deck=>x>=deck.left && x<=deck.right && y<=deck.y+2);
      const target=decks[row<0?lowest:row].y;
      y=Math.min(target,y+dt*395);
      if(y>=target){falling=false;stage=row<0?lowest:row;}
    }else if(transferTo!==null){
      x=landingX;
      const target=decks[transferTo].y;
      const stride=dt*60*GameRules.get('core.run_max')*view.actorScale;
      if(Math.abs(target-y)<=stride){y=target;stage=transferTo;transferTo=null;}
      else y+=Math.sign(target-y)*stride;
    }else{
      const deck=decks[stage];
      const beforeX=x;
      x=Math.min(deck.right,Math.max(deck.left,x+motion.vx*dt*60*view.actorScale));
      if(jumpHeight>0){jumpSpeed-=960*dt;jumpHeight=Math.max(0,jumpHeight+jumpSpeed*dt);}
      y=deck.y-jumpHeight;
      groundTravel=jumpHeight===0?Math.abs(x-beforeX)/view.actorScale:0;if(dx)face=dx;
    }
    step+=groundTravel;
    view.frame(x,y,dt,decks);
    if(firstFrame){measureHud();firstFrame=false;}
    CourtRegions.room(c,view.image,decks,api.season(),now,view.visible,false);
    const year=api.year();
    if(careCast){
      const cast=careCast;cast.t+=dt*1000;
      if(!grounded()||stage!==pens[cast.i].row||Math.abs(x-animals[cast.i].x)>165||api.gatherTool()!=='nurture'){careCast=null;}
      else if(cast.t>=careMs&&!cast.resolved){
        cast.resolved=true;say(api.nurture(cast.i));
      }
      if(cast.t>=careMs)careCast=null;
    }
    if(clearing){
      const cast=clearing;cast.t+=dt*1000;
      if(!cast.resolved&&cast.t>=cast.duration*.65){
        cast.resolved=true;
        if(Math.hypot(x-cast.o.x,y-cast.o.y)<=155){
          const result=api.clearDebris(cast.o.i,cast.type);
          if(!blocked(cast.o))fades.set(cast.o,now);
          if(result?.hit)impact={type:cast.type,x:cast.hitX,y:cast.hitY,fxScale:cast.fxScale,face:cast.face,at:now};
          if(result)say(result.message??result);
        }else say('距离过远，清理中断');
      }
      if(cast.t>=cast.duration)clearing=null;
    }
    drawObstacles(now);
    for(let row=0;row<decks.length;row++){
      const deck=decks[row],n=api.feedAt(row);
      if(!view.visible(landingX-110,deck.y-80,220,110))continue;
      drawFeeder(deck.y,n>0);
    }
    for(let i=0;i<pens.length;i++){
      drawAnimal(i,dt);
    }
    for(let i=0;i<pens.length;i++){
      const p=api.pens[i],left=p?Math.max(0,Math.ceil(timeLeft(p)/1000)):0;
      const status=!p?'空栏':p.hatched?api.species[p.kind]+' · '+growthNames[p.growth]+' · '+(p.fedYear===year?'已喂':'待喂')+careStatus(p):api.species[p.kind]+(left?' · 孵化 '+left+' 秒':' · 可破壳');
      if(careCast?.i===i){
        const x=animals[i].x-50,y=pens[i].y-120;
        c.fillStyle='#294639';c.fillRect(x,y,100,6);c.fillStyle='#f5ce78';c.fillRect(x,y,100*careCast.t/careMs,6);
      }
      if(p)text(status,pens[i].x,pens[i].y+28);
    }
    if(ready(arch)){
      c.save();c.translate(gate.x-archWidth/2,gate.y-archHeight);
      DongfuEstateLife.draw(c,arch,'court/petArch',archWidth,archHeight,calmEstatePortals.matches?null:now);
      c.restore();
    }else drawEstatePortal(c,gate.x,gate.y,now,true,atGate(),'room');
    if(api.roomPortal)drawEstatePortal(c,roomGate.x,roomGate.y,now,false,atRoomGate(),'room');
    c.save();c.translate(x,y);
    if(flight&&ready(sword)){c.save();c.scale(face*view.actorScale,view.actorScale);api.drawSword(c,sword);c.restore();}
    const gait=groundTravel>.01?DongfuHeroSequence.runPhase(step):undefined;
    const held=careCast?DongfuCasting.actor(c,tending,0,0,actorH,careCast.face,careCast.t/careMs,gait):clearing?DongfuCasting.actor(c,tending,0,0,actorH,clearing.face,clearing.t/clearing.duration,gait):
      api.drawHeldHero(c,0,0,actorH,face,gait)||jumpHeight>0&&DongfuHeroSequence.drawJump(c,0,0,actorH,face,-jumpSpeed/270,true,false);
    const idling=DongfuHeroSequence.flourish(c,0,0,actorH,face,now,!held&&!flight&&jumpHeight<=0&&now-handAt>=750&&groundTravel<=.01);
    if(!held&&flight&&ready(flying)){
      c.scale(face,1);
      const f=Math.floor(now/70)%16,size=actorH*256/224;
      if(!DongfuHeroSequence.draw(c,'flight',0,0,actorH,1,now/1050))
        c.drawImage(flying,f%4*256,Math.floor(f/4)*256,256,256,-size/2,-size*252/256,size,size);
    }else if(!held&&now-handAt<750&&ready(tending)){
      const progress=(now-handAt)/750;
      if(!DongfuHeroSequence.draw(c,'cast',0,0,actorH,face,progress))DongfuCasting.actor(c,tending,0,0,actorH,face,progress);
    }
    else if(!held&&!idling&&ready(hero)){
      const moving=groundTravel>.01;
      DongfuHeroSequence.draw(c,moving?'run':'idle',0,0,actorH,face,moving?DongfuHeroSequence.runPhase(step):now/1600);
    }
    c.restore();
    CourtRegions.front(c);
    if(careCast){
      const t=careCast.t/careMs,i=careCast.i;
      DongfuCasting.nurture(c,animals[i].x,pens[i].y,beastScale,t);
      DongfuCasting.label(c,api.nurtureName,x,y-actorH-5,t);
    }
    if(impact){
      const age=(now-impact.at)/400;
      if(age<1)DongfuCasting.impact(c,impact,age);else impact=null;
    }
    if(clearing){const t=clearing.t/clearing.duration;DongfuCasting.flight(c,clearing,t);DongfuCasting.label(c,clearing.type==='ore'?'裂岩术':'御木诀',x,y-actorH-5,t);}
    if(el.dataset.flying!==String(flight))el.dataset.flying=String(flight);
    if(now-handAt<750)text('照料',x,y-actorH-9);
    const message=now<until?announcement:'';
    if(out.value!==message)out.value=message;
    const yearText='第 '+(year+1)+' 年';
    if(yearLabel.textContent!==yearText)yearLabel.textContent=yearText;
    const food=el.querySelector('[data-feed]'),stock=api.foodStock();
    if(food.dataset.stock!==String(stock)){food.dataset.stock=stock;food.textContent='饲料 · '+api.foodName+' ×'+stock;}
    for(const o of select.options){const s=api.species[o.value]+'蛋 ×'+api.stock(o.value);if(o.textContent!==s)o.textContent=s;}
    frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);return close;
};
