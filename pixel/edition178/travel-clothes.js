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
  function sword(c,x,y,tx,ty,full=true,source=blade,tier=weapon){
    if(!source?.naturalWidth)return false;
    const [gx,gy,u,v]=grip[tier-1],scale=Math.hypot(tx-x,ty-y)/Math.hypot(u-gx,v-gy);
    c.save();c.translate(x,y);c.rotate(Math.atan2(ty-y,tx-x));c.scale(scale,scale);
    // Keep the painted hand and hilt in combat, replacing the visible edge only.
    if(!full){c.beginPath();c.rect(-8,-41,221,82);c.clip();}
    c.rotate(-Math.atan2(v-gy,u-gx));c.drawImage(source,-gx,-gy,224,224);c.restore();
    return true;
  }
  // Cut out the near sleeve and fingers in the idle pose, relative to the feet.
  // Both the hilt and this mask follow the small rise and fall of the hand.
  const underHand=new Path2D('M-160 -130H160V40H-160Z M4 -81H32V-60L29 -59L31 -51L28 -50L27 -45L15 -48V-56L12 -59L3 -62Z');
  function sideSword(c,h,breath,handRaised=false){
    if(weapon?!blade?.naturalWidth:!mount)return;
    c.save();c.imageSmoothingEnabled=false;
    c.translate(0,h*.005*breath);c.scale(h/221,h/221);
    if(!handRaised)c.clip(underHand,'evenodd');
    c.translate(41,-57);
    if(!weapon&&mount){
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
    const key=(im.src||im.dataset.atlas)+'#'+x+'/'+y;
    if(frames.has(key))return frames.get(key);
    const layer=document.createElement('canvas');
    layer.width=w;layer.height=h;
    const ctx=layer.getContext('2d',{willReadFrequently:true});
    if(!coatPixels){
      ctx.imageSmoothingEnabled=false;ctx.drawImage(cloak,0,0,224,224);
      coatPixels=ctx.getImageData(0,0,224,224).data;
      ctx.clearRect(0,0,w,h);
    }
    ctx.drawImage(im,x,y,w,h,0,0,w,h);
    const [left,top,cw,ch,hand,tilt]=box||slashes[pose]||[122,157,87,89];
    tintCloth(ctx,coatPixels,left,top,cw,ch,hand,tilt);
    if(frames.size>=64)frames.delete(frames.keys().next().value);
    const entry=[layer,0,0];
    frames.set(key,entry);
    return entry;
  }
  function tintCloth(ctx,coatPixels,left,top,cw,ch,hand,tilt=0){
    const panel=ctx.getImageData(left,top,cw,ch),p=panel.data;
    // Sample the actual illustrated trim, retaining the frame's ink outlines, folds and alpha.
    for(let j=0;j<ch;j++)for(let i=0;i<cw;i++){
      const k=4*(j*cw+i),r=p[k],g=p[k+1],b=p[k+2];
      if(p[k+3]<50||r<108||g<97||r-b>88||g-b>52)continue;
      if(hand&&(left+i-hand[0])**2+(top+j-hand[1])**2<81)continue;
    // Skew around the embroidered hem as the coat lifts, without shifting the cel.
    const tx=Math.floor((left+i)/2.5)*2.5+1-left,ty=Math.floor((top+j)/2.5)*2.5+1-top;
    const u=(tx+(ty-.7*ch)*tilt)/cw,v=(ty-(tx-.42*cw)*tilt)/ch;
    if(u<0||u>=1||v<0||v>=1)continue;
    const idx=4*(Math.floor(25+v*164)*224+Math.floor(55+u*114));
      if(coatPixels[idx+3]<180)continue;
      const edge=Math.min(tx,ty,cw-tx,ch-ty);
      const tint=Math.round(Math.min(1,(g-97)/31,.48+v*1.1,edge/6)*4)/4,shade=Math.round((.42+.58*g/220)*8)/8;
      for(let channel=0;channel<3;channel++)
        p[k+channel]+=tint*(shade*coatPixels[idx+channel]-p[k+channel]);
    }
    ctx.putImageData(panel,left,top);
  }
  // The portrait uses the same dye samples, without altering the active walking rig.
  async function portrait(img,suit,coat,back=false){
    if(!img)return;
    const key=suit+'-'+coat;
    if(img.dataset.outfit===key)return;
    img.dataset.original??=img.src;img.dataset.outfit=key;
    img.src=img.dataset.original;
    if(!suit&&!coat)return;
    const base=new Image();base.src=img.dataset.original;
    const layers=[base,suit&&sprite('blade'+suit),coat&&sprite('coat'+coat)];
    try{
      await Promise.all(layers.filter(Boolean).map(im=>im.decode()));
      if(img.dataset.outfit!==key)return;
      const paper=document.createElement('canvas');paper.width=386;paper.height=590;
      const c=paper.getContext('2d');
      c.scale(2,2);c.imageSmoothingEnabled=false;c.drawImage(base,0,0);
      if(coat){
        const layer=document.createElement('canvas');layer.width=224;layer.height=295;
        const pen=layer.getContext('2d',{willReadFrequently:true});
        pen.imageSmoothingEnabled=false;pen.drawImage(layers[2],0,0,224,224);
        const pixels=pen.getImageData(0,0,224,224).data;
        pen.clearRect(0,0,224,295);pen.drawImage(base,0,0);
        tintCloth(pen,pixels,21,127,152,119);
        c.save();c.clip(new Path2D(back?'M26 181L48 123Q80 153 114 125L136 178L110 185L127 230Q78 258 34 229L49 184Z':'M15 227 L53 132 L79 128 L97 153 L122 128 L150 133 L181 220 L145 244 L121 166 L84 166 L70 247 Z'));
        c.drawImage(layer,0,0);c.restore();
      }
      if(suit){
        c.save();
        if(!back)c.clip(new Path2D('M0 0H193V295H0Z M135 203L166 203L167 217L158 221L158 228L151 237L147 238L142 235L141 229L136 228Z'),'evenodd');
        sword(c,back?127:154,back?213:238,back?161:179,back?280:287,true,layers[1],suit);
        c.restore();
      }
      img.src=paper.toDataURL();
    }catch{if(img.dataset.outfit===key)delete img.dataset.outfit;}
  }
  return {wear,sword,cloth,sideSword,portrait};
})();
