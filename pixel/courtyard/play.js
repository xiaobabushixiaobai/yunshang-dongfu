(async()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const {sin,cos,abs,round,max,min,PI,hypot,exp}=Math,TAU=PI*2;
  const clamp=(v,a,b)=>min(b,max(a,v)),lerp=(a,b,k)=>a+(b-a)*k;
  const dist=(a,b)=>hypot(a.x-b.x,a.z-b.z);
  const screenDistance=(a,b)=>hypot(a.x-b.x,a.y-b.y);
  const life=QingheLife(),{state,plots,seeds,kinds,year,save}=life;
  const scene=QingheLand($('land')),cv=$('actors'),c=cv.getContext('2d');
  const {things,walls,decor}=QingheVillage(life,scene),{nodes}=life;
  const art=await QingheArt(life,[...things,...decor],(n,total)=>{
    $('load').querySelector('span').textContent='铺开山水　'+n+' / '+total
  });
  const player={x:0,z:.45,travel:0,dir:1,pose:'hero',walking:false};
  const pitch=.566,lead=-4.08;
  const camera={x:0,z:player.z+lead,yaw:0,goal:0,sin:0,cos:1,s:sin(pitch),pitch,toPitch:pitch,zoom:1,toZoom:1};
  let dpr=1,clock=0,last=0,autosaved=0,nextAct=0,castAt=-2,hover=null,focus=null,route=[],intent=null,pointer=null;
  const project=(x,z,y)=>scene.project(camera,x,z,y);
  function resize(){
    const {width:w,height:h}=cv.getBoundingClientRect();
    dpr=min(devicePixelRatio||1,2,3000/max(w,h));
    for(const canvas of [cv,$('land')]){
      if(canvas.width!==round(w*dpr))canvas.width=round(w*dpr);
      if(canvas.height!==round(h*dpr))canvas.height=round(h*dpr)
    }
    c.setTransform(dpr,0,0,dpr,0,0);c.imageSmoothingQuality='high';
    // The walkable width covers two 16:9 views. Portrait uses a closer crop.
    camera.w=w;camera.h=h;camera.base=max(h/26,min(w/32,h/17.6));
    camera.pixels=camera.base*camera.zoom
  }
  resize();addEventListener('resize',resize);
  const pets=[{x:-3.95,z:1.57},{x:3.66,z:-1.34},{x:6,z:3.84}].map((p,i)=>({
    ...p,origin:{...p},pet:i,dir:i===0?1:-1,phase:.2*i,sleep:1+i*.8,eat:0,target:null,name:kinds[i].name
  }));
  function open(x,z){
    if(scene.coast(x,z)<.56||scene.water(x,z,.1))return false;
    for(const b of walls)if(((x-b.x)/b.rx)**2+((z-b.z)/b.rz)**2<1)return false;
    for(const n of nodes)if(n.type<2&&life.available(n)&&(x-n.x)**2+(z-n.z)**2<.36)return false;
    return true
  }
  function canTill(p){
    if(scene.road(p.x,p.z)||scene.water(p.x,p.z,1.3))return false;
    if(walls.some(b=>abs(p.x-b.x)<b.rx+1.04&&abs(p.z-b.z)<b.rz+1))return false;
    if(things.some(b=>abs(b.x-p.x)<b.w*.42+1&&p.z>b.z-2.28&&p.z<b.z+1.44))return false;
    if(nodes.some(n=>abs(n.x-p.x)<1.5&&abs(n.z-p.z)<1.42))return false;
    if(plots.some(o=>abs(o.x-p.x)<2&&abs(o.z-p.z)<2))return false;
    for(const dx of [-1,0,1])for(const dz of [-1,0,1]){
      if(scene.coast(p.x+dx,p.z+dz)<.42)return false
    }
    return true
  }
  // Only rehome old plots whose ground has become inaccessible. Keep the
  // plot index, seed, growth timer and harvest untouched.
  let displaced=0;
  for(const plot of plots){
    if(!scene.water(plot.x,plot.z,1)&&
       !things.some(b=>abs(b.x-plot.x)<b.w*.396+1&&abs(plot.z-b.z+.85)<2.6)&&
       !nodes.some(o=>abs(o.x-plot.x)<1.48&&abs(o.z-plot.z)<1.41))continue;
    let point,best=Infinity;
    for(let x=-30;x<=30;x+=2.12)for(let z=-17;z<=17;z+=2.07){
      const p=life.tile({x,z}),d=dist(plot,p);
      if(d<best&&canTill(p)){point=p;best=d}
    }
    if(point){Object.assign(plot,point);state.beds[plot.plot]=point;displaced++}
  }
  // A returning animal starts on grass even when the player farmed its old spot.
  for(const pet of pets){
    if(!plots.some(p=>dist(p,pet)<1.36))continue;
    for(let i=0;i<104;i++){
      const a=2.4*i,r=1.52+.09*i;
      const point={x:pet.x+r*cos(a),z:pet.z+r*sin(a)};
      if(open(point.x,point.z)&&dist(player,point)>1.81&&
         pets.every(other=>other===pet||dist(point,other)>1.42)&&plots.every(p=>dist(point,p)>1.41)){
        Object.assign(pet,point);break
      }
    }
  }
  // Walkability and click routing use the same obstacle tests, in world coordinates.
  function lineClear(a,b){
    const n=Math.ceil(dist(a,b)/.14);
    for(let i=1;i<=n;i++)if(!open(lerp(a.x,b.x,i/n),lerp(a.z,b.z,i/n)))return false;
    return true
  }
  const reach=o=>o.plot!==undefined?1.76:o.pet!==undefined?1.85:o.action?3.07:1.8;
  function routeTo(to,radius){
    if(dist(player,to)<=radius)return [];
    if(!radius&&lineClear(player,to))return [to];
    // Breadth-first on a bounded grid, then remove unnecessary turns.
    const seen=new Set([0]),step=.43,q=[{x:player.x,z:player.z,a:0,b:0,prev:null}];let nearest=q[0],best=dist(player,to);
    for(let i=0;i<q.length;i++){
      const u=q[i],d=dist(u,to);
      if(d<best){best=d;nearest=u}
      if(d<=(radius||.37))break;
      for(const [a,b] of [[1,0],[-1,0],[0,-1],[0,1],[1,1],[-1,-1],[-1,1],[1,-1]]){
        const A=u.a+a,B=u.b+b,id=A*256+B;
        if(seen.has(id))continue;
        const v={x:player.x+A*step,z:player.z+B*step,a:A,b:B,prev:u};
        if(!open(v.x,v.z)||!lineClear(u,v))continue;
        seen.add(id);q.push(v)
      }
    }
    const path=[];
    if(!radius&&best<.72&&lineClear(nearest,to))path.push(to);
    for(let n=nearest;n.prev;){
      path.push({x:n.x,z:n.z});let prev=n.prev;
      while(prev.prev&&lineClear(n,prev.prev))prev=prev.prev;
      n=prev
    }
    return path.reverse()
  }
  function nearest(){
    let best=Infinity,selected=null;
    for(const o of [...plots,...pets,...nodes,...things]){
      if(o.node!==undefined&&!life.available(o))continue;
      const d=dist(player,o);
      if(d<reach(o)&&d<best){best=d;selected=o}
    }
    return selected
  }
  const pointerWorld=p=>scene.unproject(camera,p.x,p.y);
  function pick(p){
    const q=pointerWorld(p);
    // Hit the visible crop or animal before intersecting the ground behind it.
    let hit=null,depth=-Infinity;
    for(const o of [...plots,...pets]){
      const isPet=o.pet!==undefined;
      if(!isPet&&!state.plots[o.plot])continue;
      const pt=project(o.x,o.z);
      if(pt.d<=depth||pt.scale<=0)continue;
      const dx=abs(p.x-pt.x)/pt.scale,dy=(pt.y-p.y)/pt.scale;
      const h=isPet?[1.15,1.65,2.05][o.pet]:.43+.77*clamp(life.age(state.plots[o.plot]),0,1);
      if(dx<(isPet?(o.pet===2?.91:.68):.6)&&dy>=-.18&&dy<=h){
        hit=o;depth=pt.d
      }
    }
    if(hit&&hit.plot!==undefined)return hit;
    if(hit&&tool!==3)return hit;
    for(const o of plots){
      if(abs(q.x-o.x)<1.01&&abs(q.z-o.z)<.99)return o;
    }
    if(hit)return hit;
    for(const o of nodes){
      if(!life.available(o))continue;
      const pt=project(o.x,o.z),w=pt.scale*o.w;
      if(abs(p.x-pt.x)<w*.4&&p.y>pt.y-w*[.96,.68,.59][o.type]&&p.y<pt.y+.28*pt.scale)return o
    }
    for(const o of things){
      const pt=project(o.x,o.z),w=o.w*pt.scale;
      const h=w*art[o.img].height/art[o.img].width;
      if(abs(p.x-pt.x)<.43*w&&p.y>=pt.y-h*.92&&p.y<=pt.y+.22*pt.scale&&(o.opacity??1)>.65)return o
    }
    return null
  }

  const keys=new Set(),touch=new Map(),reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const dialog=$('panel'),body=$('body'),particles=[];
  let hintUntil=12,noticeUntil=0,waypoint=null;
  function notify(s){
    $('notice').hidden=false;$('notice').textContent=s;noticeUntil=performance.now()+2450
  }
  function stop(){keys.clear();route=[];intent=null;waypoint=null;player.walking=false}
  function panel(title,html){
    stop();hover=null;pointer=null;touch.clear();
    dialog.querySelector('strong').textContent=title;body.innerHTML=html;dialog.showModal()
  }
  function sell(){
    const value=life.value();
    panel('收成与材料','<div class="stock"><b>收成</b><b>持有</b><b>单价</b>'+
      life.stock().map((n,i)=>'<span>'+life.goods[i].produce+'</span><span>'+n+'</span><span>'+life.goods[i].price+' 灵石</span>').join('')+
      '</div><p>自动为灵兽留下 3 份稻谷口粮。</p><button class="primary" '+(!value?'disabled':'')+'>出售余货　+'+value+' 灵石</button>');
    body.querySelector('button').onclick=()=>{const gain=life.sell();dialog.close();notify('售出收成，灵石 +'+gain)}
  }
  function remind(){
    panel('青禾别院',`<p><b>走动</b>　点击地面或按 WASD、方向键。Q / E 转向，按住右键拖动可环视和调整俯仰。滚轮或双指缩放，点「北」恢复视角。</p>
    <p><b>开垦</b>　选沃土诀（4），点空地开垦，绿色表示可以开垦。再点一次法术或按 Esc 退出。</p>
    <p><b>种植</b>　选灵种（1–3），点已开垦的田播种，再点注灵浇水，成熟后点击收获。</p>
    <p><b>采集</b>　点树、矿、草自动施法，或选御木诀、裂岩术、采灵诀（5–7）。采集点 45 秒后恢复。材料可在三座工坊加工。</p>
    <p><b>养殖</b>　点击灵兽喂一份稻谷，再点施御兽诀。等 12 秒后再点，让幼兽成长或收取成兽产物。每年照料一次。</p>
    <p><b>时节</b>　四季共 100 秒。点住宅或修炼阵可休息到明年，点「收成」出售余货。别院自动存档，与主线进度分开。</p>
    <button class="primary">回到院中</button>`);
    body.querySelector('button').onclick=()=>dialog.close()
  }
  function building(o){
    if(o.recipe){
      const r=o.recipe,parts=life.ingredients(r);
      panel(o.name,'<p><b>'+r.name+' ×'+r.out+'</b></p><p>'+r.desc+'</p><div class="stock"><b>所需材料</b><b>需要</b><b>持有</b>'+
        parts.map(q=>'<span>'+q.name+'</span><span>'+q.count+'</span><span>'+q.held+'</span>').join('')+'</div><button class="primary" '+
        (parts.some(q=>q.held<q.count)?'disabled>材料不足':'> '+o.action)+'</button>');
      body.querySelector('button').onclick=()=>{if(life.craft(r)){dialog.close();notify(r.name+' +'+r.out)}};
      return
    }
    switch(o.action){
      case '返回主菜单':$('leave').click();break;
      default:
        panel(o.name,'<p>在此休息到第 '+(year()+1)+' 年春天？已浇水的灵植会继续生长，未完成照料的灵兽会保持现状。</p><button class="primary">休息至明年</button>');
        body.querySelector('button').onclick=()=>{state.time=year()*life.yearLength;save();dialog.close();notify('春回别院 · 第 '+year()+' 年')};
    }
  }
  function act(o){
    if(!o||clock<nextAct||dialog.open)return;
    nextAct=clock+.26;
    if(o.action){building(o);return}
    const dx=(o.x-player.x)*camera.cos-(o.z-player.z)*camera.sin;
    if(abs(dx)>.05)player.dir=Math.sign(dx);
    if(o.till){
      if(!canTill(o)||!life.till(o))return notify('此处无法开垦，请选岛内空地');
      castAt=clock;magic={...o,at:clock};
      notify('灵田已开垦 · 选灵种后点田播种');return
    }
    if(o.node!==undefined){
      const text=life.gather(o);
      if(!text)return;
      castAt=clock;magic={...o,at:clock};
      notify(life.materials[o.type].spell+' · '+text);return
    }
    const i=o.pet,feed=i!==undefined?state.pets[i].feed:0;
    const before=life.action(o),text=life.interact(o);
    if(i!==undefined&&feed!==state.pets[i].feed)pets[i].eat=1.6;
    if(before!==life.action(o)){
      castAt=clock;
      if(!reduced.matches)for(let j=0;j<15;j++)particles.push({x:o.x,z:o.z,a:j*TAU/15,r:.37+Math.random()*.43,at:clock,water:before==='注灵浇水'});
      save()
    }
    notify(text)
  }
  function walk(q,o){
    if(dialog.open)return;
    pointer=null;hover=null;
    route=routeTo(q,o?reach(o)*.81:0);intent=o;waypoint=route.at(-1);
    if(o&&dist(o,player)<reach(o)){route=[];waypoint=null;intent=null;act(o)}
    hintUntil=0
  }
  let tool=state.seed,magic=null;
  const tools=[...document.querySelectorAll('[data-id]')];
  function select(i){
    tool=i;
    if(i<3){state.seed=i;save()}
    for(const b of tools)b.setAttribute('aria-pressed',String(Number(b.dataset.id)===i));
    hintUntil=clock+5
  }
  function targetAt(p){
    const o=pick(p);
    if(tool!==3)return o;
    if(o?.plot!==undefined)return o;
    const q=pointerWorld(p);
    if(scene.coast(q.x,q.z)<0)return null;
    const dest=life.tile(q);
    return {...dest,till:true,allowed:!o?.action&&o?.node===undefined&&canTill(dest)}
  }
  function go(p,moveOnly=false){
    if(moveOnly){select(state.seed);walk(pointerWorld(p),null);return}
    const o=targetAt(p);
    if(o?.till&&!o.allowed){notify('请避开道路、建筑、采集点和岛边');return}
    if(o?.node!==undefined&&tool>=4&&tool!==4+o.type){
      notify('请用'+life.materials[o.type].spell+'采集'+o.name);return
    }
    if(o)walk(o,o);else {
      const q=pointerWorld(p);
      if(scene.coast(q.x,q.z)>0)walk(q,null)
    }
  }
  function rotate(dir){camera.goal+=dir*PI/4;hover=null;pointer=null}
  $('guide').onclick=remind;$('bag').onclick=sell;
  $('close').onclick=()=>dialog.close();
  dialog.onclose=()=>cv.focus({preventScroll:true});
  $('left').onclick=()=>rotate(-1);$('right').onclick=()=>rotate(1);
  $('north').onclick=()=>{camera.goal=TAU*round(camera.yaw/TAU);camera.toZoom=1;camera.toPitch=pitch;pointer=null};
  const use=()=>{const o=nearest();if(o){stop();act(o)}else notify('先靠近田地、灵兽或建筑')};
  $('action').onclick=use;
  for(const b of tools)b.onclick=()=>{
    const i=Number(b.dataset.id);
    select(tool===i&&i>=3?state.seed:i)
  };
  for(const b of tools)b.setAttribute('aria-pressed',String(Number(b.dataset.id)===tool));
  addEventListener('keydown',e=>{
    if(dialog.open||e.ctrlKey||e.metaKey||e.altKey)return;
    const k=e.key.toLowerCase();
    if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d'].includes(k)){
      e.preventDefault();route=[];intent=null;waypoint=null;keys.add(k);pointer=null;hintUntil=0;return
    }
    if(k===' ')e.preventDefault();
    if(e.repeat)return;
    if(k==='q'||k==='e')rotate(k==='q'?-1:1);
    if(k===' ')use();
    if(/^[1-7]$/.test(k))select(Number(k)-1);
    if(k==='b')sell();
    if(k==='escape'){stop();select(state.seed)}
    if(k==='?'||k==='h')remind();
    if(['+','=','-'].includes(k))camera.toZoom=clamp(camera.toZoom*(k==='-'?.88:1.14),.75,2.85)
  });
  addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()));
  addEventListener('blur',()=>{stop();touch.clear();pointer=null;save()});
  addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',()=>{last=0;if(document.hidden){stop();save()}});
  cv.addEventListener('wheel',e=>{
    e.preventDefault();camera.toZoom=clamp(camera.toZoom*exp(-e.deltaY*.001),.75,2.85)
  },{passive:false});
  cv.oncontextmenu=e=>e.preventDefault();
  const screenPoint=e=>({x:e.clientX,y:e.clientY});
  cv.onpointerdown=e=>{
    cv.setPointerCapture(e.pointerId);const p=screenPoint(e);
    touch.set(e.pointerId,{...p,start:p,moved:false,orbit:e.button===2});
    if(touch.size>1)for(const t of touch.values())t.moved=true;
  };
  cv.onpointermove=e=>{
    const p=screenPoint(e),t=touch.get(e.pointerId);
    if(e.pointerType==='mouse')pointer=p;
    if(!t)return;
    if(touch.size===2){
      const other=[...touch.values()].find(u=>u!==t);
      camera.toZoom=clamp(camera.toZoom*screenDistance(p,other)/max(1,screenDistance(t,other)),.75,2.85)
    }else if(t.moved||screenDistance(t.start,p)>8){
      t.moved=true;
      if(t.orbit){
        pointer=null;camera.goal-=(p.x-t.x)*.0065;
        camera.toPitch=clamp(camera.toPitch+(p.y-t.y)*.004,.37,.91)
      }
    }
    Object.assign(t,p)
  };
  cv.onpointerup=e=>{
    const t=touch.get(e.pointerId);touch.delete(e.pointerId);
    if(!t||t.moved)return;
    const p=screenPoint(e);pointer=e.pointerType==='mouse'?p:null;
    go(p,e.button===2)
  };
  cv.onpointercancel=e=>touch.delete(e.pointerId);
  cv.onpointerleave=()=>pointer=null;
  function update(dt){
    clock+=dt;state.time+=dt;
    // A returning resource cannot trap a walker inside its trunk.
    for(const n of nodes){
      if(n.type===2||!life.available(n))continue;
      if(dist(player,n)<.61||pets.some(p=>dist(p,n)<.61))state.regrow[n.node]=state.time+.6
    }
    if(clock-autosaved>7){save();autosaved=clock}
    if(performance.now()>noticeUntil)$('notice').hidden=true;
    const rate=reduced.matches?1:1-exp(-dt*11);
    camera.yaw=lerp(camera.yaw,camera.goal,rate);camera.zoom=lerp(camera.zoom,camera.toZoom,rate);
    if(abs(camera.yaw-camera.goal)<.0005)camera.yaw=camera.goal;
    if(abs(camera.zoom-camera.toZoom)<.0005)camera.zoom=camera.toZoom;
    camera.pixels=camera.base*camera.zoom;
    camera.sin=sin(camera.yaw);camera.cos=cos(camera.yaw);
    camera.pitch=lerp(camera.pitch,camera.toPitch,rate);
    if(abs(camera.pitch-camera.toPitch)<.0005)camera.pitch=camera.toPitch;
    camera.s=sin(camera.pitch);
    const held=(a,b)=>Number(keys.has(a)||keys.has(b));
    const u=held('d','arrowright')-held('a','arrowleft'),v=held('s','arrowdown')-held('w','arrowup');
    let dx=u*camera.cos+v*camera.sin,dz=-u*camera.sin+v*camera.cos;
    if(route.length){dx=route[0].x-player.x;dz=route[0].z-player.z}
    const amt=hypot(dx,dz),move=min(amt,dt*5.25);
    player.walking=false;
    if(amt>.001&&clock-castAt>.25){
      const mx=dx*move/amt,mz=dz*move/amt;
      const a=player.x,b=player.z;
      if(open(a+mx,b+mz)){player.x+=mx;player.z+=mz}
      else if(open(a+mx,b))player.x+=mx;
      else if(open(a,b+mz))player.z+=mz;
      const done=hypot(player.x-a,player.z-b);
      if(done>.00001){
        player.walking=true;player.travel+=done;
        const horizontal=dx*camera.cos-dz*camera.sin;
        if(abs(horizontal)>.01)player.dir=Math.sign(horizontal);
        player.pose=abs(horizontal)<amt*.4?(dx*camera.sin+dz*camera.cos<0?'back':'hero'):'side'
      }else if(route.length)stop()
    }
    if(route.length&&dist(route[0],player)<.008)route.shift();
    if(!route.length){
      waypoint=null;
      if(intent){const o=intent;intent=null;if(dist(player,o)<reach(o))act(o);else notify('换个方向靠近试试')}
    }
    for(const a of pets){
      if(!a.target&&plots.some(o=>dist(o,a)<1.1))a.sleep=0;
      a.eat=max(0,a.eat-dt);a.sleep-=dt;
      if(a.sleep<=0&&!a.target){
        const angle=Math.random()*TAU,r=1.6+Math.random()*3.9;
        const t={x:a.x+cos(angle)*r,z:a.z+sin(angle)*r};
        if(dist(t,a.origin)<8&&scene.coast(t.x,t.z)>1.23&&lineClear(a,t)&&plots.every(o=>dist(t,o)>1.54)&&pets.every(b=>b===a||dist(t,b)>1.68))a.target=t;
        else a.sleep=.27;
      }
      a.moving=false;
      if(a.target&&a.eat<=0&&intent!==a&&(hover!==a||plots.some(o=>dist(o,a)<1.1))){
        const h=a.target.x-a.x,j=a.target.z-a.z,l=hypot(h,j);
        if(l<.04){a.target=null;a.sleep=2+Math.random()*3}
        else{
          const step=min(dt*.83,l);
          const x=a.x+h*step/l,z=a.z+j*step/l;
          if(!open(x,z)||pets.some(b=>b!==a&&dist({x,z},b)<1.03&&dist(a,b)>dist({x,z},b))){
            a.target=null;a.sleep=.5;continue
          }
          a.x=x;a.z=z;
          a.dir=Math.sign(h*camera.cos-j*camera.sin)||1;a.moving=true
        }
      }
      a.phase=(a.phase+dt*(a.moving?1.39:a.eat>0?1:.47))%1
    }
    const follow=reduced.matches?1:1-exp(-dt*9);
    const chase=(a,b)=>abs(a-b)<.0005?b:lerp(a,b,follow);
    // Ease the camera toward the lawn at the rim to keep destinations in view.
    const lift=lead*min(1,1/camera.zoom);
    const inset=min(1,1/camera.zoom);
    const aimX=player.x+camera.sin*lift,aimZ=player.z+camera.cos*lift;
    const aimU=aimX-player.x*max(0,abs(player.x)-21)*.016*inset;
    const aimV=aimZ-player.z*max(0,abs(player.z)-8)*(player.z<0?.044:.024)*inset;
    camera.x=chase(camera.x,aimU);
    camera.z=chase(camera.z,aimV);
    hover=pointer?targetAt(pointer):null;focus=nearest()
  }

  function ellipse(x,y,w,h,color,rot=0){
    c.beginPath();c.ellipse(x,y,max(0,w),max(0,h),rot,0,TAU);c.fillStyle=color;c.fill()
  }
  function shadow(p,width,depth=.21){
    const w=p.scale*width;if(w<1)return;
    c.save();c.translate(p.x,p.y);c.scale(1,depth);
    const g=c.createRadialGradient(0,0,0,0,0,w*.58);
    g.addColorStop(0,'#3a311a7a');g.addColorStop(.62,'#4b431e45');g.addColorStop(1,'#50462400');
    ellipse(0,0,w*.59,w*.59,g);c.restore()
  }
  function sprite(im,p,width,anchor,flip=false,cols=1,rows=1,col=0,row=0,xanchor=.5){
    if(!im)return;
    const sw=im.width/cols,sh=im.height/rows,w=width*p.scale,h=w*sh/sw;
    c.save();c.translate(round(p.x*dpr)/dpr,round(p.y*dpr)/dpr);
    if(flip)c.scale(-1,1);
    c.drawImage(im,sw*col,sh*row,sw,sh,-w*xanchor,-h*anchor,w,h);
    c.restore()
  }
  function line(a,b,w,color){
    c.beginPath();c.strokeStyle=color;c.lineWidth=w;c.lineCap='round';c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()
  }
  function ring(p,r,color){
    ellipse(p.x,p.y,p.scale*r,p.scale*r*camera.s,'#ffec983e');
    c.lineWidth=max(1.4,p.scale*.032);c.strokeStyle=color;c.stroke()
  }
  function shape(arr,fill,stroke=null){
    c.beginPath();for(const p of arr)c.lineTo(p.x,p.y);c.closePath();c.fillStyle=fill;c.fill();
    if(stroke){c.strokeStyle=stroke;c.lineWidth=1;c.stroke()}
  }
  function soil(o){
    const p=state.plots[o.plot],wet=p&&p.since!==null,pt=project(o.x,o.z);
    const row=(a,b,lift=.08)=>project(o.x+a,o.z+b,scene.height(o.x+a,o.z+b)+lift);
    const edge=[[-.91,-.59],[-.76,-.84],[.73,-.85],[.94,-.69],[.95,.63],[.78,.85],[-.73,.84],[-.93,.65]];
    shape(edge.map(([x,z])=>row(x,z,.016)),wet?'#65452f':'#8b5830','#80592f');
    shape(edge.map(([x,z])=>row(x*.98,z*.96,.124)),wet?'#846149':'#c68f59',hover===o||intent===o?'#fffac5':'#a27142');
    for(let i=0;i<4;i++){
      const z=(i-1.5)*.395;
      line(row(-.72,z+.07,.13),row(.73,z+.07,.13),pt.scale*.16,wet?'#67442fb5':'#9d633fa8');
      line(row(-.72,z,.14),row(.69,z,.14),pt.scale*.116,wet?'#906f56':'#d7a569')
    }
    for(let j=1;j<33;j++){
      const x=sin(j*79+o.plot)*.76,z=sin(j*7.7)*.74,t=row(x,z,.155);
      ellipse(t.x,t.y,(j%4+1)*.012*pt.scale,.016*pt.scale,j%2?'#ffdb964f':'#4f35185e')
    }
    if(hover===o||intent===o){
      shape(edge.map(([x,z])=>row(x,z,.17)),'#fef4a529','#ffefae')
    }
  }
  function actor(o,p,hero){
    if(hero){
      const flip=player.dir<0;
      if(clock-castAt<.51&&!reduced.matches){
        const k=min(29,Math.floor((clock-castAt)*59));
        sprite(art.cast,p,2.74,.978,flip,6,5,k%6,Math.floor(k/6),144/256)
      }else if(player.walking){
        const k=Math.floor(player.travel*3.41)%8;
        sprite(art.run,p,2.92,230/256,flip,4,2,k%4,Math.floor(k/4))
      }else sprite(art[player.pose],p,2.35*art[player.pose].width/art[player.pose].height,.988,player.pose==='side'&&flip);
      return
    }
    const i=o.pet,pet=state.pets[i],im=art[kinds[i].id+pet.stage],count=round(im.width/(im.height/3));
    const lift=o.moving&&i===0?.2*max(0,-cos(TAU*o.phase)):.0;
    sprite(im,{...p,y:p.y-lift*p.scale},2.66,242/256,o.dir>0,count,3,Math.floor(o.phase*count),o.eat>0?2:o.moving?1:0);
  }
  function drawMagic(){
    if(!magic)return;
    const t=(clock-magic.at)/.78;
    if(t>=1){magic=null;return}
    if(reduced.matches)return;
    const p=project(magic.x,magic.z),s=p.scale;
    const index=magic.type,ink=magic.till?'#ffdd88':['#a7dd80','#ffdf86','#f4b8ca'][index];
    c.save();
    // Keep the harvested sprite until impact, then release leaves, chips or petals.
    if(!magic.till){
      if(t<.38)resource(magic,p);
      const strike=clamp((t-.11)*4,0,1);
      c.save();c.globalAlpha=sin(PI*min(1,t*1.6));
      c.translate(p.x+s*(.84-.62*strike),p.y-s*(2.15-strike));
      c.rotate(1.14-strike*1.58);
      sprite(art.tools,{x:0,y:0,scale:s},1.97,.5,false,4,1,index);
      c.restore()
    }
    c.globalAlpha=sin(PI*t);
    ring(p,.37+t*1.03,ink);
    if(magic.till)ring(p,.3+t*.74,'#fff9bb');
    for(let i=0;i<20;i++){
      const a=i*2.4+t*2,r=(.43+.72*t)*(1+.21*sin(i*2));
      const x=p.x+s*cos(a)*r,y=p.y+s*(sin(a)*r*.53-(.38+.78*(i%4)/3)*sin(t*PI));
      ellipse(x,y,s*.058,s*(i%2?.045:.12),i%3?ink:'#fffddc',a)
    }
    c.restore()
  }
  function resource(o,p){
    const im=art[life.materials[o.type].id];
    sprite(im,p,o.w,.986,false,5,1,0)
  }
  function preview(o){
    const points=[[-.98,-.92],[.98,-.92],[.98,.92],[-.98,.92]].map(([x,z])=>project(o.x+x,o.z+z,scene.height(o.x+x,o.z+z)+.1));
    c.save();c.lineWidth=2.4;
    shape(points,o.allowed?'#e1ff9680':'#c3382440',o.allowed?'#fffeca':'#bb462d');
    c.restore()
  }
  function paint(){
    const v=camera,w=v.w,h=v.h;scene.draw(v);
    c.clearRect(0,0,w,h);
    const actorPoint=project(player.x,player.z),queue=[];
    if(!reduced.matches){
      for(let i=0;i<4;i++){
        const t=(clock*.63+i*.25)%1;
        const a=project(-23.48,4.65+i*.22);
        c.beginPath();c.ellipse(a.x,a.y,a.scale*(.25+t*1.28),a.scale*(.25+t*1.28)*v.s*.51,0,0,PI);
        c.strokeStyle='rgba(255,255,240,'+(.66*sin(t*PI))+')';c.lineWidth=1.32;c.stroke()
      }
    }
    function add(o){
      const p=project(o.x,o.z);
      if(p.scale<0||p.x<-(o.w||2)*p.scale||p.x>w+(o.w||2)*p.scale||p.y<-p.scale||p.y>h+(o.w||3)*p.scale)return;
      queue.push({o,p})
    }
    things.forEach(add);decor.forEach(add);
    for(const o of nodes)if(life.available(o))add(o);
    if(hover?.till)preview(hover);
    if(intent?.till)preview(intent);
    for(const o of plots){
      soil(o);if(state.plots[o.plot])add(o)
    }
    pets.forEach(add);add(player);
    queue.sort((a,b)=>a.p.d-b.p.d);
    for(const {o,p} of queue){
      if(o.img||o.node!==undefined)shadow(p,o.w*(o.img==='wood'||o.type===0?.64:.91),o.prop?.21:.19);
      if(o===player||o.pet!==undefined)shadow(p,o===player?1.28:1.58,.42)
    }
    if(waypoint)ring(project(waypoint.x,waypoint.z),.36+.042*sin(clock*7),'#fff9cb');
    const active=hover||intent;
    if(active&&!active.till&&active.plot===undefined)ring(project(active.x,active.z),.8,'#fff4a7');
    for(const {o,p} of queue){
      const s=p.scale;
      if(o.node!==undefined){
        const under=p.d>actorPoint.d&&abs(p.x-actorPoint.x)<o.w*s*.37&&p.y-actorPoint.y<o.w*s;
        c.globalAlpha=under?.49:1;
        resource(o,p);c.globalAlpha=1;continue
      }
      if(o.plot!==undefined){
        const plant=state.plots[o.plot],k=life.age(plant),stage=k<0?0:k<.38?1:k<1?2:3;
        sprite(art[seeds[plant.id].id],p,[1.27,1.45,1.76,1.94][stage],1.01,false,4,1,stage);
        if(k>=1)glints(p,1.32,o.plot);
        continue
      }
      if(o===player||o.pet!==undefined){
        actor(o,p,o===player);
        if(o.pet!==undefined&&life.ripe(state.pets[o.pet]))glints(p,1.68,o.pet);
        continue
      }
      const cols=o.img==='wood'?5:1;
      const width=o.w*s,height=width*art[o.img].height*cols/art[o.img].width;
      const overlaps=pt=>p.d>pt.d&&p.y-height*.94<pt.y&&abs(p.x-pt.x)<width*.46+.38*pt.scale;
      const covered=overlaps(actorPoint)||(active&&active!==o&&overlaps(project(active.x,active.z))&&
        (active.node!==undefined||active.plot!==undefined||active.pet!==undefined));
      o.opacity=covered?.31:1;c.globalAlpha=o.opacity;
      sprite(art[o.img],p,o.w,o.prop?.962:.945,o.flip,cols,1,o.frame||0);
      c.globalAlpha=1
    }
    drawMagic();
    for(let i=particles.length-1;i>=0;i--){
      const b=particles[i],q=(clock-b.at)/.85;
      if(q>1){particles.splice(i,1);continue}
      const p=project(b.x+sin(b.a)*b.r,b.z+cos(b.a)*b.r,(b.water?1-q:q)*1.75+.24);
      c.globalAlpha=sin(q*PI);ellipse(p.x,p.y,2,5,b.water?'#dcffff':'#fff6a6',.24)
    }
    c.globalAlpha=1;
    if(!reduced.matches)for(let i=0;i<29;i++){
      const t=(clock*.093+i*.338)%1;
      const a=project(((i*8.31)%40)-20+3.7*t+.74*cos(9*t+i),((i*4.38)%26)-13,5*(1-t));
      const r=.092*v.pixels;
      c.globalAlpha=.81*sin(PI*t);
      ellipse(a.x,a.y,r,r*(.4+.19*sin(i+clock*4)),i%3?'#f8a99b':'#fff3cf',clock*1.55+i);
    }
    c.globalAlpha=1;
    const target=pointer&&hover?hover:focus;
    cv.style.cursor=hover?'pointer':'default';
    const prompt=$('prompt');
    prompt.hidden=!target;
    if(target){
      const pt=project(target.x,target.z),height=target.plot!==undefined?1.57:target.pet!==undefined?2.21:target.node!==undefined?target.w+.1:target.img?target.w*art[target.img].height/art[target.img].width+.26:1.14;
      const s=target.till?(target.allowed?'沃土诀 · 开垦灵田':'无法开垦'):(target.name?target.name+' · ':'')+life.action(target);
      set('prompt',s);prompt.style.left=clamp(pt.x,prompt.offsetWidth/2+7,w-prompt.offsetWidth/2-7)+'px';
      prompt.style.top=clamp(pt.y-height*pt.scale,46,h-85)+'px'
    }
    $('action').hidden=!focus;
    if(focus)set('action',(w>850?'空格 · ':'')+life.action(focus));
    hud();
  }
  function glints(p,h,index){
    for(let k=0;k<2;k++){
      const t=clock*2.6+index+k*3.1,x=p.x+(.49-k)*p.scale,y=p.y-p.scale*(h+.11*sin(t)),a=2+.045*p.scale*(.5+.5*cos(t));
      c.fillStyle='#fffbd5';c.strokeStyle='#b88c2e';c.lineWidth=.72;c.beginPath();
      for(let i=0;i<8;i++){const r=i%2?a*.39:a*1.45;c.lineTo(x+cos(i*PI/4)*r,y+sin(i*PI/4)*r)}
      c.closePath();c.fill();c.stroke()
    }
  }
  function set(id,msg){if($(id).textContent!==String(msg))$(id).textContent=msg}
  function hud(){
    set('grain',state.grain);set('money',state.money);
    set('date','第 '+year()+' 年 · '+['春','夏','秋','冬'][life.season()]);
    $('time').value=(state.time%life.yearLength)/life.yearLength;
    $('north').firstElementChild.style.transform='rotate('+camera.yaw+'rad)';
    set('tip',tool===3?'点草地开垦 · 再点沃土诀退出':tool>=4?'点击'+life.materials[tool-4].source+'施法采集':clock<hintUntil&&!focus?'点地行走 · 沃土诀开垦 · 点树木矿草采集':'')
  }
  function loop(now){
    const dt=last?min(.085,(now-last)/1000):0;last=now;
    if(!document.hidden&&!dialog.open){update(dt);paint()}
    requestAnimationFrame(loop)
  }
  if(displaced)notify(displaced+' 块原有灵田已移到附近空地，保留生长进度');
  paint();$('load').hidden=true;cv.focus({preventScroll:true});requestAnimationFrame(loop)
})().catch(e=>{
  console.error(e);const panel=document.getElementById('load');panel.hidden=false;
  panel.querySelector('span').textContent='别院资源加载未完成';
  panel.querySelector('button').hidden=false
});
