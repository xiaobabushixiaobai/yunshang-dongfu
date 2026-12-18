// Player construction is stored with this estate. The original terrain and
// editable route definitions stay independent of a character's additions.
window.DongfuCourt=(()=>{
'use strict';
const themes=["竹韵","桃枝","荷池","月宫","霜雪","丹枫","云海","珊瑚","熔金","雷霆"];
const skies=["晨岚竹海","桃源春晓","烟雨江南","月照松峦","千峰晴雪","远岫红枫","云上仙阙","碧波蓬莱","落霞长河","飞瀑流岚"];
const styles={
 "home": [
  "住宅",
  "古木洞天",
  "熔心洞府",
  "琉璃冰宫",
  "画舫别居",
  "鹤背行宫"
 ],
 "gate": [
  "山门",
  "双生树门",
  "熔岩裂隙",
  "冰晶拱门",
  "乘鲤渡",
  "折扇山关"
 ],
 "farm": [
  "灵植园",
  "花蕊苗圃",
  "焰蕊花田",
  "冰莲花园",
  "流泉梯田",
  "葫芦藤田"
 ],
 "nursery": [
  "灵兽园",
  "古树兽巢",
  "火山兽穴",
  "极光冰窟",
  "螺壳水苑",
  "凤羽摇篮"
 ],
 "alchemy": [
  "炼丹房",
  "灵芝药庐",
  "地火丹鼎",
  "玄冰药鼎",
  "紫砂壶天",
  "莲心丹台"
 ],
 "forge": [
  "炼器房",
  "盘根铸炉",
  "熔岩龙窑",
  "冰晶砧台",
  "玄机轮坊",
  "神锤砧台"
 ],
 "bagua": [
  "制符坊",
  "古木书灵",
  "熔岩符印",
  "冰魄符阁",
  "泼墨画台",
  "璇玑符阵"
 ],
 "terrace": [
  "修炼阵",
  "藤萝镜",
  "离火轮",
  "霜华镜",
  "玉兔望月",
  "日冕阵"
 ]
};
const sizes=[160,260,402],folder='pixel/regions/estate-buildings/';
const groups={ground:'地面',hang:'挂件',air:'悬浮'};
const art={...DongfuEstateArt.scenery},goods={};
for(const [key,label,w,h,kind,price] of [
  ["ground1","丹枫",181,149,"ground",140],
  ["ground2","金桂",166,152,"ground",135],
  ["ground3","雪梅",168,154,"ground",135],
  ["ground4","绿竹",133,146,"ground",125],
  ["ground5","灵芝丛",75,57,"ground",75],
  ["ground6","紫藤架",212,171,"ground",160],
  ["ground7","天青莲缸",92,82,"ground",90],
  ["ground8","听泉石",82,93,"ground",90],
  ["ground9","竹亭",173,189,"ground",150],
  ["ground10","小水车",151,120,"ground",120],
  ["ground11","药草架",126,125,"ground",115],
  ["ground12","海棠花屏",148,147,"ground",130],
  ["ground13","仙鹤灯",80,123,"ground",100],
  ["ground14","山泉井",127,135,"ground",115],
  ["ground15","观星台",93,108,"ground",95],
  ["ground16","石棋桌",120,75,"ground",95],
  ["ground17","许愿树",203,176,"ground",155],
  ["ground18","竹长椅",106,64,"ground",85],
  ["ground19","引风幡",78,167,"ground",110],
  ["ground20","云鹤屏",169,143,"ground",135],
  ["hang1","紫藤垂瀑",119,129,"hang",130],
  ["hang2","常春藤",95,128,"hang",120],
  ["hang3","流苏灯",51,85,"hang",90],
  ["hang4","风铃",57,91,"hang",95],
  ["hang5","平安结",54,95,"hang",95],
  ["hang6","青玉佩",49,70,"hang",85],
  ["hang7","莲花灯",107,116,"hang",120],
  ["hang8","云纹幔",133,129,"hang",130],
  ["hang9","祈福牌",99,117,"hang",115],
  ["hang10","银铃串",42,125,"hang",100],
  ["hang11","萤草篮",94,106,"hang",110],
  ["hang12","锦鲤旗",45,129,"hang",105],
  ["hang13","葫芦串",62,109,"hang",100],
  ["hang14","卷云坠",77,87,"hang",100],
  ["hang15","冰凌",127,129,"hang",130],
  ["air1","乘风鹤",125,96,"air",135],
  ["air2","腾云锦鲤",100,84,"air",120],
  ["air3","月宫兔",87,80,"air",115],
  ["air4","长明灯",56,100,"air",110],
  ["air5","青鸟",129,115,"air",140],
  ["air6","飞天鲸",158,89,"air",140],
  ["air7","七彩祥云",144,82,"air",135],
  ["air8","玉莲",81,51,"air",105],
  ["air9","流萤蝶",60,56,"air",100],
  ["air10","悬空山",149,132,"air",155],
  ["air11","纸鸢",105,91,"air",125],
  ["air12","青叶舟",137,95,"air",135],
  ["air13","星辰仪",84,80,"air",115],
  ["air14","仙葫",81,74,"air",110],
  ["air15","云舟",159,127,"air",155],
  ["lion","镇山石狮",133,84,"lion",135]
]){
  const item={name:'court/'+key,label,w,h,u:.5,v:kind==='hang'?.02:kind==='air'?.5:.973,kind:kind==='lion'?'ground':kind};
  art[key]=[item];
  if(key!=='lion')goods[key]={name:label,group:'洞府·'+groups[kind],price,material:'场景装饰'};
}
const src=item=>folder+item.name+'.webp?v=court8';
const skyPath=n=>folder+'court/sky'+n+'.webp';
const deckPath=n=>folder+'court/deck'+n+'.webp';
const facades={"home":[[1003,500],[1015,495],[1014,541],[545,313],[538,312]],"gate":[[623,379],[631,368],[626,403],[542,298],[549,312]],"farm":[[615,303],[615,293],[593,289],[547,289],[550,287]],"nursery":[[610,307],[614,290],[606,284],[544,276],[545,284]],"alchemy":[[616,375],[613,353],[604,399],[529,288],[543,280]],"forge":[[607,378],[608,348],[603,401],[533,287],[540,294]],"bagua":[[612,384],[616,385],[607,404],[539,289],[535,293]],"terrace":[[613,386,[148,110,55]],[617,381,[149,95,56]],[598,410,[155,104,60]],[530,324,[136,92,68]],[545,342,[147,103,56]]]};
// Normalized point of entry or work, measured on each individual cutout.
const doors={"home":[0.365,0.578,0.409,0.38,0.416],"gate":[0.5,0.5,0.5,0.51,0.574],"farm":[0.5,0.5,0.5,0.49,0.55],"nursery":[0.48,0.5,0.5,0.54,0.55],"alchemy":[0.5,0.5,0.5,0.35,0.64],"forge":[0.55,0.58,0.53,0.67,0.32],"bagua":[0.5,0.5,0.5,0.61,0.42],"terrace":[0.5,0.5,0.52,0.46,0.5]};
function variant(role,index){
  const [w,h,center]=facades[role][index-1],ref=DongfuEstateArt[role].at(-1);
  const k=Math.min(ref.w*1.03/w,ref.h*1.06/h);
  return {name:'court/'+role+index,w:w*k,h:h*k,u:doors[role][index-1],v:.975,center};
}
const within=({x,y}={})=>Number.isFinite(x)&&x>=0&&x<=1920&&Number.isFinite(y)&&y>=0&&y<=1080;
function restore(data){
  const state={sky:0,looks:{},decks:[],ladders:[],nursery:null};
  if(!data)return state;
  if(Number.isInteger(data.sky)&&skies[data.sky-1])state.sky=data.sky;
  if(data.nursery&&within(data.nursery))state.nursery={x:data.nursery.x,y:data.nursery.y};
  for(const key of Object.keys(styles)){
    const i=data.looks?.[key];if(Number.isInteger(i)&&i>0&&styles[key][i])state.looks[key]=i;
  }
  if(Array.isArray(data.decks))for(const p of data.decks){
    if(!p||!within(p)||!sizes.includes(p.w)||!Number.isInteger(p.theme)||!themes[p.theme-1]||
       p.x+p.w>1920||state.decks.some(q=>q.x===p.x&&q.y===p.y))continue;
    state.decks.push({x:p.x,y:p.y,w:p.w,theme:p.theme});
  }
  if(Array.isArray(data.ladders))for(const p of data.ladders){
    if(!p||!within(p)||!within({x:p.x,y:p.top})||p.y-p.top<35)continue;
    state.ladders.push({x:p.x,y:p.y,top:p.top});
  }
  return state;
}
function connect(state){
  const walks=state.decks.map(({x,y,w})=>[[x,y],[x+w,y]]);
  const stairs=state.ladders.map(({x,y,top})=>[[x,y],[x,top]]);
  DongfuFootpaths.extendHome({walks,stairs});
}
function deckAt({x,y},width,theme){
  const left=Math.round(x-width/2),top=Math.round(y);
  if(top<68||top>1032||left<4||left+width>1916)return null;
  for(const s of DongfuFootpaths.routes('world').segments){
    if(Math.max(s.x,s.ex)<left-4||Math.min(s.x,s.ex)>left+width+4)continue;
    if(Math.min(s.y,s.ey)<top+76&&Math.max(s.y,s.ey)>top-76)return null;
  }
  return {x:left,y:top,w:width,theme};
}
function ladderAt(start,point){
  if(!start)return null;
  const {x,y}=start,other=DongfuFootpaths.closest('world',x,point.y,55);
  if(other==null||Math.abs(other-y)<35)return null;
  const top=Math.min(y,other),bottom=Math.max(y,other);
  for(const {segments} of DongfuFootpaths.routes('world').stairs){
    if(segments.some(s=>Math.abs(s.x-x)<35&&Math.min(s.y,s.ey)<bottom-1&&Math.max(s.y,s.ey)>top+1))return null;
  }
  return {x,y:bottom,top};
}
function drawDeck(c,im,p){
  // The new fascia is a single continuous painting. Keep both tips, the
  // complete motif and its rock outline, including on compact platforms.
  const rise=p.w===sizes[0]?1.24:p.w===sizes[1]?1.1:1;
  const h=p.w*im.naturalHeight/im.naturalWidth*rise;
  c.drawImage(im,p.x,p.y-h*.13,p.w,h);
}
function motion(c,art,x,y,time){
  if(!time)return;
  const phase=time*.001+x*.05+y*.03;
  if(art.kind==='air')c.translate(0,3.6*Math.sin(phase));
  if(art.kind==='hang')c.rotate(.034*Math.sin(phase*1.6));
}
return {themes,skies,styles,sizes,groups,art,goods,src,skyPath,deckPath,variant,restore,connect,deckAt,ladderAt,drawDeck,motion};
})();
