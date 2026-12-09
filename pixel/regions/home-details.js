(() => {
  'use strict';
  const sizes={"home-2":[616,349],"home-3":[694,388],"alchemy-0":[546,337],"alchemy-1":[563,434],"alchemy-2":[561,402],"alchemy-3":[677,538],"forge-0":[542,354],"forge-1":[539,390],"forge-2":[559,492],"forge-3":[661,544],"gate":[950,652],"bagua":[488,550],"terrace":[1250,546],"farm":[1500,531],"home-4":[1130,440],"home-1":[580,471],"farm-wheel":[474,480],"farm-axle":[300,261],"farm-preview":[460,163]};
  // Width and height limits in world units on the authored terraces.
  // Each doorway is measured on the trimmed illustration, including its steps.
  const limits={
    gate:[248,162],farm:[432,158],terrace:[349,143],bagua:[134,145],
    'home-1':[162,120],'home-2':[224,136],'home-3':[266,156],'home-4':[407,191],
    'alchemy-0':[190,101],'alchemy-1':[164,124],'alchemy-2':[222,150],'alchemy-3':[244,162],
    'forge-0':[190,101],'forge-1':[164,124],'forge-2':[221,149],'forge-3':[244,163]
  };
  // Align to level gaps between stair mouths in the original 1920-unit map.
  const center={gate:980,farm:188,home:977,alchemy:744,forge:1222,terrace:984,bagua:1548};
  const door={farm:.23};
  function roleOf(b){return b?.key===DongfuHome.baguaKey?'bagua':DongfuHome.siteOf(b);}
  function contact(b){
    const role=roleOf(b);
    if(!role)return null;
    const site=DongfuHomeTerrain.sites[role], stock=site?.rect||{x:1464,y:535.4,w:224,h:126};
    const u=(center[role]-stock.x)/stock.w;
    return {x:b.x+b.w*(b.flip?1-u:u), y:site?DongfuHome.anchor(b).y:b.y+b.h*1424/1440};
  }
  function plan(b,levels){
    const role=roleOf(b);
    if(!role)return null;
    const tiered=['home','alchemy','forge'].includes(role),key=tiered?role+'-'+levels[role]:role;
    const [sw,sh]=sizes[key], [mw,mh]=limits[key];
    const stock=DongfuHomeTerrain.sites[role]?.rect||{w:224,h:126};
    const scale=Math.min(b.w/stock.w,b.h/stock.h)*Math.min(mw/sw,mh/sh);
    const w=sw*scale,h=sh*scale,a=contact(b);
    const u=door[role]??.5;
    const sill=role==='terrace'?.842:role==='bagua'?.956:.978;
    return {role,key,x:a.x-(b.flip?1-u:u)*w,y:a.y-h*sill,w,h};
  }
  function soil(p,flip){
    const x=.375,w=.237;
    return {x:p.x+(flip?1-x-w:x)*p.w,y:p.y+.725*p.h,w:w*p.w,h:.098*p.h};
  }
  function fieldBounds(b){return soil(plan(b,{}),b.flip);}
  function wheel(c,p,time,calm,image){
    const rim=image('farm-wheel'),stand=image('farm-axle');
    if(!rim.complete||!rim.naturalWidth||!stand.complete||!stand.naturalWidth)return;
    const x=.784*p.w,y=.535*p.h,r=.108*p.w;
    c.save();c.translate(x,y);c.rotate(calm?0:time*Math.PI*2/16500);
    c.drawImage(rim,-r,-r,2*r,2*r);c.restore();
    c.drawImage(stand,x-.040*p.w,y-.047*p.h,.080*p.w,.417*p.h);
    if(!calm){
      c.strokeStyle='#e2fffa';c.lineWidth=Math.max(.35,p.w*.002);c.lineCap='round';
      for(let i=0;i<3;i++){
        const f=(time/1400+i/3)%1;
        c.save();c.globalAlpha*=.54*Math.sin(f*Math.PI);c.beginPath();
        c.moveTo(p.w*(.688-.018*f),p.h*(.31+.48*f));
        c.lineTo(p.w*(.688-.018*f-.001),p.h*(.31+.48*f+.024));
        c.stroke();c.restore();
      }
    }
  }
  const fires={'alchemy-1':[.50,.82],'alchemy-2':[.50,.82],'alchemy-3':[.50,.82],
    'forge-1':[.45,.76],'forge-2':[.51,.78],'forge-3':[.49,.77]};
  function drawPlan(c,p,b,time,calm,getImage){
    if(!p||b.alpha===0||p.w<=0||p.h<=0)return;
    const image=name=>getImage('xianlou:home:'+name,'pixel/xianlou/home/'+name+'.webp?v=161');
    const im=image(p.key);
    if(!im.complete||!im.naturalWidth)return;
    c.save();c.translate(p.x+(b.flip?p.w:0),p.y);
    if(b.flip)c.scale(-1,1);
    c.globalAlpha*=b.alpha??1;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';
    c.drawImage(im,0,0,p.w,p.h);
    if(p.role==='farm')wheel(c,p,time,calm,image);
    const pos=fires[p.key];
    if(!calm&&pos){
      const x=pos[0]*p.w,y=pos[1]*p.h,r=.017*p.w;
      const warm=c.createRadialGradient(x,y,0,x,y,r);
      warm.addColorStop(0,'rgba(255,226,127,.48)');warm.addColorStop(1,'rgba(255,179,86,0)');
      c.globalAlpha*=.50+.24*Math.sin(time*.004);
      c.fillStyle=warm;c.fillRect(x-r,y-r,r*2,r*2);
    }
    c.restore();
  }
  function draw(c,b,levels,time,calm,getImage){drawPlan(c,plan(b,levels),b,time,calm,getImage);}
  window.DongfuHomeDetails={draw,plan,fieldBounds,drawPlan,soil,contact};
})();

(() => {
  const illustratedHouse=window.DongfuHomeDetails;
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
  // Paint small, reusable ink-and-wash clouds at sprite resolution.
  const cloudSprites=Array.from({length:3},(_,i)=>{
    const sprite=document.createElement('canvas');sprite.width=192;sprite.height=72;
    const g=sprite.getContext('2d');g.scale(2,2);
    if(i===1){g.translate(96,0);g.scale(-1,1);}
    const peak=i===2?3:0;
    g.beginPath();g.moveTo(3,23);
    g.bezierCurveTo(11,23,12,15,23,17);g.bezierCurveTo(26,9,35,7,41,10);
    g.bezierCurveTo(44,1+peak,61,1+peak,67,10);g.bezierCurveTo(74,9,80,13,81,17);
    g.bezierCurveTo(87,16,91,19,94,18);g.bezierCurveTo(92,25,84,28,74,26);
    g.bezierCurveTo(68,31,59,29,53,29);g.bezierCurveTo(43,35,33,31,30,28);
    g.bezierCurveTo(19,30,9,27,3,23);g.closePath();
    const ink=g.createLinearGradient(0,4,0,32);
    ink.addColorStop(0,'#fffbed');ink.addColorStop(.57,'#fcf3df');ink.addColorStop(.82,'#e1e6e5');ink.addColorStop(1,'#b7cdd3');
    g.fillStyle=ink;g.fill();g.lineWidth=.95;g.strokeStyle='#9caaa9';g.stroke();
    g.lineCap='round';g.strokeStyle='#dcc7a6';g.lineWidth=.85;
    g.beginPath();g.moveTo(11,23);g.bezierCurveTo(23,25,24,19,32,19);g.bezierCurveTo(42,19,44,12,38,12);
    g.moveTo(54,24);g.bezierCurveTo(64,26,65,18,73,19);g.bezierCurveTo(79,20,81,23,89,21);g.stroke();
    return sprite;
  });
  const cloudSteps=new WeakMap();
  function drawCloudSteps(c,region){
    const routes=DongfuFootpaths.routes(region);
    let steps=cloudSteps.get(routes);
    if(!steps){
      steps=[];
      const layout=DongfuFootpaths.defaults(region);
      // On the sect's painted stairs, let the clouds skirt the treads so the path stays legible.
      const painted=new Set(layout.stairs.filter(line=>!region.startsWith('wild')&&!layout.cloudStairs.includes(line)).map(line=>JSON.stringify(line)));
      const altarStair=JSON.stringify(layout.altarStair);
      for(const [routeIndex,{segments,length}] of routes.stairs.entries()){
        if(!length)continue;
        const lineKey=JSON.stringify(segments[0].line),stone=painted.has(lineKey);
        if(stone&&lineKey!==altarStair)continue;
        // The lower part of this route crosses the lotus courtyard before the first riser.
        const start=stone?.60:0,end=stone?.95:1;
        const count=Math.max(1,Math.round(length*(end-start)/(stone?17:19)));
        let segmentIndex=0;
        for(let i=0;i<=count;i++){
          const distance=length*(start+(end-start)*i/count);
          while(segmentIndex+1<segments.length && segments[segmentIndex+1].start<=distance)segmentIndex++;
          const s=segments[segmentIndex],f=(distance-s.start)/s.len;
          const x=s.x+s.dx*f,y=s.y+s.dy*f;
          const variant=(routeIndex+i)%3;
          const width=stone?24+variant:region.startsWith('wild')?42+variant*2:30-variant*1.4;
          const edge=stone?(i%2?1:-1)*(11+5*i/count):0;
          steps.push({x:x+edge,y,variant,width});
        }
      }
      cloudSteps.set(routes,steps);
    }

    const transform=c.getTransform();
    const left=-transform.e/transform.a-14,right=(c.canvas.width-transform.e)/transform.a+14;
    const top=-transform.f/transform.d-7,bottom=(c.canvas.height-transform.f)/transform.d+7;
    c.save();
    c.imageSmoothingEnabled=true;
    for(const {x,y,variant,width} of steps){
      if(x<left||x>right||y<top||y>bottom)continue;
      c.drawImage(cloudSprites[variant],x-width/2,y-2.7,width,width*3/8);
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
    g.fillStyle='#454746';g.fillRect(0,0,canvas.width,canvas.height);
    mask={canvas,w,h,pad};buildingMasks.set(im,mask);
    return mask;
  }
  function drawGroundedSprite(c,im,w,h,sill,flip){
    const m=buildingMask(im),px=m.pad*w/m.w,py=m.pad*h/m.h;
    const sw=w+2*px,sh=h+2*py,ground=h*sill,dir=flip?-1:1;
    // Project this building's roof and supports down-right onto its own footing.
    c.save();c.globalAlpha*=.20;
    c.transform(1,0,-.19*dir,-.082,.19*dir*ground,1.082*ground);
    c.drawImage(m.canvas,-px,-py,sw,sh);c.restore();
    c.save();c.globalAlpha*=.52;
    c.drawImage(m.canvas,-px+.45*dir,-py+.55,sw,sh);c.restore();
    c.drawImage(im,0,0,w,h);
  }
  Object.assign(illustratedHouse,{contact,plan,drawPlan,drawCloudSteps,drawGroundedSprite,clearMoved(){},
    fieldBounds(){return terrain.field;},soil(){return terrain.field;},
    draw(c,b,levels,time,calm,get){drawPlan(c,plan(b,levels),b,time,calm,get);}});
})();
