(() => {
  'use strict';
  const durationFor=type=>Math.round((GameRules.get('cast.'+type)??720)*(type==='seed'?1:GameRules.get('cast.timeScale')));
  const release=.30,recovery=.65;
  const phase=t=>t<release?'windup':t<recovery?'release':'recovery';
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const clamp=t=>Math.max(0,Math.min(1,t));
  const ease=t=>t*t*(3-2*t);
  const tools={wood:[0,.23,.89],ore:[1,.52,.86],herb:[2,.22,.94],water:[3,.18,.62]};
  const implementsArt=new Image();implementsArt.src='pixel/casts/ritual-tools.webp';
  const flyingSwordArt=new Image();flyingSwordArt.src='pixel/casts/flying-sword.webp';
  function implement(c,type,size){
    if(!implementsArt.naturalWidth)return;
    const [column,u,v]=tools[type],cell=implementsArt.naturalWidth/4;
    c.drawImage(implementsArt,column*cell,0,cell,cell,-size*u,-size*v,size,size);
  }
  function sword(c){
    if(!flyingSwordArt.naturalWidth)return;
    const width=40,height=width*flyingSwordArt.naturalHeight/flyingSwordArt.naturalWidth;
    c.save();
    c.imageSmoothingEnabled=false;
    // The painted tip is at the middle of the sprite's right edge, on the flight path.
    c.drawImage(flyingSwordArt,-width,-height/2,width,height);
    c.restore();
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
    c.font='600 14px GameUI,"Microsoft YaHei UI",sans-serif';
    c.globalAlpha=f*Math.min(1,(1-t)*7);c.lineWidth=2;c.strokeStyle='#413c35';c.fillStyle='#fff1c9';
    const lift=reduce.matches?0:ease(f)*2+t;
    c.strokeText(name,0,-lift);c.fillText(name,0,-lift);c.restore();
  }
  function actor(c,im,x,y,h,face,t,feetProgress){
    if(DongfuHeroSequence.drawCast(c,x,y,h,face,t,feetProgress))return true;
    if(!im?.naturalWidth)return false;
    const cell=phase(t)==='release'?2:1;
    const size=h*256/224;
    c.save();c.translate(x,y);c.scale(face,1);c.imageSmoothingEnabled=false;
    c.drawImage(im,cell*256,0,256,256,-size/2,-size*252/256,size,size);c.restore();return true;
  }
  function hand(p,type,face){return {x:p.x+p.w/2+face*14,y:p.y+p.h-28};}
  // All scene coordinates stay in world units. Paint a stepped lattice at
  // those coordinates so the same skill also works in the garden overview.
  const glow={
    wood:['#397657','#74bd51','#d2ec71','#fff5c1'],herb:['#388567','#7cdf97','#ff97a2','#fff3ca'],
    ore:['#7653ad','#a687fc','#ffc664','#fff7dc'],till:['#915136','#e28c49','#ffd275','#fff4cd'],
    water:['#3967ad','#489ff7','#85eafa','#efffff'],seed:['#528552','#95c344','#ffe47b','#fff6ae'],
    sky:['#3165ac','#4dc6ef','#92ffef','#ffffe7'],land:['#b84c3b','#fa8738','#ffce52','#fff9cf'],
    nurture:['#34896f','#64e1ad','#ff9f9c','#ffefc7']
  };
  const tau=Math.PI*2;
  function dot(c,x,y,color,w=1,h=w){
    c.fillStyle=color;c.fillRect(Math.round(x-w/2+.5),Math.round(y-h/2+.5),w,h);
  }
  function blink(c,x,y,p,r=2){
    dot(c,x,y,p[1],3);dot(c,x,y,p[2],2*r+1,1);dot(c,x,y,p[2],1,2*r+3);dot(c,x,y,p[3]);
  }
  function ellipse(c,x,y,r,h,p,t=0){
    const n=Math.max(22,Math.ceil(r*6));
    for(let i=0;i<n;i++){
      const a=t+i*tau/n;if((i*4/n)%1>.78)continue;
      dot(c,x+Math.cos(a)*r,y+Math.sin(a)*h,p[i%9<3?3:1]);
    }
  }
  function windup(c,type,x,y,face,t){
    const p=glow[type]||glow.sky,progress=clamp(t),r=reduce.matches?6:15-progress*10;
    c.save();c.translate(x,y);c.scale(face||1,1);
    ellipse(c,0,0,r*.58,r,p,reduce.matches?0:t*2);
    if(!reduce.matches)for(let i=0;i<5;i++){
      const a=i*tau/5+progress*2.4;
      dot(c,r*Math.cos(a)*1.25,r*Math.sin(a),p[i%2+1],2);
    }
    blink(c,0,0,p,Math.round(1+progress*2));c.restore();
  }
  function flight(c,cast,progress){
    const {type,x,y}=cast,p=glow[type]||glow.sky,face=cast.face||1;
    if(progress<release){windup(c,type,x,y,face,progress/release);return;}
    const multi=cast.plots?.length;
    const beds=multi?cast.plots:[{x:cast.hitX,y:cast.hitY,w:40*(cast.fxScale||1)}];
    const t=clamp((progress-release)/(recovery-release)),k=cast.fxScale||1;
    c.save();c.imageSmoothingEnabled=false;
    for(const bed of beds){
      const dx=bed.x-x,dy=bed.y-y;
      if(!Number.isFinite(dx+dy))continue;
      if(type==='water'||type==='seed'){
        const count=type==='seed'?3:9;
        for(let j=0;j<count;j++){
          const q=t*1.32-j*.32/(count-1);if(q<=0||q>=1)continue;
          const z=x+(dx+(j/(count-1)-.5)*(bed.w||40)*.64)*q;
          const v=y+dy*q-(reduce.matches?0:Math.sin(q*Math.PI)*(20+j%3*3)*k);
          if(type==='water'){dot(c,z,v-2,p[1],1,4);dot(c,z,v,p[2],3);dot(c,z,v,p[3]);}
          else{dot(c,z,v,p[0],4,3);dot(c,z,v-1,p[2],3,2);}
        }
        if(type==='water'&&bed===beds[0]&&progress<.84){
          c.save();c.translate(x-4*face,y);c.scale(face,1);c.rotate(.38);implement(c,type,26*k);c.restore();
        }
      }else if(type==='till'){
        const w=bed.w||40;
        for(let j=0;j<8;j++){
          const q=t*1.8-j/9;if(q<0||q>1)continue;
          const v=bed.y-(reduce.matches?1:Math.sin(q*Math.PI)*6*k),z=bed.x+face*w*(j-3.5)/8;
          dot(c,z,v,p[0],5,3);dot(c,z,v-2,p[1],4,2);dot(c,z-1,v-3,p[2],2,1);
          if(!reduce.matches)dot(c,z+2,v-6,p[2]);
        }
      }else if(tools[type]){
        const q=ease(t),z=x+dx*q,v=y+dy*q-(reduce.matches?0:12*Math.sin(t*Math.PI));
        if(progress<.8){
          c.save();c.translate(z-face*12*k,v+4*k);c.scale(face,1);
          c.rotate(reduce.matches?0:-1.12+1.59*q);implement(c,type,31*k);c.restore();
          if(!reduce.matches)for(let j=0;j<9;j++){
            const a=q*2.5-j*.14-2.8;
            dot(c,z+face*(Math.cos(a)*20-11),v+Math.sin(a)*19,p[3-Math.floor(j/3)],j<5?2:1);
          }
        }
      }else if(t<1){
        const f=ease(t);
        if(!reduce.matches)for(let i=20;i>=0;i--){
          const back=Math.max(0,f-i*.014);
          dot(c,x+back*dx,y+back*dy,p[i>14?0:i>8?1:2],i>12?1:3);
          if(i%4===0)dot(c,x+back*dx,y+back*dy+(i%8?4:-4),p[2]);
        }
        c.save();c.translate(x+dx*f,y+dy*f);c.rotate(Math.atan2(dy,dx));sword(c);c.restore();
      }
    }
    c.restore();
  }
  function spellBurst(c,h,age){
    const p=glow[h.type]||glow.land,t=1-(1-age)**2,r=reduce.matches?5:4+t*(h.plotWidth?Math.min(18,h.plotWidth*.46):17);
    c.save();c.translate(h.x,h.y);c.scale(h.fxScale||1,h.fxScale||1);c.globalAlpha*=Math.min(1,(1-age)*3);
    const field=['till','seed','water','nurture'].includes(h.type);
    if(field)ellipse(c,0,-1,r,r*.22,p,0);
    if(age<.55)blink(c,0,field?-5:0,p,Math.round((1-t)*5)+1);
    if(!reduce.matches)for(let j=0;j<10;j++){
      const a=field?-Math.PI*(.1+j*.09):tau*j/10+.26;
      const x=Math.cos(a)*r,y=Math.sin(a)*r*(j%2?.75:1.22)+age*age*6;
      dot(c,x,y,p[1],j%2?2:3,j%2?2:1);
      if(j%3===1&&age<.62)blink(c,x,y,p,1);
      else dot(c,x-1,y-1,p[2]);
    }
    c.restore();
  }
  function nurture(c,x,y,scale,t){
    c.save();c.translate(x,y);c.scale(scale,scale);const p=glow.nurture;
    c.globalAlpha*=Math.max(0,Math.sin(Math.PI*t));ellipse(c,0,-4,39,8,p,reduce.matches?0:t);
    const up=reduce.matches?0:26*ease(clamp(t/.72));
    for(let j=0;j<6;j++){const a=tau*j/6+(reduce.matches?0:t*2);
      blink(c,Math.cos(a)*31,Math.sin(a)*9-12-up,p,1);}
    const v=-20-up;
    for(const [i,row] of ['0110110','1221221','1322221','1222221','0122210','0012100','0001000'].entries())
      for(let j=0;j<7;j++)if(row[j]!=='0')dot(c,(j-3)*2,v+i*2,p[+row[j]],2);
    c.restore();
  }

  function impact(c,h,age){
    if(!Number.isFinite(h.x)||!Number.isFinite(h.y)||age<0||age>=1)return;
    if(h.plots){
      for(const p of h.plots)impact(c,{...h,plots:null,x:p.x,y:p.y,plotWidth:p.w},age);
      return;
    }
    const sword=h.damage&&h.stage!=null;
    if(sword)DongfuSwordplay.drawImpact(c,h,age*400);
    else spellBurst(c,h,age);
    if(h.damage)damageNumber(c,h,age,sword);
  }
  function damageNumber(c,h,age,sword){
      c.save();c.globalAlpha=Math.min(1,(1-age)*4);c.font='bold 11px GameUI,"Microsoft YaHei UI"';
      c.textAlign='center';c.strokeStyle='#483b30';c.lineWidth=2;c.fillStyle=h.lethal?'#ffe2a0':'#fff1d5';
      const top=h.y-10-(reduce.matches?0:10*ease(age)),caption='−'+h.damage;
      c.strokeText(caption,h.x,top);c.fillText(caption,h.x,top);c.restore();
  }
  window.DongfuCasting={nurture,sword,windup,durationFor,phase,release,recovery,actor,hand,flight,impact,label};
})();

