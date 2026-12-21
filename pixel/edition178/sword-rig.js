// A small Canvas player for the Spine 4.2 features used by 云锋:
// one default skin, rigid region attachments, translate and rotate tracks.
// Sample in Y-up coordinates so the artwork and blade collision share the same joints.
window.DongfuSwordRig=(()=>{
  'use strict';
  const data=DongfuYunfeng,atlas=new Image(),rad=Math.PI/180;
  atlas.src=new URL('sword-parts.webp',document.currentScript.dataset.moduleUrl||document.currentScript.src).href;
  const index=new Map(data.bones.map((b,i)=>[b.name,i]));
  const bones=data.bones.map(b=>({...b,parent:index.get(b.parent)}));
  // Each clip uses its setup attachment for its whole duration.
  const slots=Object.fromEntries(Object.entries(data.animations).map(([id,anim])=>[id,
    data.slots.flatMap(({bone,name,attachment})=>{
      const timeline=anim.slots?.[name]?.attachment;
      const sprite=timeline?timeline[0].name:attachment;
      return sprite?[{bone:index.get(bone),part:data.skins[0].attachments[name][sprite],rect:data.rects[sprite]}]:[];
    })
  ]));
  function sample(keys,t,property){
    if(!keys||t<keys[0].time)return 0;
    let i=0;
    while(i+1<keys.length&&keys[i+1].time<=t)i++;
    const a=keys[i],b=keys[i+1];
    if(!b)return a[property];
    return a[property]+(b[property]-a[property])*(t-a.time)/(b.time-a.time);
  }
  const tracks=Object.fromEntries(Object.entries(data.animations).map(([id,a])=>
    [id,bones.map(b=>a.bones[b.name]||{})]));
  function pose(id,ms){
    const keys=tracks[id],t=ms/1000,joints=[];
    for(let i=0;i<bones.length;i++){
      const b=bones[i],parent=joints[b.parent],{translate,rotate}=keys[i];
      const x=(b.x||0)+sample(translate,t,'x'),y=(b.y||0)+sample(translate,t,'y');
      const rotation=(parent?.rotation||0)+sample(rotate,t,'value')*rad;
      joints.push({rotation,c:Math.cos(rotation),s:Math.sin(rotation),
        x:parent?parent.x+x*parent.c-y*parent.s:x,y:parent?parent.y+x*parent.s+y*parent.c:y});
    }
    return {id,joints,root:joints[0],guard:joints[index.get('guard')],tip:joints[index.get('tip')]};
  }
  function draw(c,p){
    if(!atlas.naturalWidth)return false;
    for(const {bone,part,rect} of slots[p.id]){
      const joint=p.joints[bone],{x,y,width,height}=part;
      c.save();c.translate(joint.x,-joint.y);c.imageSmoothingEnabled=false;c.rotate(-joint.rotation);
      c.drawImage(atlas,...rect,x-width/2,-y-height/2,width,height);
      c.restore();
    }
    return true;
  }
  function motion(c,id,ms,x,y,h,face){c.save();c.translate(x,y);c.scale(face*h/220,h/220);const ok=draw(c,pose(id,ms));c.restore();return ok;}
  return {pose,draw,motion};
})();
