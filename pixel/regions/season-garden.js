// Small details are painted in world coordinates. They never participate in
// collision or harvesting and stay still in the overview and reduced-motion mode.
window.DongfuSeasonGarden=(()=>{
  'use strict';
  const base=new URL('./tianlan/',document.currentScript.dataset.moduleUrl||document.currentScript.src);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const load=name=>{
    const image=new Image();
    image.decoding='async';image.src=new URL(name+'.webp',base).href;
    image.onload=()=>window.dispatchEvent(new Event('dongfu-scenery-ready'));
    return image;
  };
  const plants=load('foliage'),seasons=load('seasons'),edges=load('edges');
  const ready=im=>im.complete&&im.naturalWidth;
  const trims=[[122,105,204],[374,128,443],[623,92,686],[850,100,882]];
  const crowns=load('trees');
  const treeFrames=[[2,2,526,360],[532,2,526,354],[1062,2,526,354],[1592,2,526,352],[2122,2,526,370],[2,394,526,385],[532,394,474,388],[1062,394,526,350],[1592,394,455,388],[2122,394,406,388]];
  function tree(c,x,y,h,id,time,flip){
    if(!ready(crowns))return;
    const [u,v,w0,h0]=treeFrames[id],w=h*w0/h0;
    c.save();c.imageSmoothingEnabled=false;
    c.translate(Math.round(x),y+.5);
    if(flip)c.scale(-1,1);
    // The foot stays on the ledge as the crown moves.
    const amount=id>=8?.033:.013;
    c.transform(1,0,-breeze(x,y,time)*amount,1,0,0);
    c.drawImage(crowns,u,v,w0,h0,-w/2,-h,w,h);
    c.restore();
  }
  const shrubs=[
    [[12,120,384,198],[397,40,422,279],[820,7,431,309]],
    [[2,396,386,216],[395,328,414,283],[810,328,442,285]],
    [[1,686,388,225],[391,618,399,293],[790,619,463,296]],
    [[1,984,395,227],[401,925,405,290],[810,914,443,303]]
  ];
  const herbRects=[[5,35,499,462],[520,6,480,493],[1025,108,483,389],
    [12,530,470,456],[512,550,474,437],[1008,524,522,464]];
  // The long wave passes successive clumps in order. Individual stems have
  // smaller secondary motions, strongest in the lighter tips.
  function breeze(x,y,time){
    if(time==null||reduced.matches)return 0;
    const t=time*.001,p=t*1.98-x*.013+y*.003;
    return (.73*Math.sin(p)+.27*Math.sin(t*3.5+.023*x+y))*(.74+.26*Math.sin(t*.9-x*.009));
  }
  function sprig(c,image,[sx,sy,sw,sh],x,y,h,angle,flip=false){
    if(!ready(image))return;
    const w=h*sw/sh;
    c.save();c.imageSmoothingEnabled=false;c.translate(x,y+.6);if(angle)c.rotate(angle);
    if(flip)c.scale(-1,1);
    c.drawImage(image,sx,sy,sw,sh,-w/2,-h,w,h);
    c.restore();
  }
  function plant(c,x,y,h,season,time,kind=0){
    const wind=breeze(x,y,time);
    if(kind===2)return tree(c,x,y,h*.89,season,time,x%5>2);
    sprig(c,seasons,shrubs[season][kind],x,y,h,kind===1?0:wind*(kind===2?.031:.036),x%5>2);
  }
  function tuft(c,x,y,h,season,time,variant){
    const chosen=[[2,4,2,1],[4,3,1,4],[0,4,0,0],[5,5,5,5]][season][variant%4];
    sprig(c,plants,herbRects[chosen],x,y,h,breeze(x+9,y,time)*.135,x%3>1);
  }
  function crown(c,im,frame,w,h,sy0,x,y,name,time,flip){
    const [sx,sy,sw,sh,feet]=frame;
    const wind=(flip?-1:1)*breeze(x,y,time);
    // A single draw keeps the trunk continuous even at fractional camera scales.
    // Pivot at the contact line and retain the old crown's travel at the tip.
    if(name==='pine'||name==='plum'){
      const root=sy0+(feet-sy)*h/sh;
      c.save();c.translate(0,root);c.transform(1,0,-wind*(name==='plum'?.022:.018),1,0,0);
      c.drawImage(im,sx,sy,sw,sh,-w/2,sy0-root,w,h);
      c.restore();return;
    }
    // Bamboo and the plants on rocks keep a stationary lower section.
    const k=Math.floor(sh*(name==='tall'?.82:.35)),pivot=sy0+h*k/sh;
    const bend=wind*(name==='tall'?.058:.064);
    c.drawImage(im,sx,sy+k,sw,sh-k,-w/2,pivot,w,h*(sh-k)/sh);
    c.save();c.translate(0,pivot);c.transform(1,0,-bend,1,0,0);
    c.drawImage(im,sx,sy,sw,k,-w/2,-h*k/sh,w,h*k/sh);
    c.restore();
  }
  // Keep one small patch per ledge. Trim the painted texture at a constant
  // scale so individual leaves and icicles keep their natural proportions.
  const borders=new Map();
  function lip(c,left,y,width,season,seed,paved){
    if(!ready(edges)||width<20)return;
    const [sy,sh,line]=trims[season],snow=season===3;
    const span=width*.20*(snow?1:paved?.44:.66);
    const variant=(seed%13+13)%13;
    const x=left+(width-span)*(seed%2?.93:.07);
    const scale=snow?.248:paved?.17:.21;
    if(snow){
      // Preserve the two painted tapers. Fading through the middle of an
      // icicle left translucent vertical cuts on the platform rim.
      const runs=Math.min(5,Math.max(1,Math.round(span/(scale*284))));
      const pieces=[[37,127],[164,296],[460,250],[710,305],[1015,299],[1314,185]];
      const mid=pieces.slice(1,runs).reduce((n,p)=>n+p[1],0);
      const sx=span/(312+mid),height=Math.min(scale,sx*1.25);
      let dx=x;
      for(const [start,len] of [pieces[0],...pieces.slice(1,runs),pieces.at(-1)]){
        c.drawImage(edges,start,sy,len,sh,dx,y+(sy-line)*height,len*sx+.35,sh*height);
        dx+=len*sx;
      }
      return;
    }
    const sw=Math.max(32,Math.round(span/scale/16)*16);
    const key=season+':'+variant+':'+sw;
    let patch=borders.get(key);
    if(!patch){
      patch=document.createElement('canvas');patch.width=sw;patch.height=sh;
      const g=patch.getContext('2d');
      const start=70+(1390-sw)*variant/12;
      g.drawImage(edges,start,sy,sw,sh,0,0,sw,sh);
      const fade=g.createLinearGradient(0,0,sw,0);
      fade.addColorStop(0,'transparent');fade.addColorStop(.2,'#fff');
      fade.addColorStop(.8,'#fff');fade.addColorStop(1,'transparent');
      g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,sw,sh);
      borders.set(key,patch);
    }
    c.save();c.globalAlpha*=snow?.98:paved?.8:.9;
    c.drawImage(patch,x,y+(sy-line)*scale,span,sh*scale);
    c.restore();
  }
  function border(c,slab,season,time,dir){
    const {left,right,y,kind}=slab,span=right-left;
    const seed=Math.floor(left*.33+y*.75);
    const bridge=kind==='bridge'||kind==='short',paved=bridge||kind==='jade';
    if(!bridge||season===3)lip(c,left,y,span,season,seed,paved);
    if(paved||!slab.flowerBed)return;
    const side=seed%2?1:-1;
    const x=slab.flowerX??(side===1?left+span*.14:right-span*.14);
    const h=dir==='tianlan'?25:33;
    plant(c,x,y,h+seed%8,season,time,seed%3===0?1:0);
    tuft(c,x+side*26,y,h+8+seed%13,season,time,seed);
    if(span>265)tuft(c,left+right-x,y,20+seed%16,season,time,seed+1);
  }
  function snowcap(c,x,y,w){
    if(ready(edges))c.drawImage(edges,40,854,600,82,x-w*.5,y-w*.065,w,w*.125);
  }
  function court(c,decks,season,time,visible,farm){
    c.save();c.imageSmoothingEnabled=true;
    for(const [i,{left,right,y}] of decks.entries()){
      if(!visible(left,y-72,right-left,113))continue;
      // Keep the grid of pots and the centre feeding trough free.
      for(const side of [-1,1]){
        const x=side===1?right-48:left+48;
        if((!farm||i!==2)&&(i*2+(side>0?1:0))%5===0){
          plant(c,x,y,farm?32:55,season,time,farm?0:1);
          tuft(c,x-side*28,y,36,season,time,side+i+1);
        }
      }
      lip(c,left+7,y+7,right-left-14,season,i,false);
    }
    c.restore();
  }
  return {tree,crowns,breeze,plant,tuft,crown,border,snowcap,court};
})();
