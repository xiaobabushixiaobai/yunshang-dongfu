// Only pre-cut grass moves. Until the atlas is ready the original map stays intact.
window.DongfuReedWind=(()=>{
  'use strict';
  const {maps,scale,pad}=DongfuReedAtlas;
  const base=document.currentScript.dataset.moduleUrl||document.currentScript.src;
  const cache=new WeakMap();

  function draw(c,sheet,view,ms){
    const map=maps[sheet.name];if(!map)return;
    let layer=cache.get(sheet);
    if(!layer){
      const image=new Image();
      image.decoding='async';
      image.src=new URL(map.file,base).href;
      layer={image,start:null};
      cache.set(sheet,layer);
    }
    const {image}=layer;
    if(!image.complete||!image.naturalWidth)return;
    layer.start??=ms;
    const t=ms*.001,fade=Math.max(0,Math.min(1,(ms-layer.start)/550));
    c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='medium';
    for(const [x,y,right,root,u,v,lean] of map.entries){
      if(right+10<view.x||x-10>view.x+view.w||root<view.y||y-5>view.y+view.h)continue;
      const w=right-x,h=root-y,sw=w*scale,sh=h*scale;
      const phase=t*1.72-(x+w*.5)*.012+root*.021;
      const gust=.68+.32*Math.sin(t*.81-x*.005);
      const bend=(.098*Math.sin(phase)+.024*Math.sin(phase*2.26+y))*gust*fade;

      // The upper sprite fills the exposed stems. Pivot only the lower one at the roots.
      c.drawImage(image,u,v,sw,sh,x,y,w,h);
      c.save();c.translate(x,root);
      c.transform(1,0,-bend,1-lean*.46*bend-.5*bend*bend,0,0);
      c.drawImage(image,u,v+sh+pad,sw,sh,0,-h,w,h);c.restore();
    }
    c.restore();
  }
  return {draw};
})();
