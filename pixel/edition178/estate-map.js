// Shared by the room selector, the live scene and its local map.
window.DongfuRoomTheme=function(type,index){
  const gardens=[
    ['青荷竹岚','#407963'],['晴岚青花','#376898'],['雪霁红梅','#617593'],['金桂丹霞','#a96c29']
  ];
  const pastures=[
    ['竹影松风','#507945'],['丹枫秋谷','#a24e39'],['烟紫藤萝','#805996'],['碧潭飞瀑','#297b7c']
  ];
  const farm=type==='farm',[name,accent]=(farm?gardens:pastures)[index];
  return {name,accent,layout:farm?DongfuGardenLayout:null,sceneryScale:farm ? .55 * 1.15 : .55,label:(index?'扩建房间 '+index:'主园')+' · '+name,
    background:'pixel/regions/gardens/'+type+(index+1)+'.webp'};
};
// Each interior map uses its playable artwork and world-space coordinates.
window.makeEstateMap = function(room, key, options) {
  const opener=room.querySelector('[data-map]');
  opener.textContent=key.toUpperCase()+' 地图';
  const dialog=document.createElement('dialog');
  dialog.id='estateMap';
  dialog.setAttribute('aria-labelledby','estateMapTitle');
  dialog.innerHTML='<header><h2 id="estateMapTitle"></h2></header><p data-summary></p><div class="estate-map-scene"><img alt=""><div class="estate-map-pins"></div></div>';
  document.body.append(dialog);
  dialog.querySelector('h2').textContent=options.title;
  const scene=dialog.querySelector('.estate-map-scene'),image=scene.querySelector('img');
  const [width,height]=options.size;
  scene.style.aspectRatio=width+'/'+height;image.src=options.background;
  if(options.theme.layout){
    scene.style.maxWidth='calc(68cqh * '+width+' / '+height+')';
    const backdrop=options.theme.layout.scenery(image);
    scene.prepend(backdrop);
  }
  if(options.gateArt){
    const {src,x,y,w,h}=options.gateArt,arch=new Image();
    arch.alt='';arch.src=src;
    Object.assign(arch.style,{position:'absolute',left:(x-w/2)*100/width+'%',top:(y-h)*100/height+'%',width:w*100/width+'%',height:h*100/height+'%'});
    scene.insertBefore(arch,scene.querySelector('.estate-map-pins'));
  }
  const layer=scene.querySelector('.estate-map-pins'),summary=dialog.querySelector('[data-summary]');
  function marker(label,x,y,kind){
    const pin=document.createElement('span');pin.className='estate-map-pin';pin.dataset.kind=kind;pin.title=label;
    pin.setAttribute('aria-label',label);layer.append(pin);
    move(pin,x,y);return pin;
  }
  function move(pin,x,y){pin.style.left=x/width*100+'%';pin.style.top=y/height*100+'%';}
  let mapArt=null;
  if(options.drawCell){
    const canvas=document.createElement('canvas');
    canvas.width=width;canvas.height=height;
    canvas.className='estate-map-plants';
    canvas.setAttribute('aria-hidden','true');
    scene.insertBefore(canvas,layer);
    mapArt=canvas.getContext('2d');
  }
  const cells=options.cells.map(({x,y})=>marker('',x,y,mapArt?'plant':'plot'));
  for(const portal of options.portals)marker(portal.label,portal.x,portal.y,'portal');
  const player=marker('当前位置',0,0,'player');
  function refresh(){
    summary.textContent=options.summary();
    const at=options.player();move(player,at.x,at.y);
    if(mapArt){mapArt.clearRect(0,0,width,height);options.drawBase?.(mapArt);}
    for(const [i,pin] of cells.entries()){
      const state=options.read(i);pin.hidden=!state;
      if(!state)continue;
      if(mapArt)options.drawCell(mapArt,i);
      pin.dataset.tone=state.tone;
      pin.title=state.name+' · '+state.status;pin.setAttribute('aria-label',pin.title);
    }
  }
  let timer;
  function open(){
    if(dialog.open)return;

      const base=CourtRegions.mini(room.querySelector('.interior-viewport img'));
      if(base?.tagName==='CANVAS'&&image.isConnected){
        Object.assign(base.style,{position:'absolute',inset:'0',width:'100%',height:'100%'});
        image.replaceWith(base);
      }
      options.onOpen();refresh();dialog.showModal();timer=setInterval(refresh,500);
  }
  function close(){
    clearInterval(timer);
    if(dialog.open)dialog.close();
  }
  opener.onclick=open;
  if(options.showReturn!==false){
    const back=document.createElement('button');
    back.type='button';back.textContent='返回园内';back.onclick=close;
    dialog.querySelector('header').append(back);
  }
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>=r.right||e.clientY<r.top||e.clientY>=r.bottom)close();
  });
  dialog.oncancel=e=>{e.preventDefault();close();};
  return {
    isOpen:()=>dialog.open,
    handle(e){
      if(e.ctrlKey||e.metaKey||e.altKey)return false;
      const k=e.key.toLowerCase();
      if(k===key||dialog.open&&k==='escape'){
        e.preventDefault();e.stopImmediatePropagation();
        if(!e.repeat){if(dialog.open)close();else open();}
        return true;
      }
      return dialog.open;
    },
    destroy(){close();dialog.remove();}
  };
};


// One loop spans a third of a turn. Every spoke meets the next one at
// the seam. Only the pixels inside this small, cached sprite animate.
const calmEstatePortals=matchMedia('(prefers-reduced-motion: reduce)');
window.drawEstatePortal=(()=>{
  const cache=new Map(),tau=Math.PI*2;
  function disc(frame,exit){
    const id=frame+(exit?32:0);
    if(cache.has(id))return cache.get(id);
    const tile=document.createElement('canvas');
    tile.width=tile.height=64;
    const c=tile.getContext('2d'),p=c.createImageData(64,64);
    const inks=(exit?
      '297075 24848a 16aba4 48d6bf 97f3cf e1ffe4 fffbe2':
      '3b5a89 3d7ba3 459abf 62c9e8 9cedf6 e3fcfa fff6cd')
      .split(' ').map(s=>parseInt(s,16));
    for(let y=0;y<64;y++)for(let x=0;x<64;x++){
      const u=x-31.5,v=y-31.5,r=Math.hypot(u,v),a=Math.atan2(v,u);
      const q=3*a-frame*tau/32+Math.sqrt(r)*2.16,edge=Math.sin(q);
      if(r>29+edge*2)continue;
      const spine=Math.cos(q),width=Math.max(.13,1-Math.abs(r-12)/15);
      let color=r>25?0:r>19?1:r>10?2:3;
      if(spine>.25&&r<26)color++;
      if(spine>1-width*.66&&r<25+edge*2)color=4;
      if(spine>1-width*.27&&r<22)color=edge<0?6:5;
      if(spine<-.72&&r>7)color=Math.max(0,color-1);
      if(r<5)color=5;
      if(r<3||Math.abs(u)<1&&r<8||Math.abs(v)<1&&r<7)color=6;
      const ink=inks[color],at=4*(y*64+x);
      p.data[at]=ink>>16;p.data[at+1]=(ink>>8)&255;p.data[at+2]=ink&255;
      p.data[at+3]=r>28?38:r>25?75:color<2?165:color<4?213:248;
    }
    c.putImageData(p,0,0);cache.set(id,tile);return tile;
  }
  return function portal(c,x,y,now,exit,near,place='passage'){
    const tick=calmEstatePortals.matches?0:Math.floor((now||0)*.016);
    const farm=place==='plant',room=place!=='passage';
    const size=farm?88:room?62:44,unit=room?1:.5;
    const cy=y-(farm?72:room?39:29);
    c.save();c.imageSmoothingEnabled=false;
    c.translate(x,cy);
    c.globalAlpha*=near?1:.9;
    c.drawImage(disc(tick%32,exit),-size/2,-size/2,size,size);
    // The highlight follows the current without stretching the circular aperture.
    for(let j=0;j<5;j++){
      const t=tick*tau/96+tau*j/5,d=size*(j%2?.47:.54);
      const px=Math.round(Math.cos(t)*d/unit)*unit,py=Math.round(Math.sin(t)*d/unit)*unit;
      const m=(j===0||j===3?3:1)*unit;
      c.fillStyle='#ffdc82';c.fillRect(px-unit,py-m,2*unit,m*2);
      c.fillRect(px-m,py-unit,m*2,2*unit);
      c.fillStyle='#fffbd6';c.fillRect(px-unit,py-unit,2*unit,2*unit);
    }
    const foot=y-cy;
    c.fillStyle=exit?'#6bdac4':'#92e5ed';
    c.fillRect(-size*.25,foot-3*unit,size*.5,2*unit);
    c.fillStyle='#fff0ad';c.fillRect(-size*.125,foot-4*unit,size*.25,unit);
    c.restore();
  };
})();
