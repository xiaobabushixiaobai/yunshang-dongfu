window.DongfuHeroSequence=(()=>{
  const base=new URL('./sequences/',document.currentScript.dataset.moduleUrl || document.currentScript.src);
  const files=new Map();
  const count=30,cell=480,columns=6;
  const loops=new Set(['run','run-feet','idle','flight','recall','meditate']);
  const drawn=new Set(['run','run-feet','jump','swing0','swing1','swing2','swing0-upper','swing1-upper','swing2-upper']);
  const names=[...drawn,'idle','land','flight','cast','standing-cast','recall','meditate'];
  const runSheet=new Image();
  runSheet.src=new URL('run-cycle.webp',base).href;
  const runSize=256,runColumns=4;
  // Contact, weight transfer, push-off and swing, then repeat on the other foot.
  const runStops=[.10,.23,.38,.50,.60,.73,.88,1];
  const runTorsoOffset=[0,-3,1,4,1,-4,0,3];
  const meleeFeet=[0,4,8,12,15,19,23,27];
  // The stance bends across the flight loop. Anchor each frame at its lowest boot.
  const flightFeet=[335,335,335,336,337,338,339,340,342,344,345,346,347,347,348,
    348,348,347,347,346,345,344,342,340,339,338,337,336,335,335];
  for(const name of names){
    const image=new Image();
    image.src=new URL(name+'-30.webp'+(name==='run'?'?v=foot-contact':''),base).href;
    files.set(name,image);
  }
  function draw(c,name,x,y,height,face,progress,compression=0,lean=0){
    const image=files.get(name);
    if(!image?.complete||!image.naturalWidth)return false;
    const p=loops.has(name)?((progress%1)+1)%1:Math.max(0,Math.min(1,progress));
    const authored=drawn.has(name);
    const standingCast=name==='standing-cast';
    const side=standingCast?256:authored?384:cell;
    const running=name==='run'||name==='run-feet';
    const strideFrame=running?runStops.findIndex(stop=>p<stop):0;
    const frame=running?meleeFeet[strideFrame]:Math.min(count-1,Math.floor(p*count));
    const scale=authored||standingCast?height/224:height/(52*4.25);
    const foot=standingCast?251:name==='flight'?flightFeet[frame]:authored?305:342;
    c.save();c.translate(x,y);c.scale((face<0?-1:1)*(1+compression*.6),1-compression);
    if(lean&&!running)c.transform(1,0,-lean,1,0,0);
    c.imageSmoothingEnabled=true;
    if(name==='run'&&runSheet.naturalWidth){
      const runScale=height/208,width=runSize*runScale;
      const sx=strideFrame%runColumns*runSize,sy=Math.floor(strideFrame/runColumns)*runSize;
      const dx=-128*runScale,dy=-230*runScale,shift=runTorsoOffset[strideFrame];
      // Settle the head and shoulders, blend the displacement through the torso, and keep the feet anchored.
      const upper=116,waist=182;
      c.drawImage(runSheet,sx,sy,runSize,upper,dx,dy+shift*runScale,width,upper*runScale);
      c.drawImage(runSheet,sx,sy+upper,runSize,waist-upper,dx,dy+(upper+shift)*runScale,width,(waist-upper-shift)*runScale);
      c.drawImage(runSheet,sx,sy+waist,runSize,runSize-waist,dx,dy+waist*runScale,width,(runSize-waist)*runScale);
    }else{
      c.drawImage(image,frame%columns*side,Math.floor(frame/columns)*side,side,side,
        -(standingCast?144:authored?174:172)*scale,-foot*scale,side*scale,side*scale);
    }
    c.restore();
    return true;
  }
  // One full left-right stride per 84 world units of actual ground travel.
  const runPhase=distance=>distance/84;
  // Trace the coat hem on the hand-seal pose and the boot tops on each running pose.
  const sealBody=new Path2D('M0 0H256V208H177L173 213L171 221L158 225L145 228L126 228L106 224L96 219L89 210H0Z');
  const bootCuts=[
    'M56 184L80 186L104 206L130 210L153 201L166 189L205 185',
    'M52 171L73 177L91 195L118 206L143 209L160 197L174 187L205 185',
    'M51 178L76 180L97 198L131 202L145 192L156 176L169 164L203 164',
    'M52 174L80 172L96 187L123 194L142 188L157 166L176 156L204 157'
  ].map(path=>new Path2D(path+'V256H48Z'));
  function drawCarry(c,x,y,height,face,gait){
    const seal=files.get('standing-cast');
    if(!Number.isFinite(gait)||!runSheet.naturalWidth||!seal.naturalWidth)
      return draw(c,'standing-cast',x,y,height,face,8.25/30);
    const phase=(gait%1+1)%1,frame=runStops.findIndex(stop=>phase<stop);
    const sx=frame%4*256,sy=Math.floor(frame/4)*256;
    c.save();c.translate(x,y);c.scale(face*height/224,height/224);
    c.save();c.scale(.72,.83);c.translate(-128,-230);c.clip(bootCuts[frame%4]);
    c.drawImage(runSheet,sx,sy,256,256,0,0,256,256);c.restore();
    c.translate(-144,-251);c.clip(sealBody);
    c.drawImage(seal,512,256,256,256,0,0,256,256);c.restore();
    return true;
  }
  function drawCast(c,x,y,height,face,progress,feetProgress){
    if(!Number.isFinite(feetProgress)||!files.get('run-feet').naturalWidth)
      return draw(c,'standing-cast',x,y,height,face,progress);
    if(!files.get('standing-cast').naturalWidth)return false;
    const hem=y-height*.13;
    c.save();c.beginPath();c.rect(x-height,hem,height*2,height);c.clip();
    draw(c,'run-feet',x,y,height,face,feetProgress);c.restore();
    c.save();c.beginPath();c.rect(x-height,y-height*1.5,height*2,hem-y+height*1.5);c.clip();
    draw(c,'standing-cast',x,y,height,face,progress);c.restore();return true;
  }
  function drawJump(c,x,y,height,face,verticalSpeed,launched,reducedMotion){
    const ascent=Math.min(1,Math.max(0,-verticalSpeed));
    const descent=Math.min(1,Math.max(0,verticalSpeed));
    // Hold the tucked silhouette near the apex; extend toward the ground late.
    const phase=verticalSpeed<0?.42-.31*ascent:launched?.42+.36*descent*descent:.5+.28*descent;
    const stretch=reducedMotion?0:-.045*Math.max(ascent,descent);
    return draw(c,'jump',x,y,height,face,phase,stretch);
  }
  function drawLanding(c,x,y,height,face,recovery,weight,reducedMotion){
    // Get through the similar crouch frames quickly and leave time for the rise.
    const progress=recovery*(2-recovery);
    const compression=reducedMotion?0:.035*weight*(1-progress);
    return draw(c,'land',x,y,height,face,progress,compression) ||
      draw(c,'jump',x,y,height,face,.8+.2*progress,compression);
  }
  function movingSwing(c,name,x,y,height,face,progress,feetProgress){
    const upper=files.get(name+'-upper'),feet=files.get('run-feet');
    if(!upper?.naturalWidth||!feet?.naturalWidth)return draw(c,name,x,y,height,face,progress);
    draw(c,'run-feet',x,y,height,face,feetProgress);
    return draw(c,name+'-upper',x,y,height,face,progress);
  }
  return {draw,count,runPhase,drawCarry,drawCast,drawJump,drawLanding,movingSwing};
})();
