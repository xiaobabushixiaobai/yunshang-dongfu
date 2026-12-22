(() => {
  'use strict';
  // Near leaves follow the same world positions as the new bamboo props.
  const scale=1;
  // Follow the painted banks, not a vertical rectangle. Each channel is traced
  // [lip centre, lip y, foot centre, foot y, lip width, foot width, spray].
  // Hidden sections behind bridges and rocks are deliberately separate.
  const streams={
    // Leave icicles and the frozen cliff edges still. Only the open cascades flow.
    wild1:[960,[
      [199,254,199,293,12,14,0],[188,299,187,310,40,46,0],
      [196,318,198,353,24,23,1],[187,360,186,372,54,56,0],
      [541,184,541,201,25,28,0],[512,206,514,225,17,20,0],
      [544,216,545,240,25,27,0],[544,247,544,308,19,16,1],
      [544,314,544,324,27,28,0],[543,328,542,349,38,39,0],
      [750,276,749,352,14,14,0],[116,471,116,481,29,31,0],
      [105,486,105,504,22,24,0]
    ]]
  };
  const groves=[
    [643,650,37,1],[1350,650,27,-1],[1588,650,30,1],[2250,650,39,-1],
    [44,804,36,1],[2270,804,39,-1],[1662,960,44,1],[2600,960,34,-1],
    [1005,484,30,-1],[1873,484,43,1],[570,324,40,-1],[1701,162,30,-1]
  ];
  const still=matchMedia('(prefers-reduced-motion: reduce)');
  let sprig, mist;

  function bambooSprite(image) {
    if(sprig || !image?.naturalWidth)return sprig;
    const canvas=document.createElement('canvas');
    canvas.width=380;canvas.height=292;
    const c=canvas.getContext('2d');
    c.scale(2,2);c.translate(-123,0);
    c.beginPath();
    const outline=[[123,38],[155,1],[312,0],[312,99],[258,108],[243,143],[224,139],
      [220,115],[222,92],[217,78],[204,76],[199,82],[123,82]];
    outline.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
    c.closePath();c.clip();
    c.drawImage(image,0,0,325,325*image.naturalHeight/image.naturalWidth);
    sprig=canvas;
    return sprig;
  }

  function spraySprite(){
    if(mist)return mist;
    mist=document.createElement('canvas');
    mist.width=108;mist.height=40;
    const c=mist.getContext('2d');
    for(const [x,y,r] of [[23,24,18],[45,17,17],[53,24,15],[68,21,16],[85,26,15]]){
      const wash=c.createRadialGradient(x,y,0,x,y,r);
      wash.addColorStop(0,'rgba(232,250,237,.66)');
      wash.addColorStop(1,'rgba(220,242,230,0)');
      c.fillStyle=wash;c.fillRect(x-r,y-r,2*r,2*r);
    }
    return mist;
  }

  function water(c,visible,time,region){
    const sheet=streams[region];
    if(!sheet||still.matches)return;
    const [width,channels]=sheet,k=(DongfuRegionTerrain[region]?.bounds?.w||1920)/width;
    flow(c,time,channels,k,visible);
  }

  function flow(c,time,channels,k=1,visible){
    if(time==null||still.matches)return;
    const t=time*.001,alpha=c.globalAlpha;
    c.save();c.scale(k,k);c.lineCap='round';c.imageSmoothingEnabled=true;
    for(const [x,y,bx,by,w,bw,foam] of channels){
      const span=Math.max(w,bw),h=by-y;
      if(visible&&!visible((Math.min(x,bx)-span)*k,y*k,(2*span+Math.abs(bx-x))*k,(h+4)*k))continue;
      const count=Math.min(19,Math.ceil(span*.45)+2);
      for(let i=0;i<count;i++){
        const a=(i*.618+x*.31)%1,offset=(a-.5)*.85;
        // Decouple phase from horizontal spacing to avoid a row of parallel dashes.
        const phase=((i+3)*(i+7)*.13753+y*.041)%1;
        const p=(t*(.86+.55*a)+phase)%1;
        // The water curls over the lip before accelerating into a vertical fall.
        const s=p*(.48+.52*p),end=Math.min(1,s+.055+.17*a);
        const top=x+offset*w,bottom=bx+offset*bw;
        const startX=bottom+(top-bottom)*(1-s)**4,endX=bottom+(top-bottom)*(1-end)**4;
        c.globalAlpha=alpha*(.27+.43*a)*Math.sin(Math.PI*p);
        c.lineWidth=Math.min(span>40?5:1.7,.52+span*(span>40?.073:.027))*(.7+.6*a);
        c.strokeStyle=i%4?'#fffff4':'#a1e7e1';
        c.beginPath();c.moveTo(startX,y+s*h);
        c.quadraticCurveTo(endX,y+(s+(end-s)*.42)*h,endX,y+end*h);c.stroke();
      }
      if(foam){
        const spread=bw*(1.45+.1*Math.sin(t*3+x));
        const foamH=Math.max(8,bw*.45);
        c.globalAlpha=alpha*.73;c.drawImage(spraySprite(),bx-spread/2,by-foamH*.6,spread,foamH);
      }
    }
    c.restore();
  }

  function leaves(c,visible,time,player,image) {
    const art=bambooSprite(image);
    if(!art)return;

    const heroX=(player.x+player.w/2)/scale,feet=(player.y+player.h)/scale;
    c.save();c.scale(scale,scale);c.imageSmoothingEnabled=true;
    for(const [x,y,h,face] of groves){
      if(!visible((x-h)*scale,(y-h)*scale,2*h*scale,(h+2)*scale))continue;
      const dx=heroX-x;
      const contact=Math.max(0,1-Math.abs(dx)/12)*Math.max(0,1-Math.abs(feet-y)/11);
      const wind=-.12*DongfuSeasonGarden.breeze(x,y,time);
      const bend=still.matches?0:wind-contact*.12*Math.tanh(dx/2);
      c.save();c.translate(x,y);c.transform(face,0,bend,1,0,0);
      c.globalAlpha=.88-.23*contact;
      c.drawImage(art,-h*.75,-h,h*190/146,h);c.restore();
    }
    c.restore();
  }
  window.DongfuBambooLife={water,flow,leaves};
})();
