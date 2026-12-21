// Local positions are measured on the final cutouts at 300 units wide.
// The caller handles world placement, mirrors and the static contact shadow.
window.DongfuEstateLife=(()=>{
  'use strict';
  const {halo,smoke,furnace,drift,rings}=DongfuSectLife;
  // Each joint marks the left, hinge, right and free edge in a 300-wide
  // elevation. The last value is travel at the tip. Leave masonry still.
  const joints={
    'home-0':[[16,88,43,142,2],[270,67,293,114,2]],
    'home-1':[[1,84,36,137,4],[266,84,298,137,4],[25,52,48,85,2],[250,52,273,85,2]],
    'home-2':[[278,77,298,114,2]],'home-3':[[58,46,85,78,2],[214,46,243,78,2],[6,102,34,144,2],[265,102,294,144,2]],
    'farm-0':[[94,74,118,123,3],[118,75,139,115,2],[266,73,294,111,2]],
    'farm-1':[[0,63,34,108,4],[171,71,196,101,2],[218,73,236,101,2],[236,71,253,101,2],[273,77,295,112,2]],
    'farm-2':[[72,70,105,110,4],[33,75,52,110,2],[132,74,149,110,2],[271,86,294,130,2]],
    'farm-3':[[67,70,93,104,3.5],[94,70,119,104,3.5],[0,65,32,102,3.8],[147,64,166,102,2],[29,63,64,84,1.8],[124,63,149,84,1.5]],
    'bagua-0':[[75,78,232,116,1.8],[3,75,29,115,2],[249,78,272,116,2]],
    'bagua-1':[[193,70,231,138,4],[4,65,39,119,3],[58,82,77,124,2],[82,78,193,121,2]],
    'bagua-2':[[96,73,122,126,3],[174,73,200,126,3],[9,89,30,121,2],[120,70,174,105,2]],
    'bagua-3':[[90,94,115,139,3],[169,94,194,139,3],[6,97,28,136,2],[113,87,170,110,1.5],[191,91,207,140,2]],
    'bagua-4':[[1,92,25,145,3],[42,99,89,139,1.6],[220,99,272,139,1.6],[101,75,115,104,1.5],[179,75,193,104,1.5]],
    'alchemy-0':[[246,77,285,141,2]],'alchemy-1':[[0,98,32,159,4],[258,94,288,146,3]],
    'alchemy-2':[[79,87,109,149,3.5],[199,87,230,149,3.5],[270,102,290,145,2]],
    'alchemy-3':[[0,94,39,159,3],[236,97,284,137,2]],'alchemy-4':[[60,84,87,140,2.5],[9,54,34,92,2],[232,111,282,155,2]],
    'forge-1':[[18,102,44,145,3],[246,112,266,159,2]],
    'forge-2':[[47,87,73,136,3],[3,107,25,153,2],[265,107,290,149,2]],
    'forge-3':[[96,89,120,126,2],[178,89,203,126,2],[260,98,290,130,2]],
    'forge-4':[[0,92,25,151,3],[82,104,112,139,1.6],[205,104,234,139,1.6]],
    'nursery-0':[[69,77,136,113,1.5],[193,77,251,113,1.5]],
    'nursery-1':[[111,76,130,106,1.6],[170,76,189,106,1.6]],
    'nursery-2':[[98,82,126,133,3.4],[179,82,208,133,3.4]],
    'nursery-3':[[18,94,43,137,3],[265,94,293,143,3],[113,83,134,117,2],[181,83,202,117,2]],
    'nursery-4':[[4,87,25,126,2],[261,85,289,127,2]],
    'gate-0':[[98,67,118,96,2],[181,67,200,96,2]],
    'terrace-1':[[163,28,193,90,3.6],[71,79,101,137,2],[207,83,230,137,2]],
    'terrace-2':[[52,75,78,136,3],[231,78,255,133,3]],
    'terrace-3':[[71,59,90,114,2.4],[220,60,241,114,2.4]],
    'court/petArch':[[14,135,51,205,5],[249,135,286,205,5],[102,110,122,149,2],[177,110,198,149,2]],
    'court/gate1':[[86,68,120,121,4],[179,68,210,121,4]],
    'court/gate2':[[90,72,121,121,4],[176,72,209,121,4]],
    'court/gate3':[[88,70,118,132,4],[179,70,208,132,4],[141,37,158,85,1.5]],
    'court/gate5':[[235,47,273,136,4]],
    'court/terrace1':[[42,82,69,145,3],[232,82,259,145,3]],
    'court/terrace2':[[16,73,48,132,4],[255,73,286,132,4]],
    'court/terrace3':[[60,80,91,142,4],[220,80,251,142,4]],
    'court/terrace4':[[158,25,184,98,3],[145,22,162,61,2]],
    'court/nursery1':[[25,65,54,121,3],[250,64,279,118,3]],
    'court/nursery5':[[16,31,87,159,5]],
    'court/farm1':[[52,60,85,112,3],[135,49,165,102,3],[219,60,252,112,3]],
    'court/farm3':[[20,52,43,93,3],[257,52,280,93,3]],'court/farm5':[[189,75,225,157,3]],
    'court/forge1':[[33,84,59,142,3],[247,66,274,124,3]],'court/forge2':[[7,86,35,141,3],[262,74,287,124,3]],
    'court/forge3':[[30,78,58,138,3],[217,45,249,111,3],[250,47,275,106,2]],'court/forge5':[[135,101,159,160,2.6]],
    'court/bagua1':[[30,82,60,145,3],[231,80,261,144,3]],'court/bagua2':[[33,76,69,128,2],[237,75,275,128,2]],
    'court/bagua3':[[219,130,254,176,2]],'court/bagua4':[[0,51,26,148,3],[176,108,200,164,2]],
    'court/alchemy1':[[25,77,52,129,3],[252,80,281,129,3]],
    'court/alchemy2':[[54,52,80,115,3],[234,52,260,115,3]],
    'court/alchemy3':[[49,65,80,130,3],[223,65,253,130,3]],'court/alchemy4':[[4,77,28,150,3]],
    'court/home1':[[9,78,33,113,2],[146,48,165,92,2],[201,42,224,76,2]],
    'court/home2':[[4,58,28,96,2],[266,28,293,59,2]],'court/home3':[[103,32,126,69,2],[178,86,201,119,2]],
    'court/home4':[[74,79,98,120,2],[147,69,176,116,3],[221,42,253,94,2]],
    'court/home5':[[81,65,102,105,2],[146,65,169,105,2]]
  };
  const apertures=[null,[149,75,52],[154.6,87,48.5],[156,88,44.2]];
  const vortex=typeof Image==='undefined'?null:new Image();
  if(vortex)vortex.src='pixel/regions/qi-eye.webp';
  // The level 2 and 3 paintings have a solid sky inside a scalloped brass frame.
  // Cut only the blue/ivory wash; the foreground carving occludes every phase.
  const frames=new WeakMap();
  function altarFrame(im,n){
    if(frames.has(im))return frames.get(im);
    const frame=document.createElement('canvas'),w=frame.width=im.naturalWidth;
    frame.height=im.naturalHeight;
    const g=frame.getContext('2d'),unit=w/300;
    g.drawImage(im,0,0);
    const [cx,cy,r]=apertures[n];
    const a=Math.floor((cx-r)*unit),b=Math.floor((cy-r)*unit),len=Math.ceil(2*r*unit);
    const pixels=g.getImageData(a,b,len,len),d=pixels.data;
    for(let j=0;j<len;j++)for(let i=0;i<len;i++){
      const x=(a+i+.5)/unit-cx,y=(b+j+.5)/unit-cy;
      if(x*x+y*y>r*r||y+cy>(n===2?131.5:124.7))continue;
      const k=4*(j*len+i);
      const edge=d[k]-d[k+2];
      // Background whites are cooler than the gilding even at the rim.
      const inner=x*x+y*y<(r-10)*(r-10);
      if(inner||edge<36)d[k+3]=0;
      else if(edge<48)d[k+3]*=(edge-36)/12;
    }
    g.putImageData(pixels,a,b);frames.set(im,frame);
    return frame;
  }
  // Soft lapis-ink edge, pale blue wash and a pin of rice paper in the centre.
  // Keep the points upright as the motes circle the eye.
  let star;
  function qiStar(){
    if(star)return star;
    star=document.createElement('canvas');
    star.width=star.height=128;
    const brush=star.getContext('2d');
    brush.translate(64,64);
    function petals(radius,paint){
      brush.beginPath();brush.moveTo(0,-radius);
      for(let i=0;i<4;i++){
        brush.bezierCurveTo(radius*.12,-radius*.26,radius*.22,-radius*.14,radius,0);
        brush.rotate(Math.PI/2);
      }
      brush.closePath();brush.fillStyle=paint;brush.fill();
    }
    brush.scale(.86,1);
    petals(63,'rgba(54,129,163,.72)');
    petals(50,'#86ceec');
    petals(31,'#fffdec');
    return star;
  }
  // Keep the eye in canvas coordinates so all six mounts, mirrored art and
  // camera zoom share the exact same point as the charge painting.
  const eyes=new WeakMap();
  function absorb(c,x,y,clock,height,origin){
    const eye=origin||eyes.get(c);
    if(!eye)return;
    const from=origin||c.getTransform().inverse().transformPoint(eye);
    const t=clock*.001;
    c.save();c.imageSmoothingEnabled=true;
    const opacity=c.globalAlpha;
    for(let i=0;i<18;i++){
      const p=(t*(.55+.038*(i%4))+i*.618034)%1;
      const f=p*p*(2-p),side=(i%2?1:-1);
      const arc=Math.sin(Math.PI*f);
      const spread=side*height*(.31+.058*(i%5)+.05*Math.sin(t*2+i));
      const u=from.x+(x-from.x)*f+arc*spread;
      const v=from.y+(y-from.y)*f+height*.045*Math.sin(i*2+t*3)*arc;
      const span=height*(.092+.024*(i%4))*(1-.29*p);
      c.globalAlpha=opacity*Math.min(1,p*8,(1-p)*7)*(.85+.15*Math.sin(t*5+i));
      c.drawImage(qiStar(),u-span/2,v-span/2,span,span);
    }
    c.restore();
  }
  function chargeDisc(c,im,n,t,fraction,gather,disc){
    if(!vortex?.naturalWidth)return;
    const [x,y,r]=disc||apertures[n];
    if(c.getTransform)eyes.set(c,c.getTransform().transformPoint({x,y}));
    const q=Math.min(1,Math.max(0,fraction));
    c.save();c.translate(x,y);
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.clip();
    const mist=c.createRadialGradient(0,0,0,0,0,r);
    mist.addColorStop(0,'#ccf0df');mist.addColorStop(.78,'#5ca7ae');mist.addColorStop(1,'#3c617c');
    c.fillStyle=mist;c.fillRect(-r,-r,2*r,2*r);
    // Pivot at the painted eye, not at the centre of the export bounds.
    const size=r*(.26+.72*q);
    c.save();c.rotate(-.38*t);c.imageSmoothingQuality='high';
    c.drawImage(vortex,-size*.982,-size*.99,2*size,2*size);
    c.restore();
    if(gather&&q<1){
      const alpha=c.globalAlpha;
      for(let i=0;i<12;i++){
        const p=(t*(.32+i%4*.034)+i*.618034)%1,dist=(1-p)*r*.94;
        const angle=i*2.4-p*3.35;
        const span=r*(.125+.024*(i%4))*(1-.42*p)*(.96+.12*Math.sin(5*t+i));
        c.save();c.translate(Math.cos(angle)*dist,Math.sin(angle)*dist);
        c.rotate(.14*Math.sin(t*2+i));
        c.globalAlpha=alpha*Math.min(1,p*6,(1-p)*5);
        c.drawImage(qiStar(),-span/2,-span/2,span,span);c.restore();
      }
    }
    c.restore();
  }
  // Use the original brushwork for the full-charge signal. All coordinates are
  // expressed on a fixed design grid, independent of the HD export scale.
  const gridWidths={'terrace-1':675,'terrace-2':676,'terrace-3':735,
    'court/terrace1':613,'court/terrace2':617,'court/terrace3':598,'court/terrace4':530,'court/terrace5':545};
  const floors={'terrace-1':[340,322,166,32],'terrace-2':[348,343,168,34],'terrace-3':[379,357,175,34]};
  const accents={
    'court/terrace1':{tint:[139,247,115],points:[[108,220,38],[499,220,38],[160,94,32],[330,40,27],[457,90,33],[552,154,30]]},
    'court/terrace2':{tint:[255,111,13],points:[[165,242,37],[166,114,41],[331,59,36],[454,135,39],[462,211,35],[308,337,50]]},
    'court/terrace3':{tint:[51,185,255],points:[[29,249,39],[151,63,40],[278,26,40],[378,33,35],[534,95,45],[572,230,45]]},
    'court/terrace4':{tint:[255,220,92],points:[[174,32,38],[101,94,40],[90,191,40],[295,90,38,1],[420,273,34]]},
    'court/terrace5':{tint:[255,191,54],points:[[268,73,39,1],[388,182,39,1],[267,306,40],[147,182,39,1]]}
  };
  const seals=new WeakMap();
  function floorSeal(im,[x,y,rx,ry],scale){
    const width=rx*2,height=ry*2;
    const tile=document.createElement('canvas');tile.width=width;tile.height=height;
    const g=tile.getContext('2d');
    g.drawImage(im,(x-rx)*scale,(y-ry)*scale,width*scale,height*scale,0,0,width,height);
    const pixels=g.getImageData(0,0,width,height),d=pixels.data;
    for(let i=0;i<width*height;i++){
      const j=i*4,dist=Math.hypot((i%width+.5-rx)/rx,(Math.floor(i/width)+.5-ry)/ry);
      const light=Math.max(0,Math.min(1,(d[j+1]-173)/66));
      d[j]=50+light*190;d[j+1]=171+light*84;d[j+2]=213+light*41;
      d[j+3]*=Math.max(0,Math.min(1,(1-dist)*14));
    }
    g.putImageData(pixels,0,0);
    return tile;
  }
  const blurPad=16;
  function themeSeal(im,name,{tint}){
    const tile=document.createElement('canvas'),w=tile.width=gridWidths[name],h=tile.height=Math.round(im.naturalHeight*w/im.naturalWidth);
    const g=tile.getContext('2d');g.drawImage(im,0,0,w,h);
    const pixels=g.getImageData(0,0,w,h),d=pixels.data;
    const unit=v=>Math.min(1,Math.max(0,v));
    for(let i=0;i<w*h;i++){
      const j=i*4;
      if(!d[j+3])continue;
      const x=i%w,y=Math.floor(i/w),r=d[j],green=d[j+1],b=d[j+2];
      let mask=0;
      switch(name){
        case 'court/terrace1': // Foliage, flower clusters, then both paper lanterns
          mask=Math.max(unit((green-b-20)/37)*unit((green-r+22)/23),unit((b-145)/65)*unit((r-202)/42));
          if(y>165&&y<278&&(x<145||x>459))mask=0;
          break;
        case 'court/terrace2': // Copper seams and streams of lava
          mask=unit((r-b-44)/48)*unit((r-194)/46);
          if((y<262&&(x<138||x>501))||(y>260&&y<328&&(x<164||x>483)))mask=0;
          break;
        case 'court/terrace3': // Cold facets and tips of the crystal crown
          mask=unit((b-r-4)/43)*unit((b-128)/64)*unit((349-y)/62);
          break;
        case 'court/terrace4': // Pale gold crescent, moon rabbit and its hanging jade
          mask=unit((r-b-9)/52)*unit((r-144)/69)*unit((321-y)/25);
          if(x>346)mask*=unit((b-118)/62);
          break;
        case 'court/terrace5': // Sunbeams and engraved gold rim above the clouds
          mask=unit((r-b-16)/57)*unit((306-y)/45)*unit((r-140)/42);
          break;
      }
      const shine=unit((green-141)/105);
      for(let k=0;k<3;k++)d[j+k]=tint[k]+(255-tint[k])*shine*.85;
      d[j+3]*=mask;
    }
    g.putImageData(pixels,0,0);
    // Cache the soft fringe with the brushwork so it scales with the building.
    const glow=document.createElement('canvas');
    glow.width=w+blurPad*2;glow.height=h+blurPad*2;
    const ctx=glow.getContext('2d');
    ctx.shadowColor='rgb('+tint.join(',')+')';ctx.shadowBlur=10;
    ctx.drawImage(tile,blurPad,blurPad);
    return glow;
  }
  function lightSeal(c,im,name,w,clock,charge){
    const floor=floors[name],theme=accents[name];
    if(charge==null||!(theme||floor))return;
    let seal=seals.get(im);
    const full=charge>=1;
    if(!full&&(clock==null||seal?.litAt==null||clock<seal.litAt||clock-seal.litAt>=400))return;
    if(!seal){
      const tile=floor?floorSeal(im,floor,im.naturalWidth/gridWidths[name]):themeSeal(im,name,theme);
      seal={tile,litAt:null};seals.set(im,seal);
    }
    if(full&&clock!=null)seal.litAt=clock;
    const fade=full?1:1-(clock-seal.litAt)/400;
    const wave=clock==null?0:Math.sin(clock*.0036);
    c.save();c.scale(w/gridWidths[name],w/gridWidths[name]);c.globalAlpha*=fade;
    if(theme){
      c.save();c.globalAlpha*=.56+.08*wave;
      c.drawImage(seal.tile,-blurPad,-blurPad);c.restore();
      theme.points.forEach(([x,y,size,cool],i)=>{
        const pulse=clock==null?0:Math.cos(clock*.0036-i*1.16);
        halo(c,x,y,size*(1+.13*pulse),.57+.16*pulse,cool||name==='court/terrace3');
      });
    }else{
      const [x,y,rx,ry]=floor;
      c.translate(x,y);c.save();c.scale(rx,ry);
      const aura=c.createRadialGradient(0,0,0,0,0,1.32);
      aura.addColorStop(0,'#d9fffbc4');aura.addColorStop(.65,'#79e3ffa8');aura.addColorStop(1,'#90efff00');
      c.globalAlpha*=.89+.11*wave;c.fillStyle=aura;c.fillRect(-1.35,-1.35,2.7,2.7);c.restore();
      c.globalAlpha*=.85+.09*wave;
      c.drawImage(seal.tile,-rx,-ry);
    }
    c.restore();
  }
  // Only lift details that have transparent separation around their free
  // edges. Never rotate a rectangular patch of a wall, roof, or neighbouring prop.
  // Work in the native painting. Sample each strip from its unmodified
  // source, tapering movement at all four edges. Opaque paper stays opaque
  // behind the pendants and no copy of a stationary lantern remains.
  const jointCache=new WeakMap();
  function articulate(im,name,unit,t,box,parts=joints[name]){
    if(!parts)return im;
    let cache=jointCache.get(im);
    if(!cache){cache=new Map();jointCache.set(im,cache);}
    const [ox,oy,w,h]=box||[0,0,(im.naturalWidth||im.width)/unit,(im.naturalHeight||im.height)/unit];
    let rig=cache.get(name);
    if(!rig){
      const layer=document.createElement('canvas');
      layer.width=Math.round(w*unit);layer.height=Math.round(h*unit);
      const g=layer.getContext('2d',{willReadFrequently:true});
      if(box)g.imageSmoothingEnabled=false;
      g.drawImage(im,ox*unit,oy*unit,w*unit,h*unit,0,0,layer.width,layer.height);
      const strips=[];
      for(const [a,b,r,d,travel] of parts){
        const x=Math.max(0,Math.round((a-ox)*unit)),y=Math.max(0,Math.round((b-oy)*unit));
        const width=Math.min(layer.width-x,Math.round((r-ox)*unit)-x),height=Math.min(layer.height-y,Math.round((d-oy)*unit)-y);
        if(width<5||height<5)continue;
        const original=g.getImageData(x,y,width,height),next=g.createImageData(width,height);
        const u=Float32Array.from({length:width},(_,i)=>Math.min(1,Math.min(i,width-1-i)*4/width));
        const v=Float32Array.from({length:height},(_,i)=>Math.min(1,i*1.25/height,(height-i-1)*6/height));
        strips.push({x,y,width,height,source:original.data,next,u,v,reach:Math.min(width*.19,travel*unit),phase:a*.091+b*.044});
      }
      rig={layer,g,strips,last:-1};cache.set(name,rig);
    }
    const frame=Math.floor(t*30);
    if(frame===rig.last)return rig.layer;
    rig.last=frame;
    for(const {x,y,width,height,source,next,u,v,reach,phase} of rig.strips){
      const amplitude=reach*(.8*Math.sin(t*2.06+phase)+.2*Math.sin(t*3.43+phase*.55));
      const out=next.data;
      for(let j=0,k=0;j<height;j++){
        const dx=amplitude*v[j];
        for(let i=0;i<width;i++,k+=4){
          const sx=Math.min(width-1,Math.max(0,i+dx*u[i])),left=box?Math.round(sx):Math.floor(sx),mix=box?0:sx-left;
          const p=k+(left-i)*4,q=mix?p+4:p;
          for(let n=0;n<4;n++)out[k+n]=source[p+n]+(source[q+n]-source[p+n])*mix;
        }
      }
      rig.g.putImageData(next,x,y);
    }
    return rig.layer;
  }
  // Elevation drawings share a 300-unit width. Origins here are fixture centres
  // on the *new* paintings. A ruined hearth has no fire before it is restored.
  const wheels={'forge-2':[57,161,20,.64],'forge-3':[44,129,18,.68],
    'bagua-3':[141,110,14,-.25],'nursery-4':[150,120,27,-.43],
    'gate-0':[150,51,10,.24],'court/forge4':[76,101,26,.63]};
  // Keep the outer brush strokes still, fade out the moving ink well before
  // the first post or tassel. Do this once for each loaded painting.
  const discs=new WeakMap();
  function spin(c,im,unit,[x,y,r,speed],t){
    let tile=discs.get(im);
    if(!tile){
      tile=document.createElement('canvas');
      const side=tile.width=tile.height=Math.ceil(r*2*unit),h=side/2;
      const g=tile.getContext('2d');
      g.drawImage(im,(x-r)*unit,(y-r)*unit,r*unit*2,r*unit*2,0,0,side,side);
      const fade=g.createRadialGradient(h,h,h*.62,h,h,h);
      fade.addColorStop(0,'#fff');fade.addColorStop(1,'#fff0');
      g.globalCompositeOperation='destination-in';g.fillStyle=fade;g.fillRect(0,0,side,side);
      discs.set(im,tile);
    }
    c.save();c.translate(x,y);c.rotate(t*speed);c.drawImage(tile,-r,-r,r*2,r*2);c.restore();
  }
  function water(c,x,y,w,h,t){
    c.save();const alpha=c.globalAlpha;c.lineWidth=1.3;c.lineCap='round';
    for(let i=0;i<6;i++){
      const p=(t*1.34+i*.39)%1,px=x+Math.sin(i*7)*w*.29;
      c.globalAlpha=alpha*.87*Math.sin(Math.PI*p);c.strokeStyle=i%2?'#fffef2':'#91c9c6';
      c.beginPath();c.moveTo(px,y+p*h);c.lineTo(px+.6,y+p*h+4);c.stroke();
    }
    c.restore();rings(c,x,y+h+3,w,t*1.55);
  }
  function hearth(c,x,y,s,t,forge=true){
    c.save();c.translate(x,y);c.scale(s,s*(forge?.92:.67));
    furnace(c,0,0,t,forge);c.restore();
  }
  function standard(c,role,n,t,H){
    const heat=.46+.15*Math.cos(3.1*t);
    switch(role){
      case 'home':{
        const windows=[[[87,127],[218,127]],[[85,105],[217,105]],[[85,113],[229,113]],[[78,138],[226,138],[151,69]]];
        for(const [x,y] of windows[n])halo(c,x,y,25,heat+.12*Math.cos(t+x));
        if(n===2)drift(c,44,30,69,t,'petal');
        if(n===3)drift(c,260,96,57,t,'leaf',3);
        break;
      }
      case 'gate':
        for(const x of [32,240])halo(c,x,94,20,heat);
        drift(c,257,55,70,t,'petal');break;
      case 'farm':
        if(n>=2)drift(c,206,49,74,t,'petal',5);
        if(n===1)drift(c,193,51,55,t,'leaf');
        if(!n)drift(c,94,50,63,t,'leaf',2);
        break;
      case 'alchemy':
        if(!n){drift(c,79,42,99,t,'leaf',3);break;}
        if(n<4)hearth(c,[0,153,155,151][n],[0,171,165,183][n],.33,t,false);
        else{smoke(c,148,124,36,t);drift(c,154,121,42,t,'ember');}
        if(n===3)halo(c,53,162,14,heat);
        break;
      case 'forge':{
        if(!n){drift(c,207,61,78,t,'leaf',3);break;}
        const [x,y,k]=[null,[139,174,.55],[158,175,.5],[148,141,.42],[149,152,.5]][n];
        hearth(c,x,y,k,t);
        for(const [u,v] of [null,[[184,42]],[[171,40]],[[64,30],[227,30]],[[49,33],[248,33]]][n])
          smoke(c,u,v,24,t+u);
        break;
      }
      case 'bagua':
        if(!n){drift(c,126,116,63,t,'leaf',3);break;}
        if(n===1)drift(c,60,76,64,t,'leaf',2);
        if(n===2||n===3)for(const x of [109,187])halo(c,x,99,17,heat);
        if(n===4)smoke(c,156,139,36,t);
        break;
      case 'nursery':
        if(n<=1)drift(c,83,43,72,t,'leaf');
        if(n===2)rings(c,151,136,20,t);
        if(n===3)water(c,239,112,5,28,t);
        if(n===4){water(c,230,114,6,29,t);drift(c,54,38,58,t,'petal');}
        break;
      case 'terrace':
        if(!n){drift(c,86,45,91,t,'leaf');break;}
        for(const x of n===3?[34,64,249,281]:[54,248])halo(c,x,H*.58,17,heat);break;
    }
  }
  // Each custom elevation has its own material, moving parts and emitter origin.
  // Let the portal and floor seal continue to show the real charge independently.
  function special(c,key,t){
    switch(key){
      case 'home1':drift(c,92,25,94,t,'petal');break;
      case 'home2':drift(c,256,117,96,t,'ember',6);smoke(c,271,36,39,t);break;
      case 'home3':drift(c,81,24,95,t,'ice');rings(c,213,150,37,t);break;
      case 'home4':rings(c,137,151,83,t);drift(c,75,27,76,t,'petal');break;
      case 'home5':drift(c,61,57,73,t,'petal');break;
      case 'gate1':drift(c,58,56,85,t,'leaf');break;
      case 'gate2':drift(c,148,59,58,t,'ember',6);break;
      case 'gate3':drift(c,148,42,104,t,'ice',7);break;
      case 'gate4':water(c,50,94,13,33,t);rings(c,56,140,31,t);break;
      case 'gate5':drift(c,124,98,70,t,'petal',6);break;
      case 'farm1':drift(c,120,31,93,t,'petal',7);break;
      case 'farm2':drift(c,144,48,52,t,'ember');drift(c,62,106,35,t,'ember');break;
      case 'farm3':drift(c,161,43,79,t,'ice',7);break;
      case 'farm4':
        water(c,133,76,9,27,t);water(c,151,107,8,17,t+.24);water(c,174,126,8,16,t+.6);
        break;
      case 'farm5':
        drift(c,179,34,58,t,'leaf');break;
      case 'nursery1':drift(c,95,23,83,t,'leaf');break;
      case 'nursery2':drift(c,108,131,98,t,'ember',6);break;
      case 'nursery3':drift(c,150,39,69,t,'ice');rings(c,143,123,39,t);break;
      case 'nursery4':rings(c,154,135,45,t);break;
      case 'nursery5':drift(c,225,60,79,t,'leaf');break;
      case 'alchemy1':smoke(c,157,112,39,t);drift(c,53,54,61,t,'leaf');break;
      case 'alchemy2':smoke(c,159,105,51,t);drift(c,164,155,77,t,'ember');break;
      case 'alchemy3':smoke(c,154,123,39,t);drift(c,69,58,116,t,'ice');break;
      case 'alchemy4':hearth(c,92,143,.36,t,false);water(c,192,93,9,39,t);break;
      case 'alchemy5':drift(c,219,95,72,t,'ember');smoke(c,215,50,33,t);break;
      case 'forge1':hearth(c,161,146,.53,t);drift(c,62,43,66,t,'leaf');break;
      case 'forge2':hearth(c,167,124,.71,t);drift(c,219,127,84,t,'ember');break;
      case 'forge3':hearth(c,151,149,.65,t);drift(c,85,41,117,t,'ice');break;
      case 'forge4':water(c,132,91,6,55,t);water(c,48,43,8,18,t);smoke(c,244,66,48,t);break;
      case 'forge5':hearth(c,62,146,.44,t);drift(c,184,123,50,t,'ember');break;
      case 'bagua1':drift(c,61,48,81,t,'leaf');break;
      case 'bagua2':drift(c,153,107,83,t,'ember');smoke(c,145,94,37,t);break;
      case 'bagua3':drift(c,178,46,86,t,'ice');break;
      case 'bagua4':drift(c,144,48,76,t,'petal');break;
      case 'bagua5':smoke(c,79,106,36,t);drift(c,208,115,78,t,'ember');break;
      case 'terrace1':drift(c,86,58,99,t,'leaf');break;
      case 'terrace2':drift(c,218,151,125,t,'ember');break;
      case 'terrace3':drift(c,54,37,95,t,'ice',3);drift(c,252,78,64,t+1,'ice',2);break;
      case 'terrace4':drift(c,107,68,85,t,'petal');break;
      case 'terrace5':drift(c,153,111,108,t,'ember');break;
    }
  }
  function draw(c,im,name,w,h,clock,charge,gathering){
    const custom=name.startsWith('court/');
    const [role,level]=name.split('-'),n=Number(level);
    if(!custom&&!Number.isInteger(n)){c.drawImage(im,0,0,w,h);return;}
    const unit=im.naturalWidth/300,H=im.naturalHeight/unit;
    const t=clock==null?0:clock*.001+(custom?name.length*.27:n*.91+role.length*.4);
    const altar=role==='terrace'&&n>0&&charge!=null;
    c.save();c.scale(w/300,h/H);
    const active=altar&&vortex?.naturalWidth;
    if(active)chargeDisc(c,im,n,t,charge,gathering&&clock!=null);
    const picture=active&&n>1?altarFrame(im,n):im;
    c.drawImage(clock==null?picture:articulate(picture,name,unit,t),0,0,300,H);
    if(altar||custom)lightSeal(c,im,name,300,clock,charge);
    if(clock!=null){
      if(wheels[name])spin(c,im,unit,wheels[name],t);
      if(custom)special(c,name.slice(6),t);
      else standard(c,role,n,t,H);
    }
    c.restore();
  }
  return {draw,articulate,chargeDisc,absorb,beginFrame:c=>eyes.delete(c)};
})();
