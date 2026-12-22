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
    Object.assign(arch.style,{position:'absolute',left:(x-w/2)*100/width+'%',top:(y-h+3)*100/height+'%',width:w*100/width+'%',height:h*100/height+'%'});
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


// Soft jade ink, paper-colored cloud bands, and a few muted gold motes.
const calmEstatePortals=matchMedia('(prefers-reduced-motion: reduce)');
window.drawEstatePortal=function(ctx,x,y,now,exit,near){
  const calm=calmEstatePortals.matches;
  const phase=calm?0:now/1000;
  const breath=calm?1:1+.035*Math.sin(phase*2);
  const tint=exit?'111,153,133':'156,165,120';
  const ink=exit?'#50796c':'#687b59';
  ctx.save();
  ctx.translate(x,y-39);

  ctx.save();
  ctx.translate(0,35);ctx.scale(1,.22);
  const shadow=ctx.createRadialGradient(0,0,2,0,0,37);
  shadow.addColorStop(0,'rgba('+tint+',.29)');
  shadow.addColorStop(1,'rgba('+tint+',0)');
  ctx.fillStyle=shadow;ctx.fillRect(-37,-37,74,74);
  ctx.strokeStyle='#c5ab72';ctx.globalAlpha=.49;ctx.lineWidth=1.4;
  ctx.beginPath();ctx.ellipse(0,0,27,18,0,.12,2.65);ctx.stroke();
  ctx.beginPath();ctx.ellipse(0,0,32,22,0,3.32,5.75);ctx.stroke();
  ctx.restore();

  ctx.scale(.87*breath,1.12*breath);
  const mist=ctx.createRadialGradient(0,0,2,0,0,38);
  mist.addColorStop(0,'rgba(247,236,203,.9)');
  mist.addColorStop(.47,'rgba('+tint+',.66)');
  mist.addColorStop(1,'rgba('+tint+',0)');
  ctx.globalAlpha=near?.77:.59;ctx.fillStyle=mist;ctx.fillRect(-38,-38,76,76);
  ctx.lineCap='round';ctx.lineJoin='round';

  for(let arm=0;arm<3;arm++){
    const rotation=phase*.78+arm*2*Math.PI/3;
    const points=Array.from({length:34},(_,i)=>{
      const t=i/33,angle=rotation+t*Math.PI*1.39;
      const radius=4+25*t+1.2*Math.sin(t*14+arm);
      const thickness=4.4*Math.pow(Math.sin(Math.PI*t),.82);
      return {angle,radius,thickness};
    });
    ctx.beginPath();
    for(const [index,pt] of [...points,...points.slice().reverse()].entries()){
      const radius=pt.radius+(index<points.length?pt.thickness:-pt.thickness);
      const px=Math.cos(pt.angle)*radius,py=Math.sin(pt.angle)*radius;
      if(index===0)ctx.moveTo(px,py);else ctx.lineTo(px,py);
    }
    ctx.closePath();
    ctx.globalAlpha=near?.8:.68;
    ctx.fillStyle=arm%2===0?'#eee8cc':'#b8cead';ctx.fill();
    ctx.globalAlpha=.51;ctx.strokeStyle=ink;ctx.lineWidth=.85;ctx.stroke();
  }

  ctx.fillStyle='#c6a66a';
  for(let i=0;i<(calm?4:9);i++){
    const travel=(i*.23+phase*.26)%1,angle=i*2.4+phase*.64,radius=36-19*travel;
    ctx.globalAlpha=Math.sin(travel*Math.PI)*(near?.74:.51);
    ctx.beginPath();ctx.arc(Math.cos(angle)*radius,Math.sin(angle)*radius,i%3===0?1.45:.9,0,2*Math.PI);ctx.fill();
  }
  ctx.restore();
};
