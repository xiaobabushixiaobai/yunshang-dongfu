// 洞府横版布景。按远景、树木、建筑、内侧陈设、人物、花丛和栏杆依次绘制。
(()=>{
  'use strict';
    const tiers=[
    [68,229,119,126,141],
    [310,478,358,370,387],
    [554,736,612,614,625],
    [795,997,841,846,858]
  ];
  function facade(c,image,x,y,width,tier,flat){
    const [top,end,foot,lip,trim]=tiers[tier],k=width/1514;
    const scale=(trim-foot)/(trim-lip);
    c.save();
    c.translate(x,y);
    c.scale(k,k);
    if(flat){
      // 描出高于行走线的花瓣，仅用于保留原图轮廓。
      c.beginPath();c.moveTo(0,0);
      const r=tier===3?20:tier===2?9:0;
      if(r){
        c.lineTo(757-r,0);
        c.quadraticCurveTo(757,-(tier===3?23:10),757+r,0);
      }
      c.lineTo(1514,0);c.lineTo(1514,trim-foot+2);c.lineTo(0,trim-foot+2);
      c.closePath();c.clip();
      const over=r?10:0;
      const height=trim-lip+over+1;
      c.drawImage(image,11,lip-over,1514,height,0,-over*scale,1514,height*scale);
    }else{
      c.drawImage(image,11,top,1514,trim-top+1,0,top-foot,1514,trim-top+1);
    }
    c.restore();
    // 两种视角共用同一段立面。金线、纹章和垂岩保持原始取样比例。
    c.drawImage(image,11,trim,1514,end-trim,x,y+(trim-foot)*k,width,(end-trim)*k);
  }

  const pixel='pixel/',base=pixel+'regions/',lot=base+'estate-buildings/';
const src={plants:base+'side/foliage.png',paint:base+'side/turf.png',
  art:base+'tianlan/courts.webp',more:base+'tianlan/foliage.webp',edge:base+'tianlan/edges.webp'};
const crops={
  plants:[[42,60,456,322],[530,61,492,321],[1084,26,419,356],[33,493,459,133],[533,514,468,97],[1046,496,450,115],[28,738,468,196],[529,772,472,160],[1043,756,465,175]],
  paint:[[31,109,1474,249],[691,454,822,161],[23,454,822,161],[21,665,479,124],[531,668,461,143],[1024,677,490,129],[20,844,485,132],[534,846,461,128],[1035,845,480,129]],
  art:[[69,2048,1389,965],[1591,2052,1448,955],[3465,2049,760,953]],
  more:[[12,40,488,460],[528,12,466,491],[1024,109,479,392],[18,536,452,454],[510,555,520,436],[1025,529,497,468]],
  edge:[[40,129,1459,91],[37,380,1462,121],[36,630,1464,77]]
};
  const lists=Array.from({length:8},()=>[]),sheets=new Map(),spans=[];
  const along=(x,y)=>window.CourtCliffs?.along(x,y)??x;
  const ground=n=>lot+'court/ground'+n+'.webp';
  const prop=n=>lot+'decoration-'+n+'.webp';
  function sheet(url){
    if(!sheets.has(url)){
      const im=new Image();
      im.src=url;
      sheets.set(url,im);
    }
    return sheets.get(url);
  }
  function add(i,file,box,x,y,w,h,flip=false,opacity=1,foot=null){
    const item={image:sheet(file),box,x,y,w,h,flip,opacity,foot};
    lists[i].push(item);
  }
  function stand(i,key,n,x,y,w,flip=false,opacity=1,scale=1){
    const box=crops[key][n],h=w*box[3]/box[2]*scale;
    add(i,src[key],box,along(x,y)-w/2,y-h+1,w,h,flip,opacity);
  }
  function object(i,file,x,y,w,h,flip=false,opacity=1){
    add(i,file,null,along(x,y)-w/2,y-h*.98,w,h,flip,opacity);
  }
  const tree=(i,n,x,y,w,flip=false,alpha=1)=>stand(i,'plants',n,x,y,w,flip,alpha);
  const plant=(n,x,y,w,flip=false)=>stand(4,'more',n,x,y,w,flip);
  const flower=(n,x,y,w,flip=false)=>stand(2,'plants',n,x,y,w,flip);
  const lamp=(i,x,y,h,flip=false)=>object(i,prop('lantern'),x,y,h*.65,h,flip);
  function tuft(i,x,y,w,h,flip=false){
    add(1,src.paint,crops.paint[i],along(x,y)-w/2,y-h*.41,w,h,flip);
  }
  function rail(i,x,y,w){
    stand(1,'plants',i+3,x,y,w,false,1,.89);
    tuft(3+i,x,y,w*.96,Math.min(12,w*.126),x>960);
  }
  function compose(){
    for(const items of lists)items.length=0;
    // 7 远树。从石岸后长出，灌木和树干都避开桥孔。
    for(const [x,y,w,n,flip] of [
      [292,141,121,1],[1622,128,144,0,true],[334,337,164,0],[1653,321,182,2],
      [556,267,202,0],[792,267,128,2,true],[1140,267,150,1],[1388,267,150,2],
      [176,550,118,2],[544,506,186,1],[876,506,124,2],[1082,506,144,0,true],
      [1348,506,183,2],[1756,537,120,1],[155,771,120,2],[545,738,190,0,true],
      [869,738,141,1],[1065,738,112,2,true],[1496,738,186,0],[1786,766,135,2],
      [192,966,218,1,true],[626,966,156,2],[838,966,176,0,true],
      [1092,966,156,2],[1302,966,164,0,true],[1653,966,189,1],[1820,966,210,2]
    ])tree(7,n,x,y,w,flip,.65);

    // 6 桃、松、竹分组放在建筑背后，门洞和行走线留白。
    stand(6,'art',1,142,337,209);
    stand(6,'art',0,1796,321,185,true);
    tree(6,2,1655,128,131,true,.89);
    stand(6,'art',0,604,267,227,false,1,.94);
    tree(6,2,843,267,103,true,.8);
    stand(6,'art',1,1336,267,217,true,.95,.9);
    stand(6,'more',1,1107,267,93,false,.72);
    tree(6,2,89,550,106);tree(6,0,415,506,181,false,.91);
    tree(6,1,1062,506,142,true,.92);tree(6,0,1520,506,190,true,.95);
    tree(6,1,1818,537,145,true);
    tree(6,1,102,771,134);tree(6,2,366,738,130,true,.85);
    stand(6,'more',1,585,738,114,false,.82);
    tree(6,2,855,738,86);stand(6,'art',0,1329,738,190);
    stand(6,'more',1,1541,738,110,false,.84);
    stand(6,'art',1,1815,766,174,true);
    tree(6,2,218,966,130,true,.9);stand(6,'art',0,637,966,200);
    tree(6,2,789,966,94,true,.78);tree(6,2,1142,966,87,false,.79);
    tree(6,1,1294,966,192,true,.94);stand(6,'more',1,1777,966,150,true,.84);

    // 5 建筑与 3 人物仍用实时游戏逻辑。4 路内侧比路外侧的花木略高。
    object(4,prop('cranes'),405,141,133,101);
    object(4,prop('bamboo'),1500,128,117,89);
    object(4,ground(8),527,267,48,54);
    object(4,ground(12),1134,267,48,47);
    object(4,ground(16),1407,267,54,34);
    object(4,ground(11),631,506,39,39);
    object(4,ground(7),1060,506,32,28);
    object(4,ground(4),1288,506,59,65,true);
    object(4,ground(5),393,738,42,32);
    object(4,ground(11),604,738,40,40);
    object(4,ground(8),1098,738,45,51);
    object(4,ground(12),1545,738,59,57);
    // 鹤灯底座中心在原图的 (56,240)，对齐门柱内侧的石板，避开两侧的盆栽和石灯。
    for(const [x,flip] of [[920,false],[1000,true]]){
      add(4,ground(13),null,x-14,968-43,28,43,flip,1,[56/157,240/242,.43]);
    }
    object(4,ground(8),1735,966,61,69,true);
    for(const [x,y,h] of [[1605,321,40],[771,267,40],[818,506,40],[1102,506,40],
      [652,738,38],[1283,738,39]])lamp(4,x,y,h);
    for(const args of [[0,262,141,69],[2,490,141,44],[1,359,337,74,true],
      [0,214,550,50],[1,606,506,68],[2,852,506,51],[4,1750,537,45],
      [0,207,771,55],[3,627,738,42],[1,1070,738,66,true],[2,1746,766,50],
      [0,321,966,72],[0,1622,966,79]])plant(...args);

    // 2 外侧矮灯和花丛遮挡人物的下摆，位置在栏杆后。桥中间不布置花带。
    const beds=(y,items)=>{for(const [x,n,w] of items)flower(n,x,y,w,x>960)};
    beds(141,[[237,6,41],[308,7,42],[469,8,49],[541,7,33]]);
    beds(128,[[1387,6,65],[1450,7,64],[1577,8,57],[1685,6,58]]);
    beds(337,[[80,6,67],[169,8,66],[293,7,48],[393,6,76]]);
    beds(321,[[1555,7,67],[1664,8,48],[1742,6,76],[1854,8,58]]);
    beds(267,[[513,6,54],[576,7,49],[642,8,46],[759,6,25],[817,7,25],[848,8,45],
      [1103,7,47],[1154,8,34],[1266,7,46],[1340,8,51],[1421,6,57]]);
    beds(550,[[55,7,47],[110,6,53],[239,6,40]]);
    beds(506,[[348,6,65],[412,7,51],[450,8,34],[616,6,41],[646,8,45],[814,6,41],
      [875,8,45],[1043,7,42],[1107,6,43],[1284,7,44],[1450,6,51],[1511,8,42],[1575,8,70]]);
    beds(537,[[1729,6,57],[1786,7,42],[1874,8,43]]);
    beds(771,[[49,6,57],[136,8,61],[210,7,41]]);
    beds(738,[[323,6,48],[376,7,48],[599,8,47],[659,7,42],[815,7,43],[876,6,36],
      [1040,8,44],[1105,7,42],[1294,8,63],[1486,7,48],[1556,6,57],[1618,7,41]]);
    beds(766,[[1732,7,50],[1802,6,46],[1871,6,56]]);
    beds(966,[[30,6,139],[107,7,68],[216,8,52],[281,6,66],[324,7,54],[617,6,50],
      [656,7,46],[785,6,63],[889,7,37],[1077,8,53],[1154,6,58],[1260,7,66],[1328,8,46],
      [1575,6,50],[1641,8,48],[1680,7,73],[1752,8,89],[1882,6,129]]);
    for(const [x,y] of [[555,267],[1377,267],[407,506],[1522,506],[333,738],[1571,738],[189,966],[1634,966]])lamp(2,x,y,26);
    for(const [x,y,w] of [[589,267,67],[1200,267,60],[437,738,200],[1252,738,96],
      [239,966,103],[595,966,81],[1243,966,89],[1594,966,242]]){
      const end=spans.find(([l,r,h])=>h===y&&x<l&&x+w>l);
      add(2,src.edge,crops.edge[0],x,y-6,end?end[0]-x:w,11);
    }

    // 1 桥柱与外沿装饰压住灯座、花丛和角色脚部。
    for(const args of [[1,524,141,83],[0,258,337,105],[2,1655,321,112],
      [0,582,267,103],[1,797,267,73],[0,1361,267,107],[1,202,550,99],
      [1,407,506,80],[0,1085,506,75],[2,1520,506,113],
      [1,333,738,77],[1,655,738,78],[2,1575,738,104],
      [0,194,966,123],[1,289,966,101],[1,1635,966,118]])rail(...args);
    tree(1,0,85,966,298);tree(1,2,1875,966,252,true);
    for(const [x,y,w] of [[640,267,24],[1400,267,23],[365,506,22],[1558,506,24],
      [621,738,20],[1594,738,21],[294,966,26],[1665,966,23]]){
      add(1,lot+'court/hang2.webp',null,along(x,y)-w/2,y-2,w,w*1.35,x>960);
    }
    for(const [x,y,w,i] of [[349,506,68,3],[451,506,42,7],[480,506,37,5],
      [605,506,47,3],[640,506,47,5],[855,506,38,3],[1002,506,32,5],[1302,506,59,5],
      [1444,506,53,3],[1571,506,57,3],[402,738,41,5],[559,738,66,3],[829,738,51,3],
      [1086,738,42,7],[1350,738,50,4],[1498,738,56,3],[826,267,44,7],[1091,267,56,4],
      [48,966,84,3],[657,966,69,5],[843,966,56,3],[1071,966,45,7],[1784,966,87,4]]){
      tuft(i,x,y,w,Math.min(w*.21,12),x%2===0);
    }
    // 加宽的岛肩沿用原有矮栏、灯和花簇，给桥口与云梯留出通道。
    if(window.CourtCliffs){
      for(const [x,y,w,n,lampX] of [
        [411,267,85,0,367],[1507,267,86,1,1553],
        [268,506,101,0,219],[1684,506,104,1,1738],
        [252,738,79,1,216],[1687,738,90,0,1735]
      ]){
        rail(n,x,y,w);
        lamp(4,lampX,y,38);
        flower(y===738?8:7,lampX,y,39,x>960);
        flower(6,x+(x>960?-1:1)*w*.46,y,48,x>960);
      }
    }
    for(const [left,right,y] of spans){
      const w=right-left;
      if(w<68){
        // 短桥只用两根端柱，保持柱宽，横梁取两柱之间的整段。
        add(1,src.plants,[1048,496,40,115],left-4,y-17,8,18);
        add(1,src.plants,[1088,496,160,115],left+3.8,y-17,w-7.6,18);
        add(1,src.plants,[1248,496,42,115],right-4,y-17,8.4,18);
      }else{
        const n=Math.max(1,Math.round((w+7)/102)),step=(w-3)/n;
        for(let i=0;i<n;i++)add(1,src.plants,[1052,496,438,115],left-3.5+step*i,y-17,step+10,18);
      }
      flower(7,left-6,y,23);flower(6,right+6,y,24,true);
      for(const [x,side] of [[left,-1],[right,1]]){
        const w=side<0?11:13;
        add(1,lot+'court/hang2.webp',[0,45,221,254],x+(side<0?1-w:-1),y-1,w,w*1.15,side<0);
      }
      tuft(4,left-5,y,26,8);tuft(3,right+6,y,28,8,true);
    }
  }
  function shortBridge(c,image,left,right,y){
    // 栏柱中心就是桥口，留在岛岸底下的榫头每边只需两格。
    const x=left-2,w=right-left+4,cap=Math.min(32,w/2),mid=w-2*cap;
    const n=Math.ceil(mid/84);
    for(let i=0;i<n;i++){
      c.drawImage(image,318,15,407,41,x+cap+i*mid/n-.3,y,mid/n+.6,5.1+16*cap/170);
    }
    for(const [sx,dx] of [[0,x],[1324,x+w-cap]]){
      // 取两端的整块石板与收口金线，莲托从花瓣上方开始等比采样。
      c.drawImage(image,sx,15,170,26,dx,y,cap+.08,5.33);
      c.drawImage(image,sx,40,170,72,dx,y+5.1,cap+.08,72*cap/170);
    }
  }
  // 树屋和山门两翼仅切分绘制，行走线连续。
  function connections(slabs,layout){
    const cuts=layout?.cuts||{267:[74,74],966:[68,68]};
    const result=[];
    spans.length=0;
    function append(s){
      result.push(s);
      if(s.kind==='short'||s.kind==='bridge')spans.push([s.left,s.right,s.y]);
    }
    for(const s of slabs){
      if((s.y===267 && s.kind==='rock' && s.left<960) || (s.y===966 && s.right===750)){
        const join=s.right-cuts[s.y][0];
        append({...s,right:join});
        append({left:join,right:s.right,y:s.y,kind:'short'});
      }else if((s.y===267 && s.kind==='rock' && s.left>960) || (s.y===966 && s.left===1170)){
        const join=s.left+cuts[s.y][1];
        append({left:s.left,right:join,y:s.y,kind:'short'});
        append({...s,left:join});
      }else append(s);
    }
    compose();
    return result;
  }
  // 全景稿的水彩纸边透明度曲线，只在加载图集时应用一次。
  async function prepare(){
    await Promise.all(Array.from(sheets.values(),im=>im.decode()));
    const paper=sheets.get(src.paint);
    if(!paper)return;
    const mask=document.createElement('canvas');
    mask.width=paper.naturalWidth;mask.height=paper.naturalHeight;
    const g=mask.getContext('2d',{willReadFrequently:true});
    g.drawImage(paper,0,0);
    const data=g.getImageData(0,0,mask.width,mask.height);
    for(let a=3;a<data.data.length;a+=4)data.data[a]=15*data.data[a]-13*255;
    g.putImageData(data,0,0);
    for(const item of lists[1])if(item.image===paper)item.image=mask;
    // 远树林随远山轻微错动。用青灰空气色统一树冠，并保留原有叶片轮廓。
    const haze=new Map();
    for(const item of lists[7]){
      const key=item.box.join(',');
      if(!haze.has(key)){
        const wash=document.createElement('canvas');
        wash.width=item.box[2];wash.height=item.box[3];
        const c=wash.getContext('2d');
        c.drawImage(item.image,...item.box,0,0,wash.width,wash.height);
        c.globalCompositeOperation='source-atop';
        const tint=c.createLinearGradient(0,0,0,wash.height);
        tint.addColorStop(0,'rgba(176,208,192,.58)');
        tint.addColorStop(1,'rgba(240,232,203,.85)');
        c.fillStyle=tint;c.fillRect(0,0,wash.width,wash.height);
        haze.set(key,wash);
      }
      item.image=haze.get(key);item.box=null;
    }
  }
  function paint(c,key,view){
    
    c.save();
    c.imageSmoothingEnabled=true;
    for(const {image,box,x:left,y,w,h,flip,opacity,foot} of lists[key]){
      const drift=key===7&&view.w<1920?Math.max(-11,Math.min(11,(view.x+view.w/2-left-w/2)*.044)):0;
      const x=left+drift;
      if(x+w<view.x||y+h<view.y||x>view.x+view.w||y>view.y+view.h||!image.width)continue;
      c.save();c.globalAlpha*=opacity;c.translate(x+(flip?w:0),y);
      if(flip)c.scale(-1,1);
      if(foot){
        c.save();c.translate(w*foot[0],h*foot[1]);c.scale(w*foot[2],1.25);
        const shadow=c.createRadialGradient(0,0,0,0,0,1);
        shadow.addColorStop(0,'rgba(96,62,35,.50)');
        shadow.addColorStop(1,'rgba(96,62,35,0)');
        c.fillStyle=shadow;c.fillRect(-1,-1,2,2);c.restore();
      }
      if(box)c.drawImage(image,...box,0,0,w,h);
      else c.drawImage(image,0,0,w,h);
      c.restore();
    }
    c.restore();
  }
  function sticker(c,n,x,y,w,flip=false,h=w*crops.plants[n][3]/crops.plants[n][2]){
    const box=crops.plants[n];
    if(!sheet(src.plants).naturalWidth)return;
    c.save();c.translate(x,y+1);if(flip)c.scale(-1,1);
    c.drawImage(sheet(src.plants),...box,-w/2,-h,w,h);c.restore();
  }
  function bank(c,image,[sx,sy,sw,sh,lip],slab){
    const w=slab.right-slab.left+7;
    // 窄桥头仍保留足够的石层厚度，草沿锚到原有落脚线。
    const k=Math.max(.22,w/sw);
    c.drawImage(image,sx,sy,sw,sh,slab.left-3.5,slab.y+(sy-lip)*k,w,sh*k);
  }
  window.CourtScenery={connections,shortBridge,sticker,bank,facade,prepare,paint,spans};
})();

// 十桥山体。数据以 1920 × 1080 的水平落脚线为准，保留原平台编号和各层高度。
window.CourtCliffs=(()=>{
  'use strict';
  const art={};
  // 各行从左到右的分界。按参考图横向占比拓宽主路，窄桥以原跨度的一半居中。
  const rows={
    141:[147,448],128:[1492,1823],
    337:[18,344],321:[1583,1900],
    550:[19,181],537:[1783,1902],
    771:[18,175],766:[1773,1910],
    267:[345,694,1261,1574],
    506:[199,690.5,747.5,1176,1238,1763],
    738:[196,697.75,742.25,1190,1247,1757]
  };
  // 树屋和山门两翼从原台面中分出四段短桥，底层两端长桥不变。
  const cuts={267:[37,37],966:[34,34]};
  const rims=[24,31,45,47];
  const islands=new Map();
  function along(x,y){
    const island=islands.get(y);
    if(!island)return x;
    const [a,b]=rows[y];
    return a+(x-island.left)*(b-a)/(island.right-island.left);
  }
  function align(slabs,walks,stairs){
    for(const [line,edges] of Object.entries(rows)){
      const y=Number(line),row=slabs.filter(s=>s.y===y);
      if(row.length+1!==edges.length)throw Error('请复查洞府台面 '+y);
      if(row.length===1)islands.set(y,{...row[0]});
      row.forEach((s,i)=>{s.left=edges[i];s.right=edges[i+1]});
      const walk=walks.find(w=>w[0][1]===y);
      walk[0][0]=edges[0];walk[1][0]=edges.at(-1);
    }
    // 只移动两端不再落在平台上的云梯，保证上下落点一致。
    const landings={199:129,1746:1838,1712:1804,206:144,422:317,545:415,1394:1525,1562:1660};
    for(const stair of stairs){
      const [x]=stair[0];
      const next=landings[x];
      if(next)for(const p of stair)p[0]=next;
    }
  }
  // 原尺寸缓存。只有云层做透明渐隐，山腹始终遮住远景。
  function sprite(image,y,h,cloud=false){
    const cv=document.createElement('canvas'),w=cv.width=image.naturalWidth;
    cv.height=h;
    const g=cv.getContext('2d');
    g.drawImage(image,0,y,w,h,0,0,w,h);
    const pixels=g.getImageData(0,0,w,h),d=pixels.data;
    if(cloud){
      // 暖宣纸上的云影取淡青灰，亮部取米白。
      for(let i=0;i<d.length;i+=4){
        if(!d[i+3])continue;
        const l=(d[i]+2*d[i+1]+d[i+2])*.25;
        d[i]=151+.48*l;d[i+1]=161+.39*l;d[i+2]=157+.34*l;
      }
      g.putImageData(pixels,0,0);
      const fog=g.createLinearGradient(0,0,0,h);
      fog.addColorStop(0,'transparent');
      fog.addColorStop(.12,'black');
      fog.addColorStop(.73,'black');
      fog.addColorStop(1,'transparent');
      g.globalCompositeOperation='destination-in';
      g.fillStyle=fog;g.fillRect(0,0,w,h);
    }else{
      // 岩壁内部原图的 alpha 多为 251–253。补足实色，保留轮廓和细藤的抗锯齿。
      for(let i=3;i<d.length;i+=4)if(d[i]>=224)d[i]=255;
      g.putImageData(pixels,0,0);
      // 用薄赭色压住檐下亮部，让金边有落在岩壁上的阴影。
      const shade=g.createLinearGradient(0,0,0,h);
      shade.addColorStop(0,'rgba(82,70,42,.39)');
      shade.addColorStop(.23,'rgba(128,101,68,.09)');
      shade.addColorStop(.52,'rgba(149,164,148,.12)');
      shade.addColorStop(.78,'rgba(245,233,211,.55)');
      shade.addColorStop(1,'rgba(255,245,228,.94)');
      g.globalCompositeOperation='source-atop';
      g.fillStyle=shade;g.fillRect(0,0,w,h);
    }
    return cv;
  }
  async function prepare(){
    const [peak,twin,wings,cloud,veil]=await Promise.all(['peak.png','twin.png','wings.png','cloud.webp','veil.webp'].map(async name=>{
      const image=new Image();image.src='pixel/regions/side/'+name;await image.decode();return image;
    }));
    art.peak=sprite(peak,107,538);
    art.twin=sprite(twin,136,464);
    art.left=sprite(wings,74,286);
    art.right=sprite(wings,409,287);
    art.cloud=sprite(cloud,0,cloud.height,true);
    art.veil=sprite(veil,0,veil.height,true);
  }
  function paint(c,slabs,view,buildings){
    if(!art.peak)return;
    for(const {left,right,y,kind,site} of slabs){
      if(kind==='short'||kind==='bridge')continue;
      const w=right-left;
      if(left-w*.15>view.x+view.w||right+w*.15<view.x||y>view.y+view.h||y+150<view.y)continue;
      const middle=site==='terrace'||site==='bagua';
      const wing=!site&&y!==337&&y!==321;
      const rock=wing ? (left<960 ? art.left : art.right) : (middle ? art.twin : art.peak);
      const flip=site==='gate'||site==='forge'||site==='farm'||site==='terrace'||y===337||y===771||y===766;
      const tier=site&&buildings?DongfuHomeTerrain.platformTier(site,buildings.levels,buildings.altarLevel):0;
      const inset=site?Math.max(1,rims[tier]*(w+10)/1514-3):1;
      const h=Math.min(middle ? 114 : 127,w*(w<265 ? .46 : .33))-inset;
      c.save();
      c.translate(flip?right:left,y+inset);
      if(flip)c.scale(-1,1);
      // 每岛一幅，悬岩在树木后面。桥洞和相邻平台下方均留空。
      const pad=wing ? 21 : middle ? 11 : 4;
      c.drawImage(rock,pad,0,rock.width-2*pad,rock.height,0,0,w,h);
      const mist=wing||middle?art.cloud:art.veil;
      // 两层云分别掠过山腰、包住山脚。双峰中段较浅，云沿相应上移。
      c.drawImage(mist,-w*.14,h*(wing ? .08 : middle ? .03 : .17),w*1.27,h*.86);
      c.globalAlpha*=.95;
      c.drawImage(mist===art.cloud?art.veil:art.cloud,-w*.11,h*.40,w*1.23,h*.76);
      c.restore();
    }
  }
  function joins(slab){
    const a=CourtScenery.spans;
    return [a.some(([,r,y])=>y===slab.y&&r===slab.left),a.some(([l,,y])=>y===slab.y&&l===slab.right)];
  }
  function terrace(c,image,slab,tier){
    const width=slab.right-slab.left+10,x=slab.left-5,k=width/1514;
    // 四档台面仅保留至包边。沿纹章下沿取样，避免露出原来的锯齿岩底。
    const rim=rims[tier];
    c.save();c.translate(x,slab.y);c.scale(k,k);
    // 只在接桥的一侧避开图集里突出的旧苔块，立面按栏柱中心收边。
    const [west,east]=joins(slab);
    const scaleX=west||east?(757-5/k)/(757-112):1;
    c.translate(757,0);c.scale(scaleX,1);c.translate(-757,0);
    const a=west?112:757-757/scaleX,b=east?1402:757+757/scaleX;
    const taper=Math.min(4/k,rim*.36);
    c.beginPath();c.moveTo(a,-40);c.lineTo(a,rim-taper);
    if(west)c.quadraticCurveTo(a,rim,a+taper,rim);else c.lineTo(a,rim);
    if(tier>=2){
      const half=tier===3?82:66,depth=tier===3?34:26;
      c.lineTo(757-half,rim);
      c.bezierCurveTo(757-half+6,rim+19,716,rim+14,724,rim+13);
      c.quadraticCurveTo(757,rim+2*depth-13,790,rim+13);
      c.bezierCurveTo(801,rim+14,757+half-6,rim+19,757+half,rim);
    }
    c.lineTo(b-(east?taper:0),rim);
    if(east)c.quadraticCurveTo(b,rim,b,rim-taper);
    c.lineTo(b,-40);c.closePath();c.clip();
    CourtScenery.facade(c,image,0,0,1514,tier,true);c.restore();
  }
  function bank(c,image,box,slab){
    const w=slab.right-slab.left+7,k=Math.max(.22,w/box[2]);
    const rim=(slab.kind==='bank'?15:10)*k;
    const [west,east]=joins(slab);
    const a=slab.left-(west?.4:4),b=slab.right+(east?.4:4);
    c.save();c.beginPath();c.rect(a,slab.y-32,b-a,32+rim);c.clip();
    CourtScenery.bank(c,image,box,slab);c.restore();
  }
  return {prepare,align,along,cuts,paint,terrace,bank};
})();

// 宗门、野外和园舍。只引用原图集和可行走线，几何与交互仍由游戏管理。
window.CourtRegions=(()=>{
  'use strict';
  const {sticker}=CourtScenery;
  // 各图集里立边的第一行。地面直接接到脚线，平台下的花纹、垂藤、灯笼等按原比例保留。
  const lips={
    tianlan:{rock:1036,jade:192,bank:485},
    grove:{rock:204,jade:473,bridge:754,bank:1065},
    moon:{rock:154,jade:411,bridge:730,bank:998},
    night:{rock:151,jade:410,bridge:728,bank:997},
    snow:{rock:150,jade:408,bridge:727,bank:998},
    lava:{rock:165,jade:432,bridge:740,bank:1011}
  };
  const rear=new Set(['pine','plum','tall','rock','pillars','lanternTree']);
  const near=new Set(['lamp','garden','flag','censer','tea','books','lotus','festoon']);
  // 只在同一块画布上合成角色前的两层。小地图先画完自己的前景，不能覆盖主镜头。
  const fronts=new WeakMap();
  function front(c){
    const draw=fronts.get(c);
    if(draw){fronts.delete(c);draw()}
  }
  function land(c,{dir,slabs,items,stone,platforms,prop,seen,view,season,time,bridge,under}){
    const sect=dir==='tianlan',snow=dir==='snow',lava=dir==='lava',moon=dir==='moon';
    const garden=DongfuSeasonGarden;
    const terrain=[],bridges=[],trees=[],buildings=[],decor=[],rails=[];
    for(const it of items){
      const [name]=it;
      (rear.has(name)?trees:near.has(name)?decor:name==='rail'?rails:buildings).push(it);
    }
    for(const s of slabs){
      if(!seen(s.left-155,s.right+155,s.y-185,s.y+110))continue;
      (s.kind==='bridge'||s.kind==='short'?bridges:terrain).push(s);
    }
    const treeName=dir==='grove'?'tall':'pine';
    // 原插图中的根盘宽于树干。只在真正悬空的端点将根盘收进岸内，保留跨段长出的树冠。
    function rooted([name,x,y,h,flip]){
      const s=terrain.find(t=>t.y===y&&x>=t.left&&x<=t.right);
      if(!s)return prop([name,x,y,h,flip]);
      const foot=Math.min((s.right-s.left)/2,h*(name==='tall'?.32:sect?.67:.51));
      if(x<s.left+foot&&!slabs.some(t=>t.y===y&&t.right===s.left))x=s.left+foot;
      if(x>s.right-foot&&!slabs.some(t=>t.y===y&&t.left===s.right))x=s.right-foot;
      prop([name,x,y,h,flip]);
    }
    // 同一平台的远树退至浅色，轻微视差的偏移限制在岛肩以内。
    {
      c.save();c.globalAlpha*=sect?.32:.28;
      for(const {left,right,y} of terrain){
        const seed=Math.round(left+y),w=right-left;
        if(w<160||seed%4===1)continue;
        const x=left+w*(seed%2?.26:.73);
        const drift=Math.max(-11,Math.min(11,(view.x+view.w/2-x)*.04));
        rooted([treeName,x+drift,y,Math.min(y-3,117+seed%43),seed%3===0]);
        if(w>290)rooted([treeName,x+drift+(seed%2?68:-69),y,72+seed%26,seed%3!==0]);
      }
      c.restore();
    }
    {
      for(const it of trees)rooted(it);
      if(!lava&&!snow)for(const [name,x,y] of buildings){
        if(!seen(x-235,x+235,y-135,y+5))continue;
        if(name==='portal')garden.plant(c,x-144,y,99,season,time,2);
        if(name==='gate'&&dir==='grove')garden.plant(c,x+164,y,91,season,time,2);
        if(name==='gate'&&sect)garden.plant(c,x-186,y,106,season,time,2);
      }
    }
    for(const item of buildings)prop(item);
    {
      for(const item of decor)prop(item);
      for(const [name,x,y] of buildings){
        if(!seen(x-205,x+205,y-63,y+5))continue;
        if(name==='gate'&&sect){
          garden.plant(c,x+169,y,50,season,time,1);
          garden.plant(c,x-155,y,32,season,time);
        }else if(!lava&&!snow&&(name==='gate'||name==='portal')){
          for(const sign of [-1,1]){
            garden.plant(c,x+sign*80,y,39,season,time);
            garden.tuft(c,x+sign*101,y,35,season,time,sign+1);
          }
        }
      }
    }
    function face(s){
      const {left,right,y,kind}=s;
      const [sx,sy,sw,sh]=stone[kind],edge=lips[dir][kind],h=sy+sh-edge;
      const width=right-left+8;
      c.drawImage(platforms,sx,edge,sw,h,left-4,y,width,h*width/sw);
    }
    for(const s of bridges){
      if(sect)CourtScenery.shortBridge(c,bridge,s.left,s.right,s.y);
      else face(s);
    }
    for(const s of terrain){
      if(s.kind==='rock'||s.kind==='bank')under(s);
      face(s);
      if(!snow&&!lava)garden.border(c,s,season,time,dir);
    }
    // 人物及可采集物由原来的游戏循环绘制，靠外两层等角色绘制完再落笔。
    fronts.set(c,()=>{
      for(const {left,right,y} of terrain){
        const seed=Math.round(left*3+y),x=seed%2?left+28:right-28;
        if(!seen(left-15,right+15,y-32,y+5))continue;
        if(lava||snow){
          prop(['rock',x,y,22+seed%8,seed%3===0]);
          if(seed%3===1)prop(['lamp',x+24,y,23]);
        }else{
          garden.tuft(c,x,y,15+seed%7,season,time,seed);
          garden.plant(c,x+(seed%2?19:-19),y,11+seed%6,season,time,seed%2);
          if(sect&&seed%3===0)prop(['lamp',x,y,24]);
        }
      }

      for(const [,x,y,,flip] of rails){
        if(!bridges.some(s=>s.y===y&&s.left<x+27&&x-27<s.right))prop(['rail',x,y,19,flip]);
      }
      // 桥柱固定在桥口。中央留出视线，桥下原有的悬灯与绳结保持完整。
      const style=sect?5:dir==='grove'?4:lava?5:3;
      for(const {left,right,y} of bridges){
        const length=right-left;
        if(sect){
          // 端柱轴心距原图边缘约 26 像素。相邻节只露一根柱，不叠两排栏。
          const n=Math.max(1,Math.round(length/92)),w=length/n;
          for(let i=0;i<n;i++)sticker(c,style,left+(i+.5)*w,y,w*450/398,false,18);
        }else{
          const w=Math.min(79,length*.31);
          sticker(c,style,left+w/2,y,w);
          sticker(c,style,right-w/2,y,w,true);
        }
      }
      for(const {left,right,y} of terrain){
        const seed=Math.round(left+y),w=right-left;
        if(!seen(left,right,y-32,y+32))continue;
        if(snow)garden.snowcap(c,left+w*.72,y,56);
        if(!sect&&w>190&&seed%3!==0){
          const x=left+w*(seed%2?.25:.75);
          sticker(c,moon||snow?3:style,x,y,66,seed%2===0);
        }
      }
    });
  }
  // 每个房间只在原图解码后裁一次。只重排岸内的横条，保留两端竹叶、门楼与远山的连续笔触。
  const rooms=new WeakMap();
  function plate(image,decks,farm){
    if(rooms.has(image))return rooms.get(image);
    if(!image.naturalWidth)return null;
    const k=farm?2:1,base=document.createElement('canvas');
    base.width=image.naturalWidth;base.height=image.naturalHeight;
    const g=base.getContext('2d');
    g.drawImage(image,0,0);
    const strip=document.createElement('canvas'),s=strip.getContext('2d');
    const up=114,down=78;
    strip.height=(up+down)*k;
    for(const [i,{y}] of decks.entries()){
      const back=farm?16:[10,11,15][i],lip=farm?0:[11,10,17][i];
      const [x,end]=farm?[i===3?204:119,1557]:[[54,1641],[57,1640],[0,1672]][i];
      strip.width=k*(end-x);
      // 上方保留围栏全高，侧面从石板前缘或草沿开始。各自回接到同一条水平脚线。
      const band=(from,to,a,b)=>s.drawImage(image,k*x,k*(y+from),strip.width,k*(to-from),
        0,k*(up+a),strip.width,k*(b-a));
      band(-up,-77,-up,-77+back);
      band(-77,-back,-77+back,0);
      band(lip,lip+25,0,25);
      band(lip+25,down,25,down);
      s.globalCompositeOperation='destination-in';
      const edge=s.createLinearGradient(0,0,strip.width,0);
      edge.addColorStop(0,'transparent');edge.addColorStop(farm&&i===3?.003:.01,'black');
      edge.addColorStop(.99,'black');edge.addColorStop(1,'transparent');
      s.fillStyle=edge;s.fillRect(0,0,strip.width,strip.height);
      g.drawImage(strip,x*k,(y-up)*k);
    }
    rooms.set(image,base);
    return base;
  }
  function backdrop(c,image,decks,farm){
    const base=plate(image,decks,farm);
    if(!base)return;
    c.save();
    c.drawImage(base,0,0,farm?1600:1672,farm?1101:941);
    c.restore();
  }
  function room(c,image,decks,season,time,seen,farm){
    const g=DongfuSeasonGarden;
    const style=Number(image.src.match(/(\d)\.webp/)?.[1]||1)-1;
    // 栏内留出六格种植带、中央升降口、食槽和两端出入口。远树下缘藏在背栏内。
    {
      c.save();c.globalAlpha*=.31;
      for(const [i,{y}] of decks.entries()){
        if(!seen(170,y-172,1300,180))continue;
        const flip=(style+i)%2===1;
        const x=flip?1184+(i*77)%157:456-(i*53)%147;
        const top=farm?y-36:y-28;
        c.save();c.beginPath();c.rect(x-149,top-146,298,146);c.clip();
        sticker(c,[2,0,1,2][(style+i)%4],x,top+7,169,flip);
        sticker(c,2,x+(flip?-81:81),top+8,106,!flip);
        c.restore();
      }
      c.restore();
    }
    for(const [i,{left,right,y}] of decks.entries()){
      if(!seen(left-125,y-175,right-left+250,240))continue;
      // 最低一层左右两端都是出入口，灵田最左侧第一格也要留空。
      if(i===decks.length-1)continue;
      for(const sign of [-1,1]){
        const x=sign<0?left+37:right-45;
        const flip=sign===1,variant=i+(flip?1:0)+style;
        {
          g.plant(c,x+sign*13,y,farm?76:90,season,time,variant%2?2:1);
        }
        if(variant%2===0){
          const screen=trellis;
          if(screen.naturalWidth){
            const width=farm?44:62;
            c.drawImage(screen,x-sign*10-width/2,y-width,width,width);
          }
        }
        g.tuft(c,x-sign*20,y,27+variant,season,time,variant);
      }
    }
    g.court(c,decks,season,time,seen,farm);
    fronts.set(c,()=>{
      for(const [i,{left,right,y}] of decks.entries()){
        if(!seen(left-30,y-55,right-left+60,110))continue;
        {
          const charm=(farm?[2,6,5,3]:[2,3,1,6])[style],sprite=pendants[charm];
          if(sprite.naturalWidth){
            const w=charm<=2?32:22,h=w*sprite.naturalHeight/sprite.naturalWidth;
            const offset=i%2?164:84;
            for(const x of [left+offset,right-offset]){
              c.drawImage(sprite,x-w/2,y+(farm?14:4),w,h);
            }
          }
        }
        if(i===decks.length-1)continue;
        for(const sign of [-1,1]){
          const x=sign<0?left+37:right-45;
          sticker(c,6+(style+i+(sign>0?1:0))%3,x-sign*8,y,farm?53:84,sign>0);
          sticker(c,farm?4:3,x,y,farm?61:91);
        }
      }
    });
  }
  const trellis=new Image();
  trellis.src='pixel/regions/estate-buildings/court/ground12.webp';
  const pendants={};
  for(const id of [1,2,3,5,6]){
    const im=pendants[id]=new Image();
    im.src='pixel/regions/estate-buildings/court/hang'+id+'.webp';
  }
  return {land,front,room,backdrop,mini:image=>rooms.get(image)||image};
})();
