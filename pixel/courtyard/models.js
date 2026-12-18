// Reuse the adventure's original painted cutouts and pose sheets.
window.QingheArt=async (life,objects,onprogress)=>{
  const files={hero:'edition176/front',back:'estate/room-hero-up',side:'hero-body',
    run:'edition178/sequences/run-cycle',cast:'edition178/sequences/standing-cast-30',
    tools:'casts/ritual-tools',wood:'wood',herb:'herb',ore:'ore'};
  for(const {img} of objects)if(img&&img!=='wood')files[img]='regions/estate-buildings/'+img;
  for(const {id} of life.seeds)files[id]=id;
  for(const {id} of life.kinds)for(let i=1;i<=3;i++)files[id+i]='edition177/spirits/motion/'+id+'-'+i;
  const art=Object.create(null),jobs=Object.entries(files),total=jobs.length;
  let done=0;
  // Bound the number of large transparent cutouts decoded at the same time.
  async function worker(){
    while(jobs.length){
      const [name,path]=jobs.shift(),im=new Image();
      im.src='pixel/'+path+'.webp';await im.decode();
      if(path.startsWith('regions/')&&im.width>1280){
        const surface=document.createElement('canvas');
        surface.width=1280;surface.height=Math.round(surface.width*im.height/im.width);
        const ctx=surface.getContext('2d');ctx.imageSmoothingQuality='high';
        ctx.drawImage(im,0,0,surface.width,surface.height);art[name]=surface
      }else art[name]=im;
      onprogress(++done,total)
    }
  }
  await Promise.all(Array.from({length:4},worker));
  return art
};
