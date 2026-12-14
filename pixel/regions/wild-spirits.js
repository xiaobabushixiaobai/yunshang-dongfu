window.DongfuWildSpirits=(()=>{
  'use strict';
  // Size is the full square sprite cell in world units. Height/width describe the animal inside it.
  const kinds={
    mushroom:{name:'立柱蘑菇精',size:57,height:37,width:38,speed:24,span:78,step:145,pin:150,
      move:'spores',rush:36,wind:1.25,radius:1.35,
      loot:{key:'redSpiritCap',name:'朱纹菌盖',kind:'灵材',desc:'朱芝魈掉落的菌盖，橙红伞面上散着米白斑点。'}},
    bamboo:{name:'竹子精',size:58,height:47,width:31,speed:32,span:190,step:135,pin:150,
      move:'double',rush:34,wind:.85,radius:.85,
      loot:{key:'jadeBambooJoint',name:'青玉竹节',kind:'灵材',desc:'青篁灵鹿留下的一截青竹，竹节旁还冒着嫩叶。'}},
    turtle:{name:'溪石龟',size:62,height:34,width:40,speed:13,span:112,step:210,pin:150,
      move:'guard',rush:45,wind:1.4,radius:1,
      loot:{key:'brookScute',name:'溪纹甲片',kind:'灵材',desc:'负岳玄龟褪下的小甲片，细纹如水波。'}},
    ray:{name:'云团鳐',size:84,height:30,width:62,speed:36,span:210,step:160,pin:109,altitude:35,
      move:'dive',rush:68,wind:1.1,radius:1,
      loot:{key:'cloudRayScale',name:'云鳐珠鳞',kind:'灵材',desc:'碧云鳐掉落的珠白鳞片，迎光能看见一缕云纹。'}},
    moth:{name:'提灯蛾',size:53,height:34,width:35,speed:23,span:146,step:95,pin:138,altitude:38,
      move:'lantern',rush:0,wind:1.25,radius:.85,
      loot:{key:'lanternMothDust',name:'灯蛾金粉',kind:'灵材',desc:'金翅灵蛾翅间抖落的细粉，用叶片拢起后仍泛着蜜金色。'}}
  };
  // Share combat behaviours and legacy drop keys, never a scene's painted animal.
  const habitats={
    wild2:['grove','朱芝魈','青篁灵鹿','负岳玄龟','金翅灵蛾','碧云鳐'],
    wildMoon:['moon','沧浪麒麟','藤铃鹿','古钟蟹','玉翅蜓','绛尾龙鲤'],
    wildNight:['night','银月狐','幽纹豹','弦月犰','星羽鸦','玄月蝠'],
    wildSnow:['snow','踏雪豹','霜鬃狼','冰角牦牛','雪羽鸮','琉冰螭'],
    wildLava:['lava','焚鬃獒','赤脊火蜥','玄岩傀','赤金蜂','烬羽鸾']
  };
  const speciesByRegion={};
  for(const [region,[atlas,...names]] of Object.entries(habitats)){
    const species=speciesByRegion[region]={};
    ['mushroom','bamboo','turtle','moth','ray'].forEach((key,row)=>{
      const size=[62,64,68,55,72][row],height=[41,46,39,34,36][row],width=[43,45,50,37,53][row];
      const fx=atlas==='snow'?7:atlas==='lava'?8:row+1;
      species[key]={...kinds[key],size,height,width,name:names[row],row,fx,url:'pixel/regions/spirits/'+atlas+'.webp',
        motion:'pixel/regions/spirits/'+atlas+'-move.webp'};
    });
  }
  for(const [id,map] of Object.entries(window.DongfuRegionTerrain||{})){
    if(!map.boss)continue;
    const row=map.grade-1;
    const style=[kinds.bamboo,kinds.ray,kinds.moth,kinds.turtle,kinds.mushroom][row];
    speciesByRegion[id]={boss:{...style,name:map.boss,row,boss:true,url:'pixel/regions/spirits/boss.webp',
      motion:'pixel/regions/spirits/boss-move.webp',
      fx:[2,5,4,7,8][row],altitude:0,size:128,width:87,height:97,speed:64,span:360,
      rush:100,wind:1.52,radius:1.9}};
  }
  const species=(region,key)=>speciesByRegion[region]?.[key];
  const deathMs=850;
  function progress(n,at){
    return Math.min(1,Math.max(0,(at-n.braceAt)/Math.max(1,n.strikeAt-n.braceAt)));
  }
  function guarding(kind,n,at){
    return kind?.move==='guard'&&n.strikeAt!==undefined&&progress(n,at)<.7;
  }
  function extension(n,at,strike,kind){
    if(n.state!=='ready')return 0;
    if(kind.move==='lantern')return 0;
    if(n.strikeAt!==undefined){
      const travel=Math.min(kind.move==='spores'?370:kind.move==='dive'?235:kind.move==='guard'?180:110,Math.max(1,n.strikeAt-n.braceAt));
      return Math.max(0,Math.min(1,1-(n.strikeAt-at)/travel))**2;
    }
    if(!strike)return 0;
    const k=Math.min(1,Math.max(0,(at-strike.at-85)/(kind.move==='dive'?380:205)));
    return 1-k*k*(3-2*k);
  }
  function pause(n,now,ms){
    const resume=Math.max(now,n.stillUntil||0),end=Math.max(resume,now+ms);
    n.stillDebt=(n.stillDebt||0)+end-resume;
    n.stillUntil=end;
  }
  // The 12 movement cells are separate from the four combat poses. A full stride
  // matches the ankle travel authored in export-creature-motion.cjs at any scale.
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
  function pose(kind,n,now,strike){
    if(n.state==='fading')return now-n.fadeAt<250?10:11;
    const hit=now-(n.hitFxAt??-9999);
    if(n.strikeAt!==undefined){
      if(guarding(kind,n,now))return 5;
      if(progress(n,now)>.72)return 5;
      if(hit>=0&&hit<90)return 8;
      return progress(n,now)<.35?4:5;
    }
    if(hit>=0&&hit<240&&(!strike||n.hitFxAt>=strike.at))return hit<100?8:9;
    if(strike&&now-strike.at<300)return now-strike.at<155?6:7;
    if(!n.walking&&!kind.altitude)return 0;
    const gait=n.gait||0;
    return 12+Math.floor((gait-Math.floor(gait))*motionFrames);
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const art=new Image();
  art.src='pixel/regions/spirits/techniques.webp';
  function stamp(c,id,x,y,w,h,alpha=1){
    if(!art.naturalWidth)return;
    const cell=art.naturalWidth/3;
    c.save();c.globalAlpha*=Math.max(0,Math.min(1,alpha));
    c.drawImage(art,id%3*cell,Math.floor(id/3)*cell,cell,cell,x-w/2,y-h/2,w,h);c.restore();
  }
  function spark(c,x,y,now,near){
    const k=reduced.matches?0:Math.sin(now*.003+x),size=(near?27:18)+k*1.8;
    c.save();c.translate(x,y+k*1.5);
    c.fillStyle='rgba(23,68,61,.83)';c.strokeStyle='#ffe29b';c.lineWidth=.9;
    const d=size*.285;
    c.beginPath();c.moveTo(0,-d);c.lineTo(d*.78,0);c.lineTo(0,d);c.lineTo(-d*.78,0);c.closePath();c.fill();c.stroke();
    stamp(c,6,0,0,size,size);c.restore();
  }
  function drawTell(c,kind,n,r,now,strike){
    const charging=n.strikeAt!==undefined;
    if(!charging&&(!strike||now-strike.at>300))return;
    const x=r.x+r.w/2,y=r.y+r.h*.48,face=charging?n.windFace:strike.face;
    const k=charging?progress(n,now):Math.max(0,(now-strike.at)/300);
    if(charging&&kind.move==='lantern'){
      const t=Math.max(0,(k-.36)/.64);
      stamp(c,kind.fx,x+(n.aimX-x)*t,y+(n.aimY-y)*t-12*Math.sin(t*Math.PI),25+12*k,25+12*k);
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
  function draw(c,image,kind,n,r,now,strike,motion){
    if(!image?.naturalWidth||n.state==='cooldown'||n.state==='gone')return;
    const frame=pose(kind,n,now,strike);
    const moving=frame>=12&&motion?.naturalWidth;
    const sheet=moving?motion:image,cell=sheet.naturalWidth/(moving?motionFrames:4);
    const x=r.x+r.w/2,feet=r.y+r.h,size=kind.size*r.h/kind.height;
    let face=n._dir||1,alpha=1;
    if(n.state==='fading'){
      face=n.defeatFace||face;alpha=Math.max(0,Math.min(1,(deathMs-(now-n.fadeAt))/320));
    }else if(n.strikeAt!==undefined)face=n.windFace||(n.aimX<x?-1:1);
    else if(frame===6||frame===7)face=strike.face;
    else if(frame===8||frame===9)face=-n.lastHitFace||face;
    if(n.spawnAt!==undefined&&n.state==='ready')alpha*=Math.min(1,Math.max(0,now-n.spawnAt)/250);
    c.save();c.globalAlpha*=alpha;c.imageSmoothingEnabled=true;
    c.translate(x,feet);c.scale(face,1);
    if(guarding(kind,n,now))c.scale(1.05,.79);
    if(!reduced.matches&&(frame===8||frame===9))c.rotate(frame===8?-.16:-.06);
    // While the movement sheet decodes, hold the rest pose instead of flashing an attack.
    const col=moving?frame-12:frame>=12?0:kind.boss?
      (frame===11?3:frame===6||frame===10?2:n.strikeAt!=null||frame===8?1:0):
      [0,1,0,1,0,1,2,1,1,0,2,3][frame];
    let pin=177/192;
    if(kind.altitude)pin=frame===11?.69:.5+kind.height/(2*kind.size);
    // The two lowest rows of the original combat sheet were vertically centred.
    else if(kind.boss&&!moving&&kind.row>=3)pin=(kind.row===3?[173,164,166,136]:[173,161,164,138])[col]/192;
    // Each moving cell has 20 extra source pixels around the 192px pose.
    const margin=moving?size*20/192:0;
    c.drawImage(sheet,col*cell,kind.row*cell,cell,cell,-size/2-margin,-size*pin-margin,size+2*margin,size+2*margin);
    c.restore();
    if(n.state==='ready')drawTell(c,kind,n,r,now,strike);
  }
  return {kinds,species,spark,warn,deathMs,pause,patrol,guarding,extension,pose,draw};
})();
