(() => {
  'use strict';
  const home=window.DongfuHome, terrain=window.DongfuHomeTerrain;
  function contact(b){return home.anchor(b)||(b?{x:b.x+b.w/2,y:b.y+b.h*1424/1440}:null);}
  function plan(b,levels){
    const role=home.siteOf(b) || (b.key===home.baguaKey?'bagua':null);
    if(!role)return null;
    const stock=terrain.sites[role].rect;
    const placed=role==='bagua'?{x:terrain.sites.bagua.x-stock.w/2,y:terrain.sites.bagua.y-stock.h*1424/1440,w:stock.w,h:stock.h}:stock;
    const flat=['x','y','w','h'].every(k=>Math.abs(b[k]-placed[k])<1) && !b.flip && (b.alpha??1)===1;
    return {...b,role,flat,level:levels?.[role]??0};
  }
  function drawPlan(c,p,b,time,calm,get){
    if(!p)return;
    if(!p.flat){
      const src=p.role==='bagua'?'pixel/xianlou/home/bagua.webp?v=161':'paper111/'+p.role+'.webp';
      const im=get('home-illustration:'+p.role,src);
      if(im?.complete&&im.naturalWidth){
        c.save();c.globalAlpha*=b.alpha??1;
        c.translate(b.x+(b.flip?b.w:0),b.y);c.scale(b.flip?-1:1,1);
        c.drawImage(im,0,0,b.w,b.h);c.restore();
      }
    }

  }
  // Six independent hand-painted silhouettes. Keep the same trim for previews,
  // steps and the two planes in front of and behind the player's boots.
  const sheet=new Image(),cloudSprites=[];
  sheet.onload=()=>{
    const cells=[[40,108],[787,108],[40,405],[787,405],[40,707],[787,707]];
    for(const [x,y] of cells){
      const tile=document.createElement('canvas');
      tile.width=700;tile.height=206;
      const g=tile.getContext('2d');
      // Pull a fine warm ink edge from the painted silhouette, so the route
      // remains readable against snow and the lightest parchment sky.
      g.shadowColor='#775c46c9';g.shadowOffsetY=4;g.shadowBlur=4;
      g.drawImage(sheet,x,y,700,206,0,0,700,206);
      g.shadowColor='#425e6fb5';g.shadowOffsetY=-2;
      g.drawImage(sheet,x,y,700,206,0,0,700,206);
      cloudSprites.push(tile);
    }
  };
  sheet.src='pixel/regions/cloud-steps.webp';
  // Layers behind the cloak and just in front of the boots use the stair ink.
  function rideCloud(c,x,y,height,face,phase,amount,front){
    if(amount<=0)return;
    const cloudSprites=AutumnIsles.courtClouds;
    const wave=Math.sin(phase*Math.PI*2);
    c.save();c.translate(x,y);c.scale(face*height,height);c.imageSmoothingEnabled=false;
    c.globalAlpha*=amount;
    if(!front){
      for(let i=0;i<3;i++){
        const t=(phase+i/3)%1;
        c.save();c.globalAlpha*=.65*Math.sin(t*Math.PI);
        c.drawImage(cloudSprites[(i+1)%3],-.5-.59*t,.01+.20*t,.72-.31*t,.14-.06*t);
        c.restore();
      }
      c.drawImage(cloudSprites[1],-.64-.045*wave,-.122,1.03,.285);
    }else{
      c.drawImage(cloudSprites[2],-.33+.035*wave,-.077,.70,.212);
    }
    c.restore();
  }
  function cloudStep(c,x,y,width,variant,world=false){
    if(world||window.AutumnIsles?.courtClouds?.length){
      const im=AutumnIsles.courtClouds[variant%3],w=width*1.06,h=w*im.height/im.width;
      c.save();c.imageSmoothingEnabled=false;
      AutumnIsles.place(c,im,x-w/2,y-width*.045,w,h);c.restore();return;
    }
    if(!cloudSprites.length)return;
    const i=variant>=3?(variant===3?3:4+variant%2):variant;
    c.drawImage(cloudSprites[i],x-width*.53,y-width*.045,width*1.06,width*.315);
  }
  const cloudSteps=new WeakMap(),cloudLines=new WeakSet();
  function drawCloudSteps(c,region){
    const routes=DongfuFootpaths.routes(region);
    let steps=cloudSteps.get(routes);
    if(!steps){
      steps=[];
      const layout=DongfuFootpaths.defaults(region);
      // On the sect's painted stairs, let the clouds skirt the treads so the path stays legible.
      const painted=new Set(layout.stairs.filter(line=>
        !region.startsWith('wild')&&!layout.cloudStairs?.includes(line)).map(line=>JSON.stringify(line)));
      const landings=[];
      const altarStair=JSON.stringify(layout.altarStair);
      for(const [routeIndex,{segments,length}] of routes.stairs.entries()){
        if(!length)continue;
        const lineKey=JSON.stringify(segments[0].line),stone=painted.has(lineKey);
        if(stone&&lineKey!==altarStair)continue;
        if(!stone)cloudLines.add(segments[0].line);
        // The lower part of this route crosses the lotus courtyard before the first riser.
        const start=stone?.60:0,end=stone?.95:1;
        const span=length*(end-start);
        if(span<9)continue;
        const count=Math.max(1,Math.round(span/(stone?19:23)));
        let segmentIndex=0;
        // Centre each cloud between the lips to keep the painted ground clear.
        for(let i=0;i<count;i++){
          const distance=length*start+span*(i+.5)/count;
          while(segmentIndex+1<segments.length && segments[segmentIndex+1].start<=distance)segmentIndex++;
          const s=segments[segmentIndex],f=(distance-s.start)/s.len;
          const x=s.x+s.dx*f,y=s.y+s.dy*f;
          const tip=i===0||i===count-1;
          if(tip&&landings.some(p=>Math.hypot(p.x-x,p.y-y)<12))continue;
          if(tip)landings.push({x,y});
          const variant=(routeIndex+i)%3;
          const width=stone?22:Math.min(30+variant*2,span*.82+12);
          const edge=stone?(i%2?1:-1)*(11+5*i/count):(i%2?3:-3);
          steps.push({x:x+edge,y,variant,width,tip});
        }
      }
      cloudSteps.set(routes,steps);
    }

    const transform=c.getTransform();
    const left=-transform.e/transform.a-19,right=(c.canvas.width-transform.e)/transform.a+19;
    const top=-transform.f/transform.d-14,bottom=(c.canvas.height-transform.f)/transform.d+5;
    c.save();
    c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    const alpha=c.globalAlpha;
    const contrast=region==='wildNight'||region==='wildSnow';
    for(const {x,y,variant,width,tip} of steps){
      if(x<left||x>right||y<top||y>bottom)continue;
      if(contrast&&tip){
        c.globalAlpha=alpha*.7;
        cloudStep(c,x-width*.44,y+width*.09,width*.44,4);
        cloudStep(c,x+width*.43,y+width*.04,width*.35,5);
      }
      c.globalAlpha=alpha*(tip?.9:.98);
      cloudStep(c,x,y,width,variant+(contrast?3:0),region==='world');
    }
    c.restore();
  }
  const buildingMasks=new WeakMap();
  function buildingMask(im){
    let mask=buildingMasks.get(im);
    if(mask)return mask;
    const scale=Math.min(1,640/Math.max(im.naturalWidth,im.naturalHeight));
    const w=Math.round(im.naturalWidth*scale),h=Math.round(im.naturalHeight*scale);
    const pad=6,canvas=document.createElement('canvas');
    canvas.width=w+2*pad;canvas.height=h+2*pad;
    const g=canvas.getContext('2d');
    for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]]){
      g.drawImage(im,pad+dx,pad+dy,w,h);
    }
    g.globalCompositeOperation='source-in';
    g.fillStyle='#745946';g.fillRect(0,0,canvas.width,canvas.height);
    mask={canvas,w,h,pad};buildingMasks.set(im,mask);
    return mask;
  }
  function drawGroundedSprite(c,im,w,h,sill,flip,name,clock,charge,gathering,center){
    const masonry=/^(court\/)?(gate|home|alchemy|forge|farm|nursery|terrace|bagua)-?[0-9]$/.test(name);
    c.imageSmoothingEnabled=!masonry;
    c.imageSmoothingQuality='high';
    const m=buildingMask(im),px=m.pad*w/m.w,py=m.pad*h/m.h;
    // On the ice dwelling the bridge ends above the export's transparent
    // margin. Leave lower custom anchors alone and align its contact shadow.
    if(name==='court/home3'&&sill>.935){
      c.translate(0,h*(sill-.935));sill=.935;
    }
    const sw=w+2*px,sh=h+2*py,ground=h*sill,dir=flip?-1:1;
    if(name==='decoration-statue'){
      // The flower beds extend below the last step. Continue the same stone
      // under them to the contact line instead of leaving an open arch.
      c.translate(0,h*.009);
      for(let j=0;j<3;j++){
        const width=w*(.37+j*.066);
        c.drawImage(im,535,1014,310,29,(w-width)/2,h*(1036+j*23)/1148,width,h*30/1148);
      }
    }
    // The bottom of the last step sits in the paving, including mirrored previews.
    if(/^(?:home|gate|bagua|forge|alchemy|terrace|nursery|farm)-?\d$/.test(name))c.translate(0,1.55);
    // Project this building's roof and supports down-right onto its own footing.
    c.save();c.globalAlpha*=.12;
    c.transform(1,0,-.19*dir,-.082,.19*dir*ground,1.082*ground);
    c.drawImage(m.canvas,-px,-py,sw,sh);c.restore();
    c.save();c.globalAlpha*=clock==null?.24:.13;
    c.drawImage(m.canvas,-px+.45*dir,-py+.55,sw,sh);c.restore();
    if(center&&charge!=null){
      c.save();c.scale(w/300,w/300);
      DongfuEstateLife.chargeDisc(c,im,1,(clock||0)*.001,charge,gathering&&clock!=null,center);
      c.restore();
    }
    if(clock!=null||charge!=null||masonry)DongfuEstateLife.draw(c,im,name,w,h,clock,charge,gathering);
    else c.drawImage(im,0,0,w,h);
  }
  // The courtyard panorama uses a fixed 1920 × 1080 artboard. Only animate its
  // open sky and waterfall channels, before drawing buildings and actors.
  const flock=[[0,0,1],[-34,13,.84],[-54,-8,.68]];
  let light;
  function afternoonLight(){
    if(light)return light;
    light=document.createElement('canvas');light.width=520;light.height=280;
    const g=light.getContext('2d');
    const haze=g.createRadialGradient(90,38,0,90,38,268);
    haze.addColorStop(0,'#fff6b9a6');haze.addColorStop(.47,'#ffedb142');haze.addColorStop(1,'#ffe6a700');
    g.fillStyle=haze;g.fillRect(0,0,520,280);
    g.transform(1,0,.89,1,0,0);
    const rays=g.createLinearGradient(0,0,235,0);
    for(const [t,a] of [[0,0],[.18,.21],[.2,.02],[.23,.17],[.29,0],[.53,0],[.67,.28],[.69,.04],[.73,.18],[.86,.02],[1,0]]){
      rays.addColorStop(t,'rgba(255,244,192,'+a+')');
    }
    g.fillStyle=rays;g.fillRect(0,0,235,280);g.resetTransform();
    g.globalCompositeOperation='destination-in';
    const fade=g.createLinearGradient(0,0,0,280);
    fade.addColorStop(0,'#fff');fade.addColorStop(.46,'#fffd');fade.addColorStop(1,'#fff0');
    g.fillStyle=fade;g.fillRect(0,0,520,280);
    return light;
  }
  function courtyardAir(c,visible,clock,still){
    const t=still?0:clock*.001;
    c.save();
    if(visible(450,0,1100,560)){
      c.imageSmoothingEnabled=true;
      c.globalAlpha=.82+.12*Math.cos(t*.44);
      c.drawImage(afternoonLight(),450+9*Math.sin(t*.31),0,1040,560);
    }
    if(!still){
      const u=(t*.036+.63)%1,x=391+u*883;
      if(visible(x-80,65,115,110)){
        c.globalAlpha=.85*Math.min(1,u*9,(1-u)*9);
        for(const [dx,dy,s] of flock)DongfuSkyLife.crane(c,x+dx,124+dy+11*Math.sin(t*.52+dx*.009),1,s,t+dx*.009);
      }
    }
    c.restore();
  }
  let contactShade;
  function footShade(c,x,y){
    if(!contactShade){
      contactShade=document.createElement('canvas');contactShade.width=96;contactShade.height=24;
      const g=contactShade.getContext('2d');g.scale(1,.25);
      const pen=g.createRadialGradient(45,46,0,45,46,45);
      pen.addColorStop(0,'#34281e9c');pen.addColorStop(.52,'#51452d50');pen.addColorStop(1,'#604c3800');
      g.fillStyle=pen;g.fillRect(0,0,96,96);
    }
    c.drawImage(contactShade,x-17,y-4.5,40,10);
  }
  window.DongfuHomeDetails={contact,plan,drawPlan,drawCloudSteps,cloudStep,rideCloud,onCloud:line=>cloudLines.has(line),drawGroundedSprite,courtyardAir,footShade,clearMoved(){},
    fieldBounds(){return terrain.field;},soil(){return terrain.field;},
    draw(c,b,levels,time,calm,get){drawPlan(c,plan(b,levels),b,time,calm,get);}};
})();
