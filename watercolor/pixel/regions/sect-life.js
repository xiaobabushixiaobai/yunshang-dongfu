// The anchors are in original atlas coordinates. Only detached details move.
window.DongfuSectLife=(()=>{
  'use strict';
  const tau=2*Math.PI;
  // Three independent watercolor strands, registered to the central fall in peaks.webp.
  const fall=typeof Image==='function'?new Image():null;
  if(fall)fall.src='pixel/regions/fall-wash.webp';
  const strands=[[80,150],[306,328],[692,266]];
  function cascade(c,time,scale){
    if(!fall?.naturalWidth)return;
    c.save();c.scale(scale,scale);
    for(let i=0;i<16;i++){
      const [sx,sw]=strands[i%strands.length],h=166+37*(i%4),w=h*sw/1536;
      const p=(time*(.000135+.000011*(i%5))+i*.618034)%1;
      const y=97+p*(548-h),u=(y-97)/548;
      const x=935+((i*107)%285)-69*(1-(1-u)**3);
      c.save();c.translate(x,y);
      c.transform(1,0,-.27*(1-u)**2,1,0,0);
      c.globalAlpha*=.62*Math.sin(Math.PI*p);
      c.drawImage(fall,sx,0,sw,1536,-w/2,0,w,h);
      c.restore();
    }
    c.restore();
  }
  function halo(c,x,y,r,opacity,cool=false){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,cool?'#e3f2ed':'#ffedcc');
    g.addColorStop(.32,cool?'#91cec6':'#edb970');
    g.addColorStop(1,cool?'#739cb800':'#cf864800');
    c.save();c.globalAlpha*=opacity*.62;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  function smoke(c,x,y,h,t){
    c.save();c.lineCap='round';
    for(let i=0;i<2;i++){
      c.beginPath();c.moveTo(x+i*6,y);
      for(let j=1;j<=22;j++){
        const p=j/22,u=t*2.4-8*p+i*1.4;
        c.lineTo(x+i*6+h*p*(.18*Math.sin(u)+.24),y-p*h);
      }
      const fog=c.createLinearGradient(x,y,x,y-h);
      fog.addColorStop(0,'#ffe7c1ae');fog.addColorStop(.52,'#fffdfa98');fog.addColorStop(1,'#fff7f000');
      c.strokeStyle=fog;c.lineWidth=h*(i?.034:.07);c.stroke();
    }
    c.restore();
  }
  // Keep the original bell, brush pot and books. The only loose details are
  // watercolor cutouts, selected in source pixels with a transparent gutter.
  const motes=typeof Image==='undefined'?null:new Image();
  if(motes)motes.src='pixel/regions/dew.webp';
  const ink={leaf:[75,777,530,312],ice:[690,670,503,512],petal:[746,133,445,360]};
  const flecks=new Map();
  function fleck(c,kind,width){
    if(!motes?.naturalWidth)return;
    let tile=flecks.get(kind);
    if(!tile){
      const [x,y,w,h]=ink[kind];
      tile=document.createElement('canvas');
      tile.width=112;tile.height=Math.round(tile.width*h/w);
      // Filter each cutout independently so tiny rotating leaves never sample
      // another part of the atlas or change texture after the first draw.
      const g=tile.getContext('2d');
      g.imageSmoothingQuality='high';
      g.drawImage(motes,x,y,w,h,0,0,tile.width,tile.height);
      flecks.set(kind,tile);
    }
    const height=width*tile.height/tile.width;
    c.drawImage(tile,-width*.5,-height*.5,width,height);
  }
  function drift(c,x,y,size,t,kind,count=4){
    const hot=kind==='ember',frost=kind==='ice';
    for(let i=0;i<count;i++){
      const phase=i*2.4,p=(t*(hot?.45:.21)+.618*i)%1;
      c.save();c.translate(x+size*(.4*Math.sin(phase)+.14*Math.sin(phase+6*p)+.18*p),y+(hot?-1:1)*size*p);
      c.globalAlpha*=Math.sin(Math.PI*p)*(hot?.85:.78);
      c.rotate(phase+p*(hot?3:4));
      const width=size*(.064+.018*(i%3));
      if(hot)halo(c,0,0,width*.67,1);
      else fleck(c,kind,width*(frost?1.15:1));
      c.restore();
    }
  }
  function furnace(c,x,y,t,forge){
    const pulse=.6+.15*Math.sin(6*t)+.12*Math.cos(9*t);
    halo(c,x,y-12,forge?58:45,pulse);
    drift(c,x,y,forge?53:35,t,'ember',5);
  }
  function rings(c,x,y,rx,t){
    for(let i=0;i<2;i++){
      const p=(.68*t+i*.5)%1;
      c.save();c.globalAlpha*=.8*Math.sin(p*Math.PI);c.lineWidth=rx*.045;
      c.strokeStyle='#faf6d4';c.beginPath();c.ellipse(x,y,rx*p,rx*.18*p,0,.2,5.9);c.stroke();c.restore();
    }
  }
  const hangers={
    festoon:[[87,96,148,232,8],[149,116,229,259,10],[230,123,317,298,12],[318,116,400,259,10],[401,96,458,232,8]],
    flag:[[615,53,717,303,6]],gate:[[687,154,723,244,4],[814,154,849,244,4]],
    tea:[[447,436,498,567,6]],books:[[1402,432,1470,554,6]],
    incense:[[1051,458,1086,583,4],[1474,458,1513,583,4]],
    lanternTree:[[1083,778,1150,906,6],[1153,747,1230,867,6],[1254,713,1344,860,7],[1373,764,1441,860,6]],
    seeds:[[956,805,1003,911,5]],beasts:[[1045,774,1085,878,5],[1449,774,1490,878,5]]
  };
  // Restore the narrow hanging ornaments with clipped texture strips.
  // Screen-space motion costs no per-frame canvas readback or pixel upload.
  function swing(c,im,sx,sy,sw,sh,unit,t,parts){
    c.save();c.beginPath();c.rect(sx,sy,sw,sh);
    for(const [a,b,r,d] of parts)c.rect(a,b,r-a,d-b);
    c.clip('evenodd');c.drawImage(im,sx,sy,sw,sh);c.restore();
    for(const [a,b,r,d,travel] of parts){
      const left=Math.max(a,sx),right=Math.min(r,sx+sw),top=Math.max(b,sy),base=Math.min(d,sy+sh);
      if(right<=left||base<=top)continue;
      const p=a*.091+b*.044;
      const dx=-Math.min((right-left)*.19,travel)*(.8*Math.sin(t*2.06+p)+.2*Math.sin(t*3.43+p*.55));
      c.save();c.beginPath();c.rect(left-.35,top-.35,right-left+.7,base-top+.7);c.clip();
      c.translate(0,top);c.transform(1,0,dx/(base-top),1,0,0);
      c.drawImage(im,(left-sx-1)*unit,(top-sy-1)*unit,(right-left+2)*unit,(base-top+2)*unit,left-1,-1,right-left+2,base-top+2);
      c.restore();
    }
  }
  function draw(c,im,name,[sx,sy,sw,sh,feet],scale,x,y,time,cropScale){
    const t=time*.001+x*.006+y*.013;
    const hd=cropScale||im.naturalWidth/1536,pulse=.52+.17*Math.cos(t*3)+.08*Math.sin(t*5.2);
    c.save();c.scale(scale,scale);c.translate(-sx-sw/2,-feet);
    if(cropScale){
      if(hangers[name])swing(c,im,sx,sy,sw,sh,hd,t,hangers[name]);
      else c.drawImage(im,sx,sy,sw,sh);
    }else if(hangers[name]){
      const art=DongfuEstateLife.articulate(im,name,hd,t,[sx,sy,sw,sh],hangers[name]);
      c.drawImage(art,sx,sy,sw,sh);
    }else c.drawImage(im,sx*hd,sy*hd,sw*hd,sh*hd,sx,sy,sw,sh);
    switch(name){
      case 'alchemy':furnace(c,764,591,t,false);smoke(c,807,419,73,t);break;
      case 'forge':furnace(c,1278,579,t,true);break;
      case 'repair':
        // The wheel in this elevation has a fixed axle and an overlaid chute.
        DongfuBambooLife.flow(c,time,[[449,873,452,952,7,13,1]]);break;
      case 'hall':
        for(const u of [79,159,352,432])halo(c,u,u===79||u===432?272:253,39,pulse);break;
      case 'arrays':
        halo(c,256,515,84,pulse,true);
        // The orbit follows the front elliptic brass band of the armillary sphere.
        c.save();c.translate(256,514);c.rotate(-.4);
        for(const a of [t*1.42,t*1.42+Math.PI]){
          c.fillStyle='#ffefac';c.strokeStyle='#b4773b';c.lineWidth=1.4;
          c.beginPath();c.arc(74*Math.cos(a),12*Math.sin(a),5,0,tau);c.fill();c.stroke();
        }
        c.restore();
        for(let i=0;i<3;i++){
          const u=t*1.7+i*tau/3;
          halo(c,259+57*Math.cos(u),517+30*Math.sin(u)-36*Math.cos(u),13,.92,true);
        }
        break;
      case 'office':
        drift(c,1088,147,109,t,'petal');
        halo(c,1138,250,41,pulse);halo(c,1424,250,41,1-pulse);halo(c,1086,275,26,pulse);break;
      case 'tower':
        for(const [i,v] of [94,178,265].entries())halo(c,767,v,49,.45+.25*Math.sin(t*2.7-i*1.6));break;
      case 'house':drift(c,1116,169,120,t,'petal');halo(c,1167,234,64,pulse);halo(c,1391,234,64,.84-pulse);break;
      case 'arch':drift(c,808,403,151,t,'petal',6);halo(c,625,570,29,pulse);halo(c,911,570,29,1-pulse);break;
      case 'seeds':
      case 'beasts':{
        if(name==='seeds'){
          drift(c,669,841,76,t,'leaf');
        }else drift(c,1118,772,116,t,'petal');
        const court=name==='beasts',cx=court?1281:759;
        for(const side of [-1,1])halo(c,cx+side*(court?138:144),court?846:871,38,pulse);
        for(let i=0;i<6;i++){
          const u=t*1.6+7*i;
          halo(c,cx+(i%2?-1:1)*(90+17*i)+16*Math.cos(u),918+23*Math.sin(.81*u),12,.59+.4*Math.cos(u),true);
        }
        break;
      }
      case 'incense':smoke(c,1280,511,68,t);break;
      case 'censer':smoke(c,766,462,150,t);break;
      case 'festoon':
        for(const [u,v] of [[191,176],[274,187],[357,176]])halo(c,u,v,59,.43+.22*Math.sin(3*t+u));break;
      case 'gate':
        for(const x of [705,832])halo(c,x,193,25,pulse);break;
      case 'flag':drift(c,674,36,61,t,'leaf',2);break;
      case 'rail':drift(c,1240,142,106,t,'petal',2);break;
      case 'lotus':rings(c,256,846,104,t);drift(c,289,738,90,t,'petal',3);break;
      case 'lamp':drift(c,1282,822,73,t,'ember',3);halo(c,1281,790,84,pulse);break;
      case 'tea':smoke(c,285,558,58,t);halo(c,470,506,43,pulse);break;
      case 'books':halo(c,1437,481,50,pulse);break;
      case 'library':for(const u of [62,93,427,457])halo(c,u,u===62||u===457?261:145,18,pulse);break;
      case 'lanternTree':
        drift(c,1188,757,150,t,'petal');
        for(const [u,v] of [[1119,827],[1300,758],[1412,799],[1196,784],[1362,839]])halo(c,u,v+6*Math.sin(t+u),53,.5+.37*Math.sin(3*t+u));break;
      case 'arena':
        rings(c,259,564,115,t);
        for(const side of [-1,1]){
          const u=t*1.74+side;
          halo(c,258+side*68*Math.cos(u),570+10*Math.sin(u),20,.88);
        }
        break;
    }
    c.restore();
  }
  return {draw,cascade,halo,smoke,furnace,drift,fleck,rings};
})();
