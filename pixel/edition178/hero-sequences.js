window.DongfuHeroSequence=(()=>{
  const base=new URL('./sequences/',document.currentScript.dataset.moduleUrl || document.currentScript.src);
  const files=new Map();
  const count=30,cell=480,columns=6;
  const loops=new Set(['run','run-feet','idle','flight','recall','meditate']);
  const drawn=new Set(['run','run-feet','jump']);
  const names=[...drawn,'idle','land','flight','cast','standing-cast','recall','meditate'];
  const climb=new Image();
  climb.src=new URL('climb.webp',base).href;
  // Keep the painted footfalls. Mask the old waving arms along the cloak seams,
  // then hinge two bent sleeves behind the shoulders, driven by climb distance.
  // [left shoulder, right shoulder, height, left seam, right seam]
  const seam=[
    [149,243,246,'L159 269Q144 310 121 356','L240 268Q251 311 279 356'],
    [146,241,242,'L150 262Q133 301 103 352','L237 259Q239 284 268 335'],
    [139,235,231,'L147 240Q126 257 127 302L113 347','L230 242L257 275L282 304'],
    [143,237,245,'L149 266Q129 302 103 345','L231 263Q247 302 276 345'],
    [146,242,246,'L156 269Q144 308 119 350','L236 268Q249 311 284 353'],
    [151,244,243,'L159 265Q149 291 126 331','L243 261Q257 296 286 351'],
    [151,243,237,'L155 259Q132 274 102 315','L247 253Q251 294 269 323'],
    [147,245,245,'L152 266Q136 310 111 352','L236 267Q246 302 276 351']
  ];
  const coats=seam.map(([l,r,y,left,right],i)=>{
    // The sleeve passes behind the head. Follow the brim and keep the ribbon free.
    const crown=i===2?'M0 148L78 134L92 115L121 95V0H384V147':
      i===6?'M0 0H262V92L305 116L330 139H384V153':'M0 0H384V159';
    const collar=i===2?'L92 156L114 162L117 193L137 213':
      i===6?'L106 184L117 214L142 226':'L106 177L112 196L126 211L143 223';
    const tag=i===2?'L330 155L322 222L279 229L272 184L254 210L229 223':
      i===5?'L332 165L306 177L313 226L282 230L276 189L252 216':
      i===6?'L330 161L309 169L311 229L281 231L278 182L242 211':
      'L324 173L316 232L281 239L273 183L255 213';
    // Clip the left and right edges separately so the asymmetrical hem stays intact.
    return [
      new Path2D(crown+tag+'L'+r+' '+y+right+'L312 376V512H0Z'),
      new Path2D('M0 0V'+(i===2?154:182)+collar+'L'+l+' '+y+left+'L78 370V512H384V0Z')
    ];
  });
  const sleeve=new Path2D('M77 193H115L114 222L125 234L144 233L156 248L152 269L136 289H77Z');
  function drawClimb(c,x,y,height,phase){
    if(!climb.naturalWidth)return false;
    const cycle=(phase%1+1)%1,frame=Math.floor(cycle*8),row=frame>>2;
    const k=height/414,center=[197,196,200,193,197,195,196,198][frame];
    const [left,right,shoulder]=seam[frame],lift=Math.sin(cycle*Math.PI*2);
    c.save();c.translate(x,y);c.scale(k,k);c.translate(-center,row-454);
    for(const side of [1,-1]){
      c.save();c.translate(side>0?left+10:right-10,shoulder+16);c.scale(side,1);
      c.rotate(-.53+.38*side*lift);c.translate(-144,-254);c.clip(sleeve);
      c.drawImage(...DongfuAttire.cloth(climb,1152,0,384,512,[73,226,222,142]),384,512,0,0,384,512);c.restore();
    }
    for(const mask of coats[frame])c.clip(mask);
    c.drawImage(...DongfuAttire.cloth(climb,(frame%4)*384,row*512,384,512,[73,226,222,142]),384,512,0,0,384,512);
    c.restore();return true;
  }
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
    if(name==='run'||name==='jump'){
      const lift=name==='jump'?-.13:0;
      DongfuAttire.sword(c,0,(-.34+lift)*height,-height*.45,(-.12+lift)*height);
    }
    if(name==='run'&&runSheet.naturalWidth){
      const runScale=height/208,width=runSize*runScale;
      const [stride,sx,sy]=DongfuAttire.cloth(runSheet,strideFrame%runColumns*runSize,Math.floor(strideFrame/runColumns)*runSize,runSize,runSize,[58,118,100,75]);
      const dx=-128*runScale,dy=-230*runScale,shift=runTorsoOffset[strideFrame];
      // Settle the head and shoulders, blend the displacement through the torso, and keep the feet anchored.
      const upper=116,waist=182;
      c.drawImage(stride,sx,sy,runSize,upper,dx,dy+shift*runScale,width,upper*runScale);
      c.drawImage(stride,sx,sy+upper,runSize,waist-upper,dx,dy+(upper+shift)*runScale,width,(waist-upper-shift)*runScale);
      c.drawImage(stride,sx,sy+waist,runSize,runSize-waist,dx,dy+waist*runScale,width,(runSize-waist)*runScale);
    }else{
      const fabric=standingCast?[89,134,80,78]:authored?[73,215,133,58]:
        name==='meditate'?[107,278,98,60]:[132,223,74,89];
      c.drawImage(...DongfuAttire.cloth(image,frame%columns*side,Math.floor(frame/columns)*side,side,side,fabric),side,side,
        -(standingCast?144:authored?174:172)*scale,-foot*scale,side*scale,side*scale);
    }
    if(name==='idle')DongfuAttire.sideSword(c,height,Math.sin(p*Math.PI*2));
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
    c.drawImage(...DongfuAttire.cloth(seal,512,256,256,256,[89,134,80,78]),256,256,0,0,256,256);c.restore();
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
    return draw(c,'jump',x,y,height,face,phase);
  }
  return {draw,drawClimb,count,runPhase,drawCarry,drawCast,drawJump};
})();
