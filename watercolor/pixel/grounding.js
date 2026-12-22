(() => {
  'use strict';
  // Cross sections sampled on the walkable paper, in the original island graphic's
  // coordinates. The garden and woodland paths follow the stone lip around the water.
  const samplesX = [0, .03, .07, .13, .2, .32, .45, .58, .7, .84, .91, .97, 1];
  const profiles = {
    stone:  {height:150, ys:[24,22,21,21,23,21,24,25,22,20,18,19,24]},
    forest: {height:159, ys:[47,44,40,39,43,46,44,47,63,67,64,49,48]},
    lotus:  {height:167, ys:[65,68,82,84,73,72,73,73,74,72,66,61,64]},
    meadow: {height:124, ys:[32,31,28,25,27,29,31,30,30,26,27,29,32]}
  };
  const decks = {
    gate:[275,108,'stone'], home:[251,108,'stone'], terrace:[254,108,'stone'],
    forge:[279,108,'stone'], alchemy:[285,108,'stone'], farm:[274,131,'stone'],
    woodland:[265,127,'forest'], garden:[252,126,'lotus'], grass:[235,91,'meadow']
  };
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  function islandDeck(name, b, x, py) {
    const [baseline, ht, type] = decks[name];
    const anchor = b.y + b.h * baseline / 429;
    const nx = (x-b.x)/b.w;
    const u = ((b.flip?1-nx:nx)*768-13)/742;
    if (u < 0 || u > 1) return null;
    const profile=profiles[type];
    let i=1;
    while(i<samplesX.length-1 && u>samplesX[i]) i++;
    const t=(u-samplesX[i-1])/(samplesX[i]-samplesX[i-1]);
    const y=(1-t)*profile.ys[i-1]+t*profile.ys[i];
    const floorY=b.y+b.h/429*(baseline-ht*.13+ht*y/profile.height);
    const tolerance=clamp(b.h*.085,15,48);
    // Older collision platforms used the anchor, while edited platforms can sit on the painted path.
    return Math.min(Math.abs(py-anchor),Math.abs(py-floorY))<=tolerance ? floorY : null;
  }

  // Alpha is read once per decoded image/cell. Cross-origin images that disallow
  // canvas reads retain the user's collision line and original sprite alignment.
  const captures = new WeakMap();
  function coverage(img,sx,sy,sw,sh) {
    if(!img?.complete || !img.naturalWidth) return null;
    let cells=captures.get(img);
    if(!cells){cells=new Map();captures.set(img,cells);}
    const key=[sx,sy,sw,sh].join(':');
    if(cells.has(key)) return cells.get(key);
    const ratio=Math.min(1,512/Math.max(sw,sh));
    const w=Math.max(1,Math.round(sw*ratio)), h=Math.max(1,Math.round(sh*ratio));
    const cv=document.createElement('canvas');cv.width=w;cv.height=h;
    const ctx=cv.getContext('2d',{willReadFrequently:true});
    let result=null;
    try {
      ctx.drawImage(img,sx,sy,sw,sh,0,0,w,h);
      const data=ctx.getImageData(0,0,w,h).data;
      const alpha=new Uint8Array(w*h);let peak=0;
      for(let i=0;i<alpha.length;i++){const a=data[i*4+3];alpha[i]=a;peak=Math.max(a,peak);}
      result={w,h,alpha,threshold:Math.min(155,Math.max(1,Math.ceil(peak*.72)))};
    } catch {}
    cells.set(key,result);return result;
  }
  const fallbackFoot={x:.5,y:1};
  function frame(sprite,index) {
    const sx=sprite.x+(index%sprite.frames)*sprite.w;
    const m=coverage(sprite.image,sx,sprite.y,sprite.w,sprite.h);
    if(!m || m.foot) return m?.foot || fallbackFoot;
    const {w,h,alpha,threshold}=m;
    // A row must contain a small connected patch. This discards detached dust
    // and translucent shadows while allowing a one-pixel stem on small sprites.
    const required=Math.max(1,Math.min(4,Math.round(w*.009)));
    for(let j=h-1;j>=0;j--){
      let run=0,weight=0,sumX=0;
      for(let i=0;i<=w;i++){
        if(i<w && alpha[j*w+i]>=threshold){run++;continue;}
        if(run>=required){weight+=run;sumX+=run*(i-run/2);}
        run=0;
      }
      if(weight){m.foot={x:sumX/weight/w,y:(j+1)/h};return m.foot;}
    }
    m.foot=fallbackFoot;return m.foot;
  }
  function authoredDeck(b,x,y,imgFor,src) {
    if (y<b.y-12 || y>b.y+b.h+2) return null;
    const img=imgFor(b.key,src);
    // Do not lay extra scenery across a custom picture before it is readable.
    if(!img?.complete || !img.naturalWidth) return y;
    const m=coverage(img,0,0,img.naturalWidth,img.naturalHeight);
    if(!m) return y;
    const nx=(x-b.x)/b.w;
    const col=clamp(Math.floor((b.flip?1-nx:nx)*m.w),0,m.w-1);
    const top=Math.max(0,Math.floor((y-b.y)*m.h/b.h));
    const depth=clamp(b.h*.09,12,24);
    const bottom=Math.min(m.h-1,Math.ceil((y+depth-b.y)*m.h/b.h));
    for(let row=top;row<=bottom;row++){
      if(m.alpha[row*m.w+col]>=m.threshold) return Math.max(y,b.y+(row+.5)*b.h/m.h);
    }
    return null;
  }
  function contact(platform,x,buildings,srcFor,imgFor){
    let best=null,score=Infinity;
    for(let i=buildings.length-1;i>=0;i--){
      const b=buildings[i];
      if(!(b.w>0 && b.h>0) || x<b.x || x>b.x+b.w || b.alpha<=0) continue;
      const src=srcFor(b.key);
      if(!src) continue;
      const name=src.startsWith('paper111/') && src.slice(9,-5);
      const sy=name && decks[name] ? islandDeck(name,b,x,platform.y)
        : authoredDeck(b,x,platform.y,imgFor,src);
      if(sy==null) continue;
      const rank=Math.abs(sy-platform.y) - (b.link===platform.id?1000:0);
      if(rank<score){best=sy;score=rank;}
    }
    return best;
  }
  // Sample a short band around the collision line, excluding thin foliage.
  // Looking on both sides lets the contact settle on the visible upper lip.
  function surface(b,x,nominal,img,above=11,below=20) {
    if (!img?.complete || !img.naturalWidth || x<b.x || x>=b.x+b.w) return null;
    const m=coverage(img,0,0,img.naturalWidth,img.naturalHeight);
    if (!m) return null;
    const relative=(x-b.x)/b.w;
    const col=clamp(Math.floor((b.flip ? 1-relative : relative)*m.w),0,m.w-1);
    const row=(nominal-b.y)*m.h/b.h;
    const step=m.h/b.h;
    const start=clamp(Math.floor(row-above*step),0,m.h-1);
    const end=clamp(Math.ceil(row+below*step),0,m.h-1);
    const run=Math.max(2,Math.round(4*step));
    for(let y=start;y+run<=end;y++){
      let dense=0;
      for(let dy=0;dy<run;dy++){
        if(m.alpha[(y+dy)*m.w+col]>=m.threshold)dense++;
      }
      if(dense===run)return b.y+(y+.5)/step;
    }
    return null;
  }
  function floor(p,x,buildings,srcFor,imgFor){
    return contact(p,x,buildings,srcFor,imgFor) ?? p.y;
  }

  let ledge;
  function drawMissing(ctx,platforms,nodes,buildings,srcFor,imgFor,rectFor,visible,texture,surfaceFor){
    // Add actual terrain only where a live terrestrial harvest node has no
    // underlying visible stock/authored island. The stone top is fixed at p.y.
    const at=(p,x)=>surfaceFor ? surfaceFor(p,x) : contact(p,x,buildings,srcFor,imgFor);
    const ranges = new Map();
    for(const n of nodes) {
      if(n.type==='sky' || n.state==='cooldown' || n.state==='gone')continue;
      const p=platforms.find(p=>p.id===n.pid);
      if(!p || !visible(p.x,p.y-25,p.w,p.h+35))continue;
      const r=rectFor(n);
      if(!r)continue;
      const cx=r.x+r.w/2;
      if(n.type!=='land' && at(p,cx)!=null)continue;
      const half=n.type==='wood'?30:22;
      // Fixed terrain along a walking beast's patrol, never a stone following its feet.
      const patrolInset=Math.min(p.w/2,12+r.w/2);
      const start=n.type==='land'?p.x+patrolInset-2:Math.max(p.x,cx-half);
      const end=n.type==='land'?p.x+p.w-patrolInset+2:Math.min(p.x+p.w,cx+half);
      if(!ranges.has(p))ranges.set(p,[]);
      ranges.get(p).push([start,end]);
    }
    if(!ranges.size)return;
    if(!texture && !ledge){ledge=new Image();ledge.src='pixel/editor-ledge.webp';}
    const art=texture || ledge;
    for(const [p,raw] of ranges){
      raw.sort((a,b)=>a[0]-b[0]);
      const intervals=[];
      for(const pair of raw){
        const prev=intervals[intervals.length-1];
        if(prev && pair[0]<=prev[1])prev[1]=Math.max(pair[1],prev[1]);
        else intervals.push(pair);
      }
      const depth=clamp(p.h*.6,8,16);
      for(const [start,end] of intervals){
        let open=null;
        for(let x=start;x<end;){
          const next=Math.min(end,x+8),sample=(x+next)/2;
          if(at(p,sample)==null){
            if(open==null)open=x;
          }else if(open!=null){paint(open,x);open=null;}
          x=next;
        }
        if(open!=null)paint(open,end);
      }
      function paint(left,right) {
        if(right-left<1)return;
        ctx.save();
        if(!texture || !art.complete || !art.naturalWidth) {
          ctx.fillStyle=texture?'#6d754b':'#a98750';ctx.fillRect(left,p.y,right-left,depth);
        }
        if(art.complete && art.naturalWidth){
          for(let px=left;px<right;px+=100){
            const w=Math.min(100,right-px);
            ctx.drawImage(art,0,0,art.naturalWidth*w/100,art.naturalHeight,px,p.y,w,depth);
          }
        }
        ctx.restore();
      }
    }
  }
  window.PaperGround=Object.freeze({frame,floor,surface,drawMissing});
})();
