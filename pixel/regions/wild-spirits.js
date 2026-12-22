window.DongfuWildSpirits=(()=>{
  'use strict';
  // Size is the full square sprite cell in world units. Height/width describe the animal inside it.
  const kinds={
    mushroom:{name:'立柱蘑菇精',size:57,height:37,width:38,speed:24,span:78,step:145,pin:150,
      move:'spores',rush:36,wind:1.25,radius:1.35,
      loot:{key:'redSpiritCap',name:'朱纹菌盖',kind:'灵材',desc:'山精凝成的菌盖，橙红伞面上生着卷云纹。'}},
    bamboo:{name:'竹子精',size:58,height:47,width:31,speed:32,span:190,step:135,pin:150,
      move:'double',rush:34,wind:.85,radius:.85,
      loot:{key:'jadeBambooJoint',name:'青玉竹节',kind:'灵材',desc:'灵气浸润的一截青竹，竹节旁还冒着嫩叶。'}},
    turtle:{name:'溪石龟',size:62,height:34,width:40,speed:13,span:112,step:210,pin:150,
      move:'guard',rush:45,wind:1.4,radius:1,
      loot:{key:'brookScute',name:'山兔角片',kind:'灵材',desc:'灵角山兔蜕下的角片，细纹如水波。'}},
    ray:{name:'云团鳐',size:84,height:30,width:62,speed:36,span:210,step:160,pin:109,altitude:35,
      move:'ranged',rush:0,wind:1.1,radius:1,
      loot:{key:'cloudRayScale',name:'青篁雀翎',kind:'灵材',desc:'青篁雀的尾翎，迎光可见云纹。'}},
    moth:{name:'提灯蛾',size:53,height:34,width:35,speed:23,span:146,step:95,pin:138,altitude:38,
      move:'ranged',rush:0,wind:1.25,radius:.85,
      loot:{key:'lanternMothDust',name:'灯蛾金粉',kind:'灵材',desc:'飞灵翅间抖落的细粉，用叶片拢起后仍泛着蜜金色。'}}
  };
  // Share movement patterns, but keep the drops of each habitat distinct.
  const habitats={
    wild2:['grove','朱纹蘑菇精','竹子精','灵角山兔','千目金蛾','青篁雀'],
    wildMoon:['moon','莲冠灵蟾','碧鳍獭','古钟蟹','玉瞳蜓','绛尾龙鲤'],
    wildNight:['night','双尾月狐','紫焰貂','星棘猬','三眼鸦','玄月蝠'],
    wildSnow:['snow','雪人精','霜晶白狼','冰角灵狸','雪羽鸮','霜翎雀'],
    wildLava:['lava','焰尾蜥','炽鬃豕','熔岩精','赤金蜂','烬羽雀']
  };
  // Idle bounds in 160px cells without transparent margins. Use the same scale for every pose.
  const bounds={
    grove:[[110,111],[102,105],[107,96],[119,109],[118,112]],
    moon:[[120,109],[110,111],[120,112],[120,104],[116,108]],
    night:[[122,111],[114,111],[118,110],[110,101],[119,108]],
    snow:[[118,106],[112,105],[111,106],[121,111],[117,91]],
    lava:[[100,109],[118,110],[119,101],[114,108],[113,112]]
  };
  // The grove keeps the original save keys. The other regions have their own stock.
  // Row order matches the three terrestrial and two aerial species in each atlas.
  const regionalLoot={
    moon:[['lotusPearl','莲蟾灵珠','arrayJade'],['otterFin','碧水灵鳍','cloudRayScale'],['bellShell','钟纹蟹甲','brookScute'],['jadeWing','玉瞳蜓翼','jadeBambooJoint'],['carpScale','绛尾鲤鳞','redSpiritCap']],
    night:[['lunarTuft','月狐尾绒','cloudRayScale'],['violetSpark','紫焰灵火','starCore'],['astralQuill','星棘晶刺','thornVine'],['ravenEye','三眼鸦瞳','frostCore'],['batDust','玄月翼粉','arraySand']],
    snow:[['snowHeart','雪精冰心','frostCore'],['wolfShard','白狼霜晶','starCore'],['iceHorn','灵狸冰角','jadeBambooJoint'],['owlPlume','雪鸮绒羽','cloudRayScale'],['frostPlume','霜雀尾翎','iceGrass']],
    lava:[['flameScute','焰蜥火鳞','redSpiritCap'],['emberMane','炽鬃刚毛','thornVine'],['magmaCore','熔岩晶核','stoneChips'],['amberNectar','赤金蜂蜜','lanternMothDust'],['ashPlume','烬雀炎翎','sunFlower']]
  };
  const speciesByRegion={},wild=[];
  for(const [region,[atlas,...names]] of Object.entries(habitats)){
    const species=speciesByRegion[region]={};
    ['mushroom','bamboo','turtle','moth','ray'].forEach((key,row)=>{
      const [w,h]=bounds[atlas][row],height=52; // Match HERO_DRAW_H at default world scale.
      const width=w*height/h,size=height*160/h*192/232;
      const fx=atlas==='snow'?7:atlas==='lava'?8:row+1;
      const tier=['grove','moon','night','snow','lava'].indexOf(atlas)+1;
      const [id,name,artKey]=regionalLoot[atlas]?.[row]||[];
      const loot=id?{key:id,name,artKey,kind:'灵材'}:{...kinds[key].loot};
      loot.desc=tier+' 阶灵材，击败'+names[row]+'有机会获得。';
      // A skill has a two-hit budget. Bamboo and its counterparts split it.
      const skillPower=kinds[key].move==='double'?1:2;
      species[key]={...kinds[key],loot,tier,region,size,height,width,name:names[row],row,fx,skillPower,url:'pixel/regions/spirits/'+atlas+'.webp?v=ink86',
        motion:'pixel/regions/spirits/'+atlas+'-move.webp?v=step88'};
      wild.push(species[key]);
    });
  }
  for(const [id,map] of Object.entries(window.DongfuRegionTerrain||{})){
    if(!map.boss)continue;
    const row=map.grade-1;
    const style=[kinds.bamboo,kinds.ray,kinds.moth,kinds.turtle,kinds.mushroom][row];
    speciesByRegion[id]={boss:{...style,name:map.boss,row,boss:true,url:'pixel/regions/spirits/boss.webp?v=hd88',
      motion:'pixel/regions/spirits/boss-move.webp?v=hd88',
      flight:row<2?'pixel/regions/spirits/wind-'+(row?'dragon':'tiger')+'.webp?v=hd88':null,
      fx:[2,5,4,7,8][row],altitude:0,size:192,width:130.5,height:145.5,speed:64,span:360,
      rush:100,wind:1.52,radius:1.9}};
  }
  const species=(region,key)=>speciesByRegion[region]?.[key];
  const deathMs=850;
  function progress(n,at){
    return Math.min(1,Math.max(0,(at-n.braceAt)/Math.max(1,n.strikeAt-n.braceAt)));
  }
  function guarding(kind,n,at){
    return !kind?.boss&&kind?.move==='guard'&&n.strikeAt!==undefined&&progress(n,at)<.7;
  }
  function extension(n,at,strike,kind){
    if(n.state!=='ready'||kind.boss||kind.move==='ranged')return 0;
    if(n.strikeAt!==undefined){
      const travel=Math.min(kind.move==='spores'?370:kind.move==='guard'?180:110,Math.max(1,n.strikeAt-n.braceAt));
      return Math.max(0,Math.min(1,1-(n.strikeAt-at)/travel))**2;
    }
    if(!strike||strike.basic)return 0;
    const k=Math.min(1,Math.max(0,(at-strike.at-85)/205));
    return 1-k*k*(3-2*k);
  }
  function pause(n,now,ms){
    const resume=Math.max(now,n.stillUntil||0),end=Math.max(resume,now+ms);
    n.stillDebt=(n.stillDebt||0)+end-resume;
    n.stillUntil=end;
  }
  // Preserve patrol speed, stride and contact timing across skins.
  const motionFrames=12;
  function patrol(kind,n,p,at,speedFactor,width){
    const stride=(kind.row===2&&!kind.boss?34:54)/192*kind.size*width/kind.width;
    if(kind.boss){
      const x=n.bossX??1070;
      const dir=n._dir||-1;
      return {x,dir,walking:!!n.chasing,clock:at,gait:dir*(x-1070)/stride};
    }
    const span=Math.max(0,Math.min(kind.span,p.w-width-12));
    const leg=Math.max(1,1000*span/(kind.speed*speedFactor)),rest=720;
    const now=n.state==='fading'?n.fadeAt:at;
    const clock=Math.max(now,n.stillUntil||0)-(n.stillDebt||0)+(n.phase||0)*1000;
    const half=leg+rest,period=half*2,t=((clock%period)+period)%period;
    const dir=t<half?1:-1,local=t%half,progress=Math.min(1,local/leg);
    const x=p.x+p.w/2+dir*(progress-.5)*span;
    const gait=kind.altitude?clock/(kind.step*4):span*progress/stride;
    return {x,dir,walking:span>0&&local<leg,clock,gait};
  }
  // Small spirits: 24 actions + 12 travel frames, all in 160px cells.
  // Brace tracks the live telegraph. The first contact frame starts at the
  // actual strike, including a bamboo follow-up or a shortened warning.
  const travelStart=24,release=.48;
  function pose(kind,n,now,strike){
    if(kind.boss){
      if(n.state==='fading')return now-n.fadeAt<155?6:8;
      if(n.bossArt)return DongfuBossArts.pose(n.bossArt,now);
      if(n.strikeAt!==undefined)return 6;
    }else if(n.state==='fading'){
      const t=now-n.fadeAt;
      return t<85?18:t<180?19:t<310?20:t<465?21:t<555?22:23;
    }
    const hit=kind.boss?Infinity:now-(n.hitFxAt??-9999);
    if(hit>=0&&hit<240&&(!strike||n.hitFxAt>=strike.at)){
      return hit<55?14:hit<110?15:hit<175?16:17;
    }
    if(n.strikeAt!==undefined){
      const t=progress(n,now);
      if(kind.move==='ranged')return t<.12?6:t<.24?7:t<.36?8:t<release?9:t<.69?10:11;
      return t<.22?6:t<.51?7:t<.83?8:9;
    }
    if(strike&&now>=strike.at&&now-strike.at<300){
      const t=now-strike.at;
      if(kind.move==='ranged'&&!strike.basic)return t<145?12:13;
      return t<70?10:t<145?11:t<225?12:13;
    }
    if(!n.walking){
      const t=(now+(n.phase||0)*1000)%1030;
      return t<190?0:t<375?1:t<565?2:t<755?3:t<850?4:5;
    }
    const gait=n.gait||0;
    return travelStart+Math.floor((gait-Math.floor(gait))*motionFrames);
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const art=new Image();
  art.src='pixel/regions/spirits/techniques.webp';
  function stamp(c,id,x,y,w,h,alpha=1){
    if(!art.naturalWidth)return;
    const cell=art.naturalWidth/3;
    c.save();c.globalAlpha*=Math.max(0,Math.min(1,alpha));
    {c.save();c.imageSmoothingEnabled=false;c.drawImage(art,id%3*cell,Math.floor(id/3)*cell,cell,cell,x-w/2,y-h/2,w,h);c.restore();}c.restore();
  }
  function spark(c,x,y,now,near){
    const k=reduced.matches?0:Math.sin(now*.003+x),size=(near?27:18)+k*1.8;
    c.save();c.translate(x,y+k*1.5);
    // Use the painted collection glint alone. A second hard-edged diamond
    // behind it appears detached when a resource overlaps architecture.
    stamp(c,6,0,0,size*.8,size*.8,near?.94:.72);c.restore();
  }
  // Basic attacks never populate strikeAt/aimX. Bolts store their launch
  // vector once. A swept segment catches contacts even across a slow frame.
  const bolts=[],specialReady=new WeakMap();
  const boltArt=new Image();
  boltArt.src='pixel/regions/spirits/bolts.webp';
  function fire(n,kind,r,player,now,stats){
    const x=r.x+r.w/2,y=r.y+r.h*.46;
    const dx=player.x+player.w/2-x,dy=player.y+player.h*.5-y;
    const d=Math.hypot(dx,dy);
    const ux=d?dx/d:1,uy=d?dy/d:0;
    const lead=Math.min(d,Math.min(r.w,r.h)*.38);
    bolts.push({n,x:x+ux*lead,y:y+uy*lead,ux,uy,last:now,
      left:stats.reach+48,attack:stats.atk,tier:n.lv,row:kind.tier-1,col:kind.row-3});
  }
  function advanceBolts(now,player,evade,hurt){
    for(let i=bolts.length-1;i>=0;i--){
      const b=bolts[i];
      if(b.n.state!=='ready'){bolts.splice(i,1);continue;}
      const step=Math.min(b.left,Math.max(0,now-b.last)*.205);
      b.last=now;
      let entry=0,exit=step;
      for(const axis of ['x','y']){
        const v=axis==='x'?b.ux:b.uy;
        const a=player[axis]-b[axis]-3,bound=a+(axis==='x'?player.w:player.h)+6;
        if(!v){if(a>0||bound<0)exit=-1;continue;}
        entry=Math.max(entry,(v>0?a:bound)/v);
        exit=Math.min(exit,(v>0?bound:a)/v);
      }
      b.x+=step*b.ux;b.y+=step*b.uy;b.left-=step;
      if(entry<=exit||b.left<=0)bolts.splice(i,1);
      if(entry<=exit&&!evade&&hurt(b.attack,b.tier))return true;
    }
    return false;
  }
  function drawBolt(c,row,col,x,y,angle,w){
    c.save();c.translate(x,y);c.rotate(angle);
    if(boltArt.naturalWidth){c.save();c.imageSmoothingEnabled=false;c.drawImage(boltArt,160*col,72*row,160,72,-w*.78,-w*.225,w,w*.45);c.restore();}
    else stamp(c,row===4?8:2,0,0,w*.6,w*.6);
    c.restore();
  }
  function drawBolts(c){
    for(const b of bolts)drawBolt(c,b.row,b.col,b.x,b.y,Math.atan2(b.uy,b.ux),36);
  }
  function resetBolts(){bolts.length=0;}
  function drawTell(c,kind,n,r,now,strike){
    const charging=n.strikeAt!==undefined;
    if(!charging&&(!strike||strike.basic||now-strike.at>300))return;
    const x=r.x+r.w/2,y=r.y+r.h*.48,face=charging?n.windFace:strike.face;
    const k=charging?progress(n,now):Math.max(0,(now-strike.at)/300);
    if(charging&&kind.move==='ranged'){
      // Release from the leading edge of the sprite and arc to the locked mark.
      const t=Math.max(0,(k-release)/(1-release)),start=x+face*r.w*.42;
      const size=14+15*Math.min(1,k/release);
      stamp(c,kind.fx,start+(n.aimX-start)*t,y+(n.aimY-y)*t-12*Math.sin(t*Math.PI),size,size);
    }else if(charging){
      const size=guarding(kind,n,now)?60:21+37*k;
      c.save();c.translate(x+face*r.w*.36,y);c.scale(face,1);
      stamp(c,kind.fx,0,0,size,size,.35+.6*k);c.restore();
    }else{
      const size=strike.radius*(reduced.matches?2.2:1.6+1.3*k);
      c.save();c.translate(n.aimX,n.aimY);c.scale(face,1);
      stamp(c,kind.fx,0,0,size,size,1-k*k);c.restore();
    }
  }
  function warn(c,n,radius,ground,t){
    stamp(c,0,n.aimX,ground-radius*.07,radius*2.24,radius*1.43,.55+.45*t);
  }
  function draw(c,image,kind,n,r,now,strike,motion,flight){
    if(!image?.naturalWidth||n.state==='cooldown'||n.state==='gone')return;
    const frame=pose(kind,n,now,strike);
    const moving=frame>=travelStart&&motion?.naturalWidth;
    const cast=kind.boss&&frame>=9&&frame<travelStart;
    const painted=cast&&DongfuBossArts.casts.naturalWidth;
    const sheet=moving?motion:painted?DongfuBossArts.casts:image;
    const col=moving?frame-travelStart:painted?frame-9:cast?6:frame>=travelStart?0:frame;
    const cell=sheet.naturalWidth/(moving?motionFrames:painted?4:kind.boss?9:travelStart);
    const x=r.x+r.w/2,feet=r.y+r.h,size=kind.size*r.h/kind.height;
    let face=n._dir||1,alpha=1;
    if(n.state==='fading'){
      face=n.defeatFace||face;alpha=Math.max(0,Math.min(1,(deathMs-(now-n.fadeAt))/320));
    }else if(n.strikeAt!==undefined)face=n.windFace||(n.aimX<x?-1:1);
    else if(!kind.boss&&frame>=14&&frame<=17)face=-n.lastHitFace||face;
    else if(strike&&frame>=10&&frame<=13)face=strike.face;
    if(n.spawnAt!==undefined&&n.state==='ready')alpha*=Math.min(1,Math.max(0,now-n.spawnAt)/250);
    c.save();c.globalAlpha*=alpha;c.imageSmoothingEnabled=false;
    c.translate(x,feet);c.scale(face,1);
    if(!kind.boss&&!kind.altitude){
      const contact=moving?.5+.5*Math.cos(col*4*Math.PI/motionFrames):1;
      const rx=r.w*(.34+.08*contact);
      c.fillStyle='rgba(48,40,48,'+(.18+.11*contact)+')';
      c.beginPath();c.ellipse(0,0,rx,1.65,0,0,2*Math.PI);c.fill();
      if(moving&&kind.row===1&&(kind.region==='wildMoon'||kind.region==='wildNight')){
        c.strokeStyle=kind.region==='wildMoon'?'#c3f5ff':'#e3cefd';
        c.save();c.globalAlpha*=.74*contact;c.lineWidth=.85;
        c.beginPath();c.ellipse(0,.2,rx*1.25,2.1,0,.16,Math.PI-.16);c.stroke();c.restore();
      }
      if(kind.region==='wildLava'&&kind.row===0){
        const m=c.getTransform(),scale=Math.hypot(m.a,m.b);
        c.shadowColor='#c3eeff';c.shadowBlur=.9*scale;c.shadowOffsetY=-.65*scale;
      }
    }
    if(kind.boss&&n.bossArt?.flying&&n.bossLift>1&&flight?.naturalWidth){
      const i=DongfuBossArts.wings(n.bossArt,now);
      const w=flight.naturalWidth/3,s=size*1.6;
      c.drawImage(flight,i%3*w,Math.floor(i/3)*w,w,w,-s/2,-s/2-r.h/2,s,s);
    }else{
      // All ground frames carry 20 art units of padding around a 192-unit cell.
      const pin=kind.altitude ? .5+kind.height/(2*kind.size):177/192;
      const margin=size*20/192;
      c.drawImage(sheet,col*cell,kind.row*cell,cell,cell,-size/2-margin,-size*pin-margin,size+2*margin,size+2*margin);
    }
    c.restore();
    if(n.state==='ready'&&!kind.boss)drawTell(c,kind,n,r,now,strike);
  }
  return {kinds,wild,species,spark,warn,stamp,deathMs,pause,patrol,guarding,extension,pose,draw,
    specialReady,fire,advanceBolts,resetBolts,drawBolt,drawBolts};
})();
