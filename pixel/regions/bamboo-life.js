(() => {
  'use strict';
  // Anchors were sampled on the 720 × 405 painting. Both layers use its world transform.
  const scale=1920/720;
  const falls=[[76,221,7,24],[366,288,7,28],[442,263,8,27],[606,167,6,21],[396,349,9,17]];
  const groves=[
    [41,94,14,-1], [262,143,17,1], [419,79,19,-1], [532,173,15,1],
    [684,306,21,-1], [115,383,14,1], [269,384,13,-1],
    [480,380,14,1], [606,380,14,-1], [701,366,20,1]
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

  function water(c,visible,time){
    const t=still.matches?0:time*.001;
    c.save();c.scale(scale,scale);c.lineCap='round';
    for(const [x,y,w,h] of falls){
      if(!visible((x-w*2)*scale,(y-2)*scale,4*w*scale,(h+10)*scale))continue;
      for(let i=0;i<5;i++){
        const phase=(t*(.55+i*.06)+i*.37)%1;
        const px=x+(i/4-.5)*w*.65+.18*Math.sin(phase*6+i);
        const top=y+phase*h*.76, len=h*(.12+.05*Math.sin(i));
        c.globalAlpha=.18+.33*Math.sin(phase*Math.PI);
        c.lineWidth=.46+i%2*.2;c.strokeStyle='#f5fff5';c.beginPath();
        c.moveTo(px,top);c.quadraticCurveTo(px-.4,top+len*.55,px-.12,top+len);c.stroke();
      }
      const spread=w*(2.4+.3*Math.sin(t*1.6+x));
      c.globalAlpha=.55;c.drawImage(spraySprite(),x-spread/2+Math.sin(t+x)*.65,y+h-3.5,spread,6);
    }
    c.restore();
  }

  function leaves(c,visible,time,player,image) {
    const art=bambooSprite(image);
    if(!art)return;
    const t=still.matches?0:time*.001;
    const heroX=(player.x+player.w/2)/scale,feet=(player.y+player.h)/scale;
    c.save();c.scale(scale,scale);c.imageSmoothingEnabled=true;
    for(const [x,y,h,face] of groves){
      if(!visible((x-h)*scale,(y-h)*scale,2*h*scale,(h+2)*scale))continue;
      const dx=heroX-x;
      const contact=Math.max(0,1-Math.abs(dx)/12)*Math.max(0,1-Math.abs(feet-y)/11);
      const wind=.035*Math.sin(t*1.4+x)+.018*Math.sin(t*2.3+y);
      const bend=still.matches?0:wind-contact*.12*Math.tanh(dx/2);
      c.save();c.translate(x,y);c.transform(face,0,bend,1,0,0);
      c.globalAlpha=.88-.23*contact;
      c.drawImage(art,-h*.75,-h,h*190/146,h);c.restore();
    }
    c.restore();
  }
  let crossingLayer,layerStairs;
  function drawCrossings(c,x,y,w,h,stairs){
    if(stairs!==layerStairs){
      crossingLayer=document.createElement('canvas');
      crossingLayer.width=1920;crossingLayer.height=1080;
      const ink=crossingLayer.getContext('2d');
      ink.lineCap='round';ink.lineJoin='round';
      const terrain=DongfuRegionTerrain.wild2;
      const painted=new Set([...terrain.previous.stairs,...terrain.stairs.slice(0,3)].map(line=>JSON.stringify(line)));
      function stroke(ax,ay,bx,by,color,width){
        ink.beginPath();ink.moveTo(ax,ay);ink.lineTo(bx,by);
        ink.strokeStyle=color;ink.lineWidth=width;ink.stroke();
      }
      for(const line of stairs){
        if(painted.has(JSON.stringify(line)))continue;
        for(let i=1;i<line.length;i++){
          const [ax,ay]=line[i-1],[bx,by]=line[i],dx=bx-ax,dy=by-ay,length=Math.hypot(dx,dy);
          if(length<5)continue;
          const ladder=Math.abs(dy)>Math.abs(dx)*.82;
          if(ladder){
            // A pair of bamboo poles bound with split cane. The rungs straddle the foot route.
            for(const side of [-8,8]){
              stroke(ax+side,ay,bx+side,by,'#685638',4.4);
              stroke(ax+side-.5,ay,bx+side-.5,by,'#b5a973',2.5);
            }
            const rungs=Math.max(2,Math.round(length/12));
            for(let j=0;j<=rungs;j++){
              const t=j/rungs,px=ax+t*dx,py=ay+t*dy;
              stroke(px-10,py+1,px+10,py+1,'#765f40',3.5);
              stroke(px-9,py-.3,px+9,py-.3,'#dbc692',1.9);
            }
          }else{
            stroke(ax,ay+3,bx,by+3,'#716147',6);
            stroke(ax,ay+.5,bx,by+.5,'#d0b57c',3.5);
            const bays=Math.max(1,Math.ceil(length/33));
            for(let j=0;j<=bays;j++){
              const t=j/bays,px=ax+dx*t,py=ay+dy*t;
              stroke(px,py+3,px,py-12,'#8d7752',2.5);
              if(j===bays)break;
              ink.beginPath();ink.moveTo(px,py-10);
              ink.quadraticCurveTo(px+dx/(2*bays),py-6+dy/(2*bays),px+dx/bays,py-10+dy/bays);
              ink.lineWidth=1.6;ink.strokeStyle='#8f805a';ink.stroke();
            }
          }
        }
      }
      layerStairs=stairs;
    }
    c.drawImage(crossingLayer,x,y,w,h);
  }
  window.DongfuBambooLife={water,leaves,drawCrossings};
})();
