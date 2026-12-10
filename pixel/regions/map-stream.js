// Collision stays in 1920 × 1080 world units. Each of the sixteen original

// paintings covers 480 × 270 world units at its own 1672 × 941 resolution.

window.DongfuMapStream = (() => {

  'use strict';

  const W=1920, H=1080, cols=4, rows=4, tileW=W/cols, tileH=H/rows;

  const pixelsW=1672, pixelsH=941;



  const base=new URL('./tiles/',document.currentScript.dataset.moduleUrl || document.currentScript.src);

  let active=null, staged=null;



  function key(region){

    return region==='world'?'courtyard-v6':region==='sect'?'sect-island':region;

  }

  const artRevision=id=>id==='sect'||id==='sect-island'?'sect7':id==='courtyard-v6'?'cloudsea8':
    id==='wild1'||id==='wild2'?'snow-bamboo1':'165';

  function thumbnail(region){

    const id=region==='world'?key(region):region;

    return 'pixel/regions/terrain-'+id+'.webp?v='+artRevision(id);

  }


  function sheet(name){return {name,tiles:new Map()};}

  function discard(t){

    t.cancelled=true;

    for(const im of t.inputs)im.removeAttribute('src');

    t.inputs.length=0;

    t.image=null;

  }

  function drop(s){

    if(!s)return;

    for(const t of s.tiles.values())discard(t);

    s.tiles.clear();

  }

  function activate(name){

    if(active?.name===name)return active;

    drop(active);

    if(staged?.name===name){active=staged;staged=null;}

    else active=sheet(name);

    return active;

  }

  // Keep only two parallel decodes when entering a region or changing seasons.

  let inFlight=0;

  const queue=[];

  function pump(){

    while(inFlight<2 && queue.length){

      // An arrival view or a tile that just entered the camera takes priority over lookahead.
      const urgent=queue.findIndex(job=>!job.t.cancelled&&!job.t.ahead);
      const {t,decode,finish}=queue.splice(Math.max(0,urgent),1)[0];

      if(t.cancelled){finish(false);continue;}

      inFlight++;

      decode().then(finish,()=>finish(false)).finally(()=>{inFlight--;pump();});

    }

  }

  async function source(t,name,file){

    const image=new Image();

    t.inputs.push(image);

    image.decoding='async';image.src=new URL(name+'/'+file+'.webp?v='+artRevision(name),base).href;

    await image.decode();

    const courtyard=name==='courtyard-v6'||name==='sect-island'||name==='wild1'||name==='wild2';
    if(image.naturalWidth!==(courtyard?1920:pixelsW) || image.naturalHeight!==(courtyard?1080:pixelsH))throw Error('Unexpected map panel size: '+name+'/'+file);

    return image;

  }


  function load(s,row,col,ahead=false){

    const id=row*cols+col;

    const old=s.tiles.get(id);

    if(old && (!old.failedAt || performance.now()-old.failedAt<3500)){
      old.ahead=ahead;
      return old;
    }

    const t={id,col,row,ahead,image:null,inputs:[],ready:false,cancelled:false,failedAt:0};

    s.tiles.set(id,t);

    t.wait=new Promise(finish=>{queue.push({t,finish,async decode(){

      try{

        const image=await source(t,s.name,t.row+'-'+t.col);

        if(t.cancelled)return false;

        t.image=image;t.ready=true;

        window.dispatchEvent(new Event('dongfu-scenery-ready'));

        return true;

      }catch{

        if(!t.cancelled)t.failedAt=performance.now();

        return false;

      }finally{t.inputs.length=0;}

    }});pump();});

    return t;

  }

  function visible(s,view){

    const left=Math.max(0,Math.floor(view.x/tileW)),top=Math.max(0,Math.floor(view.y/tileH));

    const right=Math.min(cols,Math.ceil((view.x+view.w)/tileW));

    const bottom=Math.min(rows,Math.ceil((view.y+view.h)/tileH));

    const batch=[];

    for(let row=top;row<bottom;row++)for(let col=left;col<right;col++)batch.push(load(s,row,col));

    // Start decoding half a tile before the camera reaches a seam. Keep only this
    // neighbourhood plus a short reverse margin, never wait on it to enter a map.
    const keep=new Set(batch.map(t=>t.id));
    const x0=Math.max(0,Math.floor(view.x/tileW-.5)),y0=Math.max(0,Math.floor(view.y/tileH-.5));
    const x1=Math.min(cols,Math.ceil((view.x+view.w)/tileW+.5)),y1=Math.min(rows,Math.ceil((view.y+view.h)/tileH+.5));
    for(let row=y0;row<y1;row++)for(let col=x0;col<x1;col++){
      if(keep.has(row*cols+col))continue;
      keep.add(load(s,row,col,true).id);
    }
    // The full map and the camera draw from the same sheet while that panel is open.
    const limit=view.keepAll?rows*cols:Math.max(9,keep.size);

    for(const [id,t] of s.tiles){

      if(s.tiles.size<=limit)break;

      if(!keep.has(id)){s.tiles.delete(id);discard(t);}

    }

    return batch;

  }

  async function prepare(name,view){

    let s=active?.name===name?active:staged?.name===name?staged:null;

    if(!s){

      drop(staged);s=staged=sheet(name);

    }

    const result=await Promise.all(visible(s,view).map(t=>t.wait));

    return result.every(Boolean);

  }

  function cancel(){drop(staged);staged=null;}

  function reset(){cancel();drop(active);active=null;}

  function draw(c,name,view,preview,windTime){

    const batch=visible(activate(name),view);

    const missing=batch.some(t=>!t.ready);

    c.save();
    c.imageSmoothingEnabled=true;
    c.imageSmoothingQuality='high';
    if(missing){

      if(preview?.complete && preview.naturalWidth)c.drawImage(preview,0,0,W,H);

      else {c.fillStyle='#829a9c';c.fillRect(view.x,view.y,view.w,view.h);}

    }

    const transform=c.getTransform();

    const snapX=x=>(Math.round(transform.a*x+transform.e)-transform.e)/transform.a;

    const snapY=y=>(Math.round(transform.d*y+transform.f)-transform.f)/transform.d;

    c.imageSmoothingQuality='medium';

    for(const t of batch){

      if(!t.ready)continue;

      const x=snapX(t.col*tileW),endX=snapX((t.col+1)*tileW);

      const y=snapY(t.row*tileH),endY=snapY((t.row+1)*tileH);

      c.drawImage(t.image,x,y,endX-x,endY-y);

    }

    c.restore();

    if(windTime!=null)DongfuReedWind.draw(c,active,view,windTime);
    return !missing;

  }

  return Object.freeze({key,thumb:thumbnail,terrainThumb:thumbnail,prepare,enter:activate,cancel,reset,draw});

})();

