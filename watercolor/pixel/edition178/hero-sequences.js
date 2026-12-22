window.DongfuHeroSequence=(()=>{
  const base=new URL('./sequences/',document.currentScript.dataset.moduleUrl || document.currentScript.src);
  const files=new Map();
  const count=30,cell=480,columns=6;
  const loops=new Set(['run','run-feet','idle','flight','recall','meditate']);
  const drawn=new Set(['run','run-feet','jump']);
  const names=[...drawn,'idle','land','flight','cast','standing-cast','recall','meditate'];
  // The standing cels keep the hat, face and coat at their ground scale.
  // Both cloud layers follow the boots. Only the vertical offset eases out at landings.
  function drawCloudRide(c,x,y,height,face,time,clearance,calm){
    const phase=calm?0:time/1260;
    const blend=Math.min(1,Math.max(0,clearance/(height*.33)));
    const feet=y-height*blend*(.092+.021*Math.sin(phase*Math.PI*2));
    const cloud=DongfuHomeDetails.rideCloud;
    cloud(c,x,feet,height,face,phase,blend,false);
    const drawn=draw(c,'idle',x,feet,height,face,phase);
    cloud(c,x,feet,height,face,phase,blend,true);
    return drawn;
  }
  let runSheet=null;
  const strideSource=new Image();
  const runSize=256,runColumns=4;
  // Contact, weight transfer, push-off and swing, then repeat on the other foot.
  const runStops=[.10,.23,.38,.50,.60,.73,.88,1];
  const runTorsoOffset=[0,-3,1,4,1,-4,0,3];
  // The old white backdrop survives even in opaque flecks between the hair, collar and cuffs.
  // Then join the torso and boots at integer boundaries before any camera scaling.
  strideSource.onload=()=>{
    const w=strideSource.naturalWidth,h=strideSource.naturalHeight;
    const raw=document.createElement('canvas'),out=document.createElement('canvas');
    raw.width=out.width=w;raw.height=out.height=h;
    const a=raw.getContext('2d'),b=out.getContext('2d');
    a.drawImage(strideSource,0,0);
    try{
      const pixels=a.getImageData(0,0,w,h),d=pixels.data;
      // Flood only neutral matte connected to the exterior. Bright fabric and the
    // paper charm are enclosed by ink. Do not key out their interior highlights.
    const step=w*4,neighbors=[-step-4,-step,-step+4,-4,4,step-4,step,step+4];
    const queue=[];
    const white=i=>d[i+2]>183&&d[i]-d[i+2]<31&&d[i+1]>188;
    for(let i=0;i<d.length;i+=4){
      if(d[i+3]<20){d[i+3]=0;continue;}
      if(white(i)&&neighbors.some(offset=>d[i+offset+3]<20))queue.push(i);
    }
    while(queue.length){
      const i=queue.pop();
      if(!d[i+3])continue;
      d[i+3]=0;
      for(const offset of neighbors){
        const j=i+offset;
        if(d[j+3]&&white(j))queue.push(j);
      }
    }
    // Recover the colour of the neighbouring ink under the antialiased edge.
    // Read from a frozen copy so that facing left and right gives the same result.
    const src=d.slice();
    for(let i=0;i<src.length;i+=4){
      const alpha=src[i+3];
      if(!alpha||src[i+1]<100)continue;
      let ref=i,edge=false,solid=0;
      for(const offset of neighbors){
        const j=i+offset;
        if(!src[j+3])edge=true;
        if(src[j+3]>=224){
          solid++;
          if(src[j+1]<src[ref+1])ref=j;
        }
      }
      if(!edge)continue;
      if(!solid){d[i+3]=0;continue;}
      if(src[i+1]>src[ref+1]+16){
        for(let k=0;k<3;k++)d[i+k]=Math.min(src[i+k],src[ref+k]+6);
      }else if(alpha<208&&src[i+1]>146)d[i+3]=0;
    }
    a.putImageData(pixels,0,0);
    }catch(e){if(e.name!=='SecurityError')throw e;}
    runTorsoOffset.forEach((shift,i)=>{
      const x=i%runColumns*runSize,y=Math.floor(i/runColumns)*runSize;
      b.drawImage(raw,x,y,256,116,x,y+shift,256,116);
      b.drawImage(raw,x,y+116,256,66,x,y+116+shift,256,66-shift);
      b.drawImage(raw,x,y+182,256,74,x,y+182,256,74);
    });
    out.dataset.atlas='run-cycle';
    runSheet=out;
  };
  strideSource.src=new URL('run-cycle.webp',base).href;
  const meleeFeet=[0,4,8,12,15,19,23,27];
  // The stance bends across the flight loop. Anchor each frame at its lowest boot.
  const flightFeet=[335,335,335,336,337,338,339,340,342,344,345,346,347,347,348,
    348,348,347,347,346,345,344,342,340,339,338,337,336,335,335];
  for(const name of names){
    const image=new Image();
    image.src=new URL(name+'-30.webp'+(name==='run'?'?v=foot-contact':''),base).href;
    files.set(name,image);
  }
  // Source-space centres of the painted blue hem motif, sampled from each cel.
// Use the moving cloth as the origin of the equipment print, before world transforms.
const hem={
  'idle':[163,290,162,290,162,291,162,291,162,291,162,291,162,291,162,291,162,291,162,291,162,291,162,291,162,291,161,291,161,291,162,290,162,290,162,290,162,290,162,290,162,289,162,289,162,289,162,289,162,289,162,289,162,290,163,290,163,290,163,290],
  'flight':[112,262,113,262,113,262,113,262,114,264,114,264,114,265,114,267,114,268,114,269,114,271,113,271,113,271,113,272,112,272,111,272,111,273,111,272,110,272,111,272,110,272,110,271,111,271,111,270,111,268,110,266,112,266,111,264,111,263,112,263],
  'run-cycle':[105,173,101,171,97,167,100,164,101,177,102,174,98,163,95,155],
  'jump':[147,252,138,253,133,253,120,250,115,250,121,246,129,240,129,236,130,234,130,234,127,233,122,233,118,234,121,241,120,241,117,236,116,236,113,238,112,240,90,235,93,241,106,249,111,254,117,260,124,260,130,262,129,257,127,247,135,250,145,254],
  'land':[128,308,127,308,126,308,127,308,126,308,126,307,125,307,126,307,126,306,125,306,126,306,126,306,126,306,126,305,127,305,127,304,137,298,171,287,171,287,171,286,171,286,171,287,171,287,172,287,171,287,171,288,171,288,170,289,171,290,170,290],
  'meditate':[153,318,153,318,153,318,153,318,153,318,153,319,153,319,154,319,153,319,153,319,153,319,154,319,153,319,153,319,153,319,153,320,153,320,153,320,153,320,153,320,153,320,153,319,153,319,153,319,153,319,153,319,153,319,153,318,153,318,153,318],
  'cast':[149,320,148,320,148,320,148,321,148,321,148,321,148,321,158,309,171,292,171,292,171,292,171,292,171,292,172,291,169,292,156,296,154,297,154,297,154,296,155,296,155,296,155,296,155,296,155,296,155,296,155,296,154,296,154,297,154,297,154,297],
  'recall':[172,290,172,291,172,291,172,291,172,291,172,291,172,291,173,292,173,292,173,292,173,292,173,292,172,292,172,293,172,293,172,293,171,293,171,293,171,292,171,292,171,292,171,292,171,292,171,291,171,291,171,291,171,291,171,291,171,291,171,291],
  'standing-cast':[121,200,121,200,120,201,120,200,124,200,123,200,124,201,126,201,127,201,127,202,127,202,125,203,125,203,124,203,123,202,123,202,123,202,123,202,123,202,123,202,123,203,124,203,124,203,127,202,127,201,125,201,123,200,120,199,120,201,121,200],
  'run':[117,220,117,221,118,221,118,222,119,222,119,222,118,222,118,222,117,222,118,221,118,221,118,221,118,221,118,221,118,221,118,220,118,221,118,221,118,221,119,221,118,221,118,220,117,220,117,220,116,220,116,220,116,220,116,220,116,220,116,220]
};
function coatBox(name,frame){
  const row=hem[name==='run-feet'?'run':name],x=row[frame*2],y=row[frame*2+1];
  if(name==='run-cycle'){
  // The near hand crosses the embroidery twice per stride. Keep it above the print.
  const hand=[[105,162],[109,164],null,null,null,null,[103,159],[96,152]][frame];
  return [x-43,y-51,100,72,hand,[.02,.21,.14,.07,-.04,.18,.15,.09][frame]];
}
if(name==='idle')return [x-30,y-67,74,89,[x+31,y+3],0];
  if(name==='run'||name==='run-feet')return [x-51,y-49,122,70];
  if(name==='standing-cast')return [x-33,y-59,80,78];
  if(name==='meditate'||(name==='cast'&&frame<8))return [x-42,y-43,92,61];
  if(name==='land'&&frame<17)return [x-30,y-29,84,47];
  if(name==='flight')return [x-43,y-40,102,62,null,.24];
  if(name==='jump'&&frame>1&&frame<28)return [x-46,y-42,112,64];
  return [x-30,y-67,74,89];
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
    if(name==='run'&&runSheet){
      const runScale=height/208,width=runSize*runScale;
      if(runScale<1)c.imageSmoothingQuality='high';
      const [stride,sx,sy]=DongfuAttire.cloth(runSheet,strideFrame%runColumns*runSize,Math.floor(strideFrame/runColumns)*runSize,runSize,runSize,coatBox('run-cycle',strideFrame));
      c.drawImage(stride,sx,sy,runSize,runSize,-128*runScale,-230*runScale,width,width);
    }else{
      const fabric=coatBox(name,frame);
c.drawImage(...DongfuAttire.cloth(image,frame%columns*side,Math.floor(frame/columns)*side,side,side,fabric),side,side,
        -(standingCast?144:authored?174:172)*scale,-foot*scale,side*scale,side*scale);
    }
    if(name==='idle')DongfuAttire.sideSword(c,height,Math.sin(p*Math.PI*2));
    c.restore();
    return true;
  }
  // Each beat specifies ms, torso lean, chin tilt, shoulder and elbow (absolute
  // angles measured forward from hanging), rear arm, rise and optional reach.
  const accents=[
    // 托腮思考
    [[0],[270,3,4,46,85,10],[580,4,8,88,180,18],[1110,5,12,86,178,17,-1],
     [1520,2,3,84,174,17],[1930,3,6,86,179,14],[2200,1,2,47,98,7],[2500]],
    // 扶斗笠
    [[0],[210,3,6,45,68,20],[480,5,9,124,169,11,0,1.1],[720,1,-6,156,201,2,2,1.43],
     [1100,0,-7,159,202,2,2,1.43],[1430,2,1,86,121,8],[1770]],
    // 抱臂昂首
    [[0],[240,3,5,20,57,78],[480,-3,0,56,146,119],[760,-6,-11,53,159,118,2],
     [1420,-5,-7,52,161,119,1],[1830,-5,-10,56,156,117,2],[2110,2,2,56,80,47],[2410]],
    // 伸懒腰
    [[0],[310,6,7,12,59,54,-4],[600,-1,-5,93,121,106,1],[960,-7,-12,205,222,127,5,1.1],
     [1510,-4,-9,206,213,123,4,1.1],[1860,-6,-8,216,223,133,5,1.1],
     [2250,2,3,290,263,78,0],[2580,4,3,351,343,15,-3],[2910,0,0,360,360]],
    // 俯身掸衣摆
    [[0],[260,5,8,37,76,28,-1],[490,10,13,8,42,34,-3],[680,12,14,-32,-40,22,-4],
     [930,9,12,4,54,24,-2],[1130,11,15,-37,-48,19,-3],[1430,6,8,-15,4,14],[1810]]
  ];
  const idleParts=new Image();
  idleParts.src=new URL('../sword-parts.webp',base).href;
  const rad=Math.PI/180;
  const torso=new Path2D('M166 217L183 214L216 218L234 224V318H161L137 307V239Z');
  const boots=new Path2D('M164 311H212V345H164Z');
  const mantle=new Path2D('M184 232Q202 231 205 251L206 297L189 304L170 297L174 256Z');
  const fingers=new Path2D('M-7 2H7L8 10Q6 15 4 13Q2 17 0 14Q-3 16 -4 13Q-8 14 -7 10Z');
  const cuff=new Path2D('M-14 -2Q-12 -14 0 -14Q10 -14 12 -4L15 20Q13 27 0 26Q-10 26 -15 21Z');
  function accentPose(c,x,y,height,face,id,elapsed){
    const idle=files.get('idle');
    if(!idle.naturalWidth||!idleParts.naturalWidth)return false;
    const keys=accents[id];
    let k=1;
    while(k<keys.length-1&&elapsed>keys[k][0])k++;
    const a=keys[k-1],b=keys[k],u=Math.min(1,Math.max(0,(elapsed-a[0])/(b[0]-a[0])));
    const mix=(i,d=0)=>(a[i]??d)+((b[i]??d)-(a[i]??d))*u*u*(3-2*u);
    const [im,sx,sy]=DongfuAttire.cloth(idle,0,0,cell,cell,coatBox('idle',0));
    const cut=(path)=>{c.save();c.clip(path);c.drawImage(im,sx+128,sy+208,112,144,128,208,112,144);c.restore();};
    const reach=mix(7,1);
    function arm(rear,upper,lower){
      c.save();c.translate(rear?202:190,244-(reach-1)*23);
      c.rotate(-upper*rad);
      c.save();c.scale(1,reach);c.clip(cuff);
      c.drawImage(im,sx+175,sy+232,31,44,-15,-14,31,40);c.restore();
      c.translate(0,19*reach);
      c.rotate((upper-lower)*rad);
      c.scale(1,reach);
      c.save();c.translate(1,20);c.clip(fingers);
      c.drawImage(idleParts,193,134,21,21,-10,0,21,21);c.restore();
      c.clip(cuff);
      c.drawImage(im,sx+175,sy+232,31,54,-15,-14,31,41);
      c.restore();
    }
    c.save();c.translate(x,y);c.scale(face*height/221,height/221);c.translate(-172,-342);
    c.imageSmoothingQuality='high';
    cut(boots);
    c.translate(186,303-mix(6));c.rotate(mix(1)*rad);c.translate(-186,-303);
    if(mix(5)>6)arm(true,id===2?mix(5)*.44:mix(5),id===2?mix(5)*1.84:mix(5));
    c.drawImage(im,sx+174,sy+223,29,9,174,208,29,18);
    cut(torso);
    // Uncover the continuing fold of the equipped cloak beneath the lifted hand.
    c.save();c.clip(mantle);c.translate(349,0);c.scale(-1,1);
    c.drawImage(im,sx+141,sy+235,36,71,141,230,36,74);c.restore();
    c.save();c.translate(182,216);c.rotate(mix(2)*rad);
    c.drawImage(idleParts,3,3,148,125,-82,-98,148,125);c.restore();
    c.save();c.translate(172,342);DongfuAttire.sideSword(c,221,0,true);c.restore();
    arm(false,mix(3),mix(4));
    c.restore();return true;
  }
  // Only the active side-view actor owns a timer. Interruption never queues a pose.
  const idleTimers=new WeakMap();
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  function flourish(c,x,y,h,face,now,free){
    let s=idleTimers.get(c);
    if(!s){s={last:-1};idleTimers.set(c,s);}
    if(!free||calm.matches){s.next=null;return false;}
    if(s.next==null||now<s.seen||now-s.seen>550||s.face!==face){
      s.next=now+7000+Math.random()*6000;s.face=face;s.start=null;
    }
    s.seen=now;
    if(now<s.next)return false;
    if(s.start==null){
      const pick=Math.floor(Math.random()*(accents.length-(s.last<0?0:1)));
      s.last=s.last>=0&&pick>=s.last?pick+1:pick;
      s.start=now;
    }
    const elapsed=now-s.start;
    if(elapsed>=accents[s.last].at(-1)[0]){s.next=null;return false;}
    return accentPose(c,x,y,h,face,s.last,elapsed);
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
    if(!Number.isFinite(gait)||!runSheet||!seal.naturalWidth)
      return draw(c,'standing-cast',x,y,height,face,8.25/30);
    const phase=(gait%1+1)%1,frame=runStops.findIndex(stop=>phase<stop);
    const sx=frame%4*256,sy=Math.floor(frame/4)*256;
    c.save();c.translate(x,y);c.scale(face*height/224,height/224);
    c.save();c.scale(.72,.83);c.translate(-128,-230);c.clip(bootCuts[frame%4]);
    c.drawImage(runSheet,sx,sy,256,256,0,0,256,256);c.restore();
    c.translate(-144,-251);c.clip(sealBody);
    c.drawImage(...DongfuAttire.cloth(seal,512,256,256,256,coatBox('standing-cast',8)),256,256,0,0,256,256);c.restore();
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
  // Reverse the landing cels into a kneel, then roll over the planted hand.
  // These contact points are relative to the foot pivot in the 480px land cel.
  function drawCollapse(canvas,face,elapsed,calm){
    const c=canvas.getContext('2d'),t=calm?1250:elapsed;
    const fall=Math.max(0,Math.min(1,(t-490)/490));
    const settle=Math.max(0,Math.min(1,(t-980)/320));
    const angle=fall*fall*1.49-.12*Math.sin(Math.PI*settle)*(1-settle);
    const s=Math.sin(angle),v=Math.cos(angle);
    const ground=Math.max(0,38*s-4*v,54*s-18*v,75*s-99*v);
    c.clearRect(0,0,canvas.width,canvas.height);
    c.save();
    c.translate(canvas.width/2,canvas.height-18);
    c.scale(face,1);
    c.translate(-42+40*(1-v),-ground);
    c.rotate(angle);
    const phase=Math.max(0,.72-.72*t/720);
    draw(c,'land',0,0,221,1,phase,0,.055*Math.sin(Math.min(1,t/490)*Math.PI));
    c.restore();
  }
  return {draw,flourish,drawCloudRide,count,runPhase,drawCarry,drawCast,drawJump,drawCollapse};
})();
