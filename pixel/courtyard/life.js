// Short, self-contained courtyard seasons. Never read or write the main adventure save.
window.QingheLife=()=>{
  'use strict';
  const previous='dongfu.qinghe.courtyard.v1',key='dongfu.qinghe.courtyard.v2',yearLength=100;
  const seeds=[
    {id:'goldTree',name:'金穗灵稻',produce:'金穗稻谷',time:14,count:3,price:15},
    {id:'iceLotus',name:'月白灵花',produce:'月白花瓣',time:22,count:2,price:42},
    {id:'redFruit',name:'丹露朱果',produce:'丹露果',time:28,count:2,price:55}
  ];
  const kinds=[
    {id:'rabbit',name:'桃枝玉兔',produce:'玉兔绒',price:80},
    {id:'crane',name:'流云仙鹤',produce:'仙鹤羽',price:95},
    {id:'deer',name:'霜松灵鹿',produce:'霜松鹿茸',price:125}
  ];
  const materials=[
    {id:'wood',source:'垂烟柳',spell:'御木诀',produce:'烟柳嫩枝',price:15},
    {id:'ore',source:'溪纹铁脉',spell:'裂岩术',produce:'溪纹铁矿',price:15},
    {id:'herb',source:'枫露草',spell:'采灵诀',produce:'枫露叶',price:15},
    {id:'woodChips',produce:'碎木',price:5}
  ];
  // This stand-alone garden has no monster drops, paper mill or apothecary.
  // Keep its three stock IDs and the same hardware recipe as the main forge.
  const {raw,plant}=DongfuProduction;
  const recipes=['grassDewPill','ironNail','qiTalisman'].map(id=>{
    const r=DongfuProduction.all.find(recipe=>recipe.key===id);
    if(id==='grassDewPill')return {...r,cost:[raw('herb',1,2),plant('iceLotus')]};
    if(id==='qiTalisman')return {...r,cost:[raw('wood',1),plant('iceLotus')]};
    return r;
  });
  const goods=seeds.concat(kinds,materials,recipes.map(r=>({id:r.key,produce:r.name,price:r.price})));
  const nodes=[
    [-15.84,-.58,0],[25.48,.92,0],[-10.74,5.93,0],[10.94,6.28,0],
    [-13.28,1.62,1],[26.54,9.44,1],[7.79,-.94,1],[-5.55,7.54,1],
    [-5.55,-1.54,2],[5.16,6.74,2],[19.62,2.22,2],[-9.86,1.71,2]
  ].map(([x,z,type],node)=>({x,z,type,node,name:materials[type].source,w:[3.52,2.08,1.54][type]}));
  const initial=()=>({
    version:2,time:0,grain:4,money:0,goods:Array(goods.length-1).fill(0),seed:0,
    plots:[],beds:[],regrow:nodes.map(()=>0),
    pets:kinds.map((_,i)=>({stage:i===2?3:2,feed:0,spell:0,ready:null,done:0}))
  });
  const integer=n=>Number.isSafeInteger(n)&&n>=0;
  const timer=n=>n===null||Number.isFinite(n);
  function grid(u,v){
    return {x:.9+u*2.12,z:-1.04+v*2.07}
  }
  function tile(p){
    return grid(Math.round((p.x-.9)/2.12),Math.round((p.z+1.04)/2.07))
  }
  function valid(s,legacy=false){
    return s?.version===(legacy?1:2)&&Number.isFinite(s.time)&&s.time>=0&&integer(s.grain)&&integer(s.money)
      &&integer(s.seed)&&s.seed<3&&Array.isArray(s.goods)&&s.goods.length===(legacy?5:goods.length-1)&&s.goods.every(integer)
      &&Array.isArray(s.plots)&&s.plots.every(p=>p===null||(p&&integer(p.id)&&p.id<3&&timer(p.since)))
      &&(legacy?s.plots.length===9:Array.isArray(s.beds)&&s.beds.length===s.plots.length&&s.beds.every(b=>
        b&&Number.isFinite(b.x)&&Number.isFinite(b.z)&&Math.abs(b.x)<QingheLand.extent&&Math.abs(b.z)<QingheLand.extent)
        &&Array.isArray(s.regrow)&&s.regrow.length===nodes.length&&s.regrow.every(Number.isFinite))
      &&Array.isArray(s.pets)&&s.pets.length===3&&s.pets.every(p=>p&&integer(p.stage)&&p.stage>=1&&p.stage<=3&&
        integer(p.feed)&&integer(p.spell)&&integer(p.done)&&timer(p.ready))
  }
  function migrate(s){
    if(!valid(s,true))throw Error('Invalid previous yard');
    return {...s,version:2,goods:s.goods.concat(Array(goods.length-6).fill(0)),regrow:nodes.map(()=>0),
      beds:s.plots.map((_,i)=>grid(i%3-4,Math.floor(i/3)))}
  }
  const note=document.querySelector('#saveNote');
  function warn(){note.textContent='别院存档不可用，本次进度仅在当前页面有效';note.hidden=false}
  let state=initial(),writable=true,last;
  try{
    last=localStorage.getItem(key);
    if(last!==null){
      const parsed=JSON.parse(last);
      if(!valid(parsed))throw Error('unrecognized save');
      state=parsed
    }else{
      const old=localStorage.getItem(previous);
      if(old!==null)state=migrate(JSON.parse(old))
    }
  }catch{writable=false;warn()}
  function save(){
    if(!writable)return;
    try{
      if(localStorage.getItem(key)!==last){
        writable=false;note.textContent='另一窗口已更新别院，请刷新以继续保存';note.hidden=false;return
      }
      const raw=JSON.stringify(state);
      if(raw!==last){localStorage.setItem(key,raw);last=raw}
    }catch{warn();writable=false}
  }
  const plots=state.beds.map((p,plot)=>({...p,plot}));
  function till({x,z}){
    if(plots.some(p=>Math.abs(x-p.x)<2&&Math.abs(z-p.z)<2))return false;
    plots.push({x,z,plot:plots.length});state.beds.push({x,z});state.plots.push(null);save();return true
  }
  const available=o=>state.regrow[o.node]<=state.time;
  function gather(o){
    if(!available(o))return;
    const m=materials[o.type];
    state.regrow[o.node]=state.time+45;
    state.goods[5+o.type]+=2;
    if(o.type===0)state.goods[8]+=2;
    save();return m.produce+' +2'+(o.type===0?'　碎木 +2':'')
  }
  function ingredients(r){
    return r.cost.map(c=>{
      const index=goods.findIndex(g=>g.id===(c.key||c.type));
      return {index,name:goods[index].produce,count:c.n,held:stock()[index]}
    })
  }
  function craft(r){
    const rows=ingredients(r);
    if(rows.some(q=>q.held<q.count))return false;
    for(const q of rows){
      if(q.index===0)state.grain-=q.count;else state.goods[q.index-1]-=q.count
    }
    state.goods[goods.findIndex(g=>g.id===r.key)-1]+=r.out;save();return true
  }
  const year=()=>1+Math.floor(state.time/yearLength);
  const season=()=>Math.floor(state.time/(yearLength/4))%4;
  const age=p=>p.since===null?-1:(state.time-p.since)/seeds[p.id].time;
  const ripe=p=>p.ready!==null&&state.time>=p.ready;
  const remaining=t=>Math.max(1,Math.ceil(t-state.time))+' 秒';
  function action(o){
    if(o.node!==undefined)return materials[o.type].spell+'采集';
    if(o.plot!==undefined){
      const p=state.plots[o.plot];
      if(!p)return '播种'+seeds[state.seed].name;
      const n=seeds[p.id];
      return p.since===null?'注灵浇水':age(p)>=1?'收获'+n.produce:n.name+' · '+remaining(p.since+n.time)
    }
    if(o.pet!==undefined){
      const p=state.pets[o.pet],n=kinds[o.pet],y=year();
      if(p.done===y)return '今年已照料';
      if(ripe(p))return p.stage<3?'查看成长':'收取'+n.produce;
      if(p.ready!==null)return '正在成长 · '+remaining(p.ready);
      if(p.feed!==y)return '喂食稻谷 ×1';
      return '施御兽诀'
    }
    return o.action
  }
  function interact(o){
    if(o.plot!==undefined){
      const i=o.plot,p=state.plots[i];
      if(!p){state.plots[i]={id:state.seed,since:null};return '已播种，再点一次注灵浇水'}
      const n=seeds[p.id];
      if(p.since===null){p.since=state.time;return '灵雨落下，'+n.time+' 秒后成熟'}
      if(age(p)<1)return action(o);
      if(p.id===0)state.grain+=n.count;
      else state.goods[p.id-1]+=n.count;
      state.plots[i]=null;return n.produce+' +'+n.count
    }
    const i=o.pet,p=state.pets[i],n=kinds[i],y=year();
    if(p.done===y)return '本年已照料，明年再来';
    if(ripe(p)){
      p.ready=null;p.done=y;
      if(p.stage<3){p.stage++;return n.name+'长大了！'}
      state.goods[i+2]++;return n.produce+' +1'
    }
    if(p.ready!==null)return action(o);
    if(p.feed!==y){
      if(!state.grain)return '口粮不足，去灵田种些金穗灵稻';
      state.grain--;p.feed=y;return '已喂食，再点一次施放御兽诀'
    }
    p.spell=y;p.ready=state.time+12;
    return '御兽诀生效，12 秒后'+(p.stage===3?'可取产物':'查看成长')
  }
  const stock=()=>[state.grain,...state.goods];
  const value=()=>stock().reduce((v,n,i)=>v+Math.max(0,n-(i===0?3:0))*goods[i].price,0);
  function sell(){
    const v=value();state.money+=v;state.grain=Math.min(state.grain,3);state.goods.fill(0);save();return v
  }
  return {state,save,year,yearLength,season,action,interact,ripe,age,plots,seeds,kinds,stock,value,sell,goods,materials,nodes,available,gather,recipes,ingredients,craft,tile,till}
};
