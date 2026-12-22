// One actor per trial. Local timing, pose, hit geometry and art travel together.
// A cast can paint several hazards but damages at most once, even across a dodge.
window.DongfuBossArts=(()=>{
  'use strict';
  // [name, move, preparation ms, action ms, pose sequence]
  // First entry is the basic. Fourth unlocks at half health. Pose keys are ms
  // relative to release, negative keys are scaled with the warning duration.
  // 0..5 breathing, 6 brace, 7 strike, 8 defeat, 9..12 individual action cels.
  const scores=[
    [
      ['裂竹爪','claw',820,360,[[-620,6],[-280,9],[50,10],[260,6]]],
      ['穿林扑','rush',1110,630,[[-810,6],[-260,10],[0,7],[100,12],[390,10],[520,6]]],
      ['啸风旋','twister',1080,1430,[[-760,2],[-420,11],[350,9],[540,11],[940,3]]],
      ['风翼俯冲','swoop',1190,910,[[-1120,6],[-890,9],[470,10],[760,6]]]
    ],[
      ['潮生','tide',890,1330,[[-630,6],[-110,9],[290,7],[520,2]]],
      ['三叠泉','spring',1120,830,[[-880,9],[-80,10],[250,6],[430,10],[670,4]]],
      ['回澜涡','vortex',1180,1530,[[-960,6],[-570,11],[-210,12],[750,11],[1180,6]]],
      ['龙游天河','rain',1370,1850,[[-1260,10],[-1040,9],[1510,11],[1720,6]]]
    ],[
      ['引魂火','wisp',870,820,[[-570,6],[-270,9],[170,3]]],
      ['月牙回锋','crescent',1050,1500,[[-800,9],[-190,6],[-60,10],[430,5],[1250,6]]],
      ['双影迷踪','mirage',1170,940,[[-980,10],[-420,6],[0,10],[390,6],[740,3]]],
      ['九曜星落','stars',1320,1440,[[-1160,9],[-750,12],[930,9],[1190,4]]]
    ],[
      ['撼山拳','fist',840,420,[[-690,6],[-210,11],[-30,7],[250,6]]],
      ['寒川震','quake',1160,1080,[[-1030,11],[-690,9],[-40,10],[710,6]]],
      ['玄冰围城','wall',1260,1310,[[-930,6],[-500,10],[0,11],[430,7],[900,2]]],
      ['极地霜轮','wheel',1370,1740,[[-1130,9],[-680,12],[610,11],[950,12],[1480,5]]]
    ],[
      ['陨石环','orbit',920,1390,[[-740,6],[-460,9],[520,10],[1090,2]]],
      ['地脉喷发','rift',1120,1320,[[-960,9],[-430,10],[40,6],[370,10],[980,4]]],
      ['赤炎吐息','jet',1210,1050,[[-1000,10],[-580,7],[-130,12],[730,6]]],
      ['焚天熔日','sun',1400,1600,[[-1310,6],[-940,11],[630,9],[820,10],[1240,5]]]
    ]
  ];
  const palette=['#abd997','#81ece4','#e1befc','#abebff','#ffb361'];
  const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
  const mix=(x,y,k)=>x+(y-x)*k;
  const phase=(t,ms)=>clamp(t/ms,0,1);
  const ease=k=>k*k*(3-2*k);
  const tau=2*Math.PI;
  const effects=new Image(),casts=new Image();
  effects.src='pixel/regions/spirits/boss-effects.webp';
  casts.src='pixel/regions/spirits/boss-casts.webp?v=hd88';
  function plan(n,kind,at,player,ground,fury,warn){
    const row=kind.row,from=n.bossX,px=player.x+player.w/2;
    if(fury&&!n.fury){n.fury=true;n.beat=0;}
    const seq=fury?[3,1,0,2,0,1,2,0]:[0,1,0,2,1,0,2];
    const beat=n.beat||0;
    n.beat=beat+1;
    let slot=seq[beat%seq.length];
    // A melee guardian closes the gap with an existing art; no extra moves.
    if(!slot&&(row===0||row===3)&&Math.abs(px-from)>138)slot=row===0?1:2;
    const [name,type,warnMs,duration]=scores[row][slot];
    // Multipliers on raw attack. No direct percentage damage or HP floor.
    const power=slot===0?1:slot===3?5/2:5/3;
    const wind=Math.max(700,warnMs*warn/540*(fury ? .91 : 1));
    const x=clamp(px,560,1450),face=Math.sign(px-from)||n._dir||-1;
    let to=x;
    if(type==='rush')to=from+face*clamp(Math.abs(px-from)+64,184,402);
    if(type==='rain')to=x+face*100;
    const flying=slot===3&&!!kind.flight;
    const art={type,name,from,x,endX:clamp(to,626,1384),face,ground,wind,duration,power,flying,row,slot,
      at:at+wind,aimY:player.y+player.h*.5,hits:false,basic:slot===0,fury};
    n.chasing=false;n.windFace=n._dir=face;n.braceAt=at;n.strikeAt=art.at;
    n.bossArt=art;
    return art;
  }
  function pose(a,now){
    const [,,wind,,keys]=scores[a.row][a.slot];
    const t=now-a.at,ms=t<0?t*wind/a.wind:t;
    let frame=1;
    for(const [start,cel] of keys){
      if(start>ms)break;
      frame=cel;
    }
    return frame;
  }
  function wings(a,now){
    const t=now-a.at,rise=t+a.wind;
    if(a.type==='swoop'){
      if(t>=0)return 8;
      return t>=-225?6:[0,1,2,3,4,5,2,1][Math.floor(rise/90)%8];
    }
    if(t>=1100)return 8;
    if(t>=-150&&t<215)return 7;
    return [1,2,3,4,5,4,3,2,1,0,6][Math.floor(rise/113)%11];
  }
  function altitude(a,t){
    const p=phase(t+a.wind,a.wind);
    switch(a.type){
      case 'swoop':return 86*ease(phase(p-.25,.47))*(1-phase(t,470)**2);
      case 'rain':return (99+18*Math.sin(t/264))*ease(phase(p-.19,.68))*(1-ease(phase(t-1070,475)));
      case 'rush':return 21*Math.sin(Math.PI*phase(t,385));
      case 'sun':return 27*ease(p)*(1-ease(phase(t-600,460)));
      default:return 0;
    }
  }
  function position(a,t){
    if(a.type==='rush')return mix(a.from,a.endX,phase(t,385));
    if(a.type==='swoop')return mix(a.from,a.endX,ease(phase(t,470)));
    if(a.type==='rain')return mix(a.from,a.endX,ease(phase(t,1180)));
    if(a.type==='fist')return clamp(a.from+a.face*21*Math.sin(phase(t,370)*Math.PI),626,1384);
    return a.from;
  }
  // Zones are the only source of live damage and active VFX. Centres and half
  // extents are in world units, time relative to release. No wall-clock timers.
  function zones(a,t,emit){
    const {x,from,face,ground:g,aimY}=a;
    const field=(cx,rx,h,start,span,dir=face)=>emit(cx,g-h/2,rx,h/2,start,span,dir);
    switch(a.type){
      case 'claw':field(from+face*76,82,83,0,170);break;
      case 'rush':field(position(a,t)+face*26,49,65,0,385);break;
      case 'twister':
        field(x+face*86*Math.sin(tau*phase(t,1240)),29,122,0,1270);break;
      case 'swoop':field(a.endX,105,63,470,255);break;
      case 'tide':
        for(const d of [-1,1])field(from+d*(29+phase(t,1240)*420),29,39,0,1240,d);
        break;
      case 'spring':
        for(let i=-1;i<=1;i++)field(x+i*face*136,32,137,(i+1)*240,247);
        break;
      case 'vortex':{
        const k=phase(t,1390);
        // The eye of the whirlpool is safe. The banks close, then reopen.
        for(const d of [-1,1])field(x+d*(62+168*Math.cos(k*Math.PI)**2),37,86,0,1390,-d);
        break;
      }
      case 'rain':
        // Aim the middle droplet at the locked target, leaving gaps on either side.
        for(let i=0;i<5;i++){
          const start=i*247,k=phase(t-start,540);
          emit(x+(i-2)*face*98+face*(k-1)*74,g-26-207*(1-k),22,28,start,575,face);
        }
        break;
      case 'wisp':{
        const k=phase(t,690);
        emit(mix(from+face*38,x,k),mix(g-87,aimY,k)-41*Math.sin(k*Math.PI),22,22,0,740,face);
        break;
      }
      case 'crescent':{
        const k=phase(t,1420);
        emit(from+face*(41+325*Math.sin(k*Math.PI)),g-50+31*Math.sin(tau*k),28,27,0,1420,k<.5?face:-face);
        break;
      }
      case 'mirage':
        for(const d of [-1,1])field(x+d*(244-338*phase(t,785)),44,73,0,785,-d);
        break;
      case 'stars':
        for(let i=-4;i<=4;i++)field(x+i*88,24,89,Math.abs(i)*265,207);
        break;
      case 'fist':field(position(a,t)+face*84,60,95,0,228);break;
      case 'quake':
        field(from,193*ease(phase(t+180,580)),34,0,565);
        break;
      case 'wall':
        for(const d of [-1,1])field(x+d*104,32,143,0,1070,-d);
        field(x,49,112,625,535);
        break;
      case 'wheel':{
        const k=phase(t,1640);
        emit(from+face*(69+470*k),g-44-119*Math.abs(Math.sin(3*Math.PI*k)),40,44,0,1640,face);
        break;
      }
      case 'orbit':{
        const k=phase(t,1270);
        for(let j=0;j<3;j++){
          const r=tau*(j/3+k);
          emit(from+(64+109*k)*Math.cos(r),g-74+54*Math.sin(r),23,23,0,1270,face);
        }
        break;
      }
      case 'rift':
        for(let i=-2;i<=2;i++)field(x+i*103,41,48+(2-Math.abs(i))*22,(i+2)*212,325);
        break;
      case 'jet':{
        const reach=190*phase(t,320);
        emit(from+face*(52+reach),g-38,reach,32,0,840,face);
        break;
      }
      case 'sun':{
        const k=phase(t,940);
        emit(x,g-72-135*(1-k*k),39+55*k,39+55*k,0,1450,face);
        break;
      }
    }
  }
  function clear(n){
    delete n.bossArt;delete n.bossLift;
    delete n.strikeAt;delete n.braceAt;delete n.windFace;
  }
  function tick(n,kind,stats,player,now,ground,evade,warn,recovery){
    const dt=clamp(now-(n.lastPursuit??now),0,65)/1000;
    n.lastPursuit=now;n.alert=true;
    const fury=!!n.fury||(n.hp??stats.hp)<=stats.hp*.5;
    const px=player.x+player.w/2;
    n.bossX=clamp(n.bossX??1070,626,1384);
    let a=n.bossArt;
    if(!a){
      n.nextStrike??=now+1150;
      if(now<n.nextStrike){
        const dx=px-n.bossX;
        n.chasing=Math.abs(dx)>88&&now>=(n.restUntil||0);
        if(n.chasing){
          n._dir=Math.sign(dx);
          n.bossX=clamp(n.bossX+n._dir*dt*(fury?110:81),626,1384);
        }
        return 0;
      }
      a=plan(n,kind,now,player,ground,fury,warn);
    }
    const t=now-a.at;
    n.bossLift=altitude(a,t);
    if(t<0){
      if(a.type==='wisp'&&t < -520){a.x=px;a.aimY=player.y+player.h*.5;}
      return 0;
    }
    n.bossX=position(a,t);
    if(t>=a.duration){
      clear(n);
      n.restUntil=now+520;
      n.nextStrike=now+Math.max(920,recovery*(fury?1.02:1.32));
      return 0;
    }
    if(a.hits)return 0;
    const py=player.y+player.h/2;
    zones(a,t,(x,y,w,h,start,span)=>{
      if(t>=start&&t<start+span&&Math.abs(px-x)<w+player.w*.35&&Math.abs(py-y)<h+player.h*.45)a.hits=true;
    });
    return a.hits&&!evade?a.power:0;
  }
  function paint(c,sheet,row,col,x,y,w,h,dir,alpha=1,angle=0){
    if(!sheet.naturalWidth||w<=0||h<=0)return;
    const side=sheet.naturalWidth/4;
    c.save();c.translate(x,y);c.scale(dir,1);c.rotate(angle);
    c.globalAlpha*=alpha;
    {c.save();c.imageSmoothingEnabled=false;c.drawImage(sheet,col*side,row*side,side,side,-w/2,-h/2,w,h);c.restore();}
    c.restore();
  }
  function draw(c,n,kind,now){
    const a=n.bossArt;
    if(!a)return;
    const t=now-a.at,g=a.ground,p=phase(t+a.wind,a.wind);
    const color=palette[kind.row],red='#a83c2b',gold='#ffe1a0';
    const fx=(...args)=>paint(c,effects,a.row,a.slot,...args);
    c.save();
    function track(l,r,k=p){
      l=Math.max(l,560);r=Math.min(r,1450);
      if(l>=r)return;
      const mid=(l+r)*.5,d=(r-l)*.5;
      c.save();c.lineCap='round';
      const wash=c.createLinearGradient(0,g-11,0,g+4);
      wash.addColorStop(0,'#df775000');wash.addColorStop(.7,'#cf5f3e91');wash.addColorStop(1,'#ad483700');
      c.fillStyle=wash;c.beginPath();c.moveTo(l,g);
      c.quadraticCurveTo(l+d*.41,g-16,mid,g-9);c.quadraticCurveTo(r-d*.54,g-5,r,g);
      c.quadraticCurveTo(mid,g+8,l,g);c.fill();
      c.beginPath();c.moveTo(l,g-2);c.quadraticCurveTo(mid,g-4,r,g-2);
      c.quadraticCurveTo(mid,g+4,l,g);c.closePath();c.fillStyle=red;c.fill();
      c.fillStyle=gold;c.beginPath();c.ellipse(mid,g-1.25,Math.max(0,d*k),1,0,0,tau);c.fill();
      for(const edge of [l,r]){
        c.beginPath();c.moveTo(edge,g-10);c.lineTo(edge+3,g-5);c.lineTo(edge,g);
        c.lineTo(edge-3,g-5);c.closePath();c.fillStyle=gold;c.fill();c.lineWidth=1;c.strokeStyle=red;c.stroke();
      }
      c.restore();
    }
    // For moving hazards preview the entire path, not just its first point.
    // Separate tracks leave the gaps between waves, icicles and rain visible.
    if(t<0){
      const from=a.from,x=a.x,d=a.face;
      const path=(l,r,w)=>track(Math.min(l,r)-w,Math.max(l,r)+w);
      switch(a.type){
        case 'rush':path(from+d*26,a.endX+d*26,49);break;
        case 'twister':track(x-115,x+115);break;
        case 'tide':track(from-478,from+478);break;
        case 'vortex':track(x-267,x-25);track(x+25,x+267);break;
        case 'crescent':path(from+d*41,from+d*366,28);break;
        case 'mirage':track(x-288,x+288);break;
        case 'fist':path(from+d*84,from+d*105,60);break;
        case 'quake':track(from-193,from+193);break;
        case 'wheel':path(from+d*69,from+d*539,40);break;
        case 'orbit':track(from-196,from+196);break;
        case 'jet':path(from+d*52,from+d*432,0);break;
        case 'sun':track(x-94,x+94);fx(x,g-207,80*p,80*p,d,.89);break;
        case 'wisp':DongfuWildSpirits.stamp(c,0,x,a.aimY,60,48,.55+.4*p);break;
      }
      if(a.type==='orbit'){
        for(let j=0;j<3;j++){
          const r=tau*(j/3+p-1);
          fx(from+64*Math.cos(r),g-74+54*Math.sin(r),49*p,49*p,d);
        }
      }else if(!a.flying&&a.type!=='sun'){
        const size=28+37*p;
        fx(from+d*53,g-80-(n.bossLift||0),size,size,d,.36+.58*p);
      }
    }
    zones(a,t,(x,y,w,h,start,span,dir)=>{
      if(x+w<500||x-w>1510||t>=start+span)return;
      const elapsed=t-start;
      if(elapsed<0){
        const k=phase(t+a.wind,a.wind+start);
        if(a.type==='mirage'){
          paint(c,casts,2,2,x,g-46,136,136,dir,k*.65);return;
        }
        if(a.type==='rain'){
          track(x+dir*74-w,x+dir*74+w,k);fx(x,y,52,68,dir,.33+.55*k);return;
        }
        if(!['claw','swoop','spring','stars','wall','rift'].includes(a.type))return;
        const glow=c.createLinearGradient(x,g,x,g-h*2);
        glow.addColorStop(0,'#e0532a');glow.addColorStop(.28,color);glow.addColorStop(1,color+'00');
        c.save();c.globalAlpha=.24+.36*k;c.fillStyle=glow;
        c.beginPath();c.moveTo(x-w,g);c.quadraticCurveTo(x,g-4*h,x+w,g);c.fill();
        c.restore();
        track(x-w,x+w,k);
        if(a.type==='stars')fx(x,g-47-phase(-elapsed,620)*146,57,76,dir,k);
        else if(w<60)DongfuWildSpirits.stamp(c,0,x,g-4,w*2+4,26,.45+.5*k);
        return;
      }
      const life=elapsed/span,fade=Math.min(1,(1-life)*5);
      switch(a.type){
        case 'mirage':
          paint(c,casts,2,2,x,g-46,136,136,dir,.74*fade);
          fx(x-dir*39,y,84,78,dir,.65*fade);break;
        case 'quake':
          for(let i=-1;i<=1;i++)fx(x+w*i*.61,y,w*.88,102,dir,fade);
          break;
        case 'jet':
          for(let i=0;i<3;i++)fx(x+dir*(i-1)*w*.64,y,Math.min(w,162),98,dir,fade);
          break;
        case 'wheel':case 'sun':
          fx(x,y,w*2+16,h*2+16,dir,fade,tau*life*(a.type==='sun' ? .25 : 1.5));break;
        case 'rush':fx(x-dir*56,y,150,85,dir,fade);break;
        case 'stars':fx(x,y,72,112,dir,fade);break;
        case 'claw':fx(x,y,173,132,dir,fade,-.26+.42*life);break;
        case 'tide':fx(x,g-27,89,73,dir,fade);break;
        case 'twister':fx(x,y,94,133,dir,fade);break;
        case 'swoop':fx(x,g-31,222,92,dir,fade);break;
        default:fx(x,y,w*2+16,h*2+17,dir,fade);
      }
    });
    c.restore();
  }
  return {tick,clear,draw,pose,wings,casts};
})();
