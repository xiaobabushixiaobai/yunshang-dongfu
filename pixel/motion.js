(() => {
  'use strict';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clouds = [
    [.05,.19,.13,1], [.39,.23,.17,1], [.74,.13,.22,1],
    [.20,.36,.12,2], [.55,.42,.19,2], [.92,.33,.14,2],
    [.12,.66,.15,1], [.53,.71,.11,1], [.83,.57,.24,1], [.67,.84,.16,2]
  ];
  let cloudAtlas;
  function sky(ctx,x,y,w,h,time,season) {
    const gradient=ctx.createLinearGradient(0,y,0,y+h);
    const palette=window.DongfuSeasons?.skies[season] || ['#6292bd','#91bbd6','#c2dedb'];
    gradient.addColorStop(0,palette[0]);
    gradient.addColorStop(.52,palette[1]);
    gradient.addColorStop(1,palette[2]);
    ctx.fillStyle=gradient;ctx.fillRect(x,y,w,h);
    if (!cloudAtlas) {
      cloudAtlas=new Image();
      cloudAtlas.src='pixel/day-clouds.webp?v=146';
    }
    if (!cloudAtlas.complete || !cloudAtlas.naturalWidth) return;
    const cellW=cloudAtlas.naturalWidth/2, cellH=cloudAtlas.naturalHeight/2;
    ctx.save();
    ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    for (const [index,[left,top,fraction,layer]] of clouds.entries()) {
      const parallax=x*layer*.00011;
      const travel=reduced.matches?0:time*layer*.000018;
      const offset=((left+travel-parallax)%1.43+1.43)%1.43-.23;
      const width=w*fraction, height=width*cellH/cellW;
      const cx=x+offset*w, cy=y+(top+.025*Math.sin(y/400))*h-height/2;
      ctx.globalAlpha=layer===1?.70:.45;
      const variant=index%4;
      ctx.drawImage(cloudAtlas,(variant%2)*cellW,Math.floor(variant/2)*cellH,cellW,cellH,cx,cy,width,height);
    }
    ctx.restore();
  }
  const flames = {
    'alchemy':[.49,.58], 'forge':[.5,.59], 'home':[.5,.47],
    'gate':[.4,.44], 'terrace':[.5,.36],
    'builtin-alchemy':[.51,.65], 'builtin-forge':[.52,.72],
    'builtin-house':[.49,.58], 'builtin-lantern':[.5,.54]
  };
  function glow(ctx,x,y,r,alpha,color) {
    const light=ctx.createRadialGradient(x,y,0,x,y,r);
    light.addColorStop(0,'rgba('+color+','+alpha+')');
    light.addColorStop(1,'rgba('+color+',0)');
    ctx.fillStyle=light;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  let spout;
  function waterwheelFlow(ctx,spoutX,top,trough,width,time) {
    if (!spout) {
      spout=new Image();
      spout.src='pixel/water-spout.webp?v=146';
    }
    if (!spout.complete || !spout.naturalWidth) return;
    const length=width*.66, height=length*spout.naturalHeight/spout.naturalWidth;
    const lipX=spoutX+length*.38, lipY=top+height*.82;
    const drop=trough-lipY, reach=width*.15;
    if (drop<=0) return;
    const point=t=>[lipX+reach*t,lipY+drop*t*t];
    ctx.save();
    // Broad, translucent water over a narrow reflected highlight, with moving glints.
    ctx.lineCap='round';
    for (const [color,weight,offset] of [['#487f7f',.08,0],['#87bdbe',.045,-.015]]) {
      ctx.beginPath();
      ctx.moveTo(lipX+offset*width,lipY);
      ctx.quadraticCurveTo(lipX+reach*.5+offset*width,lipY,lipX+reach+offset*width,trough);
      ctx.strokeStyle=color;ctx.globalAlpha=.85;ctx.lineWidth=width*weight;ctx.stroke();
    }
    ctx.strokeStyle='#daeee0';ctx.lineWidth=width*.017;
    for (let i=0;i<3;i++) {
      const t=(time*1.3+i/3)%1;
      ctx.beginPath();ctx.moveTo(...point(t));ctx.lineTo(...point(Math.min(1,t+.075)));ctx.stroke();
    }
    for (let i=0;i<2;i++) {
      const t=(time*1.7+i/2)%1;
      ctx.beginPath();ctx.globalAlpha=(1-t)*.7;
      ctx.ellipse(lipX+reach,trough,width*(.03+.14*t),width*(.012+.022*t),0,0,Math.PI*2);
      ctx.stroke();
    }
    ctx.globalAlpha=1;
    ctx.drawImage(spout,lipX-length*.97,top,length,height);
    ctx.restore();
  }
  function building(ctx,name,x,y,w,h,time,wheel) {
    const t=reduced.matches?0:time/1000;
    const farm=name==='farm'||name==='builtin-field';
    if(farm && wheel?.complete && wheel.naturalWidth){
      const island=name==='farm';
      const px=x+w*(island ? .687 : .747), py=y+h*(island ? .475 : .655);
      const diameter=Math.min(w*.23,h*(island ? .21 : .31));
      const post = Math.max(2,Math.round(diameter*.045));
      const deck = y+h*(island ? .598 : .891);
      ctx.fillStyle='#584131';
      ctx.fillRect(px-post,py,post*2,Math.max(0,deck-py));
      ctx.fillStyle='#927450';
      ctx.fillRect(px-post*.58,py,post*.58,Math.max(0,deck-py));
      ctx.fillStyle='#685f4c';
      ctx.fillRect(px-post*1.5,deck-post,post*3,post);
      ctx.save();
      ctx.translate(px,py);
      ctx.rotate(t*.63);
      ctx.drawImage(wheel,-diameter/2,-diameter/2,diameter,diameter);
      ctx.restore();
      const axle=Math.max(1,Math.round(diameter*.047));
      ctx.fillStyle='#573826';
      ctx.fillRect(px-axle,py-axle,axle*2,axle*2);
      ctx.fillStyle='#c78a4b';
      ctx.fillRect(px-axle*.62,py-axle*.62,axle*1.24,axle*1.24);
      const trough=y+h*(island ? .576 : .85);
      waterwheelFlow(ctx,x+w*(island ? .724 : .793),y+h*(island ? .493 : .696),
        trough,diameter*.43,t);
    }
    const pin=flames[name];
    if(!pin)return;
    const aura=name==='terrace';
    glow(ctx,x+w*pin[0],y+h*pin[1],Math.min(w,h)*.14,
      .16+Math.sin(t*5)*.065,aura?'95,233,188':'255,176,61');
    if(name==='forge'||name==='alchemy'||name==='builtin-forge'||name==='builtin-alchemy'){
      for(let i=0;i<3;i++){
        const a=(t*.58+i*.34)%1;
        const size=Math.max(1,Math.min(w,h)*.012);
        ctx.fillStyle='rgba(255,189,79,'+(.7*(1-a))+')';
        ctx.fillRect(x+w*pin[0]+Math.sin(a*5+i)*size*4,y+h*(pin[1]-.14*a),size,size);
      }
    }
  }
  function plant(ctx,sprite,x,y,w,h,time,phase,hitTime) {
    const {image,w:sw,h:sh}=sprite;
    const recoil=hitTime>=0 && hitTime<1 ? Math.sin(hitTime*12)*(.13*(1-hitTime)) : 0;
    const angle=reduced.matches?0:Math.sin(time/660+phase)*.027+recoil;
    const bottom=Math.round(sh*.78), overlap=Math.ceil(sh*.05);
    const base=y+h*bottom/sh, lower=h*(sh-bottom)/sh;
    ctx.drawImage(image,sprite.x,sprite.y+bottom,sw,sh-bottom,x,base,w,lower);
    ctx.save();
    ctx.translate(x+w*.5,base);
    ctx.rotate(angle);
    const upper=bottom+overlap;
    ctx.drawImage(image,sprite.x,sprite.y,sw,upper,-w*.5,-h*bottom/sh,w,h*upper/sh);
    ctx.restore();
  }
  function mineral(ctx,x,y,r,time,id) {
    if(reduced.matches)return;
    const pulse=(time/1500+id*.51)%1;
    if(pulse>.36)return;
    const fade=Math.sin(pulse/.36*Math.PI);
    ctx.fillStyle='rgba(255,229,159,'+fade*.8+')';
    ctx.fillRect(x-r,y-1,r*2,2);
    ctx.fillRect(x-1,y-r,2,r*2);
  }
  function hit(ctx,x,y,t,alpha,kind) {
    ctx.globalAlpha=alpha*(1-t);
    ctx.fillStyle=kind==='wood'||kind==='herb' ? '#e3c879' : '#fff0bc';
    for(let i=0;i<5;i++){
      const angle=i*2.399, distance=4+16*t;
      ctx.fillRect(Math.round(x+Math.cos(angle)*distance),Math.round(y+Math.sin(angle)*distance-4*t),2,2);
    }
  }
  const worldFrameCache=new WeakMap();
  let worldMask;
  const rimColors={ore:'#eee0b4',wood:'#eed49b',herb:'#e4edb6',land:'#eedab3',sky:'#e5e9d0'};
  function worldFrame(sprite,animation,type) {
    // The shipped atlas contains five tiers, but each wild map needs just one row or cell.
    let entry=worldFrameCache.get(sprite.image);
    if (!entry || entry.x!==sprite.x || entry.y!==sprite.y) {
      entry={x:sprite.x,y:sprite.y,frames:[]};worldFrameCache.set(sprite.image,entry);
    }
    const frame=animation%sprite.frames;
    if(entry.frames[frame])return entry.frames[frame];
    const {w,h}=sprite;
    const image=document.createElement('canvas'),mask=worldMask ||= document.createElement('canvas');
    image.width=w;image.height=h;
    if(mask.width!==w || mask.height!==h){mask.width=w;mask.height=h;}
    const out=image.getContext('2d'),ink=mask.getContext('2d');
    const src=[sprite.image,sprite.x+frame*w,sprite.y,w,h,0,0,w,h];
    ink.globalCompositeOperation='source-over';ink.clearRect(0,0,w,h);
    ink.drawImage(...src);
    ink.globalCompositeOperation='source-in';ink.fillStyle=rimColors[type];ink.fillRect(0,0,w,h);
    const edge=Math.max(2,Math.round(h*.013));
    // A sunlit outside rim and an inset dark line read against both snow and dark foliage.
    // All offsets end at or above the original root, including during plant recoil.
    out.drawImage(mask,-edge,-edge);out.drawImage(mask,edge,-edge);
    out.drawImage(mask,-edge,0);out.drawImage(mask,edge,0);
    ink.fillStyle='#283038';ink.fillRect(0,0,w,h);
    const inner=Math.max(1,Math.round(edge*.51));
    out.drawImage(mask,-inner,-inner);out.drawImage(mask,inner,-inner);
    out.drawImage(mask,-inner,0);out.drawImage(mask,inner,0);
    out.drawImage(...src);
    const art={image,x:0,y:0,w,h,frames:1};
    entry.frames[frame]=art;
    return art;
  }
  window.PixelMotion=Object.freeze({building,plant,mineral,hit,sky,worldFrame});
})();

