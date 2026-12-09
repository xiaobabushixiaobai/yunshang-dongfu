(() => {
  'use strict';
  const durationFor=type=>Math.round((GameRules.get('cast.'+type)??720)*(type==='seed'?1:GameRules.get('cast.timeScale')));
  const release=.30,recovery=.65;
  const phase=t=>t<release?'windup':t<recovery?'release':'recovery';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=t=>Math.max(0,Math.min(1,t));
  const ease=t=>t*t*(3-2*t);
  const paths=new Map();
  function brush(d){
    if(!paths.has(d))paths.set(d,new Path2D(d));
    return paths.get(d);
  }
  function wash(c,d,fill,ink,width=.9){
    const path=brush(d);c.fillStyle=fill;c.fill(path);
    if(ink){c.strokeStyle=ink;c.lineWidth=width;c.stroke(path);}
  }
  function thread(c,d,color,width=1){
    c.strokeStyle=color;c.lineWidth=width;c.stroke(brush(d));
  }
  const jade='#8ebfa8',gold='#c99b53';
  // The anchor is the painted cutting edge, hammer face, or bottle mouth in its atlas cell.
  const tools={wood:[0,.23,.89],ore:[1,.52,.86],herb:[2,.22,.94],water:[3,.18,.62]};
  const implementsArt=new Image();implementsArt.src='pixel/casts/ritual-tools.webp';
  const tilledSoil=new Image();tilledSoil.src='pixel/garden-pot-side-tilled.webp';
  function implement(c,type,size){
    if(!implementsArt.naturalWidth)return;
    const [column,u,v]=tools[type],cell=implementsArt.naturalWidth/4;
    c.drawImage(implementsArt,column*cell,0,cell,cell,-size*u,-size*v,size,size);
  }
  const ramp=(t,start,end)=>ease(clamp((t-start)/(end-start)));
  const accent={ore:'#d4a24d',wood:'#799762',herb:'#c08783',sky:'#699eae',land:'#c88753',till:'#ac8457',water:'#739ea5'};
  const leaf='M0 0 Q-3 -4 -9 -3 Q-7 1 0 0Z',petal='M0 0 Q-5 -1 -4 -5 Q-1 -7 1 -5 Q3 -2 0 0Z';
  function sword(c,t=0){
    c.save();c.lineJoin='round';c.lineCap='round';
    wash(c,'M-6 0 Q-19 -7 -34 -1 Q-27 -2 -20 0 Q-31 -1 -38 4 Q-23 1 -12 3Z','#c1ddcc');
    thread(c,'M-14 1 Q-24 4 -33 2','#799e98',.8);
    wash(c,'M0 0 Q-8 -4 -20 -3 L-23 0 L-20 2.6 Q-10 2.4 0 0Z','#b4d9d4','#446c71');
    wash(c,'M0 0 L-20 1.8 L-20 0Z','#76a69c');
    thread(c,'M-20 -1 Q-13 -2 -4 -.5','#fff3cd',.85);
    wash(c,'M-24 0 Q-26 -6 -22 -5 Q-21 -2 -19 -2 L-20 0 L-19 2 Q-22 2 -22 5 Q-26 4 -24 0Z','#ddbd79','#987348',.7);
    line(c,-24,0,-29,0,'#7d7960',2.1);
    const flutter=reduce.matches?0:Math.sin(t*2*Math.PI)*1.8;
    c.translate(-29,0);c.rotate(flutter*.11);
    wash(c,'M0 0 Q-3 -1 -5 1 Q-7 3 -10 2 Q-6 6 -3 3Z','#7ca69f');c.restore();
  }
  function harvestTool(c,cast,p){
    const strike=ramp(p,.33,recovery),lift=ramp(p,.08,.34),recoil=ramp(p,recovery,.92);
    const size=51+Math.min(4,Math.max(0,(cast.rank||1)-1))*2,face=cast.face||1;
    let x,y,angle;
    switch(cast.type){
      case 'ore': x=-3*(1-strike);y=-(12+17*lift)*(1-strike)-5*recoil;angle=-.28*(1-strike)+.09*recoil;break;
      case 'wood': x=-23*(1-strike)+4*recoil;y=-9*(1-strike)-14*Math.sin(Math.PI*strike);angle=-.95+1.26*strike-.12*recoil;break;
      default: x=-19*(1-strike)+5*recoil;y=-5*Math.sin(Math.PI*strike)-4*recoil;angle=-.75+1.03*strike;
    }
    if(reduce.matches){x*=.3;y*=.3;angle*=.35;}
    const k=cast.plotWidth?cast.plotWidth/40:(cast.fxScale||1)*.85;
    c.save();c.translate(cast.hitX,cast.hitY);c.scale(k*face,k);
    c.globalAlpha*=ramp(p,.07,.22)*(1-ramp(p,.68,.91));c.lineCap='round';
    if(!reduce.matches&&strike>.05&&strike<.98){
      c.save();c.globalAlpha*=Math.sin(Math.PI*strike)*.85;
      if(cast.type==='ore'){
        line(c,x-7,y-13,x-6,y-24,'#d8aa5c',1.25);line(c,x+6,y-14,x+7,y-22,'#f6dda1',1);
      }else{
        c.beginPath();c.moveTo(x-13,y-6);c.quadraticCurveTo(x-8,y-1,x,y);c.strokeStyle=cast.type==='wood'?'#8ca968':'#ce927b';c.lineWidth=1.8;c.stroke();
      }
      c.restore();
    }
    c.translate(x,y);c.rotate(angle);c.scale(-1,1);implement(c,cast.type,size);c.restore();
  }
  function earthSurge(c,plot,p,face){
    const scale=plot.w/40;
    c.save();c.translate(plot.x,plot.y);c.scale(scale*face,scale);
    c.globalAlpha*=ramp(p,.10,.28)*(1-ramp(p,.72,.96));c.lineCap='round';c.lineJoin='round';
    for(let i=0;i<5;i++){
      const t=clamp((p-.14-i*.047)/.49),pulse=Math.sin(Math.PI*t);
      const mound=pulse*(reduce.matches?2.1:3.8+i%3*.9),x=(i-2)*7.2;
      if(mound<.02)continue;
      c.beginPath();c.moveTo(x-6,.8);c.quadraticCurveTo(x-4,-mound*.2,x-3.5,-mound*.68);
      c.quadraticCurveTo(x-2.5,-mound*.96,x-.5,-mound*.91);c.quadraticCurveTo(x+1.1,-mound*1.15,x+2.9,-mound*.72);
      c.quadraticCurveTo(x+4.7,-mound*.61,x+6,.9);c.closePath();c.fillStyle=i%2?'#b28b63':'#b5946d';c.fill();
      if(tilledSoil.naturalWidth){
        c.save();c.clip();c.drawImage(tilledSoil,155+i*77,12,64,19,x-6,-mound*1.12,12,mound*1.12+1);c.restore();
      }
      c.lineWidth=.38;c.strokeStyle='#805f44';c.stroke();
      line(c,x-3,-mound*.72,x-.7,-mound*.87,'#e7bf80',.45);
      if(!reduce.matches&&t>.17&&t<.93){
        const a=(t-.17)/.76;c.save();c.translate(x+(i%2?3:-3)*a,-mound-1-5*Math.sin(a*Math.PI));c.rotate(a+i);
        wash(c,'M-1.4 0 L-.3 -1.1 L1.3 -.5 L.8 .8Z','#d9b37c','#987a58',.36);c.restore();
      }
    }
    c.restore();
  }
  function pour(c,cast,p){
    const beds=cast.plots?.length?cast.plots:[{x:cast.hitX,y:cast.hitY,w:40*(cast.fxScale||1)}];
    const bed=beds.reduce((best,b)=>Math.abs(b.x-cast.hitX)<Math.abs(best.x-cast.hitX)?b:best);
    const k=bed.w/40,face=cast.face||1,tipX=bed.x+2*k*face,tipY=bed.y-21*k;
    const tilt=ramp(p,.16,.40)*(1-ramp(p,.66,.86));
    c.save();c.lineCap='round';
    for(const b of beds){
      const drops=reduce.matches?2:5;
      for(let i=0;i<drops;i++){
        const t=(p-.33-i*.065)/.27;if(t<=0||t>=1)continue;
        const dx=(i%3-1)*b.w*.12,px=tipX+(b.x+dx-tipX)*t-3*k*face*Math.sin(Math.PI*t),py=tipY+(b.y-tipY)*t*t;
        c.save();c.translate(px,py);c.scale(k,k);c.globalAlpha*=Math.min(1,t*9,(1-t)*8);
        wash(c,'M0 -2.3 Q1.8 -.4 1.3 .9 Q.3 2.7 -1.1 1.3 Q-2.1 .3 0 -2.3Z','#8fcbd0','#598e9a',.55);
        line(c,-.45,.2,-.3,.7,'#f1ffff',.65);c.restore();
      }
    }
    c.translate(tipX,tipY);c.scale(face*k,k);c.rotate((1-tilt)*(reduce.matches?.13:.48));
    c.globalAlpha*=ramp(p,.09,.27)*(1-ramp(p,.68,.90));implement(c,'water',32);c.restore();
  }
  function line(c,x,y,ex,ey,color,width){
    c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.moveTo(x,y);c.lineTo(ex,ey);c.stroke();
  }
  function label(c,name,x,y,t){
    if(t<.14)return;
    const {width,height}=c.canvas.getBoundingClientRect();
    if(!width||!height)return;
    // Project the head anchor through the camera, then draw in screen pixels.
    const anchor=c.getTransform().transformPoint({x,y});
    const f=clamp((t-.14)/.12);
    c.save();c.setTransform(c.canvas.width/width,0,0,c.canvas.height/height,anchor.x,anchor.y);
    c.textAlign='center';c.textBaseline='bottom';c.lineJoin='round';
    c.font='600 14px "Microsoft YaHei UI",sans-serif';
    c.globalAlpha=f*Math.min(1,(1-t)*7);c.lineWidth=2;c.strokeStyle='#413c35';c.fillStyle='#fff1c9';
    const lift=reduce.matches?0:ease(f)*2+t;
    c.strokeText(name,0,-lift);c.fillText(name,0,-lift);c.restore();
  }
  function actor(c,im,x,y,h,face,t,feetProgress){
    if(DongfuHeroSequence.drawCast(c,x,y,h,face,t,feetProgress))return true;
    if(!im?.naturalWidth)return false;
    const cell=phase(t)==='release'?2:1;
    const size=h*256/224;
    c.save();c.translate(x,y);c.scale(face,1);c.imageSmoothingEnabled=true;
    c.drawImage(im,cell*256,0,256,256,-size/2,-size*252/256,size,size);c.restore();return true;
  }
  function hand(p,type,face){return {x:p.x+p.w/2+face*14,y:p.y+p.h-28};}
  function windup(c,type,x,y,face,t){
    if(!accent[type]||t<=0||t>=1)return;
    c.save();c.translate(x,y);c.scale(face||1,1);c.lineCap='round';
    c.globalAlpha*=Math.min(1,t*4,(1-t)*6)*.86;
    if(!reduce.matches)c.rotate((1-ease(t))*.6);
    const r=4+3*ease(t);
    c.strokeStyle=accent[type];c.lineWidth=1.2;c.beginPath();
    c.arc(0,0,r,-2.8,-2.8+4.9*ease(t));c.stroke();
    wash(c,'M0 -4 L1 -1 L4 0 L1 1 L0 4 L-1 1 L-4 0 L-1 -1Z','#fae7ae','#a68456',.6);
    c.restore();
  }
  function flight(c,cast,progress){
    if(cast.type==='till'||Object.hasOwn(tools,cast.type)){
      if(progress<release)windup(c,cast.type,cast.x,cast.y,cast.face,progress/release);
      if(progress<.07||progress>=.96)return;
      if(cast.type==='till'){
        const plots=cast.plots?.length?cast.plots:[{x:cast.hitX,y:cast.hitY,w:40*(cast.fxScale||1)}];
        for(const plot of plots)earthSurge(c,plot,progress,cast.face||1);
      }else if(cast.type==='water')pour(c,cast,progress);
      else harvestTool(c,cast,progress);
      return;
    }
    if(progress<release){windup(c,cast.type,cast.x,cast.y,cast.face,progress/release);return;}
    if(phase(progress)!=='release')return;
    const t=clamp((progress-release)/(recovery-release));
    if(cast.plots){
      for(const p of cast.plots)flight(c,{...cast,plots:null,hitX:p.x,hitY:p.y,plotWidth:p.w},progress);
      return;
    }
    const x=cast.hitX,y=cast.hitY;
    c.save();c.lineCap='round';c.lineJoin='round';c.globalAlpha*=Math.min(1,.2+t*9);
    if(cast.type==='seed'){
      for(let i=0;i<3;i++){const q=clamp(t*1.2-i*.09);c.fillStyle='#c5a05e';c.beginPath();c.ellipse(cast.x+(x-cast.x)*q+i*3,cast.y+(y-cast.y)*q-16*Math.sin(q*Math.PI),2.3,1.5,q,0,2*Math.PI);c.fill();}
      c.restore();return;
    }
    if(cast.type==='sky'||cast.type==='land'){
      const f=ease(t),px=cast.x+(x-cast.x)*f,py=cast.y+(y-cast.y)*f;
      c.translate(px,py);c.rotate(Math.atan2(y-cast.y,x-cast.x));
      sword(c,t);c.restore();return;
    }
    c.restore();
  }
  function impact(c,h,age){
    if(!Number.isFinite(h.x)||!Number.isFinite(h.y)||age<0||age>=1)return;
    if(h.plots){
      for(const p of h.plots)impact(c,{...h,plots:null,x:p.x,y:p.y,plotWidth:p.w},age);
      return;
    }
    const spread=(reduce.matches?.4:1)*ease(age);
    c.save();c.translate(h.x,h.y);const scale=h.plotWidth?h.plotWidth/40:(h.fxScale||1)*.8;c.scale(scale*(h.face||1),scale);
    c.lineCap='round';c.lineJoin='round';c.globalAlpha*=(1-age);
    if(h.type==='water'){
      for(const dx of [-9,6]){
        const r=2+12*spread;c.beginPath();c.ellipse(dx,1,r,r*.24,0,.15,5.6);
        c.strokeStyle='#628f9a';c.lineWidth=1.25;c.stroke();
      }
    }else if(h.type==='ore'){
      c.scale(.6+.5*spread,.6+.5*spread);
      thread(c,'M0 -1 L-4 2 L-9 0 L-14 4 M1 -1 L5 1 L9 -2 L15 0 M1 1 L2 5 L6 7','#806f58',1.9);
      thread(c,'M0 -1 L-4 1 L-9 -1 M2 -1 L5 0 L9 -3','#a5d5d5',1);
    }else if(h.type==='till'){
      thread(c,'M-19 2 Q-12 -2 -5 0 M-5 3 Q3 -2 11 -1 M6 4 Q12 1 18 1','#ac8156',1.6);
    }else if(h.type==='wood'){
      thread(c,'M-11 4 Q-3 2 5 -4 M-5 5 Q0 4 5 0','#eed4a0',1.4);
    }else if(h.type==='land'||h.type==='sky'){
      wash(c,'M-9 6 L-2 0 L-5 -6 L1 -2 L8 -7 L4 -1 L12 -1 L3 2 L3 6 L0 3Z','#f4d89b','#bf9765',.85);
    }
    if(accent[h.type]){
      const count=reduce.matches?2:5;
      for(let i=0;i<count;i++){
        const a=-2.85+2.62*i/(count-1),r=3+spread*(11+i%3*3);
        c.save();c.translate(r*Math.cos(a),r*Math.sin(a)+age*age*5);c.rotate(a+age*.85);
        const size=.48+i%2*.15;c.scale(size,size);
        if(h.type==='wood')wash(c,leaf,i%2?jade:'#adba75','#708660');
        else if(h.type==='herb')wash(c,petal,i%2?'#dcafa1':'#e9cbba','#aa827c');
        else if(h.type==='till'||h.type==='ore')wash(c,'M-3 -1 L1 -4 L5 -1 L2 2 L-2 3Z',h.type==='ore'?'#a8b3a3':'#c69b6c','#917b5e');
        else wash(c,'M-4 0 Q0 -2 4 0 Q0 2 -4 0Z',h.type==='water'?'#80adb8':'#dfbf83');
        c.restore();
      }
    }else{
      c.strokeStyle=gold;c.beginPath();c.ellipse(0,0,2+9*spread,1.5+3*spread,0,0,2*Math.PI);c.stroke();
    }
    c.restore();
    if(h.damage){
      if(!reduce.matches&&age<.56){
        const t=age/.56,dir=h.face||1,sky=h.type==='sky',reach=h.lethal?19:14;
        c.save();c.translate(h.x,h.y);c.scale(dir,1);c.lineCap='round';c.globalAlpha=(1-t)*.9;
        for(let i=0;i<(h.lethal?7:5);i++){
          const angle=-1.34+i*.41,tip=5+reach*(1-(1-t)**2),base=tip-(1-t)*6;
          line(c,Math.cos(angle)*base,Math.sin(angle)*base,Math.cos(angle)*tip,Math.sin(angle)*tip,sky?'#a9e5e8':i%2?'#f6d587':'#795331',1.7);
        }
        c.restore();
      }
      c.save();c.globalAlpha=Math.min(1,(1-age)*4);c.font='bold '+(h.lethal?18:15)+'px "Microsoft YaHei UI"';
      c.textAlign='center';c.strokeStyle='#483b30';c.lineWidth=3;c.fillStyle=h.lethal?'#ffe2a0':'#fff1d5';
      const top=h.y-12-(reduce.matches?0:12*ease(age)),caption=h.lethal?'击破 −'+h.damage:'−'+h.damage;
      c.strokeText(caption,h.x,top);c.fillText(caption,h.x,top);c.restore();
    }
  }
  window.DongfuCasting={sword,windup,durationFor,phase,release,recovery,actor,hand,flight,impact,label};
})();

