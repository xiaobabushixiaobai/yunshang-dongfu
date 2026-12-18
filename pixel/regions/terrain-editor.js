(() => {
  const key='dongfu-walkable-terrain-v2';
  const ids=['world','sect','wild2','wild1','wild3','wild4','wild5','wildMoon','wildNight','wildSnow','wildLava'];
  const types=['walks','stairs'];
  const bounds=id=>DongfuFootpaths.defaults(id)?.bounds || {w:1920,h:1080};
  function validate(value,id){
    const {w,h}=bounds(id);
    if(!value || !types.every(type=>Array.isArray(value[type])&&value[type].length<=400&&
      value[type].every(line=>Array.isArray(line)&&line.length>=2&&line.length<=200&&
        line.every(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)&&
          p[0]>=0&&p[0]<=w&&p[1]>=0&&p[1]<=h))))throw Error('地形路线或坐标无效');
    return {walks:value.walks,stairs:value.stairs};
  }
  function read(){
    try{return JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{return {};}
  }
  function restoreWildFloors(saved){
    for(const id of ['wild1','wild2']){
      const lines=saved[id];
      if(!saved.combatFloorsVersion&&lines?.walks?.length===0&&lines?.stairs?.length===0)delete saved[id];
      if(lines&&saved.wildIllustrationVersion!==2){
        const old=DongfuPreviousWildIllustration[id];
        if(JSON.stringify(lines.walks)===JSON.stringify(old.walks)&&JSON.stringify(lines.stairs)===JSON.stringify(old.stairs))delete saved[id];
      }
    }
    if(saved.wild2 && !(saved.bambooGroveVersion>=3))saved.wild2=upgradeBambooPaths(saved.wild2);
    return saved;
  }
  const storedRoutes=restoreWildFloors(read());
  if(storedRoutes.world&&storedRoutes.homeLayoutVersion!==DongfuHomeTerrain.version)storedRoutes.world=DongfuHomeTerrain.upgradeRoutes(storedRoutes.world,storedRoutes.homeLayoutVersion>=9?DongfuHomeTerrain.previousFor(storedRoutes.homeLayoutVersion):null);
  if(storedRoutes.sect&&storedRoutes.sectIslandVersion!==DongfuSectIsland.version)storedRoutes.sect=DongfuSectIsland.upgradeRoutes(storedRoutes.sect,storedRoutes.sectIslandVersion||0);
  for(const id of ids){
    const fallback=['world','sect','wild1','wild2','wildMoon','wildNight','wildSnow','wildLava'].includes(id)?DongfuFootpaths.defaults(id):{walks:[],stairs:[]};
    try{DongfuFootpaths.override(id,validate(storedRoutes[id]||fallback,id));}
    catch{DongfuFootpaths.override(id,validate(fallback,id));}
  }
  window.DongfuValidatePaths=rows=>Object.fromEntries(Object.entries(rows).filter(([k])=>ids.includes(k)).map(([k,v])=>[k,validate(v,k)]));
  window.openSceneTerrain=api=>{
    if(document.querySelector('#sceneTerrainTools'))return;
    const tools=document.createElement('section'),overlay=document.createElement('canvas');
    tools.id='sceneTerrainTools';overlay.id='sceneTerrainOverlay';
    tools.innerHTML=`<strong>地形编辑</strong><select aria-label="地图" data-map></select>
      <button data-a="select">选择 / 移动</button><button data-a="walks">画地面</button><button data-a="stairs">画石阶</button>
      <button data-a="finish">结束路线</button><button data-a="undo">撤销</button>
      <button data-a="remove">删除所选</button><button data-a="clear">清空本图</button>
      <button data-a="save">保存</button><button data-a="test">试走</button>
      <button data-a="export">导出</button><button data-a="import">导入</button>
      <button data-a="backup">恢复旧路线</button><button data-a="close">退出</button>
      <input hidden type="file" accept=".json,application/json"><output></output>`;
    document.body.append(overlay);document.querySelector('#paneTerrain').append(tools);document.body.classList.add('scene-terrain-edit');
    const ctx=overlay.getContext('2d'),picker=tools.querySelector('[data-map]'),file=tools.querySelector('input');
    const message=text=>{tools.querySelector('output').textContent=text;};
    const drafts=new Map();
    let id=api.region(),type=null,pending=[],selected=null,drag=null,history=[],frame,shownMode;
    let junctions=null,snapPreview=null;
    for(const map of DongfuRegions.playable)picker.add(new Option(api.title(map),map));
    picker.value=id;
    const draft=()=>{
      if(!drafts.has(id))drafts.set(id,structuredClone(DongfuFootpaths.geometry(id)));
      return drafts.get(id);
    };
    function refresh(){
      const {rect,camera}=api.view(),dpr=window.devicePixelRatio||1;
      Object.assign(overlay.style,{left:rect.left+'px',top:rect.top+'px',width:rect.width+'px',height:rect.height+'px'});
      const w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);
      if(overlay.width!==w||overlay.height!==h){overlay.width=w;overlay.height=h;}
      ctx.setTransform(w/camera.w,0,0,h/camera.h,-camera.x*w/camera.w,-camera.y*h/camera.h);
      ctx.clearRect(camera.x,camera.y,camera.w,camera.h);
      function trace(line,color,active){
        if(!line.length)return;
        ctx.beginPath();line.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));
        ctx.lineWidth=active?7:5;ctx.strokeStyle='#18342f';ctx.stroke();
        ctx.lineWidth=active?4:2.5;ctx.strokeStyle=color;ctx.stroke();
        if(active)for(const [x,y] of line){ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();}
      }
      for(const k of types)draft()[k].forEach((line,i)=>{
        if(selected?.k!==k||selected.i!==i)trace(line,k==='walks'?'#74ffcf':'#ffcf83',false);
      });
      if(selected)trace(draft()[selected.k][selected.i],'#fff39b',true);
      trace(pending,'#fff296',true);
      if(!junctions)junctions=DongfuPathNetwork.build(draft()).junctions;
      const unit=camera.w/rect.width;
      for(const {x,y} of junctions){
        ctx.beginPath();ctx.arc(x,y,4.5*unit,0,Math.PI*2);ctx.fillStyle='#ffefaf';ctx.fill();
        ctx.lineWidth=1.5*unit;ctx.strokeStyle='#603f29';ctx.stroke();
      }
      if(type&&snapPreview){
        ctx.beginPath();ctx.arc(...snapPreview,8*unit,0,Math.PI*2);
        ctx.lineWidth=2*unit;ctx.strokeStyle='#fffaaf';ctx.stroke();
      }
      if(type!==shownMode){
        shownMode=type;
        for(const mode of ['select',...types])tools.querySelector('[data-a="'+mode+'"]').setAttribute('aria-pressed',String(mode===(type||'select')));
      }
      frame=requestAnimationFrame(refresh);
    }
    function position(e,rounded=true){
      const {rect,camera:c}=api.view();
      const {w,h}=bounds(id);
      const clamp=(n,m)=>Math.max(0,Math.min(m,rounded?Math.round(n):n));
      return [clamp(c.x+(e.clientX-rect.left)*c.w/rect.width,w),
        clamp(c.y+(e.clientY-rect.top)*c.h/rect.height,h)];
    }
    function remember(){junctions=null;history.push({id,paths:structuredClone(draft())});}
    function insertJoints(line,points){
      for(let j=line.length-1;j>0;j--){
        const a=line[j-1],b=line[j],inside=[];
        for(const p of points){
          const q=DongfuPathNetwork.project(...p,a,b);
          if(q.t>1e-6&&q.t<1-1e-6&&Math.hypot(q.x-p[0],q.y-p[1])<1e-5)
            inside.push({p,t:q.t});
        }
        inside.sort((a,b)=>a.t-b.t);
        const unique=inside.filter((v,i)=>!i||Math.abs(v.t-inside[i-1].t)>1e-6);
        if(line.length+unique.length<=200)line.splice(j,0,...unique.map(v=>v.p.slice()));
      }
    }
    function finish(){
      if(!type||pending.length<2)throw Error('至少标出两个节点。');
      if(type==='walks'&&pending.some((p,i)=>i&&p[0]===pending[i-1][0]))throw Error('竖直路线请用石阶工具。');
      remember();
      for(const k of types)for(const line of draft()[k])insertJoints(line,pending);
      selected={k:type,i:draft()[type].length};draft()[type].push(pending);
      pending=[];type=null;snapPreview=null;message('路线已添加。到岔口按住目标方向选路。');
    }
    function hit([px,py]){
      const {rect,camera}=api.view(),sx=rect.width/camera.w,sy=rect.height/camera.h;
      let node=null,segment=null,nodeDistance=9,lineDistance=8;
      for(const k of types)draft()[k].forEach((line,i)=>line.forEach(([x,y],j)=>{
        const dx=(px-x)*sx,dy=(py-y)*sy,d=Math.hypot(dx,dy);
        if(d<=nodeDistance){nodeDistance=d;node={k,i,j,point:[x,y]};}
        if(!j)return;
        const ux=(line[j-1][0]-x)*sx,uy=(line[j-1][1]-y)*sy;
        const length=ux*ux+uy*uy;
        const t=length?Math.max(0,Math.min(1,(dx*ux+dy*uy)/length)):0;
        const gap=Math.hypot(dx-t*ux,dy-t*uy);
        if(gap<=lineDistance){lineDistance=gap;segment={k,i,point:[x+t*ux/sx,y+t*uy/sy]};}
      }));
      return node||segment;
    }
    overlay.oncontextmenu=e=>e.preventDefault();
    overlay.onpointerdown=e=>{
      if(e.button===2||e.button===1){
        drag={pan:true,x:e.clientX,y:e.clientY};overlay.setPointerCapture(e.pointerId);return;
      }
      if(e.button!==0)return;
      const point=position(e);
      if(type){
        const snapped=hit(position(e,false))?.point||point,last=pending.at(-1);
        if(!last||Math.hypot(last[0]-snapped[0],last[1]-snapped[1])>.01)pending.push(snapped);
        return;
      }
      selected=hit(position(e,false));
      if(selected){
        const {k,i,j}=selected;
        drag={...selected,start:point,original:structuredClone(draft()[k][i]),moved:false};
        if(j!=null){
          const origin=draft()[k][i][j];drag.shared=[];
          for(const kind of types)for(const line of draft()[kind])line.forEach(([x,y],idx)=>{
            if(Math.hypot(x-origin[0],y-origin[1])<1e-5)drag.shared.push({line,idx});
          });
        }
        overlay.setPointerCapture(e.pointerId);
        message('已选中'+(k==='walks'?'地面':'石阶')+'路线 '+(i+1)+(j==null?' · 拖动线段平移整条路线':' · 拖动节点调整形状'));
      }else message('点击地面线或石阶线选中路线。');
    };
    overlay.onpointermove=e=>{
      if(!drag){snapPreview=type?hit(position(e,false))?.point:null;return;}
      if(drag.pan){
        const {rect,camera}=api.view();
        api.pan((drag.x-e.clientX)*camera.w/rect.width,(drag.y-e.clientY)*camera.h/rect.height);
        drag.x=e.clientX;drag.y=e.clientY;
      }else{
        const [x,y]=position(e),{k,i,j,start,original}=drag;
        const {w,h}=bounds(id);
        let dx=x-start[0],dy=y-start[1];
        if(!dx&&!dy&&!drag.moved)return;
        if(!drag.moved){remember();drag.moved=true;}
        junctions=null;
        if(j!=null){
          const [ox,oy]=original[j];
          const dest=[Math.max(0,Math.min(w,ox+dx)),Math.max(0,Math.min(h,oy+dy))];
          for(const {line,idx} of drag.shared)line[idx]=dest.slice();
        }else{
          for(const [ox,oy] of original){
            dx=Math.max(-ox,Math.min(w-ox,dx));dy=Math.max(-oy,Math.min(h-oy,dy));
          }
          draft()[k][i]=original.map(([ox,oy])=>[ox+dx,oy+dy]);
        }
      }
    };
    overlay.onpointerup=overlay.onpointercancel=()=>{drag=null;};
    overlay.onpointerleave=()=>{snapPreview=null;};
    overlay.ondblclick=()=>{if(type)try{finish();}catch(e){message(e.message);}};
    picker.onchange=()=>{
      if(pending.length){picker.value=id;message('先结束当前路线或撤销节点。');return;}
      id=picker.value;type=null;selected=null;junctions=null;snapPreview=null;api.switchMap(id);
    };
    function save(){
      if(pending.length)finish();
      const next=restoreWildFloors(read());
      if(next.sect&&next.sectIslandVersion!==DongfuSectIsland.version)next.sect=DongfuSectIsland.upgradeRoutes(next.sect,next.sectIslandVersion||0);
      if(next.world&&next.homeLayoutVersion!==DongfuHomeTerrain.version)next.world=DongfuHomeTerrain.upgradeRoutes(next.world,next.homeLayoutVersion>=9?DongfuHomeTerrain.previousFor(next.homeLayoutVersion):null);
      next.homeLayoutVersion=DongfuHomeTerrain.version;next.sectIslandVersion=DongfuSectIsland.version;next.combatFloorsVersion=1;next.wildIllustrationVersion=2;next.bambooGroveVersion=3;
      for(const [map,paths] of drafts)next[map]=validate(paths,map);
      localStorage.setItem(key,JSON.stringify(next));
      for(const [map,paths] of Object.entries(next))if(ids.includes(map))DongfuFootpaths.override(map,validate(paths,map));
      message('地形已保存。');
    }
    function close(){
      cancelAnimationFrame(frame);overlay.remove();tools.remove();
      document.body.classList.remove('scene-terrain-edit');api.close();
    }
    function action(name){
      if(name==='select'){
        if(pending.length===1){message('先补上第二个节点，或撤销当前节点。');return;}
        if(pending.length)finish();
        type=null;message('点击线段选中，拖动线段平移整条路线，拖动节点调整形状。');return;
      }
      if(types.includes(name)){
        if(pending.length)finish();
        type=name;selected=null;message('点击已有节点或线段可吸附接出岔路。金色圆点表示可换路的交点。');return;
      }
      if(name==='finish')return finish();
      if(name==='save')return save();
      if(name==='close'){if(pending.length===1)pending=[];save();return close();}
      if(name==='undo'){
        if(pending.length){pending.pop();return;}
        const last=history.pop();if(last){drafts.set(last.id,last.paths);selected=null;junctions=null;}return;
      }
      if(name==='remove'){
        if(!selected)return;
        remember();draft()[selected.k].splice(selected.i,1);selected=null;return;
      }
      if(name==='clear'){remember();drafts.set(id,{walks:[],stairs:[]});selected=null;pending=[];return;}
      if(name==='backup'){
        remember();
        let old;
        try{old=JSON.parse(localStorage.getItem('dongfu-walkable-terrain-v1')||'{}')[id];}catch{}
        drafts.set(id,structuredClone(validate(old||DongfuFootpaths.defaults(id),id)));
        selected=null;pending=[];message('已载入备份，保存后生效。');return;
      }
      if(name==='test'){
        save();
        const start=(selected&&draft()[selected.k][selected.i]?.[selected.j??0])||draft().walks[0]?.[0];
        if(!start)throw Error('先添加一条地面路线。');
        close();api.test(id,start);return;
      }
      if(name==='import'){file.click();return;}
      if(name==='export'){
        const stored=restoreWildFloors(read());
        if(stored.sect)stored.sect=DongfuSectIsland.upgradeRoutes(stored.sect,stored.sectIslandVersion||0);
        const maps=window.DongfuValidatePaths({...stored,...Object.fromEntries(drafts)});
        const url=URL.createObjectURL(new Blob([JSON.stringify({format:'dongfu-terrain-1',sectIslandVersion:DongfuSectIsland.version,bambooGroveVersion:3,maps},null,2)],{type:'application/json'}));
        const a=document.createElement('a');a.href=url;a.download='云上洞府-可行走地形.json';a.click();
        setTimeout(()=>URL.revokeObjectURL(url),1000);
      }
    }
    tools.onclick=e=>{const a=e.target.dataset.a;if(a)try{action(a);}catch(err){message(err.message);}};
    file.onchange=async()=>{
      try{
        const data=JSON.parse(await file.files[0].text());
        if(data.format!=='dongfu-terrain-1'||!data.maps)throw Error('请选择地形编辑器的 JSON 文件。');
        const maps=Object.entries(data.maps).filter(([map])=>map!=='bambooTrail').map(([map,paths])=>{
          if(!ids.includes(map))throw Error('包含未知地图。');
          const checked=validate(paths,map);
          if(map==='sect')return [map,DongfuSectIsland.upgradeRoutes(checked,data.sectIslandVersion||0)];
          return [map,map==='wild2' && !(data.bambooGroveVersion>=3)?upgradeBambooPaths(checked):checked];
        });
        for(const [map,paths] of maps)drafts.set(map,paths);
        pending=[];selected=null;type=null;junctions=null;snapPreview=null;message('已载入，保存后生效。');
      }catch(err){message(err.message);}finally{file.value='';}
    };
    message('点击线段选中，拖动节点调整形状，右键拖动镜头。');refresh();
  };
})();
