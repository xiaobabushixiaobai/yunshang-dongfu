window.DongfuWildSpirits=(()=>{
  'use strict';
  // Size is the full square sprite cell in world units. Height/width describe the animal inside it.
  const kinds={
    mushroom:{name:'立柱蘑菇精',size:57,height:37,width:38,speed:24,span:78,step:145,pin:150,
      loot:{key:'redSpiritCap',name:'朱纹菌盖',kind:'灵材',desc:'立柱蘑菇精掉落的菌盖，橙红伞面上散着米白斑点。'}},
    bamboo:{name:'竹子精',size:58,height:47,width:31,speed:32,span:190,step:135,pin:150,
      loot:{key:'jadeBambooJoint',name:'青玉竹节',kind:'灵材',desc:'竹子精留下的一截青竹，竹节旁还冒着嫩叶。'}},
    turtle:{name:'溪石龟',size:62,height:34,width:40,speed:13,span:112,step:210,pin:150,
      loot:{key:'brookScute',name:'溪纹甲片',kind:'灵材',desc:'溪石龟褪下的小甲片，细纹如水波。'}},
    ray:{name:'云团鳐',size:84,height:30,width:62,speed:36,span:210,step:160,pin:109,altitude:35,
      loot:{key:'cloudRayScale',name:'云鳐珠鳞',kind:'灵材',desc:'云团鳐掉落的珠白鳞片，迎光能看见一缕云纹。'}},
    moth:{name:'提灯蛾',size:53,height:34,width:35,speed:23,span:146,step:95,pin:138,altitude:38,
      loot:{key:'lanternMothDust',name:'灯蛾金粉',kind:'灵材',desc:'提灯蛾翅间抖落的细粉，用叶片拢起后仍泛着蜜金色。'}}
  };
  const deathMs=850;
  function extension(n,at,strike){
    if(n.state!=='ready')return 0;
    if(n.strikeAt!==undefined){
      const travel=Math.min(110,Math.max(1,n.strikeAt-n.braceAt));
      return Math.max(0,Math.min(1,1-(n.strikeAt-at)/travel))**2;
    }
    if(!strike)return 0;
    return Math.max(0,Math.min(1,1-(at-strike.at-85)/205));
  }
  function pause(n,now,ms){
    const resume=Math.max(now,n.stillUntil||0),end=Math.max(resume,now+ms);
    n.stillDebt=(n.stillDebt||0)+end-resume;
    n.stillUntil=end;
  }
  function patrol(kind,n,p,at,speedFactor,width){
    const span=Math.max(0,Math.min(kind.span,p.w-width-12));
    const leg=Math.max(1,1000*span/(kind.speed*speedFactor)),rest=720;
    const now=n.state==='fading'?n.fadeAt:at;
    const clock=Math.max(now,n.stillUntil||0)-(n.stillDebt||0)+(n.phase||0)*1000;
    const half=leg+rest,period=half*2,t=((clock%period)+period)%period;
    const dir=t<half?1:-1,local=t%half,progress=Math.min(1,local/leg);
    const x=p.x+p.w/2+dir*(progress-.5)*span;
    return {x,dir,walking:span>0&&local<leg,clock};
  }
  function pose(kind,n,now,strike){
    if(n.state==='fading')return now-n.fadeAt<250?10:11;
    const hit=now-(n.hitFxAt??-9999);
    if(hit>=0&&hit<240)return hit<100?8:9;
    if(n.strikeAt!==undefined)return now-n.braceAt<(n.strikeAt-n.braceAt)*.35?4:5;
    if(strike&&now-strike.at<300)return now-strike.at<155?6:7;
    if(!n.walking&&!kind.altitude)return Math.floor((n.patrolClock||0)/360)%2?4:0;
    return Math.floor((n.patrolClock||0)/kind.step)%4;
  }
  function draw(c,image,kind,n,r,now,strike){
    if(!image?.naturalWidth||n.state==='cooldown'||n.state==='gone')return;
    const frame=pose(kind,n,now,strike),cell=image.naturalWidth/4;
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
    c.drawImage(image,frame%4*cell,Math.floor(frame/4)*cell,cell,cell,
      -size/2,-size*kind.pin/160,size,size);
    c.restore();
  }
  return {kinds,deathMs,pause,patrol,extension,pose,draw};
})();
