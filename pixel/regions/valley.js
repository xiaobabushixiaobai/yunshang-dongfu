// Shared horizontal terrain and parallax for wilderness, sect and home.
window.DongfuValley=(()=>{
  // Both courtyards use courts.webp. Stop at the roots, before the painted
  // display plinths (rows 990 and 986), and put that edge on the ledge.
  function courtTrees(layer=0){
    return {plum:[18,675,474,315,990,layer],pine:[525,677,492,309,986,layer]};
  }
  function terraces(){
    const walks=[],slabs=[];
    function run(left,y,...pieces){
      const start=left;
      for(const [right,kind] of pieces){
        slabs.push({left,right,y,kind});
        left=right;
      }
      walks.push([[start,y],[left,y]]);
    }
    return {walks,slabs,run};
  }
  const themes=new Map();
  function trial(dir){
    const {sky,ledges,decor,stone,trim}=themes.get(dir);
    const {walks,slabs,run}=terraces();
    const bounds={w:1920,h:1080},gate={x:760,y:923};
    run(560,923,[820,'bank'],[1130,'jade'],[1450,'rock']);
    const props=[[dir==='moon'?'portal':'gate',gate.x,gate.y,125],
      ['lamp',656,923,55],['lamp',1368,923,55],
      [dir==='grove'?'tall':'pine',590,923,190],[dir==='moon'?'pillars':'rock',1410,923,137,true]];
    return {bounds,gate,walks,stairs:[],...scenery({dir,sky,ledges,decor,stone,trim,slabs,bounds,props,backdrop(){}})};
  }
  function scenery({dir,sky,ledges,decor,depth,bounds,props,slabs,stone,trim,backdrop,drawPlatform,distant=[]}){
    if(!themes.has(dir))themes.set(dir,{sky,ledges,decor,stone,trim});
    let loading,art,retryAt=0;
    const guardian=Array.isArray(props)&&props.some(([name])=>name==='trialGate')?'guardian':null;
    // One in five existing seasonal beds. This never touches scenery or harvestables.
    let flowerIndex=0;
    for(const slab of slabs)if(!slab.site&&!['bridge','short','jade'].includes(slab.kind))
      slab.flowerBed=flowerIndex++%5===0;
    const haze={moon:'rgba(183,211,220,.18)',grove:'rgba(255,241,210,.15)',
      tianlan:'rgba(243,241,235,.13)',courtyard:'rgba(239,245,233,.14)',
      snow:'rgba(231,245,249,.18)',night:'rgba(172,191,227,.19)',lava:'rgba(255,231,217,.21)'}[dir];
    function prepare(){
      if(!loading)loading=Promise.all([sky,ledges,decor,depth,guardian,...distant].map(async key=>{
        if(!key)return null;
        const image=new Image();
        image.src='pixel/regions/'+dir+'/'+key+'.webp?v=realms70';
        await image.decode();
        return image;
      })).then(images=>{
        art=images; window.dispatchEvent(new Event('dongfu-scenery-ready'));return true;
      },()=>{loading=null;retryAt=performance.now()+3000;return false;});
      return loading;
    }
    function paint(c,view,time,season=0,buildings,paintSites){
      if(!art){
        c.fillStyle='#80abb0';c.fillRect(0,0,bounds.w,bounds.h);
        // Let the travel preview request its buildings while the terrain loads.
        if(paintSites)paintSites(c,buildings);
        if(performance.now()>=retryAt)void prepare();
        return;
      }
      const [landscape,platforms,atlas,layer,door,festival]=art,garden=DongfuSeasonGarden;
      const {x,y,w,h}=view;
      const dx=Math.max(0,bounds.w-w),dy=Math.max(0,bounds.h-h);
      const bias={courtyard:.16,tianlan:-.20,grove:.23,night:-.16,snow:.06,lava:.08}[dir]||0;
      const scale=Math.max((w+(dir==='night'?.2:.37)*dx)/landscape.width,(h+(dir==='night'?.07:.19)*dy)/landscape.height);
      const bw=scale*landscape.width,bh=scale*landscape.height;
      const pan=Math.max(0,Math.min(bw-w,(dx?x/dx:.5)*(bw-w)+bias*w));
      const bx=x-pan,by=y-(dy?y/dy:.5)*(bh-h);
      c.imageSmoothingEnabled=true;
      c.drawImage(landscape,bx,by,bw,bh);
      if(dir==='tianlan'&&time!=null){
        c.save();c.translate(bx,by);
        DongfuBambooLife.flow(c,time*.7,[[1054,91,984,690,245,310,1]],scale);
        c.restore();
      }
      if(festival)DongfuSkyLife.draw(c,view,dx,dy,festival,time);
      const alpine=dir==='snow'||dir==='lava';
      if(dir==='snow')season=3;
      if(dir==='lava')season=1;
      const seen=(l,r,t,b)=>r>=x&&l<=x+w&&b>=y&&t<=y+h;
      function prop([name,cx,base,height,flip]){
        const extent=height*(name==='rail'?1.45:1.2);
        if(!seen(cx-extent,cx+extent,base-height,base+10))return;
        if(name==='trialGate'){
          const w=height*door.width/door.height;
          const sill={grove:2,moon:4,night:10,snow:6,lava:5}[dir];
          c.drawImage(door,cx-w/2,base-height+sill,w,height);
          return;
        }
        if(name==='garden'){
          garden.plant(c,cx,base,height*.62,season,time,1);
          garden.tuft(c,cx-28,base,height*.42,season,time,season);
          return;
        }
        if(name==='plum'&&season!==0){garden.plant(c,cx,base,height,season,time,2);return;}
        const [sx,sy,sw,sh,feet,secondary]=trim[name],k=height/sh;
        const image=secondary===2?festival:secondary?layer:atlas,w=sw*k,top=(sy-feet)*k;
        c.save();c.translate(cx,base+1);if(flip)c.scale(-1,1);
        if(time!=null&&(name==='pine'||name==='tall'||name==='plum'||name==='rock'))
          garden.crown(c,image,trim[name],w,height,top,cx,base,name,time,flip);
        else if(time!=null&&dir==='tianlan')DongfuSectLife.draw(c,image,name,trim[name],k,cx,base,time);
        else c.drawImage(image,sx,sy,sw,sh,-w/2,top,w,height);
        if(name==='lamp'&&season===3){
          const [u,v,size]=dir==='moon'?[.16,.21,.24]:dir==='grove'?[0,.18,.58]:[0,.19,.65];
          garden.snowcap(c,w*u,top+v*height,w*size);
        }
        c.restore();
      }
      backdrop(c,view,dx,dy,layer,prop);
      // Just the parallax background. Keep foreground ink and ground contrast intact.
      if(haze){c.fillStyle=haze;c.fillRect(x,y,w,h);}
      const items=typeof props==='function'?props(buildings):props;
      for(const [name,cx,y] of items){
        if(!seen(cx-235,cx+235,y-135,y+5))continue;
        if(name==='portal')garden.plant(c,cx-144,y,99,season,time,2);
        if(name==='gate'&&dir==='grove')garden.plant(c,cx+164,y,91,season,time,2);
        if(name==='gate'&&dir==='tianlan')garden.plant(c,cx-186,y,106,season,time,2);
      }
      for(const item of items){
        prop(item);
        const [name,x,y]=item;
        if(!seen(x-208,x+208,y-55,y+6))continue;
        if(name==='gate'&&dir==='tianlan'){
          garden.plant(c,x+169,y,50,season,time,1);
          garden.plant(c,x-155,y,32,season,time);
        }else if(!alpine&&(name==='gate'||name==='portal')){
          for(const side of [-1,1]){
            garden.plant(c,x+side*80,y,39,season,time);
            garden.tuft(c,x+side*101,y,35,season,time,side+1);
          }
        }
      }
      for(const slab of slabs){
        const {left,right,y:base,kind}=slab;
        if(!seen(left-4,right+4,base-24,base+130))continue;
        if(drawPlatform?.(c,slab,layer,buildings))continue;
        const [sx,sy,sw,sh,lip]=stone[kind],width=right-left+7,k=width/sw;
        c.drawImage(platforms,sx,sy,sw,sh,left-3.5,base+(sy-lip)*k,width,sh*k);
      }
      if(paintSites)paintSites(c,buildings);
      if(!alpine)for(const slab of slabs)if(seen(slab.left,slab.right,slab.y-90,slab.y+18))
        garden.border(c,slab,season,time,dir);
      if(time==null)return;
      c.save();c.fillStyle='#fff4a5';
      for(let i=0;i<88;i++){
        const phase=i*17.19+time*.001;
        const px=(i*173)%bounds.w+Math.cos(phase*.73)*11;
        const py=(i*313)%bounds.h+Math.sin(phase*.41)*14;
        if(!seen(px-5,px+5,py-5,py+5))continue;
        const a=.48+.46*Math.cos(phase*1.24);
        c.globalAlpha=a*.18;c.beginPath();c.arc(px,py,4,0,2*Math.PI);c.fill();
        c.globalAlpha=a;c.beginPath();c.arc(px,py,1.35,0,2*Math.PI);c.fill();
      }
      c.restore();
    }
    return {prepare,paint};
  }
  return {terraces,courtTrees,scenery,trial};
})();
