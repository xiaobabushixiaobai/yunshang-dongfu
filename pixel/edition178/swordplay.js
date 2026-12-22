// Positions on the painted cels are relative to the front boot, in atlas pixels.
window.DongfuSwordplay=(()=>{
  const base=new URL('./sequences/',document.currentScript.dataset.moduleUrl||document.currentScript.src);
  const atlas=new Image();
  atlas.src=new URL('five-hit.webp',base).href;
  const cell=384,columns=6;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // [start in ms, atlas index, forward boot offset, height above the ground].
  // Translate the whole painted cel between positions. Its proportions stay fixed.
  const forms=[
    // Draw across the waist, then follow through low. The old reverse-grip
    // shoulder cels put the point through the brim when facing either way.
    {name:'横斩',power:1,wind:74,cut:90,end:264,
      poses:[[0,12,26,0],[26,13,24,0],[50,14,20,0],[74,8,30,0],[94,2,59,0],[138,2,54,0],[166,4,46,0],[224,5,31,0]],
      blade:[[74,-9,-69,64,-70],[99,92,-101,162,-103],[135,89,-101,159,-103],[164,58,-65,121,-30]]},
    {name:'反手回斩',power:1,wind:72,cut:103,end:269,
      poses:[[0,5,31,0],[32,15,33,0],[66,16,35,0],[93,11,63,0],[120,6,53,0],[178,5,48,0],[235,6,27,0]],
      blade:[[72,57,-158,96,-213],[93,80,-109,125,-149],[120,72,-65,135,-30],[175,23,-48,81,-17]]},
    {name:'低身突刺',power:1.12,wind:86,cut:112,end:282,
      poses:[[0,6,27,0],[37,7,18,0],[74,8,22,0],[109,9,73,0],[165,10,71,0],[219,11,42,0],[268,11,30,0]],
      blade:[[86,-14,-69,62,-70],[109,114,-81,165,-83],[165,106,-80,158,-81],[198,93,-80,145,-81]]},
    {name:'上挑浮空',power:1.12,wind:89,cut:124,end:291,launch:true,
      poses:[[0,13,29,0],[43,14,25,0],[84,15,32,0],[123,16,63,5],[167,17,59,22],[230,17,43,11],[280,17,32,0]],
      blade:[[89,61,-51,120,-18],[123,91,-109,136,-149],[167,79,-158,118,-213],[213,69,-158,108,-213]]},
    {name:'跃起下劈',power:1.55,wind:134,cut:121,end:545,finisher:true,land:240,
      poses:[[0,18,32,0],[49,19,33,60],[101,20,37,119],[147,20,43,122],[166,21,55,104],[205,21,64,48],[240,22,67,0],
        [298,24,60,0],[352,23,56,0],[386,25,50,0],[410,26,50,0],[434,27,50,0],[458,28,50,0],
        [481,29,50,0],[505,30,50,0],[527,31,50,0]],
      blade:[[134,23,-157,-36,-166],[166,137,-30,183,9],[205,146,-30,192,9],[240,91,-33,142,-1],[255,90,-33,141,-1]]}
  ];
  // Directional attacks use the same painted poses and blade path, including in mid-air.
  forms.push(
    {...forms[0],name:'凌空斩',air:true},
    {...forms[3],name:'追云挑',air:true,power:1},
    {name:'踏风劈',air:true,bounce:true,power:1.12,wind:60,cut:132,end:266,
      poses:[[0,20,30,0],[60,21,44,0],[127,22,53,0],[163,22,0,0],[192,22,0,0],[234,24,48,0]],
      blade:[[60,120,-30,166,9],[127,135,-30,181,9],[163,41,-14,45,47],[192,41,-14,45,47]]},
    {...forms[3],name:'望月挑',power:1},
    {...forms[2],name:'掠地斩',power:1}
  );
  function select(air,direction,next){
    if(air)return direction<0?6:direction>0?7:5;
    return direction<0?8:direction>0?9:next;
  }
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
  // Surveyed on the original 384 px cells: guard and point, before mirroring.
  const extension=.12;
  const swords=[
    [118,157,62,153],null,[225,179,295,177],[92,153,39,140],
    [204,215,267,250],[167,232,225,263],[142,218,209,218],[186,222,266,221],
    [153,211,226,210],[233,199,284,197],[227,200,279,199],[157,219,228,221],
    [209,216,267,252],[106,208,62,245],[86,219,20,237],[221,229,280,262],
    [220,171,265,131],[212,122,251,67],[110,148,53,174],[157,130,88,140],
    [174,123,115,114],[274,250,320,289],[216,247,267,279],[218,219,266,257],
    [215,237,264,273],[217,226,265,259],[211,219,246,271],[205,227,213,278]
  ];
  function extendTip(c,index,sx,sy){
    const points=swords[index];
    if(!points)return;
    const [gx,gy,tx,ty]=points,dx=tx-gx,dy=ty-gy;
    // Continue the painted steel with an overlapping strip, keeping its width,
    // point, grip, character and foot registration at the original scale.
    const angle=Math.atan2(dy,dx);
    c.save();c.translate(tx-192+dx*extension,ty-280+dy*extension);c.rotate(angle);
    c.beginPath();c.rect(-24,-8,27,16);c.clip();c.rotate(-angle);
    c.drawImage(atlas,sx+tx-32,sy+ty-32,64,64,-32,-32,64,64);
    c.restore();
  }
  function blade(form,time){
    const [a,b,k]=between(form.blade,time),lift=pose(form,time).lift;
    const gx=mix(a[1],b[1],k),gy=mix(a[2],b[2],k)-lift;
    const tx=mix(a[3],b[3],k),ty=mix(a[4],b[4],k)-lift;
    return [gx,gy,tx+(tx-gx)*extension,ty+(ty-gy)*extension];
  }
  function drawCel(c,image,index,x,y,scale,face){
    if(!image.naturalWidth)return false;
    c.save();c.translate(x,y);c.scale(face*scale,scale);c.imageSmoothingEnabled=false;
    const sx=index%columns*cell,sy=Math.floor(index/columns)*cell;
    c.drawImage(...DongfuAttire.cloth(image,sx,sy,cell,cell,null,index),cell,cell,-192,-280,cell,cell);
    if(swords[index]){
      const [gx,gy,tx,ty]=swords[index];
      if(!DongfuAttire.sword(c,gx-192,gy-280,tx-192+(tx-gx)*extension,ty-280+(ty-gy)*extension,false))
        extendTip(c,index,sx,sy);
    }
    c.restore();return true;
  }
  function actorPose(action,time,h){
    const p=pose(forms[action.stage],time),s=h/220;
    return {cel:p.cel,x:action.face*p.x*s,lift:p.lift*s};
  }
  // Each stroke was painted independently. Keep the real transparent gutters
  // and align all three phases of a stroke to its point of contact.
  const brush=new Image(),landing=new Image();
  brush.src=new URL('brush.webp',base).href;
  landing.src=new URL('landing.webp',base).href;
  const strokes=[
    [4,135,285,166,144,86],[335,100,541,229,274,120],[884,144,365,148,179,77],
    [88,547,242,224,122,114],[439,407,366,394,183,197],[943,404,267,379,133,195],
    [76,905,222,192,108,112],[367,817,481,364,239,201],[899,885,302,253,147,125]
  ];
  const strikeFrames=new Map();
  function sparkFrame(sheet,sx,sy,w,h,steps){
    if(!sheet.naturalWidth)return sheet;
    const key=[steps,sx,sy,w,h].join('/');
    if(strikeFrames.has(key))return strikeFrames.get(key);
    const sprite=document.createElement('canvas');
    sprite.width=Math.max(1,Math.round(w*steps/Math.max(w,h)));
    sprite.height=Math.max(1,Math.round(h*steps/Math.max(w,h)));
    const pen=sprite.getContext('2d',{willReadFrequently:true});
    pen.drawImage(sheet,sx,sy,w,h,0,0,sprite.width,sprite.height);
    const mask=pen.getImageData(0,0,sprite.width,sprite.height),data=mask.data;
    for(let i=0;i<data.length;i+=4){
      const a=data[i+3];
      const rgb=a<90?[53,164,181]:a<160?[81,224,209]:a<213?[179,255,231]:[255,251,204];
      data.set(rgb,i);data[i+3]=a<41?0:a<90?170:255;
    }
    pen.putImageData(mask,0,0);strikeFrames.set(key,sprite);return sprite;
  }

  function stroke(c,index,x,y,size,angle,alpha){
    const [sx,sy,w,h,ox,oy]=strokes[index],s=size/Math.max(w,h);
    c.save();c.translate(x,y);c.rotate(angle);c.globalAlpha*=alpha;
    c.imageSmoothingEnabled=false;
    c.drawImage(sparkFrame(brush,sx,sy,w,h,38),-ox*s,-oy*s,w*s,h*s);
    c.restore();
  }
  // Coordinates in the same scale as the hero. Trailing cels move away
  // from the edge after contact, never over the face or the grip.
  function swingInk(c,stage,f,time){
    if(!brush.naturalWidth||reduced.matches)return;
    const duration=f.finisher?f.land-f.wind:f.cut+52;
    const t=(time-f.wind)/duration;
    if(t<0||t>=1)return;
    const frame=t<.19?0:t<.59?1:2;
    const fade=Math.min(1,(1-t)*2.6);
    if(stage===0){
      // The broad first sweep goes under the steel, then follows the low guard.
      stroke(c,frame,[68,109,134][frame],[-65,-84,-65][frame],
        [103,185,136][frame],[-.23,-.11,.28][frame],.96*fade);
    }else if(stage===1){
      // Return along the waist in the opposite direction to the first cut.
      c.scale(-1,1);
      stroke(c,frame,[-130,-112,-73][frame],[-94,-61,-49][frame],
        [101,196,124][frame],[.19,.09,-.27][frame],.94*fade);
    }else if(stage===2){
      stroke(c,frame,[76,151,183][frame],-80,[63,117,85][frame],0,.86*fade);
    }else{
      const up=f.launch,drop=f.finisher||f.bounce;
      const offset=frame===0?38:frame===1?0:-10;
      const y=drop?-209+t*152:up?-122+offset:-114-offset;
      if(!up)c.scale(1,-1);
      stroke(c,3+frame,drop?139:112,up?y:-y,frame===0?93:drop?221:176,-.17,.9*fade);
    }
  }
  function draw(c,x,y,h,action,time){
    const p=actorPose(action,time,h),f=forms[action.stage];
    c.save();c.translate(x,y);c.scale(action.face*h/220,h/220);
    swingInk(c,[0,1,2,3,4,0,3,4,3,2][action.stage],f,time);
    c.restore();
    if(!f.bounce||time<=127)return drawCel(c,atlas,p.cel,x+p.x,y-p.lift,h/220,action.face);
    // Turn the airborne follow-through down over the leading foot, then recover.
    const turn=Math.min(1,(time-127)/31,(f.end-time)/74);
    c.save();c.translate(x+p.x,y-p.lift);c.rotate(.86*Math.max(0,turn)*action.face);
    const drawn=drawCel(c,atlas,p.cel,0,0,h/220,action.face);
    c.restore();return drawn;
  }
  function drawImpact(c,hit,age){
    if(!brush.naturalWidth||age<0||age>=190)return;
    const frame=reduced.matches?0:age<33?0:age<91?1:2;
    const size=(hit.lethal||hit.stage===4?1.23:1)*[18,36,39][frame];
    stroke(c,6+frame,hit.x,hit.y,size,hit.face*(hit.stage%2?.28:-.16),Math.min(1,(190-age)/100));
  }
  function drawEvade(c,x,y,evade,px,py,t){
    c.save();c.translate(x,y);c.globalAlpha=.8*Math.sin(Math.PI*t);
    for(let i=0;i<3;i++){
      const v=-8-i*10,d=(evade.x-px)*(1-i*.18);
      c.fillStyle=i===1?'#fff3c9':'#80c7bf';
      for(let j=0;j<20;j++){let q=j/20;c.fillRect(Math.round(d*q),Math.round(v-3+q*(3+evade.y-py)-Math.sin(q*Math.PI)*2),Math.ceil(Math.abs(d)/20)+1,j<8?2:1);}
    }
    c.restore();
  }
  // Eight authored frames. The last wisps sit higher in the source sheet.
  const waveLife=300;
  function landingPoint(action,x,h){
    const f=forms[action.stage],p=pose(f,f.land);
    const [gx,,tx]=swords[p.cel];
    return x+action.face*(p.x+tx-192+(tx-gx)*extension)*h/220;
  }
  function drawWave(c,w,now){
    const age=now-w.at;
    if(age<0||age>=waveLife||w.radius<=0||!landing.naturalWidth)return;
    const frame=reduced.matches?3:[21,51,89,126,169,210,256,300].findIndex(end=>age<end);
    const row=frame>>1,width=w.radius*2.12,s=width/768;
    const floor=[230,233,231,213][row];
    // First flash at the actual blade tip, then open out over the damage area.
    const point=(w.impactX-w.x)*Math.max(0,1-age/95);
    c.save();c.translate(w.x+point,w.y);c.imageSmoothingEnabled=true;
    c.globalAlpha*=Math.min(1,(waveLife-age)/100)*(reduced.matches?.6:1);
    c.imageSmoothingEnabled=false;c.drawImage(sparkFrame(landing,(frame%2)*768,row*256,768,256,80),-width/2,-floor*s,width,256*s);
    c.restore();
  }
  function sweep(action,from,to,h,origin){
    const f=forms[action.stage],start=Math.max(from,f.wind),end=Math.min(to,f.wind+f.cut);
    const prior=action.origin||origin,segments=[];
    if(end<start)return segments;
    const steps=Math.max(1,Math.ceil((end-start)/5)),s=h/220;
    for(let i=0;i<=steps;i++){
      const t=mix(start,end,i/steps),p=to>from?(t-from)/(to-from):1;
      const x=mix(prior.x,origin.x,p),y=mix(prior.y,origin.y,p);
      const [gx,gy,tx,ty]=blade(f,t);
      segments.push([x+gx*s*action.face,y+gy*s,x+tx*s*action.face,y+ty*s]);
    }
    return segments;
  }
  function contact(segments,box){
    for(const [gx,gy,tx,ty] of segments){
      for(let j=16;j>=0;j--){
        const x=mix(gx,tx,j/16),y=mix(gy,ty,j/16);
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
    if(forms[reaction.stage]?.launch){
      const k=Math.min(1,t/575);
      return 4*k*(1-k)*28;
    }
    if(reaction.stage===4)return reaction.height*Math.max(0,1-t/90);
    return 0;
  }
  return {forms,select,sweep,draw,actorPose,contact,lift,drawEvade,drawWave,landingPoint,waveLife,drawImpact};
})();
