// Dress the original painted poses. Each slot follows the equipped item independently.
window.DongfuAttire=(()=>{
  const base=new URL('../regions/spirits/',document.currentScript.dataset.moduleUrl||document.currentScript.src);
  const art=new Map(),frames=new Map();
  let blade,cloak,weapon,armor,coatPixels,mount,shape;
  function sprite(key){
    if(!art.has(key)){
      const image=new Image();
      image.src=new URL(key+'.webp',base).href;
      art.set(key,image);
    }
    return art.get(key);
  }
  function wear(suit,coat,flight,style){
    mount=flight;shape=style;
    if(suit!==weapon){weapon=suit;blade=weapon?sprite('blade'+weapon):null;}
    if(coat!==armor){
      armor=coat;cloak=armor?sprite('coat'+armor):null;
      frames.clear();coatPixels=null;
    }
  }
  // Guard and point on each 224px equipment illustration.
  const grip=[[151,76,33,219],[151,71,32,221],[152,61,27,217],[147,66,27,216],[149,61,29,210]];
  function sword(c,x,y,tx,ty,full=true){
    if(!blade?.naturalWidth)return false;
    const [gx,gy,u,v]=grip[weapon-1],scale=Math.hypot(tx-x,ty-y)/Math.hypot(u-gx,v-gy);
    c.save();c.translate(x,y);c.rotate(Math.atan2(ty-y,tx-x));c.scale(scale,scale);
    // Keep the painted hand and hilt in combat, replacing the visible edge only.
    if(!full){c.beginPath();c.rect(-8,-41,221,82);c.clip();}
    c.rotate(-Math.atan2(v-gy,u-gx));c.drawImage(blade,-gx,-gy,224,224);c.restore();
    return true;
  }
  // Cut out the near sleeve and fingers in the idle pose, relative to the feet.
  // Both the hilt and this mask follow the small rise and fall of the hand.
  const underHand=new Path2D('M-160 -130H160V40H-160Z M4 -81H32V-60L29 -59L31 -51L28 -50L27 -45L15 -48V-56L12 -59L3 -62Z');
  function sideSword(c,h,breath){
    if(!mount&&!blade?.naturalWidth)return;
    c.save();c.imageSmoothingQuality='high';
    c.translate(0,h*.005*breath);c.scale(h/221,h/221);
    c.clip(underHand,'evenodd');
    c.translate(41,-57);
    if(mount){
      const w=129*(.67+.33*shape.length),thick=193*mount.height/mount.width*shape.depth;
      c.rotate(2.77);c.drawImage(mount,-w*.262,-thick*.5,w,thick);
    }else sword(c,0,0,-85,33);
    c.restore();
  }
  // Each entry bounds the visible fabric between collar and hem, excluding face and boots.
  const slashes=[
    [77,173,125,78],[39,168,151,84],[38,178,129,76],[49,157,119,99],
    [29,170,157,85],[29,170,142,88],[73,181,137,79],[110,187,108,74],
    [44,187,126,72],[59,188,135,68],[50,189,150,71],[79,180,139,78],
    [82,155,106,92],[99,187,122,69],[65,202,146,65],[74,187,143,65],
    [63,183,144,77],[66,158,141,95],[83,201,137,46],[110,199,126,43],
    [117,198,123,43],[154,204,110,48],[70,209,136,49],[86,169,119,80],
    [76,189,137,66],[86,169,124,77],[90,168,116,80],[98,163,108,83],
    [103,159,85,86],[105,156,81,88],[108,155,74,90],[108,155,74,90]
  ];
  function cloth(im,x,y,w,h,box,pose){
    if(!cloak?.naturalWidth)return [im,x,y];
    const key=im.src+'#'+x+'/'+y;
    if(frames.has(key))return frames.get(key);
    const layer=document.createElement('canvas');
    layer.width=w;layer.height=h;
    const ctx=layer.getContext('2d',{willReadFrequently:true});
    if(!coatPixels){
      ctx.drawImage(cloak,0,0,224,224);
      coatPixels=ctx.getImageData(0,0,224,224).data;
      ctx.clearRect(0,0,w,h);
    }
    ctx.drawImage(im,x,y,w,h,0,0,w,h);
    const [left,top,cw,ch]=box||slashes[pose]||[122,157,87,89];
    const panel=ctx.getImageData(left,top,cw,ch),p=panel.data;
    // Sample the actual illustrated trim, retaining the frame's ink outlines, folds and alpha.
    for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){
      const k=4*(j*cw+i),r=p[k],g=p[k+1],b=p[k+2];
      if(p[k+3]<50||r<108||g<97||r-b>88||g-b>52)continue;
      const v=j/ch,idx=4*(Math.floor(25+v*164)*224+Math.floor(55+i/cw*114));
      if(coatPixels[idx+3]<180)continue;
      const edge=Math.min(i,j,cw-i,ch-j);
      const tint=Math.min(1,(g-97)/31,.48+v*1.1,edge/6),shade=.42+.58*g/220;
      for(let channel=0;channel<3;channel++)
        p[k+channel]+=tint*(shade*coatPixels[idx+channel]-p[k+channel]);
    }
    ctx.putImageData(panel,left,top);
    if(frames.size>=64)frames.delete(frames.keys().next().value);
    const entry=[layer,0,0];
    frames.set(key,entry);
    return entry;
  }
  return {wear,sword,cloth,sideSword};
})();
