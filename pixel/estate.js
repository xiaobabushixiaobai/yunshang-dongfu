(() => {
  'use strict';
  const rice=(type,lv,n)=>({type,lv,n});
  const standard=['低级','中级','高级','豪华'];
  const workshop=['损坏','初级','中级','高级','豪华'];
  const expansion=[
    [rice('wood',2,5),rice('ore',2,4)],
    [rice('wood',3,5),rice('ore',3,5),{type:'crop',n:3}],
    [rice('wood',4,6),rice('ore',4,6),rice('land',3,2)]
  ];
  const buildings={
    home:{
      key:'u:sprite_1795675981336_4', label:'住宅小屋', npc:'葛青禾', role:'洞府管事',
      start:1,names:standard,
      costs:[[rice('wood',1,5),rice('ore',1,3)],
        [rice('wood',2,5),rice('ore',2,4),{type:'crop',n:3}],
        [rice('wood',3,6),rice('ore',3,5),rice('land',2,2)]]
    },
    farm:{label:'灵植园',start:1,names:standard,costs:expansion},
    terrace:{label:'修炼阵',start:1,names:standard,costs:expansion},
    talismans:{
      label:'制符坊',names:workshop,
      costs:[[rice('wood',1,3),rice('ore',1,4)],...expansion]
    },
    nursery:{
      label:'灵兽园',names:workshop,
      costs:[[rice('wood',1,5),rice('ore',1,2)],...expansion]
    },
    alchemy:{
      key:'u:sprite_1795675981419_6', label:'炼丹房', npc:'陶炉生', role:'丹炉匠',
      names:workshop,
      costs:[[rice('wood',1,4),rice('ore',1,3)],
        [rice('ore',2,4),rice('herb',2,4),{type:'crop',n:3}],
        [rice('ore',3,5),rice('herb',3,5),rice('sky',2,2)],
        [rice('ore',4,6),rice('herb',4,6),rice('sky',3,2)]]
    },
    forge:{
      key:'u:sprite_1795675981378_5', label:'炼器房', npc:'桑铁衣', role:'器坊匠',
      names:workshop,
      costs:[[rice('wood',1,4),rice('ore',1,5)],
        [rice('wood',2,4),rice('ore',2,6),rice('land',1,2)],
        [rice('ore',3,6),rice('wood',3,5),rice('land',3,2)],expansion[2]]
    }
  };
  // A construction fee is paid with the materials at the same work order.
  // In the annual ledger both opening a workshop and expanding a building are construction.
  const repairFee=50000,constructionFees=[repairFee,24000,45000,72000];
  for(const [type,building] of Object.entries(buildings)){
    building.costs=building.costs.map((cost,i)=>{
      const amount=constructionFees[i+(building.start||0)];
      window.GameRules?.priceDefaults?.('estate.'+type+'.costs.'+i+'.coin-1',{n:amount/100},3);
      return [...cost,{type:'coin',n:amount}];
    });
  }
  // Each band is [depth, left, width]. The traversable spans, wall runs and
  // outline all come from the same floor. Both axes have one span per line.
  function floorPlan(shape,bands) {
    const across=[],down=[],outline=[];
    let rows=0,cols=0,area=0;
    for(const [height,x,w] of bands){
      outline.push([x,rows],[x,rows+height]);
      for(let y=rows;y<rows+height;y++)across.push([x,x+w]);
      for(let c=x;c<x+w;c++){
        if(!down[c])down[c]=[rows,rows];
        down[c][1]+=height;
      }
      rows+=height;cols=Math.max(cols,x+w);area+=height*w;
    }
    let y=rows;
    for(const [h,x,w] of bands.slice().reverse()){
      outline.push([x+w,y],[x+w,y-h]);y-=h;
    }
    const path='polygon('+outline.map(([x,y])=>x*100/cols+'% '+y*100/rows+'%').join(',')+')';
    return {shape,cols,rows,area,across,down,path};
  }
  function hall(w,h,entry,depth){
    return floorPlan('丁字厅',[[h,0,w],[depth,(w-entry)/2,entry]]);
  }
  function east(w,h,alcove,depth){
    return floorPlan('曲尺卧房',[[h,0,w],[depth,w-alcove,alcove]]);
  }
  function west(w,h,bay,depth){
    return floorPlan('凸窗茶室',[[depth,bay,w-bay],[h-2*depth,0,w],[depth,bay,w-bay]]);
  }
  // V92 footprints, indexed by the upgrade at which each was last used.
  // New wings always take their first footprint. Older saves can keep
  // previously expanded rooms without using that size for any new wing.
  const footprints=[
    [hall(18,8,8,6)],
    [hall(24,12,12,8),east(16,11,8,8)],
    [hall(36,16,16,12),east(24,14,12,12),west(26,14,8,4)],
    [hall(48,24,24,16),east(32,22,16,16),west(36,20,10,6),
      floorPlan('八角静室',[[2,6,12],[2,3,18],[12,0,24],[2,3,18],[2,6,12]])]
  ];
  // Rooms retain their local furniture coordinates. Only the floor and
  // the actor use continuous house coordinates, including the walkways.
  function connectHouse(plans){
    const [hall,east,west,quiet]=plans,walk=5,back=6;
    const passages=[];
    function sideY(plan,x){const [top,end]=plan.down[x];return Math.floor((top+end)/2);}
    hall.x=west?west.cols+walk:0;
    // A new wing can extend farther north than the original hall.
    hall.y=Math.max(quiet?quiet.rows+back:0,
      east?sideY(east,0)-sideY(hall,hall.cols-1):0,
      west?sideY(west,west.cols-1)-sideY(hall,0):0);
    if(east){
      const mid=hall.y+sideY(hall,hall.cols-1);
      east.x=hall.x+hall.cols+walk;east.y=mid-sideY(east,0);
      passages.push({x:east.x-walk,y:mid-2,w:walk,h:4,to:1});
    }
    if(west){
      const mid=hall.y+sideY(hall,0);
      west.x=0;west.y=mid-sideY(west,west.cols-1);
      passages.push({x:west.cols,y:mid-2,w:walk,h:4,to:2});
    }
    if(quiet){
      const mid=hall.x+hall.cols/2;
      quiet.x=mid-quiet.cols/2;quiet.y=0;
      passages.push({x:mid-2,y:quiet.rows,w:4,h:back,to:3});
    }
    const cols=Math.max(...plans.map(p=>p.x+p.cols)),rows=Math.max(...plans.map(p=>p.y+p.rows));
    const tiles=new Int8Array(cols*rows).fill(-1);
    const at=(x,y)=>x<0||x>=cols||y<0||y>=rows?-1:tiles[y*cols+x];
    plans.forEach((plan,i)=>{
      plan.doors=[];
      plan.across.forEach(([l,r],y)=>{
        const base=(y+plan.y)*cols+plan.x;
        tiles.fill(i,base+l,base+r);
      });
    });
    for(const {x,y,w,h,to} of passages){
      for(let r=y;r<y+h;r++)tiles.fill(4,r*cols+x,r*cols+x+w);
      // Keep the mouths clear on both ends of each passage.
      for(const i of [0,to]){
        const p=plans[i];
        const door=to===3?{x:x-p.x,y:i?p.rows-1:0,w,h:1}:
          {x:p.x<x?p.cols-1:0,y:y-p.y,w:1,h};
        p.doors.push(door);
      }
    }
    const walls=[];
    for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
      if(at(x,y)<0||at(x,y-1)>=0)continue;
      const last=walls.at(-1);
      if(last&&last.y===y&&last.x+last.w===x)last.w++;
      else walls.push({x,y,w:1});
    }
    return {cols,rows,plans,walls,passages,at};
  }
  // Each connected layout owns its origins and door lists. Never mutate
  // the shared room shapes used by another floor or save.
  const initialRooms=footprints.map((rooms,i)=>rooms[i]);
  const layouts=footprints.map((_,i)=>footprints.slice(0,i+1).map(existing=>{
    const plans=initialRooms.slice(0,i+1).map((room,k)=>({...(existing[k]||room)}));
    return connectHouse(plans);
  }));
  const houses=layouts.map(([fixed])=>fixed);
  function houseAt(level,base=1){
    return layouts[level-1][Math.min(level,base)-1];
  }
  const furniture={
    bed:{name:'木榻',w:3,h:3,level:1}, table:{name:'茶几',w:2,h:1,level:1},
    shelf:{name:'藏书架',w:2,h:1,level:2}, incense:{name:'铜香炉',w:1,h:1,level:4},
    lantern:{name:'落地灯',w:1,h:1,level:1}, bamboo:{name:'盆竹',w:1,h:1,level:3}
  };
  // Rows follow the source atlases. The six starting designs remain freely reusable.
const collections=['桌椅','卧具','柜架','灯具','雅玩','盆景','山水','器皿','织物','瑞物'];
const series=[
  '梅枝茶案 团圆桌 绣墩 青玉书案 月洞椅',
  '碧纱架子床 胭脂榻 远山屏风 多宝书阁 玉兰衣柜',
  '丰年米箱 百草药柜 青瓷博古架 海棠妆台 翠竹隔扇',
  '竹影纱灯 金莲灯 白鹤衔灯 喜庆红灯 星宿仪',
  '落梅琴 箜篌 云雷鼓 手谈棋案 画轴缸',
  '迎客松 湘竹盆景 红梅盆景 幽兰盆景 牡丹花瓶',
  '莲花池 太湖石景 竹引泉 水晶簇 霜枫盆景',
  '瑞云香炉 青花瓷瓶 福禄葫芦 碧玉茶盘 莲心烛台',
  '锦绣软垫 蒲团 青山织毯 祥云圆毯 红莲长毯',
  '金鹤 玉兔 招财瓷猫 碧瓦小亭 石狮'
];
// Width and depth on the floor. A tall silhouette does not occupy extra rows.
  const sizes=['21 22 11 31 11','33 33 31 31 21','11 21 21 21 21','11 11 11 11 22','21 11 22 22 11','11 11 11 11 11','32 22 22 11 11','11 11 11 11 11','11 11 32 22 13','11 11 11 22 11'];
const prices=[[260,420,90,340,180],[980,560,840,690,750],[160,520,310,480,260],[160,130,470,210,880],[360,550,630,260,120],[320,90,240,130,190],[410,480,680,530,280],[280,230,350,160,90],[80,60,680,380,490],[510,210,140,580,290]];
// Atlas order also defines saved IDs. Append rows to keep every existing key stable.
  // The material is the dominant surface (the container for a potted plant).
  const finishesByType={木:'木质',石:'石质',玉:'玉质',布:'布质',竹:'竹藤',瓷:'陶瓷',金:'金属',晶:'晶石'};
  const materials=Object.values(finishesByType);
  for(const [key,m] of Object.entries({bed:'木',table:'木',shelf:'木',incense:'金',lantern:'木',bamboo:'竹'})){
    furniture[key].material=finishesByType[m];
  }
  const surfaces=['木木布玉木','布布布木木','木木木木竹','竹金金木金','木木木木瓷',
    '瓷瓷瓷瓷瓷','瓷石竹晶瓷','金瓷金玉金','布竹布布布','金玉瓷木石'];
  // Five objects per row, followed by footprint, price in spirit stones, material.
  const additions=[
    ['海棠扶椅 桐木琴桌 圆藤凳 描梅画案 双人长椅','11 21 11 31 21',[280,420,90,370,230],'木木竹木木'],
    ['紫藤月洞床 竹编贵妃榻 松鹤圆屏 青花卧垫 垂纱摇篮','33 33 21 22 22',[960,360,590,190,330],'木竹布布木'],
    ['月洞博古架 步云书架 推窗茶柜 流云笔架 描金花笺箱','31 21 21 11 11',[760,450,410,140,290],'木木木木木'],
    ['折扇台灯 荷叶油灯 走马灯 月兔灯 八角宫灯','11 11 11 11 11',[170,130,310,380,420],'竹瓷木玉木'],
    ['梨花琵琶 端石云砚 山居画屏 双子棋罐 观星筒','11 11 31 11 11',[370,240,510,160,790],'木石木瓷金'],
    ['玉兰花盆 垂柳盆景 芙蕖荷缸 石莲花匣 芭蕉青瓷盆','11 11 11 11 11',[240,350,220,150,250],'瓷瓷瓷木瓷'],
    ['溪泉叠瀑 雪岭微景 锦鲤浅缸 拱桥苔庭 紫晶洞天','32 21 21 22 22',[570,470,340,480,770],'石石瓷石晶'],
    ['荷塘笔洗 红梅长瓶 鎏金执壶 青玉酒盏 山水米缸','11 11 11 11 11',[120,230,350,260,190],'瓷瓷金玉瓷'],
    ['星河织毯 桃花圆毯 绿绮方枕 清风竹席 莲瓣坐垫','32 22 11 23 11',[650,380,80,180,110],'布布布竹布'],
    ['辟邪麒麟 白玉宝象 摇钱树 丹凤朝阳 玄玉龙龟','22 22 11 22 21',[820,640,550,740,590],'玉玉金金玉'],
    ['庖厨长案 高背竹椅 木踏凳 暖锅圆桌 半月果案','31 11 11 22 21',[210,140,80,480,250],'木竹木木木'],
    ['百衲木床 藤编摇椅 花藤折屏 藤窝软榻 香柏浴桶','33 12 31 33 22',[520,310,420,120,270],'木竹竹竹木'],
    ['百味碗柜 暖烟灶 朱漆嫁妆箱 锦裳衣架 陈酿酒架','21 22 21 21 21',[390,450,350,270,430],'木石木木木'],
    ['金瓜灯 游鱼花灯 菌伞灯 炭火盆 双喜烛台','11 11 11 11 21',[140,220,130,200,360],'竹竹瓷金金'],
    ['云锦织机 缫丝纺车 牡丹绣架 青石磨 百戏面具架','32 22 21 22 21',[540,410,260,320,560],'木木布石木'],
    ['大吉金桔 向阳葵 红椒盆栽 稻穗花篮 青萝高瓶','11 11 11 11 11',[370,130,120,100,210],'瓷瓷瓷竹瓷'],
    ['山溪水车 石砌小井 溪舟睡莲 梯田秋色 幽山小庙','32 22 11 22 22',[610,340,330,390,520],'木石瓷石石'],
    ['三层蒸笼 女儿红 寿桃果盘 双耳花壶 竹编食盒','11 11 11 11 11',[90,160,130,170,100],'竹瓷瓷瓷竹'],
    ['蜜桃小毯 盘长结毯 靛青长毯 双尾鱼席 团花软墩','21 22 32 21 11',[220,320,530,150,120],'布布布竹布'],
    ['福猪钱罐 金鲤跃浪 玉牛拉车 鸳鸯戏水 雄鸡报晓','11 11 31 21 11',[110,390,550,240,260],'瓷金玉瓷木'],
    ['白石棋桌 翠玉莲座 灵菇矮凳 天星观测台 云纹石凳','22 11 11 22 11',[470,850,160,790,210],'石玉木木石'],
    ['星垂帷帐床 青玉眠榻 琉璃山屏 白羽卧榻 流霞吊床','33 33 31 33 33',[960,980,820,570,530],'布玉晶布布'],
    ['宝塔香柜 灵丹瓶架 晶簇宝箱 朱金供案 鎏花铜镜','21 21 11 31 11',[610,590,760,650,420],'木木晶木金'],
    ['揽月灯 金乌日轮灯 蓝焰灯 梅枝灯树 绿晶提灯','11 11 11 11 11',[620,650,480,550,440],'玉金晶木晶'],
    ['观天日晷 礼乐编钟 碧玉竖琴 紫气丹鼎 先天八卦盘','22 31 11 22 22',[530,920,880,790,640],'石金玉金玉'],
    ['幽蓝灵蕈 白梅盆景 紫藤花架 覆雪苍松 金桂玉叶','11 11 11 11 11',[260,410,430,540,510],'瓷瓷木石玉'],
    ['悬岛流泉 赤焰火山 海上明月 冰晶寒潭 竹林小径','22 22 22 32 31',[930,760,680,790,460],'石石石晶竹'],
    ['青铜方鼎 紫晶药瓶 蝶恋妆奁 玉翼熏炉 金龙胆瓶','11 11 11 11 11',[520,340,290,470,530],'金晶木玉瓷'],
    ['曜日圆毯 鹤舞青毯 月牙软枕 八卦蒲席 飞瀑长毯','33 32 11 22 23',[460,670,120,320,490],'布布布竹布'],
    ['九尾灵狐 盘龙玉柱 斗笠狸 青纹瑞虎 金角玉鹿','22 11 11 22 22',[680,740,210,560,810],'瓷玉瓷瓷玉']
  ];
  const rows=series.map((names,g)=>[names,sizes[g],prices[g],surfaces[g]]).concat(additions);
  rows.forEach(([names,boxes,costs,types],row)=>{
    const group=collections[row%collections.length],dims=boxes.split(' ');
    names.split(' ').forEach((name,n)=>{
      const key='piece'+(1+row*5+n),[w,h]=dims[n].split('').map(Number);
      furniture[key]={name,w,h,level:1,price:costs[n],group,mat:group==='织物',material:finishesByType[types[n]]};
    });
  });
  // Stable article IDs. Coverings are permanent unlocks, never instances on a tile.
  collections.push('地板','墙纸','壁挂');
  const floorNames='栗木长板 蜜榆人字 沉香年轮 青竹细席 云杉编织 墨檀星芒 桂木斜纹 乌木回拼 浅榉花钿 赤梨方拼 霜白云石 静水青砖 雁灰砾石 赭红陶砖 雨巷黛瓦 竹影青玉 霞光暖玉 秋水游鱼 云纹白玉 金线墨玉'.split(' ');
  const paperNames='云海初阳 风过竹林 紫藤花雨 春桃满枝 锦鲤荷塘 月落星河 藏书阁 纸扇花影 云中鹤 萤火山湖 菱花木窗 林间小菇 霜柿满枝 青海波 松林初雪 细雨归燕 金秋银杏 元夕花灯 琉璃六瓣 猫与暮檐'.split(' ');
  const hangingNames='松岚立轴 江月小轴 远山横卷 云海屏画 朱霞长卷 柿红纱灯 翠竹宫灯 鱼纹挂灯 莲台壁灯 流苏双灯 玉佩结 如意盘扣 祈福绳 银铃风铎 双鱼穗 窑青挂架 木格书龛 铜镜花台 竹编花篮 青瓷茶阁'.split(' ');
  for(const [id,names,group] of [['floor',floorNames,'地板'],['paper',paperNames,'墙纸'],['wall',hangingNames,'壁挂']]){
    names.forEach((name,n)=>{
      const row=Math.floor(n/5),hanging=id==='wall';
      const material=id==='paper'?'布质':hanging?['布质','竹藤','玉质','木质'][row]:['木质','木质','石质','玉质'][row];
      const w=hanging?[[1,1,2,2,3],[1,1,1,1,2],[1,1,1,1,2],[2,2,1,1,3]][row][n%5]:0;
      furniture[id+(n+1)]={name,group,level:1,material,w,h:hanging?1:0,surface:id,n,price:(hanging?180:320)+row*100+(n%5)*45};
    });
  }
  function footprint(key,rotated=false){
    const {surface,w,h}=furniture[key];
    if(surface==='paper')return '整宅墙面 · 不占地';
    if(surface==='floor')return '当前房间 · 不占地';
    if(surface==='wall')return '墙面 '+w+' 格 · 不占地';
    return (rotated?h:w)+' × '+(rotated?w:h)+' · '+w*h+' 格';
  }
  function decorImage(key){return 'pixel/estate/finishes/'+key+'.webp';}
const rooms=['正厅','东厢','西厢','静室'];
const shopKeys=Object.keys(furniture).filter(key=>furniture[key].price);
function inventory(key,house){
  const def=furniture[key];
    if(def.surface==='wall')return (house.owned[key]||0)-house.hangings.filter(p=>p.key===key).length;
    return (house.owned[key]||0)-[house.furniture,...house.rooms].reduce((sum,list)=>sum+list.filter(p=>p.key===key).length,0);
}
const finishes=[['wood','暖木',1],['slate','青砖',2],['jade','浅玉',3]];
  function drawRepair(c,b,footY,label,getImage){
    const image=getImage('estate-scaffold','pixel/estate/repair-scaffold.webp');
    if(!image?.naturalWidth)return;
    const aspect=image.naturalWidth/image.naturalHeight;
    const w=Math.min(b.w*.64,b.h*.64*aspect),h=w/aspect;
    // The feet of the scaffold sit on the building's own platform, even after an editor move.
    const x=b.x+(b.w-w)/2,y=footY+Math.min(8,b.h*.05)-h;
    c.save();c.globalAlpha*=b.alpha??1;
    c.drawImage(image,x,y,w,h);
    if(label){
      const title=label+' · 待修缮';
      c.font='bold 10px GameUI, "Microsoft YaHei UI", sans-serif';c.textAlign='center';
      const width=c.measureText(title).width+10,cx=x+w*.51,cy=y+h*.48;
      c.fillStyle='#755e44';c.fillRect(cx-width/2-1,cy-8,width+2,16);
      c.fillStyle='#efe4c5';c.fillRect(cx-width/2,cy-7,width,14);
      c.fillStyle='#664a33';c.fillText(title,cx,cy+4);
    }
    c.restore();
  }
  window.DongfuEstate=Object.freeze({buildings,repairFee,houses,houseAt,furniture,rooms,shopKeys,inventory,collections,materials,finishes,drawRepair,decorImage,footprint});
})();
