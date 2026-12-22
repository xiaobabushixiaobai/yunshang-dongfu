// Both gardens share a wider scenery camera; actors retain their outdoor screen size.
window.DongfuInteriorView=function(canvas,background,paper,outdoorScale,heroHeight,theme,drawAir,gameViewport){
  const sceneryScale=theme.sceneryScale,actorScale=1/sceneryScale;
  const worldW=canvas.width,worldH=canvas.height;
  const viewport=document.createElement('div'),image=new Image();
  viewport.className='interior-viewport';
  viewport.style.aspectRatio=worldW+'/'+worldH;viewport.style.backgroundColor=paper;
  image.alt='';image.draggable=false;image.src=background;
  const picture=theme.layout?theme.layout.scenery(image):image;
  canvas.replaceWith(viewport);picture.style.display="none";viewport.append(picture,canvas);
  canvas.style.imageRendering='pixelated';
  const ctx=canvas.getContext('2d');
  let width=0,height=0,density=0,scale=0,camX=0,camY=0,offsetX=0,offsetY=0,snap=true;
  const pixelDensity=()=>Math.min(3,gameViewport.scale*(window.devicePixelRatio||1));
  function resize(){
    const box=gameViewport.rect(viewport);
    if(!box.width||!box.height)return;
    const nextDensity=pixelDensity();
    if(width===box.width&&height===box.height&&density===nextDensity)return;
    width=box.width;height=box.height;density=nextDensity;
    canvas.width=Math.max(1,Math.round(width*density));
    canvas.height=Math.max(1,Math.round(height*density));
    snap=true;
  }
  const observer=new ResizeObserver(resize);observer.observe(viewport);resize();
  const clamp=(p,max)=>Math.max(0,Math.min(p,max));
  function frame(x,feet,dt,decks){
    if(!width||!height)return;
    if(density!==pixelDensity())resize();
    const next=outdoorScale()*sceneryScale;
    if(scale!==next){
      scale=next;picture.style.width=(worldW*scale)+'px';picture.style.height=(worldH*scale)+'px';snap=true;
    }
    const targetX=clamp(x-width/(2*scale),worldW-width/scale);
    const targetY=clamp(feet-heroHeight*actorScale/2-height/(2*scale),worldH-height/scale);
    const follow=snap?1:1-Math.exp(-8*dt);
    camX+=(targetX-camX)*follow;camY+=(targetY-camY)*follow;
    const rx=canvas.width/width,ry=canvas.height/height;
    const px=Math.round(camX*scale*rx)/rx,py=Math.round(camY*scale*ry)/ry;
    if(snap||px!==offsetX||py!==offsetY){
      offsetX=px;offsetY=py;picture.style.transform='translate3d('+(-px)+'px,'+(-py)+'px,0)';
    }
    snap=false;
    ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.setTransform(rx*scale,0,0,ry*scale,-rx*px,-ry*py);
    CourtRegions.backdrop(ctx,image,decks,!!theme.layout);drawAir(ctx,{x:px/scale,y:py/scale},width/scale,height/scale);
  }
  function screenPoint(e){
    const box=canvas.getBoundingClientRect();
    return {u:(e.clientX-box.left)/box.width,v:(e.clientY-box.top)/box.height};
  }
  function worldPoint(point){
    return {x:(point.u*width+offsetX)/scale,y:(point.v*height+offsetY)/scale};
  }
  function visible(x,y,w,h){
    return x*scale<offsetX+width&&(x+w)*scale>offsetX&&y*scale<offsetY+height&&(y+h)*scale>offsetY;
  }
  return {image,frame,screenPoint,worldPoint,visible,actorScale,heroHeight:heroHeight*actorScale,close:()=>observer.disconnect()};
};
