// 云上洞府 · 宅院和两翼分层。所有坐标均为 1920 × 1080 世界中的落脚点。
(() => {
  'use strict';
  const prior=DongfuHomeTerrain,version=12,bounds={w:1920,h:1080};
  // Restore the original terraces. The V74 island heights remain migration data only.
  const west=[141,337,550,771],east=[128,321,537,766];
  const gateY=966,gardenY=738,workY=506,houseY=267;
  function survey([w1,w2,w3,w4],[e1,e2,e3,e4],align=false){
    const {walks,slabs,run}=DongfuValley.terraces();
    run(0,gateY,[354,'bank'],[586,'bridge'],[750,'rock'],[1170,'jade'],[1352,'bank'],[1562,'bridge'],[1920,'rock']);
    run(18,w4,[246,'rock']);
    run(291,gardenY,[699,'bank'],[788,'short'],[1132,'jade'],[1246,'short'],[1640,'rock']);
    run(1690,e4,[1910,'bank']);
    run(27,w3,[273,'rock']);
    run(304,workY,[676,'rock'],[790,'short'],[1130,'jade'],[1254,'short'],[1632,'bank']);
    run(1692,e3,[1904,'bank']);
    run(45,w2,[447,'bank']);
    run(484,houseY,[748,'rock'],[1172,'bank'],[1460,'rock']);
    run(1516,e2,[1885,'rock']);
    run(214,w1,[582,'rock']);
    run(1340,e1,[1722,'bank']);
    const stairs=[
      [199,gateY,w4],[340,gateY,gardenY],[740,gateY,gardenY],[1190,gateY,gardenY],[1580,gateY,gardenY],[1746,gateY,e4],
      [156,w4,w3],[380,gardenY,workY],[771,gardenY,workY],[1156,gardenY,workY],[1572,gardenY,workY],[1712,e4,e3],
      [206,w3,w2],[422,workY,w2],[707,workY,houseY],[1220,workY,houseY],[1610,workY,e2],[1746,e3,e2],
      [307,w2,w1],[545,houseY,w1],[1394,houseY,e1],[1562,e2,e1]
    ].map(([x,y,top])=>[[x,y],[x,top]]);
    if(align)CourtCliffs.align(slabs,walks,stairs);
    const islets=new Map([[w4,71008],[e4,71011],[w3,71012],[e3,71047],[w1,71052],[e1,71054]]);
    const decks=slabs.map(({left,right,y},i)=>({
      id:islets.get(y)??(y===gateY&&left===750?1:81000+i),x:left,y,w:right-left,h:16,res:null
    }));
    return {walks,slabs,stairs,decks};
  }
  const {walks,slabs,stairs,decks}=survey(west,east,true);
  const centres=new Map([[71008,96],[71011,1827],[71012,105],[71047,1832],[71052,414],[71054,1496]]);
  const isletOffset=p=>Math.max(0,Math.min(1,(CourtCliffs.along(centres.get(p.id),p.y)-p.x-15)/(p.w-30)));
  const site=(x,y,w,h,u=.5)=>({x,y,rect:{x:x-w*u,y:y-h,w,h}});
  const sites={
    gate:site(960,gateY,382,176,.5213),farm:site(482,gardenY,300,144,.35),
    home:site(960,houseY,318,183),terrace:site(960,gardenY,236,135),
    alchemy:site(553,workY,198,115,.56),forge:site(1365,workY,198,122,.53),
    bagua:site(960,workY,219,130)
  };
  const previous={...survey([125,376,598,803],[164,290,469,682]),sites,version:10};
  const original={...survey(west,east),sites,version:11};
  const nurseryDoor={x:1415,y:gardenY},field={x:505,y:gardenY-51,w:165,h:51};
  const nurserySections=[{x:1286,y:663,w:90,h:75},{x:1340,y:622,w:150,h:116},{x:1490,y:660,w:84,h:78}];
  // Order is save data: -2001 onward, or -1001 onward for the first starter layout.
  const debris=[
    [518,houseY,'ore'],[765,houseY,'herb'],[585,houseY,'wood'],[1282,houseY,'herb'],[1362,houseY,'herb'],
    [470,workY,'herb'],[151,west[1],'wood'],[1201,workY,'ore'],[1488,workY,'herb'],[1812,east[1],'herb'],
    [265,west[1],'wood'],[649,gardenY,'herb'],[824,gardenY,'ore'],[1675,east[1],'wood'],[1286,gardenY,'herb'],
    [285,gateY,'ore'],[425,gateY,'herb'],[539,gateY,'wood'],[1330,gateY,'ore'],[1630,gateY,'herb']
  ];
  const legacy=[[285,gateY,'ore'],[539,gateY,'wood'],[1330,gateY,'ore'],[1648,gateY,'wood'],
    [151,west[1],'wood'],[824,gardenY,'ore'],[1792,east[1],'ore']];
  for(const rows of [debris,legacy])for(const item of rows)item[0]=CourtCliffs.along(item[0],item[1]);
  function upgradeRoutes(paths,old){
    if(!paths||!Array.isArray(paths.walks)||!Array.isArray(paths.stairs))return paths;
    // Versions 9–11 have the same route order. Keep additions, edits and
    // intentional deletions instead of replacing the entire route collection.
    if(old===original||old===previous){
      const remap=(lines,from,to)=>lines.map(line=>{
        const i=from.findIndex(stock=>JSON.stringify(stock)===JSON.stringify(line));
        return i<0?line:to[i];
      });
      return {...paths,walks:remap(paths.walks,old.walks,walks),stairs:remap(paths.stairs,old.stairs,stairs)};
    }
    const source=old?[old]:[previous,original,prior,...[7,6,5,4,3].map(v=>prior.previousFor(v))];
    let changed=false;
    const result={...paths};
    for(const kind of ['walks','stairs']){
      const known=new Set(source.flatMap(map=>map[kind]).map(line=>JSON.stringify(line)));
      const extra=paths[kind].filter(line=>!known.has(JSON.stringify(line)));
      if(extra.length===paths[kind].length)continue;
      result[kind]=(kind==='walks'?walks:stairs).concat(extra);
      changed=true;
    }
    return changed?result:paths;
  }
  const stone={
    bank:[17,140,1220,170,182],jade:[17,415,1220,184,458],
    short:[26,700,507,190,724],bridge:[17,700,1220,190,724],rock:[17,967,1220,196,1012]
  };
  // Use the existing ink pine, plum and lantern silhouettes for the courtyard.
  const trim={...DongfuValley.courtTrees(),lamp:[1154,678,256,328,999]};
  // The courtyard starts bare. Player placed decorations belong to the estate.
const props=[];
// Visual tiers only. Walk, harvest, travel and building anchors retain their
  // original coordinates, including the ones stored in previous saves.
  const founded={...sites,nursery:nurseryDoor};
  for(const [role,p] of Object.entries(founded)){
    const slab=slabs.find(s=>s.y===p.y&&p.x>=s.left&&p.x<s.right);
    slab.site=role;
  }
  function platformTier(role,levels,altarLevel){
    // The gate belongs to the residence. Workshop repair lays stone, and the
    // two highest construction levels unlock jade and the gilt cap respectively.
    if(role==='gate'||role==='home')return levels.home-1;
    if(role==='farm')return levels.farm-1;
    const n=role==='terrace'?altarLevel:levels[role==='bagua'?'talismans':role];
    return [0,1,1,2,3][n]??0;
  }
  function drawPlatform(c,slab,tiers,state){
    if(!slab.site||!state)return false;
    const tier=platformTier(slab.site,state.levels,state.altarLevel);
    CourtCliffs.terrace(c,tiers,slab,tier);
    return true;
  }
  const scene={};
  window.DongfuHomeTerrain={
    version,previous,previousFor:v=>v===10?previous:v>=9?original:v>=8?prior:prior.previousFor(v),upgradeRoutes,
    platformTier,bounds,sites,walks,stairs,cloudStairs:stairs,decks,isletResources:prior.isletResources,isletOffset,
    field,fieldBeds:[field],nurseryDoor,nurserySections,debris,legacy,...scene
  };
})();

// 秋境 · Detached scenery, building, actor and foreground passes share the
// 1920 by 1080 map. All measurements are in world units.
window.AutumnIsles=(()=>{
  'use strict';
  const source={"cliff0":[1,1,1212,396],"cliff1":[1216,1,1212,401],"cliff3":[2431,1,1212,399],"cliff2":[1,405,2152,703],"fog0":[2156,405,1631,264],"fog1":[1,1111,1629,262],"fog2":[1633,1111,1622,157],"straight":[3258,1111,190,227],"tier":[3451,1111,148,194],"fruit":[3602,1111,142,166],"sun":[1,1376,175,188],"red":[179,1376,223,198],"twin":[405,1376,159,210],"canes":[567,1376,265,253],"bamboo":[835,1376,265,226],"lamp":[1103,1376,58,80],"pillar":[1164,1376,72,98],"vase":[1239,1376,60,57],"wheat":[1302,1376,128,110],"rock":[1433,1376,129,82],"cranes":[1565,1376,130,112],"span":[1698,1376,176,66],"urn":[1877,1376,60,56],"flower":[1940,1376,85,47]};
  const atlas=new Image(),sky=new Image();
  let loading,ready=false;
  const light=[0,1,2,3,4,4,5,6,7,8,9,10,11,12,12,13,14,15,16,17,18,19,20,20,21,22,23,24,25,26,27,28,28,29,30,31,32,33,34,34,35,36,37,37,38,39,40,41,41,42,43,44,44,45,46,47,48,48,49,50,51,51,52,53,54,55,55,56,57,58,58,59,60,61,62,63,64,65,66,67,68,69,70,71,72,73,74,75,76,77,78,79,80,80,81,82,83,84,85,86,87,88,89,90,91,92,93,94,95,96,97,98,99,100,101,102,104,105,106,107,108,109,110,111,113,114,115,116,117,118,119,120,122,123,124,125,126,127,128,129,131,132,133,134,135,136,137,138,140,141,142,143,144,145,146,147,148,149,150,152,153,154,155,156,157,158,159,160,161,162,163,164,166,167,168,169,170,171,172,173,174,175,176,177,178,179,181,182,183,184,185,186,187,188,189,190,191,192,194,195,196,197,198,199,200,201,202,203,205,206,207,208,209,210,211,212,213,214,215,217,218,219,220,221,222,223,224,225,226,227,228,229,231,232,233,234,235,236,237,238,239,240,241,242,243,244,245,246,248,249,250,251,252,253,254,255];
  function lightPixels(frame){
    const d=frame.data;
    for(let i=0;i<d.length;i+=4){
      if(!d[i+3])continue;
      d[i]=light[d[i]];d[i+1]=light[d[i+1]];d[i+2]=light[d[i+2]];
    }
    return frame;
  }
  function lightTile(cv){
    const c=cv.getContext('2d');
    c.putImageData(lightPixels(c.getImageData(0,0,cv.width,cv.height)),0,0);
    return cv;
  }
  function lightSky(){
    // Preserve the cool blue openings and warm rays in the original sky.
    // Apply once on load, independently of buildings, actors and interface.
    const [red,green,blue]=[[29,29,30,30,30,31,31,32,32,32,33,33,33,34,34,35,35,35,36,36,36,37,37,38,38,38,39,39,39,40,40,41,41,41,42,42,42,43,43,44,44,44,45,45,45,46,46,47,47,47,48,48,48,49,49,50,50,50,51,51,51,52,52,52,53,53,54,54,54,55,55,55,56,56,57,57,57,58,58,58,59,59,60,60,60,61,61,61,62,62,63,63,63,64,64,64,65,65,66,66,66,67,67,67,68,68,69,69,69,70,70,70,71,71,72,72,72,73,73,73,73,74,74,74,74,74,75,75,75,75,75,75,76,76,76,76,76,77,77,77,77,77,78,78,78,78,78,78,79,79,79,79,79,80,80,80,81,81,82,83,83,84,85,85,86,87,87,88,89,90,90,91,92,92,93,94,94,95,96,96,97,99,101,102,104,106,108,110,111,113,115,117,118,120,122,124,126,127,129,131,133,135,138,140,142,144,146,149,151,153,155,157,159,162,164,166,168,171,173,175,178,180,182,185,187,189,192,194,196,199,201,204,207,211,214,217,220,223,227,230,233,234,236,237,239,240,242,243,245,246,248,249,251,252,254,255],[42,42,43,43,44,44,45,45,45,46,46,47,47,48,48,48,49,49,50,50,50,51,51,52,52,53,53,53,54,54,55,55,56,56,56,57,57,58,58,59,59,59,60,60,61,61,61,62,62,63,63,64,64,64,65,65,66,66,67,67,67,68,68,69,69,70,70,70,71,71,72,72,73,73,73,74,74,75,75,75,76,76,77,77,78,78,78,79,79,80,80,81,81,81,82,82,83,83,84,84,84,85,85,86,86,86,87,87,88,88,89,89,89,90,90,91,91,92,92,93,93,94,95,96,96,97,98,98,99,100,100,101,102,103,103,104,105,105,106,107,107,108,109,110,110,111,112,112,113,114,114,115,116,117,117,118,119,120,121,122,123,124,126,127,128,129,130,131,132,133,134,135,136,137,139,140,141,142,143,144,145,146,148,149,150,151,153,154,155,156,158,159,160,161,163,164,165,166,168,169,170,172,173,175,176,177,179,180,181,183,184,186,187,188,190,191,192,193,195,196,197,198,199,201,202,203,204,205,207,208,209,210,211,212,213,215,216,217,218,219,220,221,223,224,225,226,228,229,230,231,233,234,235,236,238,239],[83,84,84,85,85,86,87,87,88,88,89,90,90,91,92,92,93,93,94,95,95,96,96,97,98,98,99,99,100,101,101,102,103,103,104,104,105,106,106,107,107,108,109,109,110,110,111,112,112,113,114,114,115,115,116,117,117,118,118,119,120,120,121,121,122,123,123,124,124,125,126,126,127,128,128,129,129,130,131,131,132,132,133,134,134,135,135,136,137,137,138,139,139,140,140,141,142,142,143,143,144,145,145,146,146,147,148,148,149,150,150,151,151,152,153,153,154,154,155,156,156,157,158,159,159,160,161,161,162,163,163,164,165,166,166,167,168,168,169,170,170,171,172,173,173,174,175,175,176,177,177,178,179,180,180,181,182,183,184,184,185,186,187,188,189,189,190,191,192,193,194,194,195,196,197,198,199,199,200,201,202,203,203,204,205,205,206,207,207,208,209,210,210,211,212,212,213,214,214,215,216,216,217,217,218,218,219,220,220,221,221,222,222,223,223,224,224,224,225,225,225,225,225,226,226,226,226,226,227,227,227,225,222,220,217,215,212,210,207,205,202,202,202,202,202,202,202,202,201,201,201,201,201,201,201,201]];
    for(const key of ['sky','fog0','fog1','fog2']){
      const [x,y,w,h]=source[key]||[0,0,sky.naturalWidth,sky.naturalHeight];
      const cv=document.createElement('canvas');cv.width=w;cv.height=h;
      const ctx=cv.getContext('2d');
      ctx.drawImage(key==='sky'?sky:atlas,x,y,w,h,0,0,w,h);
      const frame=ctx.getImageData(0,0,w,h),d=frame.data;
      for(let i=0;i<d.length;i+=4){
        if(!d[i+3])continue;
        const r=d[i],g=d[i+1],b=d[i+2],shade=(r+2*g+b)>>2;
        const sun=Math.min(1,Math.max(0,(r-g)/36));
        const clear=Math.min(1,Math.max(0,(g-r-20)/17));
        d[i]=red[shade]+22*sun-33*clear;
        d[i+1]=green[shade]+14*clear-6*sun;
        d[i+2]=blue[shade]+23*clear-16*sun;
      }
      ctx.putImageData(frame,0,0);pixels.set(key,cv);
    }
  }
  function prepare(){
    if(!loading){
      atlas.src='pixel/autumn/islands.webp';
      sky.src='pixel/autumn/dawn.png';
      loading=Promise.all([atlas.decode(),sky.decode()]).then(()=>{
        lightSky();prepareGarden();prepareRidges();
        ready=true;window.dispatchEvent(new Event('dongfu-scenery-ready'));return true;
      },err=>{loading=null;console.error('秋境图集载入失败',err);return false;});
    }
    return loading;
  }
  // Match the two samples per world unit used by the stone posts. Keep
  // native art and pivots intact. Only store fixed-size in-game variants.
  const gridSize=2,registered=new WeakMap();
  const snap=v=>Math.round(v*gridSize)/gridSize;
  function onGrid(im,width,height){
    const w=Math.round(width*gridSize),h=Math.round(height*gridSize);
    if(im.width===w&&im.height===h)return im;
    let bank=registered.get(im);
    if(!bank){bank=new Map();registered.set(im,bank);}
    const key=w*65536+h;
    if(bank.has(key))return bank.get(key);
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;
    const p=cv.getContext('2d');
    p.imageSmoothingEnabled=false;
    // For enlarged cutouts, continue a diagonal corner into the new cells
    // only when its two adjacent source texels agree. No new blended colours.
    if(w>im.width*1.06&&im.width<1300){
      const sw=im.width,sh=im.height;
      const src=new Uint32Array(im.getContext('2d').getImageData(0,0,sw,sh).data.buffer);
      const out=p.createImageData(w,h),d=new Uint32Array(out.data.buffer);
      for(let y=0;y<h;y++){
        const v=(y+.5)*sh/h,b=Math.floor(v),dy=v-b<.5?-sw:sw;
        for(let x=0;x<w;x++){
          const u=(x+.5)*sw/w,a=Math.floor(u),dx=u-a<.5?-1:1,i=b*sw+a;
          let val=src[i];
          if(a>0&&a<sw-1&&b>0&&b<sh-1&&src[i+dx]===src[i+dy]&&
             src[i+dx]!==src[i-dy]&&src[i+dy]!==src[i-dx])val=src[i+dx];
          d[y*w+x]=val;
        }
      }
      p.putImageData(out,0,0);
    }else p.drawImage(im,0,0,w,h);
    bank.set(key,cv);return cv;
  }
  function place(c,im,x,y,w,h,flip=false){
    const cv=onGrid(im,w,h),dw=cv.width/gridSize,dh=cv.height/gridSize;
    if(!flip){c.drawImage(cv,snap(x),snap(y),dw,dh);return;}
    c.save();c.translate(snap(x)+dw,snap(y));c.scale(-1,1);
    c.drawImage(cv,0,0,dw,dh);c.restore();
  }
  // Parallax changes with zoom. Keep just one reusable viewport tile for
  // the sky instead of indexing a new full panorama for every zoom factor.
  const windowSky=document.createElement('canvas');
  let skyPosition='';
  function paintSky(c,im,v,parallax,dw,dh,density){
    if(density<=1.5||im!==pixels.get('sky')){
      c.imageSmoothingEnabled=dw*density<(im.naturalWidth||im.width);
      c.drawImage(im,v.x*parallax,v.y*parallax,dw,dh);return;
    }
    const x=snap(v.x)-1,y=snap(v.y)-1;
    const w=Math.ceil(v.w*gridSize)+4,h=Math.ceil(v.h*gridSize)+4;
    const px=snap(v.x*parallax)-x,py=snap(v.y*parallax)-y;
    const key=px+','+py+','+dw+','+dh;
    if(skyPosition!==key||windowSky.width<w||windowSky.height<h){
      if(windowSky.width<w)windowSky.width=Math.ceil(w/128)*128;
      if(windowSky.height<h)windowSky.height=Math.ceil(h/128)*128;
      const p=windowSky.getContext('2d');
      p.imageSmoothingEnabled=false;
      p.clearRect(0,0,windowSky.width,windowSky.height);
      p.drawImage(im,px*gridSize,py*gridSize,Math.round(dw*gridSize),Math.round(dh*gridSize));
      skyPosition=key;
    }
    c.imageSmoothingEnabled=false;
    c.drawImage(windowSky,0,0,w,h,x,y,w/gridSize,h/gridSize);
  }

  // The clock is supplied by paintHome. Previews, edit mode and reduced
  // motion use a null clock. Keep each canvas's two scenery passes in sync.
  const breezeTimes=new WeakMap();
  function breeze(t,x,y,flex){
    // A broad gust travelling to the right, with a shorter ripple following it.
    const phase=t*1.39-x*.012-y*.004;
    const pulse=.68+.32*Math.sin(t*.84-x*.006+y*.002);
    return .72*pulse*Math.sin(phase)+.20*Math.sin(phase*1.74+y*.053)
      +.13*flex*Math.sin(t*3.95-x*.044+y*.025);
  }

  // Fork heights measured on the unscaled 105 sprites, in source pixels.
  // The pine has three distinct joints. Other trees have a single crown.
  const forks={straight:[98,137],tier:[75,123],red:[111,118],twin:[77,132],
    fruit:[71,99],sun:[90,109]};
  // Flexible stalks stop moving above their pot, rocks or root cluster.
  // [fixed line in source pixels, maximum bend as a fraction of height]
  const reeds={bamboo:[168,.042],canes:[187,.039],wheat:[75,.065],
    flower:[35,.057],vase:[27,.055],urn:[29,.052]};
  const rigs=new WeakMap();
  function rigPlant(im,key){
    const w=im.width,h=im.height,plant=pixels.get(key);
    const px=x=>Math.round(w*x/plant.width),py=y=>Math.round(h*y/plant.height);
    const parts=[];
    function part(x,y,r,b,ax,ay,limit,stem=false){
      parts.push({x,y,w:r-x,h:b-y,ax:ax-x,ay:ay-y,limit,stem,poses:[]});
    }
    if(reeds[key]){
      const [line,bend]=reeds[key],cut=py(line);
      part(0,0,w,cut,w/2,cut,Math.max(2,Math.min(10,Math.round(h*bend))),true);
      part(0,cut,w,h,0,0,0);
    }else{
      const [cx,cy]=forks[key],ax=px(cx),ay=py(cy);
      const reach=Math.max(3,Math.min(6,Math.round(h*.016)));
      if(key==='straight'){
        const a=px(92),b=px(104),split=py(57);
        part(0,0,w,split,ax,split,reach);
        part(0,split,a,ay,a,py(105),Math.max(2,reach-1));
        part(b,split,w,ay,b,py(102),Math.max(2,reach-1));
        // Keep an overlap inside the bark so rotating limbs cannot expose
        // a hairline of sky at the hinge, including on fractional zooms.
        part(px(89),split-1,px(107),ay,0,0,0);
        part(px(84),split-2,px(129),split+2,0,0,0);
      }else part(0,0,w,ay,ax,ay,reach);
      part(0,ay-2,w,h,0,0,0);
    }
    rigs.set(im,parts);return parts;
  }
  function plantPose(im,part,step){
    const {x,y,w,h,ax,ay,limit,stem,poses}=part;
    if(poses[step+limit])return poses[step+limit];
    const pad=limit+1;
    const cv=document.createElement('canvas');cv.width=w+pad*2;cv.height=h+pad*2;
    const p=cv.getContext('2d');p.imageSmoothingEnabled=false;
    if(stem){
      // Bend about the planted end. A run ends at the next whole-pixel
      // offset. Copy each run at its original scale, including the leaf tips.
      let start=0;
      for(let k=Math.abs(step);k>=0;k--){
        const end=k?Math.round(h*(1-Math.sqrt((k-.5)/Math.abs(step)))):h;
        if(end>start)p.drawImage(im,x,y+start,w,end-start,pad+Math.sign(step)*k,pad+start,w,end-start);
        start=end;
      }
    }else{
      // Rotate the bough around its own woody fork. Rasterise on the same
      // two-pixel grid used for the still sprite, never at camera resolution.
      const arm=Math.max(Math.hypot(ax,ay),Math.hypot(w-ax,ay));
      p.translate(pad+ax,pad+ay);p.rotate(step/arm);
      p.drawImage(im,x,y,w,h,-ax,-ay,w,h);
    }
    poses[step+limit]=cv;
    return cv;
  }
  function plant(c,key,x,y,w,h,flip,t){
    const im=onGrid(pixels.get(key),w,h),parts=rigs.get(im)||rigPlant(im,key);
    c.save();c.translate(Math.round(x-w/2)+(flip?w:0),y-h+1);c.scale((flip?-1:1)/gridSize,1/gridSize);
    for(const part of parts){
      const {x:sx,y:sy,w:sw,h:sh,limit}=part;
      const dx=((sx+sw/2)/gridSize-w/2)*(flip?-1:1);
      const gust=limit?breeze(t,x+dx,y-h+(sy+sh/2)/gridSize,part.stem?1:.42):0;
      const step=Math.round(Math.max(-1,Math.min(1,gust))*limit)*(flip?-1:1);
      if(!step)c.drawImage(im,sx,sy,sw,sh,sx,sy,sw,sh);
      else c.drawImage(plantPose(im,part,step),sx-limit-1,sy-limit-1);
    }
    c.restore();
  }

  function sprite(c,key,x,y,w,h,flip){
    place(c,pixels.get(key),x,y,w,h,flip);
  }
  const within=(v,l,r,t,b)=>l<v.x+v.w+1&&r>v.x-1&&t<v.y+v.h+1&&b>v.y-1;
  function stand(c,key,x,y,w,h,flip,wind){
    h=h||Math.round(w*source[key][3]/source[key][2]);
    if(wind!=null&&(forks[key]||reeds[key]))return plant(c,key,x,y,w,h,flip,wind);
    sprite(c,key,Math.round(x-w/2),y-h+1,w,h,flip);
  }
  // Warm pixels in the lamp's window, with a soft falloff outside the casing.
  const glow=document.createElement('canvas');glow.width=glow.height=64;
  const gc=glow.getContext('2d'),g=gc.createRadialGradient(32,32,0,32,32,32);
  g.addColorStop(0,'#ffffe4');g.addColorStop(.16,'#ffedaab0');g.addColorStop(.44,'#ffa63560');
  g.addColorStop(1,'#ff761000');gc.fillStyle=g;gc.fillRect(0,0,64,64);
  function lamp(c,x,y,h,t,pillar){
    const key=pillar?'pillar':'lamp',im=pixels.get(key);
    stand(c,key,x,y,Math.round(h*im.width/im.height),h);
    const r=h*(.45+.04*Math.sin(x+t*3.7));
    c.save();c.globalCompositeOperation='screen';c.globalAlpha*=.51+.10*Math.sin(x+t*3);
    c.drawImage(glow,x-r,y-h*(pillar?.54:.49)-r,r*2,r*2);c.restore();
  }
  function water(c,x,y,w,h,t){
    // Bent ribbons, broad azure shadow bands and broken whitewater.
    c.save();c.translate(x,y);
    const fades=(color,stop)=>{
      const g=c.createLinearGradient(0,0,0,h);
      g.addColorStop(0,color);g.addColorStop(stop,color);g.addColorStop(1,color+'00');return g;
    };
    const shine=fades('#e3fcf4',.58);
    for(const [i,dx,color] of [[0,22,'#296fba'],[1,4,'#50b7e3'],[6,2,'#9ee8f2'],[11,10,'#36a3df'],[12,5,'#75d8ec'],[18,2,'#b0f1ef']]){
      c.fillStyle=fades(color,.52);c.fillRect(i,0,dx,h);
    }
    c.fillStyle=shine;
    for(const i of [0,3,5,7,12,13,16,21]){
      const pos=snap((t*(62+i%3*17)+i*33+x)%(h+32))-32;
      const width=i===7||i===12?1:.5;
      c.fillRect(i,0,width,5+(i*5)%17);
      if(pos>-30)c.fillRect(i,Math.max(0,pos),width,Math.min(pos+30,30));
    }
    c.fillRect(-2,0,w+4,.5);c.fillRect(-.5,.5,w+1,.5);c.fillRect(1,1,w-2,1);
    c.fillStyle='#82d8ec';c.fillRect(2,2,w-4,1);
    c.restore();
  }
  // Native 2 px per world unit. Rasterise the modular stonework once. Only
  // the length of the lintel and paving varies between the short and long spans.
  const masonry=['#484058','#68566c','#816a78','#9a8185','#b3958c','#c8ab97','#dec3a2','#f4dcae'];
  function tile(w,h,paint){
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;
    const p=cv.getContext('2d');
    const rect=(x,y,w,h,color)=>{
      if(w<=0||h<=0)return;
      if(color===null){p.clearRect(x,y,w,h);return;}
      p.fillStyle=typeof color==='number'?masonry[color]:color;
      p.fillRect(x,y,w,h);
    };
    const band=(x,y,w,colors)=>colors.forEach((color,i)=>rect(x,y+i,w,1,color));
    const rows=(x,y,lines,colors=masonry)=>lines.forEach((line,j)=>{
      for(let i=0;i<line.length;i++)if(line[i]!=='.')rect(x+i,y+j,1,1,colors[parseInt(line[i],16)]);
    });
    paint(rect,band,rows);
    return lightTile(cv);
  }
  const post=tile(20,48,(box,band,rows)=>{
    // The pearl, neck, carved stone shaft and base share one vertical axis.
    box(3,15,14,30,0);box(4,16,12,26,2);
    box(5,18,9,24,4);box(5,19,2,20,6);box(13,19,1,20,3);
    band(5,18,9,[1,2,3]);box(8,23,4,14,3);box(8,23,1,13,2);
    box(9,24,3,12,4);box(11,24,1,13,5);box(8,37,4,1,5);
    rows(7,26,['..22..','.2442.','235542','.2462.','..55..']);
    rows(0,0,[
      '........0000........','......00664300......','.....0567664320.....','.....0677665430.....',
      '....057766654320....','....056665544320....','....045554443210....','....024444332210....',
      '.....0233322210.....','......01222110......','.....0015543100.....','....056777654320....',
      '...00766665544300...','..0667777776654320..','.066555555554443320.','.044444444433332210.',
      '.023333333322222110.','..0000000000000000..'
    ]);
    box(2,39,16,5,0);band(3,40,14,[6,4,2]);
    box(0,43,20,5,0);band(1,44,18,[6,4,3]);box(1,44,3,2,7);box(16,44,3,3,2);
  });
  const railsByWidth=new Map();
  function stonework(length,bridge,water){
    const id=length+'-'+Number(bridge)+'-'+water;
    if(railsByWidth.has(id))return railsByWidth.get(id);
    const w=length*2,panels=Math.max(1,Math.round(length/50));
    const cuts=Array.from({length:panels+1},(_,i)=>Math.round(i*w/panels)+10);
    // The posts need solid paving under them at a waterfall mouth.
    if(water!==undefined){
      const gap=water*2+10;
      for(let i=1;i<cuts.length-1;i++){
        if(Math.abs(cuts[i]-gap)<36)cuts[i]=gap+(cuts[i]>=gap?36:-36);
      }
    }
    const span=tile(w+20,bridge?68:48,(box,band,rows)=>{
      if(bridge){
        box(4,48,w+12,18,slab[0]);
        const count=Math.max(2,Math.round(length/24));
        const paving=[6,5,5,4,4,3,3,3,2,1,2,2,2,2,1,1,0].map(i=>slab[i]);
        for(let i=0;i<count;i++){
          const x=4+Math.round(i*(w+12)/count),right=4+Math.round((i+1)*(w+12)/count);
          band(x,48,right-x,paving);
          box(x,49,1,8,slab[1]);box(x+1,49,1,4,slab[5]);
          box(right-2,51,2,5,slab[2]);box(right-2,48,2,1,slab[3]);
          if(i%3===1){
            box(x+3,48,5,1,slab[4]);box(x+3,49,3,1,slab[3]);
          }else if(i%3===2){
            box(right-8,53,5,1,slab[4]);box(right-6,54,3,2,slab[2]);
          }
        }
        for(const x of cuts){
          box(x-10,48,20,18,1);box(x-8,66,16,2,1);
          band(x-9,48,18,[6,6,5,5,4,4,4,4,3,3,3,3,2,2,3,3,3,2]);
          box(x-7,66,14,1,2);
          box(x-9,48,2,7,6);box(x+6,48,3,14,2);
        }
      }
      band(10,14,w,[0,7,6,5,4,3,2,0]);
      band(10,34,w,[0,6,5,4,3,1,0]);
      for(let i=1;i<cuts.length;i++){
        const a=cuts[i-1],b=cuts[i],mid=Math.round((a+b)/2);
        for(const x of [a+7,b-16]){box(x,16,9,4,3);box(x,36,9,3,2);}
        // A small jade-grey lozenge at the middle of each openwork panel.
        for(const x of [mid-13,mid+8]){
          box(x,22,5,12,0);box(x+1,22,3,12,4);box(x+1,22,1,12,6);box(x+1,22,3,2,2);
        }
        band(mid-8,26,16,[1,6,4,2,0]);
        rows(mid-6,21,[
          '.....11.....','....1661....','...167651...','..16644541..','.1653224341.',
          '156425524321','154425524321','.1443223321.','..13443321..','...124321...',
          '....1221....','.....11.....'
        ]);
      }
    });
    const g=span.getContext('2d');
    for(const x of cuts)g.drawImage(post,x-10,0);
    railsByWidth.set(id,span);return span;
  }
  function rail(c,a,b,y,bridge=false,stream){
    if(Math.abs(a-stream)<17)a=stream+17;
    if(Math.abs(b-stream)<17)b=stream-17;
    if(b-a<32)return;
    const im=stonework(b-a,bridge,stream==null?undefined:stream-a);
    c.drawImage(im,a-5,y-24,im.width/2,im.height/2);
  }
  function bridge(c,x,y,end,wind){
    rail(c,x,end,y,true);
    drawBank(c,x,y,1,wind);
    drawBank(c,end,y,-1,wind);
  }

  // The original 1:1 cutouts are the coverage map. Pick hard colour bands
  // for each material once, outside the render loop. Leave the atlas intact.
  const pixels=new Map();
  function prepareGarden(){
    const ramp=s=>s.split(' ').map(v=>parseInt(v,16));
    const brush=(colors,v)=>colors[Math.min(colors.length-1,Math.max(0,v|0))];
    const bark=ramp('3a2940 5d3238 864335 aa5b39 cc7c3e eca650 ffce76');
    const pine=ramp('24354c 214e54 24654e 36844b 5aa246 91bf44 c3d44c ece87b');
    const red=ramp('542941 83283d b93731 d54a2b ec672c f28d37 ffa944 ffc76b');
    const sun=ramp('6a3333 a44425 cb671e e58b19 f4a81b fbc531 ffda55 ffec87');
    const cane=ramp('293a3e 36563e 527b35 7b9c32 a9bb36 cfd344 dde462 f2ec87');
    const gold=ramp('543741 804d43 a26342 bc8046 d8a25e eab979 efcf94 f6dfb1');
    const roof=ramp('2a3059 394f81 496fa3 519acf 79c5ea a3dfef ecf3d6');
    const stone=ramp('40344d 5c4860 7c6b7e 998697 bfa7a6 d1bcae e6d2bc f6e6d0');
    for(const name of ['straight','tier','red','twin','fruit','sun','canes','bamboo','lamp','pillar','vase','wheat','rock','urn','flower']){
      const [left,top,w,height]=source[name];
      const h=name==='canes'?217:name==='bamboo'?191:height;
      const cv=document.createElement('canvas');cv.width=w;cv.height=h;
      const p=cv.getContext('2d');p.drawImage(atlas,left,top,w,h,0,0,w,h);
      const map=p.getImageData(0,0,w,h),d=map.data;
      const light=name==='lamp'||name==='pillar';
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const i=4*(y*w+x);
        if(!d[i+3])continue;
        const r=d[i],g=d[i+1],b=d[i+2],v=.25*r+.60*g+.15*b;
        const border=!x||!y||x===w-1||!d[i-1]||!d[i+7]||!d[i-4*w+3]||!d[i+4*w+3];
        let col;
        if(['vase','wheat','rock','urn','flower'].includes(name)){
          // Small props sit one material step below the warm building highlights.
          d[i]=r*.90+19;d[i+1]=g*.94+12;d[i+2]=b*.83+25;continue;
        }
        if(light){
          if(b>r+8&&b>g+4)col=brush(roof,(v+1)/33);
          else if(b>=g-36&&r-b<114&&y>h*.56)col=brush(stone,(v-7)/30);
          else if(g>213&&b>90)col=b>185?0xffefc8:0xffdb96;
          else if(r-g>109&&b>13)col=brush(red,(v-18)/22);
          else col=brush(gold,(v+1)/31);
        }else if(name==='canes'||name==='bamboo'){
          col=brush(cane,(v-4)/37);
        }else if(name==='straight'||name==='tier'){
          col=g>=r*.85?brush(pine,(v+5)/30):brush(bark,(v-12)/26);
        }else if(name==='red'||name==='twin'){
          col=g<r*.32||b<g*.62||r>224&&y<h*.69?brush(red,(v+2)/29):brush(bark,(v-14)/26);
        }else{
          col=b>25&&r<225?brush(bark,(v-12)/26):name==='fruit'&&r-g>154?brush(red,(v-24)/22):brush(sun,(v-25)/29);
        }
        if(border)col=light||v<82?0x372a41:v>154?0x805037:0x493048;
        d[i]=col>>16;d[i+1]=(col>>8)&255;d[i+2]=col&255;
      }
      p.putImageData(lightPixels(map),0,0);pixels.set(name,cv);
    }
  }
  const sprouts=tile(58,15,(box,band,rows)=>{
    const leaves=['#293a3e','#36563e','#527b35','#7b9c32','#a9bb36','#dde462'];
    for(const [x,y,side] of [[3,8,1],[9,5,-1],[16,2,1],[21,6,1],[29,0,-1],[32,3,1],[40,2,-1],[47,5,-1],[54,9,-1]]){
      for(let j=0;j<15-y;j++){
        const u=x+Math.round(side*j*.65),w=Math.min(6,j+1,16-y-j);
        box(u-w,y+j,w+2,1,leaves[0]);
        box(u-w+1,y+j,w,1,leaves[j<3?4:j<7?3:2]);
        if(j>4)box(u-w+2,y+j,Math.ceil(w*.55),1,leaves[1]);
      }
    }
    for(let x=0;x<56;x+=8)rows(x,10,['..44....','.4332...','4322244.','32213232','01121111'],leaves);
  });
  function tree(c,key,x,y,w,h,flip,wind){
    const im=pixels.get(key);
    // Sink the old knotted roots below the walking plane. A small group of
    // blades sits in front of the cut stems, without covering their joints.
    const bamboo=key==='bamboo'||key==='canes';
    const k=Math.min(h/im.height,w*(bamboo?1.12:1.08)/im.width);
    const dw=Math.round(im.width*k),dh=Math.round(im.height*k);
    stand(c,key,x,y,dw,dh,flip,wind);
    if(bamboo){
      const cx=x+(key==='bamboo'?(flip?-.075:.075):-.015)*dw;
      const sw=Math.max(31,Math.round(dw*.43)),sh=Math.round(sw*15/58);
      place(c,sprouts,Math.round(cx-sw/2),y-sh+1,sw,sh);
    }
  }

  // A small ink-edged cloud at each landing. Draw the puffs directly
  // on a square grid, then reuse the six cels for the below-boot animation.
  const courtClouds=Array.from({length:3},(_,i)=>{
    const puffs=[
      [[9,10,5,2],[15,8,7,4],[23,8,8,7],[31,9,6,5],[38,10,6,3],[45,11,5,1]],
      [[4,10,4,1],[12,10,6,3],[18,9,7,5],[27,8,9,7],[35,9,6,4],[42,10,6,2]],
      [[5,10,5,1],[11,9,4,3],[19,9,6,4],[26,8,8,7],[33,9,6,3],[39,9,5,3],[44,10,5,2]]
    ][i];
    return tile(52,17,(box,band,rows)=>{
      const fill=(x,y,w,h,ink)=>{
        for(let dy=-h;dy<=h;dy++){
          const dx=Math.round(w*Math.sqrt(1-dy*dy/((h+.2)*(h+.2))));
          box(x-dx,y+dy,dx*2+1,1,ink);
        }
      };
      for(const [x,y,w,h] of puffs)fill(x,y,w+1,h+1,'#56416b');
      for(const [x,y,w,h] of puffs)fill(x,y,w,h,'#a699cf');
      for(const [x,y,w,h] of puffs){
        fill(x,y-1,w,Math.max(0,h-1),'#ffd3ac');
        if(h>1)fill(x,y-2,w-1,h-2,'#fff4d1');
        if(h>2)fill(x-1,y-3,w-2,h-3,'#fffffa');
      }
      rows(puffs[2+(i>0?1:0)][0]-6,4,[
        '.....33333...','...33222223..','..3223333323.','.3233...3323.',
        '.323..223323.','.323.2332223.','..323333333..','...3222......'
      ],['#fff','#fff','#f9bf80','#ffffef']);
    });
  });

  // Cached at the same two pixels per map unit as the cliffs and rails.
  // The grassy contour rises above the walk line. All solid surfaces meet at y.
  const edges=new Map(),grassDepth=new Map();
  const grass=['#305048','#407245','#579442','#72ab40','#9dc443','#bfd74e','#e5e878'];
  const slab=['#564760','#775861','#966d64','#b1866a','#d5a773','#e8c28c','#ffe1a4'];
  const headroom=24;
  function seedFor(x,y){
    let s=(x*4889+y*331+4321)>>>0;
    return (a,b)=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return a+Math.floor(s/4294967296*(1+b-a));};
  }
  function growTuft(tufts,x,y,height,rand){
    // Draw five blade poses together. The root and the turf never move.
    const leaves=[];
    const lean=rand(-3,3),count=rand(5,7);
    for(let j=0;j<count;j++){
      const u=2*j/(count-1)-1,bend=Math.round(u*height*.86)+lean;
      const h=Math.max(3,Math.round(height*(1-u*u*.58))-rand(0,3));
      leaves.push({u,bend,h,root:Math.round(4*u),light:j%2===0?4:3});
    }
    const width=48;
    const frames=tile(width*5,height,rect=>{
      for(let pose=-2;pose<=2;pose++)for(const {u,bend,h,root,light} of leaves){
        for(let v=0;v<h;v++){
          const t=v/h,w=t<.38?4:t<.66?3:t<.86?2:1;
          const tip=bend+pose*(h/height)*1.5;
          const a=(pose+2.5)*width+root+Math.round(t*t*tip+(t-t*t)*u*4)-Math.floor(w/2);
          rect(a,height-1-v,w,1,grass[t<.22?0:t<.6?1:light-1]);
          if(t>.21&&w>1)rect(a,height-1-v,1,1,grass[t>.72?5:light+1]);
        }
      }
    });
    tufts.push({frames,width,x:x/gridSize,y:(y-headroom-height+1)/gridSize});
  }
  function drawTufts(c,tufts,l,y,wind,v,dir=1,originX=0,originY=0){
    for(const {frames,width,x,y:top} of tufts){
      const cx=l+x,cy=y+top;
      if(v&&!within(v,cx-12,cx+12,cy,y+1))continue;
      const pose=wind==null?0:dir*Math.round(2*breeze(wind,originX+dir*cx,originY+y,1));
      c.drawImage(frames,(pose+2)*width,0,width,frames.height,
        cx-width/(2*gridSize),cy,width/gridSize,frames.height/gridSize);
    }
  }
  function grassLine(l,r,y,n,flip,stream){
    const id=y*2048+l;
    if(edges.has(id))return edges.get(id);
    const W=(r-l)*gridSize,random=seedFor(l,y),base=headroom,tufts=[];
    const profile=grassDepth.get(n),scale=profile.length/W,fall=(stream-l)*gridSize;
    // Follow the broad existing moss lobes. At their recesses the warm
    // bevel and mortar show through, never as a strip on top of the plants.
    const surface=tile(W,base+8,(box,band,rows)=>{
      for(let a=0;a<W;){
        const len=Math.min(W-a,random(37,61));
        band(a,base,len,[slab[6],slab[5],slab[4],slab[4],slab[3],slab[2],slab[1],slab[0]]);
        if(a>0){
          box(a,base+1,1,5,slab[1]);box(a-1,base+5,1,2,slab[1]);
          box(a+1,base+1,1,3,slab[5]);box(a-1,base,2,1,slab[3]);
        }
        a+=len;
      }
      const ground=new Int8Array(W);
      for(let i=0;i<W;i++){
        const u=Math.floor((i+.5)*scale),j=flip?profile.length-u-1:u;
        const d=profile[j];
        const phase=i+l-y,roll=Math.sin(phase*.074)+.61*Math.sin(phase*.161)+.38*Math.sin(phase*.41);
        const water=Math.abs(i-fall)<23;
        const lift=water?0:Math.max(0,Math.min(6,Math.round(.7+roll*1.38+Math.min(d,23)*.078)));
        ground[i]=lift;
        const hang=water?0:Math.round(Math.min(8,Math.max(0,(d-8)*1.1+roll)));
        if(hang===8){
          // Reveal the continuous original overhang in front of the brick.
          box(i,base,1,8,null);
        }else if(hang>0){
          box(i,base,1,hang,grass[4]);
          box(i,base+hang-1,1,1,grass[2]);
          if(hang>2)box(i,base+hang-2,1,1,grass[3]);
          box(i,base+hang,1,1,slab[1]);
        }
        if(lift||hang){
          box(i,base-lift,1,lift+1,grass[5]);
          box(i,base-lift,1,1,grass[roll>.4?6:4]);
        }
      }
      for(let x=random(28,69);x<W-22;x+=random(85,168)){
        if(Math.abs(x-fall)<42)continue;
        growTuft(tufts,x,base-ground[x]+1,random(10,18),random);
        if(random(0,3)===0&&x+31<W)growTuft(tufts,x+17,base-ground[x+17],random(6,10),random);
      }
    });
    const strip={surface,tufts};
    edges.set(id,strip);
    return strip;
  }
  // The outer half of each pier sits inside a rock shoulder. Paint it
  // after the rail so the moss reaches across the footing and hides its seam.
  const banks=new Map();
  function drawBank(c,x,y,dir,wind){
    const key=y*2048+x;
    let bank=banks.get(key);
    if(!bank){
      const rand=seedFor(x,y),tufts=[];
      const im=tile(54,headroom+44,(box,band,rows)=>{
        const rock=['#393a62','#484875','#605987','#776e9c','#9482aa','#b7a1af'];
        const base=headroom;
        // From land on the left to the underside of the deck on the right.
        const tip=rand(7,14),deep=rand(26,35),toe=rand(34,42);
        for(let i=0;i<toe;i++){
          const u=i<tip?1-i/tip:(i-tip)/(toe-tip);
          const contour=i<tip?u*u*(deep-14):(1-Math.cos(Math.PI*u))*.5*(deep-17);
          const foot=Math.round(deep-contour+Math.sin(i*.56));
          const top=Math.round(3+14*Math.min(1,(i/toe)*1.43)+1.2*Math.sin(i*.34));
          box(i,base+top,1,foot-top,rock[0]);
          box(i,base+top,1,foot-top-2,rock[i<tip?1:2]);
          if(i>tip&&i<toe-5)box(i,base+top,1,Math.round((foot-top)*.65),rock[3]);
        }
        // Stepped faces, with a single lit lip per exposed stone.
        function stone(a,b,w,h){
          for(let j=0;j<h;j++){
            const m=Math.abs(j/h-.48),cut=Math.floor(m*m*w*.97);
            const left=a+cut+Math.floor(j*.24),size=w-2*cut;
            box(left,base+b+j,size,1,rock[j<h*.3?4:j<h*.7?3:1]);
            if(j<h-1)box(left+size-2,base+b+j,2,1,rock[2]);
            if(j===0)box(left,base+b,size-1,1,rock[5]);
          }
        }
        stone(11,rand(5,8),rand(12,16),13);
        stone(22,rand(12,14),rand(8,12),8);
        const length=rand(33,44),first=rand(5,12),second=rand(16,23);
        const strand=rand(16,23);
        for(let i=0;i<length;i++){
          const drop=Math.max(0,strand-Math.abs(i-first)*2.6,12-Math.abs(i-second)*2,5-Math.abs(i-length+7)*2);
          const bottom=Math.round(2+6*(1-i/length)+drop+1.4*Math.sin(.64*i)+Math.cos(i*1.65));
          const rim=Math.min(bottom-1,Math.round(-2+3*i/length+1.2*Math.cos(i*.32)));
          box(i,base+rim,1,bottom-rim,grass[0]);
          box(i,base+rim,1,bottom-rim-2,grass[1]);
          box(i,base+rim,1,Math.round((bottom-rim)*.80),grass[3]);
          box(i,base+rim,1,Math.round((bottom-rim)*.60),grass[4]);
          box(i,base+rim,1,Math.min(3,bottom-rim),grass[5]);
          if(i<second)box(i,base+rim,1,1,grass[6]);
        }
        growTuft(tufts,rand(8,13),base,rand(9,14),rand);
        if(rand(0,1))growTuft(tufts,21,base+1,rand(5,8),rand);
      });
      bank={im,tufts};
      banks.set(key,bank);
    }
    const {im,tufts}=bank;
    c.save();c.translate(x,y);c.scale(dir,1);
    c.drawImage(im,-10,-headroom/gridSize,im.width/gridSize,im.height/gridSize);
    drawTufts(c,tufts,-10,0,wind,null,dir,x,y);
    c.restore();
  }

  // Geometry comes from the three authored cliff silhouettes. The lip of
  // each island stays on its walk line. Both axes use ONE scale. A tall
  // centre hidden behind the cloud bank should never show through the row below.
  const cliffs=new Map();
  // First continuous row of vegetation in each native cut. The source
  // contains a few rows of masonry below the old separately drawn paving.
  const turfRow={0:16,1:17,3:20};
  // Use the existing shape of each coloured plane to cast a short shadow
  // and split its sun-facing lip. The contours and alpha stay untouched.
  function bevels(d,w,h){
    const base=d.slice(),stride=4*w;
    for(let y=14;y<h-4;y++)for(let x=4;x<w-4;x++){
      const k=y*stride+4*x;
      if(base[k+3]<100)continue;
      const hi=k-stride*3-8,lo=k+stride*3+8;
      if(!base[hi+3]||!base[lo+3])continue;
      const g=base[k+1],tuft=g>base[k+2]+16,overhang=base[hi+1]>base[hi+2]+16;
      let v=0;
      if(tuft){
        if(g>149&&g>base[hi+1]+40)v=18;
        else if(g>119&&g>base[lo+1]+55)v=-14;
      }else if(overhang){
        if(g>45)v=-11;
      }else if(g>74){
        if(g>base[hi+1]+26&&g>base[k-stride*2-8+1]+14)v=base[k]>base[k+2]?6:14;
        else if(g>base[lo+1]+25&&g>base[k+stride*2+4+1]+14)v=-12;
      }
      if(!v)continue;
      d[k]+=v;d[k+1]+=v;d[k+2]+=v>0?v*.74:v*.6;
    }
  }
  function prepareRidges(){
    const moss=[0x305048,0x407245,0x579442,0x72ab40,0x9dc443,0xbfd74e,0xe5e878];
    // Cool foundations, with restrained reflected sunlight below the grass.
    const gneiss=[0x343355,0x47456d,0x585680,0x6a648c,0x817699,0x9884a2,0xa78ba0,0xb88e92,0xca978a,0xd8aa91];
    for(const n of [0,1,3]){
      const [sx,sy,w,h]=source['cliff'+n];
      const cv=document.createElement('canvas');cv.width=w;cv.height=h;
      const c=cv.getContext('2d');c.drawImage(atlas,sx,sy,w,h,0,0,w,h);
      const cell=c.getImageData(0,0,w,h),d=cell.data,original=d.slice();
      // Measure the unlit overhang, before shading flattens adjacent colours.
      const lip=new Uint8Array(w);
      for(let x=0;x<w;x++){
        for(let j=0;j<64;j++){
          const i=4*((turfRow[n]+j)*w+x);
          if(!original[i+3]||original[i+1]<=original[i+2]+18||original[i+1]<original[i]*.68)break;
          lip[x]++;
        }
      }
      grassDepth.set(n,lip);
      for(let y=10;y<h;y++)for(let x=0;x<w;x++){
        const i=(y*w+x)*4;
        if(!d[i+3])continue;
        const r=d[i],g=d[i+1],b=d[i+2],v=(r*2+g*3+b)/6;
        let color;
        if(g>b+18&&g>r*.68){
          const q=Math.min(6,Math.max(0,Math.floor((v-30)/32)));
          color=moss[q];
          // A broken, sun-facing rim on the existing strands of moss.
          if(y>12&&q>=2&&x>2&&original[i-8+1]<g-35)color=moss[Math.min(6,q+1)];

        }else{
          const q=v<40?0:v<57?1:v<71?2:v<96?3:v<119?4:v<134?5:v<163?6:v<178?7:v<210?8:9;
          color=gneiss[q];
          // Fine facets on the lit side only. Use neighbouring coverage,
          // so the highlights turn with the natural joint lines.
          if(x>2&&y>18&&q>=4&&d[i-8+3]&&original[i-8]<r-28)color=gneiss[Math.min(9,q+1)];
        }
        d[i]=color>>16;d[i+1]=(color>>8)&255;d[i+2]=color&255;
      }
      // Merge isolated one-tone flecks into an existing neighbouring tone.
      // Keep the original silhouette, all large facets and the fine moss edges.
      const data=new Uint32Array(d.buffer),before=data.slice();
      for(let i=11*w+1;i<data.length-w-1;i++){
        if(d[i*4+3]!==255)continue;
        const a=before[i-1],b=before[i+1],e=before[i-w],f=before[i+w];
        const same=a===b&&(b===e||b===f)?a:e===f&&(a===e||b===e)?e:0;
        if(same&&Math.abs((same&255)-(data[i]&255))<32)data[i]=same;
      }
      bevels(d,w,h);
      const face=document.createElement('canvas');face.width=w;face.height=h-turfRow[n];
      face.getContext('2d').putImageData(lightPixels(cell),0,-turfRow[n]);
      cliffs.set(n,face);
    }
  }
  function ledge(c,l,r,y,n,flip){
    const im=cliffs.get(n),w=r-l,scale=w/im.width;
    const depth=snap(im.height*scale);
    place(c,im,l,y,w,depth,flip);
    return depth;
  }

  // The second palette is an independent layer set. Keep the pixel cache,
  // collision surfaces and the player's court data intact during a comparison.
  const paintings=new Map();
  let painted=false,choice=0;
  function picture(name){
    if(paintings.has(name))return paintings.get(name);
    const im=new Image();
    im.src='pixel/painted/'+name+'.webp';
    const item={im,loaded:im.decode().then(()=>{
      item.ok=true;
      if(painted)window.dispatchEvent(new Event('dongfu-scenery-ready'));
      return true;
    },()=>{paintings.delete(name);return false;})};
    paintings.set(name,item);return item;
  }
  async function selectPaint(enabled,faces=[]){
    const ticket=++choice;
    if(enabled){
      const layers=['sky','trees','rocks','props','qi-eye',...new Set(faces)];
      const done=await Promise.all(layers.map(k=>picture(k).loaded));
      if(ticket!==choice||!done.every(Boolean))return false;
    }
    painted=enabled;
    window.dispatchEvent(new Event('dongfu-scenery-ready'));
    return true;
  }
  function paintedFacade(name){
    if(!painted||!(/^(?:court\/)?(?:home|alchemy|forge|terrace|bagua|gate|farm|nursery)-?\d$/.test(name)))return null;
    const sheet=picture(name);
    return sheet.ok?sheet.im:null;
  }

  // Each cut records the actual trunk contact point (not the crown's centre).
  const foliage={
    pine:[15,53,408,327,.28],tier:[429,20,395,369,.45],fruit:[844,48,394,332,.39],
    sun:[12,436,392,348,.48],red:[415,439,420,346,.44],bamboo:[848,420,390,374,.51],
    straight:[6,814,412,401,.50],twin:[419,813,411,402,.43],canes:[856,825,383,391,.22]
  };
  const details={
    lamp:[200,124,191,219],pillar:[484,39,203,305],vase:[763,87,276,256],
    urn:[1080,115,289,228],wheat:[45,388,411,263],rock:[476,410,489,237],
    flower:[988,445,490,205],cloud:[43,686,1449,310]
  };
  function brushPlant(c,key,x,y,w,h,flip,t){
    const tree=foliage[key],cut=tree||details[key];
    const [sx,sy,sw,sh,u=.5]=cut;
    if(tree){
      // Accommodate spreading canopies without stretching the trunks.
      const scale=Math.min(h/sh,w*(key==='pine'?1.63:1.25)/sw);
      w=sw*scale;h=sh*scale;
    }else if(!h)h=w*sh/sw;
    else if(!w)w=h*sw/sh;
    c.save();c.translate(x,y+.85);
    if(t!=null&&(tree||key==='wheat'||key==='flower')){
      const thin=key==='canes'||key==='bamboo'||key==='wheat';
      c.transform(1,0,breeze(t,x,y,thin?1:.4)*(thin?.035:.014),1,0,0);
    }
    if(flip)c.scale(-1,1);
    c.drawImage(paintings.get(tree?'trees':'props').im,sx,sy,sw,sh,-w*u,-h,w,h);
    c.restore();
  }
  function brushLamp(c,x,y,h,t,pillar){
    brushPlant(c,pillar?'pillar':'lamp',x,y,0,h);
    const r=h*(.53+.025*Math.cos(t*3.1+x));
    c.save();c.globalCompositeOperation='screen';c.globalAlpha*=.61+.07*Math.sin(t*3.8+x);
    c.drawImage(glow,x-r,y-h*(pillar?.52:.406)-r,2*r,2*r);c.restore();
  }
  function mist(c,x,y,w,h,flip){
    c.save();c.translate(x,y);
    if(flip)c.scale(-1,1);
    c.drawImage(paintings.get('props').im,...details.cloud,-w/2,0,w,h);c.restore();
  }
  function cascade(c,x,y,h,t){
    c.save();c.translate(x,y);
    const ribbon=(color,l,r,drift,start=0,end=h)=>{
      const g=c.createLinearGradient(0,0,0,h);
      g.addColorStop(0,color);g.addColorStop(.44,color+'c0');g.addColorStop(1,color+'00');
      const curl=Math.min(6,(end-start)*.3);
      c.fillStyle=g;c.beginPath();c.moveTo(l,start);
      c.bezierCurveTo(l+drift,start+curl,l+drift,end-curl,l+drift*1.4,end);
      c.lineTo(r+drift*1.4,end);c.bezierCurveTo(r+drift,end-curl,r+drift,start+curl,r,start);c.fill();
    };
    ribbon('#6cb6cf',-11,10,0);ribbon('#a3dbe3',-7,1,-1.6);ribbon('#b3e1e8',6,9,1.3);
    ribbon('#e2faf3',-10,-7.5,-1.8,0,h*.43);ribbon('#ffeeda',-4,-1,-1.4,0,h*.155);
    ribbon('#e7f8f0',1,2.4,.4,0,h*.31);ribbon('#e3faf8',7,8,1.8,0,h*.5);
    for(let i=0;i<8;i++){
      const d=(i*11)%23-11,len=7+(i%3)*6,top=(t*(48+13*(i%4))+i*39+x)%(h+len)-len;
      ribbon('#e2f7f5',d,d+.37+(i%3)*.44,d*.058,Math.max(0,top),Math.max(0,top+len));
    }
    c.fillStyle='#eefbf1';c.beginPath();c.ellipse(0,.8,11,1.5,0,0,Math.PI*2);c.fill();
    c.fillStyle='#fff8e0de';
    for(let i=0;i<6;i++){
      const p=(t*.83+i*.373+x)%1;
      c.beginPath();c.ellipse((i%2?1:-1)*(10+p*3.4),h*(.11+.58*p*p),.62,.87+1.06*p,0,0,Math.PI*2);c.fill();
    }
    c.restore();
  }
  function paintedIsland(c,l,r,y,h,n,flip,stream,drop,t){
    const w=r-l,m=(l+r)/2,depth=Math.min(h,w*.36);
    const strip=n===0?2:n===1?1:0;
    const [sy,sh]=[[84,195],[364,191],[643,205]][strip];
    // On the short isles use the heart of the outcrop rather than squeezing
    // an entire panoramic slab into the tiny side landing.
    const ratio=Math.min(1,w/(depth*5.1)),sw=Math.round(1692*ratio);
    const sx=41+Math.round((1692-sw)*[.14,.87,.5][strip]);
    c.save();c.translate(m,y-1.8);if(flip)c.scale(-1,1);
    if(ratio<1){
      c.beginPath();c.moveTo(-w/2,0);c.lineTo(w/2,0);
      c.quadraticCurveTo(w*.46,depth*.52,w*.27,depth*.69);
      c.lineTo(w*.11,depth);c.lineTo(-w*.18,depth);c.lineTo(-w*.36,depth*.62);
      c.quadraticCurveTo(-w*.46,depth*.49,-w/2,0);c.clip();
    }
    c.drawImage(paintings.get('rocks').im,sx,sy,sw,sh,-w/2,0,w,depth);
    c.restore();
    if(stream)cascade(c,stream,y,drop,t);
    const span=Math.max(w*1.27,depth*3.45),phase=Math.sin(l*.06+t*.154)*w*.025;
    const shift=strip===2?0:(strip===0?-1:1)*(flip?-1:1)*.21*w;
    const fall=.35+.062*Math.sin(l*.018);
    mist(c,m+shift+phase,y+depth*fall,span,depth*.87,flip);
    if(w>320){
      mist(c,l+w*.225-phase,y+depth*(.32+.07*Math.cos(y)),span*.63,depth*.71,!flip);
      mist(c,r-w*.21+phase,y+depth*(.30+.09*Math.sin(y)),span*.65,depth*.81,flip);
    }else mist(c,m-shift*.68-phase,y+depth*.43,span*.96,depth*.64,!flip);
  }
  function grad(c,y,h,colors){
    const g=c.createLinearGradient(0,y,0,y+h);
    colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
  }
  function brushFence(c,a,b,y,stream,bridge=false){
    if(b-a<16)return;
    const count=Math.max(1,Math.round((b-a)/45)),dx=(b-a)/count;
    c.save();c.translate(a,y);
    if(bridge){
      c.fillStyle=grad(c,-1,13,['#fbe9c7','#be9379','#8e6962','#646074']);
      c.beginPath();c.roundRect(-7,-1,b-a+14,13,3);c.fill();
      c.fillStyle='#ffeccf';c.fillRect(-5,-1,b-a+10,1.8);
      c.fillStyle='#704d494a';
      for(let i=0;i<count;i++)c.fillRect((i+.5)*dx,1,1,10);
    }
    for(const top of [-18,-8]){
      c.fillStyle=grad(c,top,4.1,['#f9da9d','#b37751','#754f48']);
      c.fillRect(0,top,b-a,4.1);
    }
    for(let i=0;i<=count;i++){
      let x=dx*i;
      if(stream&&Math.abs(a+x-stream)<14){
        if(i>0&&i<count)continue;
        x=stream-a+(i?14:-14);
      }
      const bottom=bridge?13:1;
      const wood=c.createLinearGradient(x-3.45,0,x+3.45,0);
      wood.addColorStop(0,'#8b5952');wood.addColorStop(.28,'#e3ad75');wood.addColorStop(.66,'#ac704d');wood.addColorStop(1,'#704943');
      c.fillStyle=wood;c.fillRect(x-3.45,-21,6.9,21+bottom);
      c.fillStyle=grad(c,-24,6,['#fff4c3','#f3bb6e','#99594b']);
      c.beginPath();c.ellipse(x,-21,4.1,3,0,0,Math.PI*2);c.fill();
      c.fillStyle=grad(c,-3,bottom+4,['#ffdfac','#bb927f','#89706c','#584f61']);
      c.fillRect(x-5,-3,10,bottom+4);
    }
    c.restore();
  }
  function bridgeEnd(c,x,y,dir,t){
    c.save();c.translate(x,y);c.scale(dir,1);
    c.fillStyle=grad(c,-1,16,['#e9db80','#c6bc55','#9e9e47']);
    c.beginPath();c.moveTo(-8,2);c.quadraticCurveTo(-2,-1,8,2);c.lineTo(14,1);
    c.quadraticCurveTo(11,3,10,7);c.lineTo(7,5);c.quadraticCurveTo(6,10,5,10);
    c.lineTo(2,6);c.lineTo(0,8);c.lineTo(-2,5);c.lineTo(-8,6);c.fill();
    c.restore();
    brushPlant(c,'wheat',x-dir*10,y+1,29,0,dir>0,t);
  }

  function create(lots){
    const A=lots.home[1],L=lots.alchemy[1],F=lots.farm[1],B=lots.nursery[1],G=lots.gate[1];
    const islands=[
      // left, right, lip, depth, rock variant, mirror, waterfall centre, drop
      [147,448,141,130,1,true,213,139],[1492,1899,B,138,3,false,1818,148],
      [18,344,337,141,0,false,102,150],[1583,1900,361,126,1,true,1640,135],
      [19,181,550,89,3,true],[1783,1902,537,77,1],
      [18,175,771,83,1],[1773,1910,766,101,0],
      [345,475,A,100,1,true],[516,1320,A,181,0,false,1040,188],[1399,1574,A,107,0],
      [199,621,L,161,3,true,285,173],[740,1350,L,167,1,false,837,180],[1490,1763,L,135,0,true],
      [196,393,F,109,1],[474,1128,F,163,0,true,1073,170],[1271,1757,F,171,3,false,1674,186],
      [0,354,G,150,0],[586,1352,G,183,3,false,667,137],[1562,1920,G,158,1,true]
    ];
    const bridges=[[475,A,516],[1320,A,1399],[621,L,740],[1350,L,1490],
      [393,F,474],[1128,F,1271],[354,G,586],[1352,G,1562]];
    const trees=[
      ['tier',211,141,78,105],['fruit',348,141,114,132],
      ['canes',1842,B,108,131],
      ['straight',142,337,156,169],['red',1763,361,153,132,true],
      ['bamboo',86,550,129,115],['sun',1845,537,92,98],
      ['twin',92,771,107,143],['tier',1832,766,104,128,true],
      ['sun',419,A,122,108],['straight',564,A,183,222],
      ['tier',848,A,144,193],['bamboo',1283,A,110,141],['straight',1454,A,108,119,true],
      ['fruit',546,L,113,128],['bamboo',778,L,120,149],
      ['red',959,L,182,150],['canes',1304,L,94,114],['tier',1542,L,117,148],
      ['straight',279,F,148,164,true],['bamboo',512,F,128,120,true],
      ['twin',1012,F,114,147],['sun',1316,F,159,153],['fruit',1674,F,112,128,true],
      ['straight',94,G,183,199],['canes',689,G,101,157],
      ['red',1270,G,217,185],['bamboo',1771,G,235,222,true]
    ];
    const props=[
      ['flower',255,141,39],['wheat',1824,B,34],['vase',283,337,29],['wheat',1640,361,38],
      ['flower',533,A,52],['urn',1273,A,30],['flower',1440,A,50],
      ['vase',554,L,31],['wheat',239,L,34],['flower',874,L,51],['urn',1042,L,30],
      ['rock',1521,L,96],['wheat',1604,L,51],['flower',1653,L,53],
      ['wheat',130,771,32],['flower',293,F,43],['vase',894,F,35],['flower',1015,F,56],
      ['flower',1328,F,40],['urn',1664,F,32],['urn',678,G,32],['wheat',324,G,53],
      ['rock',45,G,114],['flower',1830,G,60],['wheat',1689,G,41],['rock',1908,G,112]
    ];
    const lamps=[
      [274,141,33],[411,141,42],[1516,B,38],[1875,B,43],[68,337,35],[223,337,46],[315,337,36],
      [1607,361,41],[1725,361,34],[1877,361,38],[41,550,36],[161,550,37],[1806,537,35],
      [47,771,36],[155,771,32],[1887,766,44],[375,A,40],[455,A,32],[1303,A,40],
      [1422,A,36],[1547,A,36],[271,L,42],[592,L,36],[765,L,42],[911,L,35],
      [1060,L,40],[1322,L,37],[1576,L,35],[1732,L,41],[218,F,35],[353,F,39],[499,F,38],
      [869,F,39],[1101,F,46],[1299,F,36],[1712,F,39],[627,G,49],[1234,G,45],[1650,G,36]
    ];
    const rails=[
      [149,439,141],[1500,1556,B],[1834,1891,B],[32,319,337],[1592,1888,361],[31,174,550],[1792,1892,537],
      [23,162,771],[1784,1895,766],[360,473,A],[1412,1557,A],
      [215,308,L],[523,612,L],[761,1058,L],[1302,1349,L],[1501,1746,L],
      [213,374,F],[869,1117,F],[1276,1349,F],[1634,1742,F],[233,337,G],[600,700,G],[1185,1323,G],[1576,1748,G]
    ];
    const openings=rails.flatMap(([start,end,y])=>{
      const gaps=lamps.filter(([x,b])=>y===b&&x>start-12&&x<end+12).sort((a,b)=>a[0]-b[0]);
      const parts=[];
      for(const [x,,h] of gaps){
        const r=Math.ceil(h*.33);parts.push([start,Math.min(end,x-r),y]);start=x+r;
      }
      parts.push([start,end,y]);
      // End a shore railing on the nearest bridge post, avoiding paired
      // uprights at the join. Preserve the openings around the lanterns.
      for(const [l,h,r] of bridges){
        if(y!==h)continue;
        const first=parts[0],last=parts[parts.length-1];
        if(first[1]-first[0]>=32&&first[0]>=r&&first[0]-r<18)first[0]=r;
        if(last[1]-last[0]>=32&&end<=l&&l-end<18)last[1]=l;
      }
      return parts;
    });
    const railRuns=openings.map(([a,b,y])=>[a,b,y,islands.find(([l,r,h,,,,s])=>y===h&&s>=a-17&&s<=b+17)?.[6]]);
    function paint(c,v,clock,season,state,paintSites){
      const t=(clock||0)/1000;
      const wind=clock==null?null:t;
      breezeTimes.set(c,wind);
      if(!ready){void prepare();c.fillStyle='#b5c5ff';c.fillRect(0,0,1920,1080);return;}
      c.save();
      // Minify dense terrain only in distant views. Never interpolate enlarged pixels.
      const density=Math.abs(c.getTransform().a);
      c.imageSmoothingQuality='low';
      // Slow sky parallax. The full map shows the whole painted sky.
      const backdrop=state?.skyImage||(painted?paintings.get('sky').im:pixels.get('sky'));
      const parallax=Math.max(0,Math.min(.6,(1920-v.w)/1600));
      const dw=1920-(1920-v.w)*parallax,dh=1080-(1080-v.h)*parallax;
      if(painted){
        c.imageSmoothingEnabled=true;
        c.drawImage(backdrop,v.x*parallax,v.y*parallax,dw,dh);
      }else paintSky(c,backdrop,v,parallax,dw,dh,density);
      for(const [l,r,y,h,n,flip,stream,drop] of islands){
        const w=r-l;
        const margin=Math.max(w*(painted?.43:.30),1.86*h-.45*w);
        if(!within(v,l-margin,r+margin,y-headroom/gridSize,y+Math.max(h*1.5,drop||0)))continue;
        if(painted){
          paintedIsland(c,l,r,y,h,n,flip,stream,drop,t);
          continue;
        }
        c.imageSmoothingEnabled=false;
        const depth=ledge(c,l,r,y,n,flip);
        const turf=grassLine(l,r,y,n,flip,stream);
        c.drawImage(turf.surface,l,y-headroom/gridSize,w,turf.surface.height/gridSize);
        drawTufts(c,turf.tufts,l,y,wind,v);
        if(stream)water(c,stream-11,y,22,Math.min(drop,h*1.09),t);
        const cloudHeight=Math.min(h,Math.max(depth*1.1,h*.59));
        const phase=t*.155+l*.043,delta=Math.round(Math.sin(phase)*w*.045);
        // Clouds cross the lower rock face. Keep the upper ledge and the
        // waterfall mouth clear. Two offset banks hide the hanging point.
        const low=y===G;
        const reach=Math.max(w*1.45,3.60*cloudHeight);
        c.imageSmoothingEnabled=false;
        sprite(c,'fog'+(n%2),(l+r-reach)*.5+delta,y+cloudHeight*(low?.30:.29),reach,cloudHeight*.67,flip);
        sprite(c,'fog2',(l+r-reach*.96)*.5-delta,y+cloudHeight*(low?.42:.50),reach*.96,cloudHeight*.65,!flip);
      }
      c.imageSmoothingEnabled=painted;
      if(painted&&within(v,516,1060,0,A))brushPlant(c,'pine',724,A,301,254,false,wind);
      for(const [key,x,y,w,h,flip] of trees){
        if(painted){
          if(within(v,x-w*1.35,x+w*1.35,y-h-3,y+2))
            brushPlant(c,key==='straight'&&(x===94||x===142)?'pine':key,x,y,w,h,flip,wind);
        }else if(within(v,x-w*.57-5,x+w*.57+5,y-h-5,y+2))tree(c,key,x,y,w,h,flip,wind);
      }
      if(paintSites)paintSites(c,state);
      c.imageSmoothingEnabled=painted;
      if(painted){
        for(const [key,x,y,w] of [['flower',596,A,46],['flower',557,A,33],['wheat',247,L,44],
          ['flower',858,F,43],['flower',866,L,38],['flower',141,G,44],['wheat',176,G,42],
          ['flower',748,G,40],['flower',1175,G,39],['flower',1272,G,49],['wheat',1710,G,49]])
          if(within(v,x-w,x+w,y-w,y+3))brushPlant(c,key,x,y,w,0,false,wind);
      }
      const prop=painted?brushPlant:stand,light=painted?brushLamp:lamp;
      for(const [key,x,y,w] of props)if(within(v,x-w,x+w,y-w*1.5,y+3))prop(c,key,x,y,w,undefined,false,wind);
      for(const [x,y,h] of lamps)if(within(v,x-h,x+h,y-h,y+2))light(c,x,y,h,t,h>=41);
      c.restore();
    }
    function front(c,v){
      if(!ready)return;
      const wind=breezeTimes.get(c);
      c.save();c.imageSmoothingEnabled=painted;
      for(const [a,b,y,s] of railRuns)if(within(v,a-5,b+5,y-26,y+1)){
        if(painted)brushFence(c,a,b,y,s);else rail(c,a,b,y,false,s);
      }
      for(const [l,y,r] of bridges)if(within(v,l-18,r+18,y-30,y+24)){
        if(painted){
          brushFence(c,l,r,y,null,true);
          bridgeEnd(c,l,y,1,wind);bridgeEnd(c,r,y,-1,wind);
        }else bridge(c,l,y,r,wind);
      }
      if(v.y+v.h>983){
        const prop=painted?brushPlant:stand,light=painted?brushLamp:lamp;
        for(const [key,x,w,y] of [['rock',45,163,1095],['wheat',115,101,1083],['wheat',230,90,1088],
          ['rock',511,174,1116],['wheat',606,111,1098],['wheat',696,74,1103],
          ['rock',1275,163,1121],['wheat',1436,124,1111],['rock',1538,206,1122],['wheat',1732,123,1087],
          ['rock',1895,150,1107]])if(within(v,x-w,x+w,y-w*1.5,y+3))prop(c,key,x,y,w,undefined,x>1000,wind);
        light(c,62,1090,118,0,true);light(c,1850,1090,113,0,true);
      }
      c.restore();
    }
    return {paint,front,prepare};
  }
  return {create,courtClouds,place,selectPaint,paintedFacade,isPainted:()=>painted,
    paintedEye:()=>painted&&paintings.get('qi-eye').im};
})();

// V105 web. A single horizontal surface per island row, vertical cloud paths only.
(()=>{
  'use strict';
  const original=DongfuHomeTerrain;
  const levels=new Map([[128,201],[321,361],[267,260],[506,490],[738,729],[966,974]]);
  const ground=(_,y)=>levels.get(y)??y;
  const lots={
    home:[737,ground(0,267)], terrace:[1117,ground(0,267)], nursery:[1694,ground(0,128)],
    alchemy:[411,ground(0,506)], forge:[1182,ground(0,506)],
    farm:[692,ground(0,738)], bagua:[1487,ground(0,738)], gate:[965,ground(0,966)]
  };
  // Widen the upper east ledge for the beast garden and its two landings.
  const walks=original.walks.map(line=>line.map(([x,y])=>[y===128&&x===1823?1899:x,ground(x,y)]));
  const ladders=new Map([[740,867],[1580,1682],[380,492],[771,958],[1156,1290],
    [1572,1639],[707,611],[1220,1332],[1660,1865]]);
  const stairs=original.stairs.map(line=>line.map(([x,y])=>[ladders.get(x)??x,ground(x,y)]));
  const decks=original.decks.map(d=>({...d,y:ground(d.x,d.y),w:d.y===128?1899-d.x:d.w}));
  const isletOffset=p=>p.id===71054?.09:original.isletOffset(original.decks.find(d=>d.id===p.id)??p);
  const sites={};
  for(const [key,s] of Object.entries(original.sites)){
    const [x,y]=lots[key],r=s.rect;
    sites[key]={x,y,rect:{...r,x:r.x+x-s.x,y:r.y+y-s.y}};
  }
  function move(r,to,from){
    const [x,y]=lots[to];return {...r,x:r.x+x-from.x,y:r.y+y-from.y};
  }
  const field=move(original.field,'farm',original.sites.farm);
  const nurseryDoor={x:lots.nursery[0],y:lots.nursery[1]};
  const nurserySections=original.nurserySections.map(r=>move(r,'nursery',original.nurseryDoor));
  const debris=rows=>rows.map(([x,y,t])=>[x,ground(x,y),t]);
  function upgradeRoutes(paths,old=original){
    if(!paths||!Array.isArray(paths.walks)||!Array.isArray(paths.stairs))return paths;
    if(old!==original)paths=original.upgradeRoutes(paths,old);
    const result={...paths};
    for(const [kind,lines] of Object.entries({walks,stairs})){
      const remap=new Map(original[kind].map((p,i)=>[JSON.stringify(p),lines[i]]));
      result[kind]=paths[kind].map(line=>remap.get(JSON.stringify(line))||line);
    }
    return result;
  }
  window.DongfuHomeTerrain={...original,version:13,previous:original,
    previousFor:v=>v>=12?original:original.previousFor(v),upgradeRoutes,
    walks,stairs,cloudStairs:stairs,decks,sites,field,fieldBeds:[field],nurseryDoor,nurserySections,ground,
    debris:debris(original.debris),legacy:debris(original.legacy),
    isletOffset,...AutumnIsles.create(lots)};
})();
