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
  // The painted walk surface stays fixed. A broad shoulder and a deeper,
  // off-centre shelf sit behind its lip. Never put rock under a suspended bridge.
  const rockFrames={grove:0,moon:1,night:2,snow:3,lava:4,tianlan:5};
  const outcrops=[
    [[.07,.30],[.26,.48],[.69,.23]],
    [[.10,.46],[.51,.35]],
    [[.04,.24],[.57,.39],[.32,.35]],
    [[.32,.33],[.07,.41],[.65,.28]],
    [[.15,.33],[.42,.48]]
  ];
  function paintCrags(c,sheet,slab,index){
    if(!sheet||index==null)return;
    const span=slab.right-slab.left,seed=Math.round(slab.left*17+slab.y*31+span)>>>0;
    const group=outcrops[seed%outcrops.length];
    // Preserve the skyline of the entry gate directly beneath the meditation dais.
    const maxWidth=slab.site==='terrace'?127:slab.site==='bagua'?145:196;
    const sx=(index%2)*768,sy=64+(index>>1)*323;
    const tuck=slab.y+Math.min(9,span*.02);
    for(let i=0;i<group.length;i++){
      const [start,portion]=group[i],w=Math.min(maxWidth,span*portion);
      const mirrored=(seed>>3)&1,flip=(seed+i)&1;
      const left=slab.left+(mirrored?1-start-portion:start)*span+(span*portion-w)/2;
      c.save();c.translate(left+(flip?w:0),tuck);if(flip)c.scale(-1,1);
      c.drawImage(sheet,sx,sy,768,278,0,0,w,w*278/768);
      c.restore();
    }
  }
  const themes=new Map();
  function trial(dir){
    const {sky,ledges,decor,stone,trim}=themes.get(dir);
    const {walks,slabs,run}=terraces();
    const bounds={w:1920,h:1080},gate={x:760,y:923};
    run(560,923,[820,'bank'],[1130,'jade'],[1450,'rock']);
    const props=[[dir==='moon'?'portal':'gate',gate.x,gate.y,125],
      ['lamp',656,923,55],['lamp',1368,923,55],
      [dir==='grove'?'tall':'pine',574,923,166,dir==='moon'],[dir==='moon'?'pillars':'rock',1410,923,137,true]];
    return {bounds,gate,walks,stairs:[],...scenery({dir,sky,ledges,decor,stone,trim,slabs,bounds,props,backdrop(){}})};
  }
  function scenery({stairs=[],dir,sky,ledges,decor,depth,bounds,props,slabs,stone,trim,backdrop,drawPlatform,distant=[]}){
    if(!themes.has(dir))themes.set(dir,{sky,ledges,decor,stone,trim});
    let loading,art,retryAt=0;
    const reliefs=[[2,2,528,340],[534,2,514,390],[1066,2,528,379],[1598,2,528,344],[2130,2,446,390]];
    // A shared stone sill overlaps the adjoining terraces. The walk line stays unchanged.
    const court=dir==='courtyard';
    if(dir==='courtyard')slabs=CourtScenery.connections(slabs,CourtCliffs);
    const spans=court?slabs.filter(s=>s.kind==='bridge'||s.kind==='short'):[];
    const cragSheet=dir==='courtyard'?'court-crags':'wild-crags';
    const guardian=Array.isArray(props)&&props.some(([name])=>name==='trialGate')?'guardian':null;
    // One in five existing seasonal beds. This never touches scenery or harvestables.
    let flowerIndex=0;
    for(const slab of slabs)if(!slab.site&&!['bridge','short','jade'].includes(slab.kind))
      slab.flowerBed=flowerIndex++%5===0;
    const haze={moon:'rgba(183,211,220,.06)',grove:'rgba(255,241,210,.04)',
      tianlan:'rgba(254,240,219,.08)',courtyard:'rgba(255,243,221,.07)',
      snow:'rgba(231,245,249,.06)',night:'rgba(172,191,227,.04)',lava:'rgba(159,141,165,.09)'}[dir];
    let sideReady;
    function prepareSide(){
      if(!sideReady)sideReady=Promise.all([CourtScenery.prepare(),CourtCliffs.prepare()])
        .catch(error=>{sideReady=null;throw error;});
      return sideReady;
    }
    function prepare(){
      if(!loading)loading=Promise.all([sky,ledges,decor,depth,guardian,court?'../'+cragSheet:dir==='moon'||dir==='tianlan'?'../reliefs':null,...distant,...(court?['../court-span']:[])].map(async key=>{
        if(!key)return null;
        const image=new Image();
        image.src='pixel/regions/'+dir+'/'+key+'.webp?v=bell105';
        await image.decode();
        return image;
      }).concat(dir==='courtyard'?[prepareSide()]:[])).then(async images=>{
        if(!court)await DongfuSeasonGarden.crowns.decode();
        if(dir==='courtyard')images.pop();
        art=images; window.dispatchEvent(new Event('dongfu-scenery-ready'));return true;
      },()=>{loading=null;retryAt=performance.now()+3000;return false;});
      return loading;
    }
    function paint(c,view,time,season=0,buildings,paintSites){
      if(!art){
        c.fillStyle='#80abb0';c.fillRect(0,0,bounds.w,bounds.h);
        // Cold previews use the same walkable ledges as the final painting.
      if(!view || view.w===bounds.w){
        c.fillStyle='#c0d5d2';c.fillRect(0,0,bounds.w,bounds.h);
        for(const {left,right,y} of slabs){
          c.fillStyle='#5f807b';c.fillRect(left,y,right-left,25);
          c.fillStyle='#fff4cc';c.fillRect(left,y,right-left,8);
        }
      }
      // Let the travel preview request its buildings while the terrain loads.
        if(paintSites)paintSites(c,buildings);
        if(performance.now()>=retryAt)void prepare();
        return;
      }
      const [skyImage,platforms,atlas,layer,door,crags,festival]=art,landscape=buildings?.skyImage||skyImage,garden=DongfuSeasonGarden;
      const {x,y,w,h}=view;
      const dx=Math.max(0,bounds.w-w),dy=Math.max(0,bounds.h-h);
      const bias={courtyard:.16,tianlan:-.20,grove:.23,night:-.16,snow:.06,lava:.08}[dir]||0;
      const scale=Math.max((w+(dir==='night'?.2:.37)*dx)/landscape.width,(h+(dir==='night'?.07:.19)*dy)/landscape.height);
      const bw=scale*landscape.width,bh=scale*landscape.height;
      const pan=Math.max(0,Math.min(bw-w,(dx?x/dx:.5)*(bw-w)+bias*w));
      const bx=x-pan,by=y-(dy?y/dy:.5)*(bh-h);
      c.imageSmoothingEnabled=dir==="courtyard";
      c.drawImage(landscape,bx,by,bw,bh);
      // Waterfalls belong to the distant pixel panorama.
      if(festival)DongfuSkyLife.draw(c,view,dx,dy,festival,time);
      if(!court)c.imageSmoothingEnabled=false;
      const alpine=dir==='snow'||dir==='lava';
      if(dir==='snow')season=3;
      if(dir==='lava')season=1;
      const seen=(l,r,t,b)=>r>=x&&l<=x+w&&b>=y&&t<=y+h;
      function prop([name,cx,base,height,flip]){
        const extent=height*(name==='rail'?1.45:1.2);
        if(!seen(cx-extent,cx+extent,base-height,base+10))return;
        if(name==='trialGate'){
          const w=height*door.width/door.height;
          const sill=1;
          DongfuEstateLife.facade(c,door,cx-w/2,base-height+sill,w,height);
          return;
        }
        if(name==='garden'){
          garden.plant(c,cx,base,height*.62,season,time,1);
          garden.tuft(c,cx-28,base,height*.42,season,time,season);
          return;
        }
        if(name==='plum'&&season!==0){garden.plant(c,cx,base,height,season,time,2);return;}
        if(name==='tall'&&dir==='grove'||name==='pine'&&dir!=='tianlan'&&!court){
          const id=dir==='grove'?8+(Math.floor(cx/71)%2):({moon:4,night:5,snow:6,lava:7})[dir];
          if(id!=null)return garden.tree(c,cx,base,height,id,time,flip);
        }
        const pine=dir==='tianlan'&&name==='pine';
        if(pine||dir==='moon'&&name==='portal'){
          const id=pine?(Math.floor(cx/87)+Math.floor(base/104))%4:4;
          const [u,v,rw,rh]=reliefs[id],width=height*rw/rh;
          c.save();c.translate(Math.round(cx),base+1);if(flip)c.scale(-1,1);
          if(pine&&time!=null)c.transform(1,0,-garden.breeze(cx,base,time)*.012,1,0,0);
          if(pine)c.drawImage(crags,u,v,rw,rh,-width*.5,-height,width,height);
          else DongfuEstateLife.facade(c,crags,-width*.5,-height,width,height,u,v,rw,rh);
          if(!pine&&time!=null){
            for(const side of [-1,1])DongfuSectLife.halo(c,side*width*.404,-height*.414,height*.095,.52+.11*Math.sin(time*.003+side));
          }
          c.restore();return;
        }
        const [sx,sy,sw,sh,feet,secondary]=trim[name],k=height/sh;
        const image=secondary===2?festival:secondary?layer:atlas,w=sw*k,top=(sy-feet)*k;
        // The courtyard also borrows trees and details from the sect atlases.
        const hd=dir==='tianlan'||image===festival||(dir==='courtyard'&&image===atlas)?image.naturalWidth/1536:1;
        c.save();c.translate(cx,base+1);if(flip)c.scale(-1,1);
        if(time!=null&&(name==='pine'||name==='tall'||name==='plum'||name==='rock'))
          garden.crown(c,image,hd===1?trim[name]:[sx*hd,sy*hd,sw*hd,sh*hd,feet*hd],w,height,top,cx,base,name,time,flip);
        else if(time!=null&&dir==='tianlan')DongfuSectLife.draw(c,image,name,trim[name],k,cx,base,time);
        else if(name==='lamp'||name==='gate'||name==='pillars'||dir==='tianlan'&&DongfuSectLife.structures.has(name))
          DongfuEstateLife.facade(c,image,-w/2,top,w,height,sx*hd,sy*hd,sw*hd,sh*hd);
        else c.drawImage(image,sx*hd,sy*hd,sw*hd,sh*hd,-w/2,top,w,height);
        if(name==='lamp'&&dir!=='tianlan'&&time!=null){
          DongfuSectLife.halo(c,0,top+height*.36,height*.19,.53+.09*Math.sin(time*.003+cx));
        }
        if(name==='lamp'&&season===3){
          const [u,v,size]=dir==='moon'?[.16,.21,.24]:dir==='grove'?[0,.18,.58]:[0,.19,.65];
          garden.snowcap(c,w*u,top+v*height,w*size);
        }
        c.restore();
      }
      backdrop(c,view,dx,dy,layer,prop);
      // Just the parallax background. Keep foreground ink and ground contrast intact.
      if(haze&&dir==="courtyard"){c.fillStyle=haze;c.fillRect(x,y,w,h);}

      if(dir==='courtyard'){
        CourtCliffs.paint(c,slabs,view,buildings);
        for(const {left,right,y} of spans)if(seen(left-3,right+3,y,y+20)){
          CourtScenery.shortBridge(c,art.at(-1),left,right,y);
        }
        CourtScenery.paint(c,7,view);CourtScenery.paint(c,6,view);
        for(const slab of slabs){
          const {left,right,y,kind}=slab;
          if(kind==='bridge'||kind==='short'||!seen(left-4,right+4,y-24,y+130))continue;
          if(!drawPlatform(c,slab,layer,buildings,crags))CourtCliffs.bank(c,platforms,stone[kind],slab);
        }
        if(paintSites)paintSites(c,buildings);
        CourtScenery.paint(c,4,view);
        for(const slab of slabs)if(seen(slab.left,slab.right,slab.y-90,slab.y+18))
          garden.border(c,slab,season,time,dir);
      }else{
        const items=typeof props==='function'?props(buildings):props;
        CourtRegions.land(c,{stairs,dir,slabs,items,stone,platforms,prop,seen,view,season,time,
          bridge:art.at(-1),under:s=>paintCrags(c,crags,s,rockFrames[dir])});
      }
      if(time==null)return;
      c.save();
      for(let i=0;i<88;i++){
        const phase=i*17.19+time*.001;
        const px=(i*173)%bounds.w+Math.cos(phase*.73)*11;
        const py=(i*313)%bounds.h+Math.sin(phase*.41)*14;
        if(!seen(px-5,px+5,py-5,py+5))continue;
        const a=.48+.46*Math.cos(phase*1.24);
        c.globalAlpha=a;
        if(dir==='snow'){c.save();c.translate(px,py);c.rotate(phase*.25);DongfuSectLife.fleck(c,'ice',3.4);c.restore();}
        else DongfuSectLife.halo(c,px,py,3.1,.96,dir==='night'||dir==='moon');
      }
      c.restore();
    }
    return {prepare,paint};
  }
  return {terraces,courtTrees,scenery,trial,paintCrags};
})();
