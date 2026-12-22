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
  // Nearest-sampled light and motes. The two glass tints share the same
  // stepped silhouette. Only their intensity changes over time.
  function stamp(w,h,paint){
    const a=document.createElement('canvas');a.width=w;a.height=h;
    const p=a.getContext('2d');
    paint((x,y,l,d,tone)=>{p.fillStyle=tone;p.fillRect(x,y,l,d)});
    return a;
  }
  const lights=[['#ffc5531c','#ffbf492b','#ffda7255','#fff1a291','#fffadc'],
                ['#5fcfe515','#6ceacc31','#91f3df52','#bcfff49e','#eeffeb']].map(pal=>
    stamp(25,25,box=>{
      [12,9,6,4,2].forEach((r,i)=>{
        for(let j=-r;j<=r;j++){
          const w=Math.round(Math.sqrt(r*r-j*j));
          box(12-w,12+j,2*w+1,1,pal[i]);
        }
      });
    }));
  function halo(c,x,y,r,opacity,cool=false){
    if(r<=0||opacity<=0)return;
    c.save();c.imageSmoothingEnabled=false;c.globalAlpha*=Math.min(1,opacity*.78);
    c.drawImage(lights[cool?1:0],x-r,y-r,2*r,2*r);c.restore();
  }
  function smoke(c,x,y,h,t){
    const step=h/22,phase=Math.floor(t*10);
    c.save();c.fillStyle='#fff4dd';
    for(let i=0;i<7;i++){
      const v=(phase+4*i)%28,u=Math.round(v*(.26+.22*Math.sin(i*1.4+v*.22)));
      const w=1+Math.floor(v/8);
      c.globalAlpha=.46*(1-v/28);
      c.fillRect(x+u*step,y-v*step,w*step,w*step);
      c.fillRect(x+(u+1)*step,y-(v+1)*step,step*2,step);
    }
    c.restore();
  }
  const flecks={};
  for(const [key,colors,shape] of [
    ['leaf',['#98603c','#d88232','#fbc355'],['.....11','..11221','.122210','122110.','1100...']],
    ['petal',['#b95a53','#ff928c','#ffdbc0'],['.21.1..','122211.','1122211','.011111','...000.']],
    ['ice',['#b3e4ff','#e1f7ff','#fffef5'],['...1...','.1.1.1.','..121..','1122211','..121..','.1.1.1.','...1...']]
  ]){
    flecks[key]=stamp(7,shape.length,box=>shape.forEach((line,y)=>{
      for(let x=0;x<line.length;x++)if(line[x]!=='.')box(x,y,1,1,colors[+line[x]]);
    }));
  }
  function fleck(c,kind,width){
    const tile=flecks[kind]||flecks.petal,h=width*tile.height/7;
    c.save();c.imageSmoothingEnabled=false;
    c.drawImage(tile,-width/2,-h/2,width,h);c.restore();
  }

  function drift(c,x,y,size,t,kind,count=4){
    const hot=kind==='ember',frost=kind==='ice';
    for(let i=0;i<count;i++){
      const phase=i*2.4,p=(t*(hot?.45:.21)+.618*i)%1;
      c.save();c.translate(x+size*(.4*Math.sin(phase)+.14*Math.sin(phase+6*p)+.18*p),y+(hot?-1:1)*size*p);
      c.globalAlpha*=Math.sin(Math.PI*p)*(hot?.85:.78);
      c.rotate(Math.round((phase+p*4)/tau*8)*tau/8);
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
  const ripple=stamp(48,10,box=>{
    for(let x=0;x<48;x++){
      const d=Math.round(4*Math.sqrt(1-((x-23.5)/24)**2));
      if(x<14||x>20)box(x,4-d,1,1,'#a6f3df');
      if(x<32||x>37)box(x,5+d,1,1,'#fff6c9');
    }
  });
  function rings(c,x,y,rx,t){
    c.save();c.imageSmoothingEnabled=false;
    for(let i=0;i<2;i++){
      const v=(.68*t+i*.5)%1,r=rx*v;
      c.globalAlpha=.8*Math.sin(v*Math.PI);c.drawImage(ripple,x-r,y-r*.2,r*2,r*.4);
    }
    c.restore();
  }
  const structures=new Set('hall gate office arrays alchemy forge repair seeds beasts library tower house arena arch incense tea books lamp censer festoon flag lotus'.split(' '));
  const hangers={
    festoon:[[123,125,181,252,5],[181,130,240,284,6],[240,135,321,309,7],[321,130,379,284,6],[379,125,437,252,5]],
    gate:[[692,162,727,252,4],[813,162,849,252,4]],
    tea:[[407,460,475,605,5]],books:[[1401,439,1458,569,5]],
    incense:[[1054,490,1089,559,3],[1469,490,1504,559,3]],
    lanternTree:[[1118,835,1158,887,4],[1263,767,1286,813,3],[1339,850,1365,906,3],[1394,829,1421,878,4]],
    repair:[[455,730,484,792,3]]
  };
  function draw(c,im,name,[sx,sy,sw,sh,feet],scale,x,y,time){
    const t=time*.001+x*.006+y*.013;
    const hd=im.naturalWidth/1536,pulse=.52+.17*Math.cos(t*3)+.08*Math.sin(t*5.2);
    c.save();c.imageSmoothingEnabled=false;c.scale(scale,scale);c.translate(-sx-sw/2,-feet);
    const masonry=structures.has(name);
    if(hangers[name]){
      const art=DongfuEstateLife.articulate(im,name,hd,t,[sx,sy,sw,sh],hangers[name]);
      if(masonry)DongfuEstateLife.facade(c,art,sx,sy,sw,sh);
      else c.drawImage(art,sx,sy,sw,sh);
    }else if(masonry)DongfuEstateLife.facade(c,im,sx,sy,sw,sh,sx*hd,sy*hd,sw*hd,sh*hd);
    else c.drawImage(im,sx*hd,sy*hd,sw*hd,sh*hd,sx,sy,sw,sh);
    switch(name){
      case 'alchemy':furnace(c,756,583,t,false);smoke(c,809,411,51,t);break;
      case 'forge':furnace(c,1274,573,t,true);break;
      case 'repair':
        // The wheel in this elevation has a fixed axle and an overlaid chute.
        DongfuBambooLife.flow(c,time,[[443,877,447,952,7,13,1]]);break;
      case 'hall':
        for(const u of [79,159,352,432])halo(c,u,u===79||u===432?272:253,39,pulse);break;
      case 'arrays':
        halo(c,256,515,84,pulse,true);
        // The orbit follows the front elliptic brass band of the armillary sphere.
        c.save();c.translate(256,514);c.rotate(-.4);
        for(const a of [t*1.42,t*1.42+Math.PI]){
          const ox=Math.round(74*Math.cos(a)),oy=Math.round(12*Math.sin(a));
          c.fillStyle='#ebaa45';c.fillRect(ox-5,oy-3,10,6);c.fillRect(ox-3,oy-5,6,10);c.fillStyle='#fff6bb';c.fillRect(ox-2,oy-2,4,4);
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
      case 'incense':smoke(c,1280,518,53,t);break;
      case 'censer':smoke(c,775,452,71,t);break;
      case 'festoon':
        for(const [u,v] of [[152,169],[209,194],[279,209],[351,194],[407,169]])halo(c,u,v,59,.43+.22*Math.sin(3*t+u));break;
      case 'gate':
        for(const x of [711,831])halo(c,x,201,25,pulse);break;
      case 'flag':drift(c,674,36,61,t,'leaf',2);break;
      case 'rail':drift(c,1240,142,106,t,'petal',2);break;
      case 'lotus':rings(c,256,846,104,t);drift(c,289,738,90,t,'petal',3);break;
      case 'lamp':drift(c,1282,822,73,t,'ember',3);halo(c,1281,789,73,pulse);break;
      case 'tea':smoke(c,275,530,37,t);halo(c,437,511,39,pulse);break;
      case 'books':halo(c,1430,484,40,pulse);break;
      case 'library':for(const u of [58,86,439,465])halo(c,u,u===58||u===465?260:154,18,pulse);break;
      case 'lanternTree':
        drift(c,1188,757,150,t,'petal');
        for(const [u,v] of [[1138,818],[1274,748],[1408,805],[1194,786],[1355,835]])halo(c,u,v+6*Math.sin(t+u),53,.5+.37*Math.sin(3*t+u));break;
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
  return {structures,draw,cascade,halo,smoke,furnace,drift,fleck,rings};
})();
