(() => {
  'use strict';
  const size={"gate":[950,652],"farm":[1500,531],"terrace":[1250,546],"bagua":[488,550],"home-1":[580,471],"home-2":[616,349],"home-3":[694,388],"home-4":[1130,440],"alchemy-0":[546,337],"alchemy-1":[563,434],"alchemy-2":[561,402],"alchemy-3":[677,538],"forge-0":[542,354],"forge-1":[539,390],"forge-2":[559,492],"forge-3":[661,544],"builtin-palace":[771,423],"builtin-house":[633,372],"builtin-tower":[289,464],"builtin-bridge":[731,272],"farm-preview":[460,163],"farm-wheel":[474,480],"farm-axle":[300,261]};
  const defaultStage={home:'home-2',alchemy:'alchemy-1',forge:'forge-1'};
  const deck={gate:.65,farm:274/429,home:.597,alchemy:.663,forge:.644,terrace:.60};
  const maxima={home:'home-4',alchemy:'alchemy-3',forge:'forge-3'};
  const types=new Map();
  const add=(path,key,role,foundation)=>types.set(path,{key,role,foundation});
  for (const role of Object.keys(deck)) {
    const key=defaultStage[role]||role;
    for (const form of [role,role+'-uhd']) add(form,key,role,true);
  }
  for (const [role,initial,final] of [['home',1,4],['alchemy',0,3],['forge',0,3]]){
    for(let i=initial;i<=final;i++)add('estate/'+role+'-'+i,role+'-'+i,role,true);
  }
  add('estate/bagua','bagua','bagua',false);
  add('builtin-alchemy','alchemy-1','alchemy',false);
  add('builtin-forge','forge-1','forge',false);
  add('builtin-field','farm','farm',false);
  for(const name of ['palace','house','tower','bridge'])add('builtin-'+name,'builtin-'+name,'builtin-'+name,false);
  const origin=new URL('../../',document.currentScript.dataset.moduleUrl || document.currentScript.src);
  const results=new Map();
  function lookup(src) {
    if (typeof src!=='string' || src.length>600) return null;
    const saved=results.get(src);
    if (saved!==undefined) return saved;
    let rel=src;
    if(rel.includes('://')) {
      if(!rel.startsWith(origin.href))return null;
      rel=rel.slice(origin.href.length);
    }
    const match=/^(?:\.\/)?(?:pixel\/(?:preview\/)?|(?:paper111|ink|spring|wash)\/)([\w-]+(?:\/[\w-]+)?)\.webp(?:[?#].*)?$/.exec(rel);
    const spec=match&&types.get(match[1])||null;
    results.set(src,spec);
    return spec;
  }
  function source(src) {
    const spec=lookup(src);
    if(!spec)return null;
    const key=spec.key==='farm'?'farm-preview':spec.key;
    return 'pixel/xianlou/home/'+key+'.webp?v=161';
  }
  function plan(b,src,levels) {
    const spec=lookup(src);
    if(!spec)return null;
    const {key,role,foundation}=spec;
    if(DongfuHome.siteOf(b)===role){
      const picked=key.match(/^(home|alchemy|forge)-(\d)$/);
      const p=DongfuHomeDetails.plan(b,picked?{...levels,[role]:Number(picked[2])}:levels);
      return {...p,foundation};
    }
    const [aw,ah]=size[key], [mw,mh]=size[foundation?(maxima[role]||key):key];
    const base=b.y+b.h*(foundation?deck[role]:role==='bagua'?1424/1440:.985);
    const cap=foundation?deck[role]:.985;
    const s=Math.min(b.w*(foundation?.88:1)/mw,b.h*cap/mh);
    const w=aw*s,h=ah*s;
    return {role,key,foundation,x:b.x+(b.w-w)/2,y:base-h,w,h};
  }
  function draw(c,b,p,k,top,alpha,time,calm,getImg) {
    if(!p)return false;
    if(b.alpha===0 || !(b.h>0&&b.w>0))return true;
    c.save();
    c.translate(0,top);c.scale(k,k);c.globalAlpha*=alpha;
    if(p.foundation){
      const im=getImg('sect:foundation','pixel/sect/foundation.webp');
      if(im?.complete&&im.naturalWidth){
        const w=b.w*.98;
        const h=Math.min(b.h*.17,im.naturalHeight*w/im.naturalWidth);
        c.save();c.globalAlpha*=b.alpha??1;
        c.drawImage(im,b.x+(b.w-w)/2,p.y+p.h-h*.055,w,h);
        c.restore();
      }
    }
    DongfuHomeDetails.drawPlan(c,p,b,time,calm,getImg);
    c.restore();
    return true;
  }
  function fieldBounds(b,src,levels) {
    const p=plan(b,src,levels);
    if(!p||p.role!=='farm')return null;
    return DongfuHomeDetails.soil(p,b.flip);
  }
  window.DongfuXianlouFacades=Object.freeze({source,plan,draw,lookup,fieldBounds});
})();
