// An ailment has one timer, irrespective of the number of attackers.
// All timing uses the simulation clock. Opening the bag stops that clock.
window.DongfuCare=(()=>{
  'use strict';
  const states={
    slow:{name:'减速',hint:'移动减缓',color:'#afe4af',ms:4200},
    stun:{name:'眩晕',hint:'无法行动',color:'#ffdb82',ms:1300},
    freeze:{name:'冰冻',hint:'无法行动',color:'#9fe6ff',ms:1900},
    burn:{name:'灼烧',hint:'持续失血',color:'#ffab7c',ms:3000,tick:2},
    poison:{name:'中毒',hint:'持续失血',color:'#dfb5ff',ms:5000,tick:1},
    numb:{name:'麻痹',hint:'无法闪身',color:'#ffe87b',ms:3800},
    sleep:{name:'睡眠',hint:'受伤醒来',color:'#d5c4ff',ms:2400},
    bind:{name:'束缚',hint:'定身可攻击',color:'#bbdf99',ms:2400},
    confuse:{name:'混乱',hint:'左右反向',color:'#ffbce0',ms:3200},
    sealed:{name:'禁疗',hint:'无法回血',color:'#ffaca5',ms:4500}
  };
  // Three ground and two flying spirits in atlas order. Basic hits never inflict a status.
  const habitats=[
    ['poison','bind','stun','sleep','slow'],
    ['poison','slow','stun','numb','bind'],
    ['confuse','burn','numb','sealed','sleep'],
    ['freeze','slow','confuse','sleep','freeze'],
    ['burn','stun','sealed','poison','burn']
  ];
  const guardian={
    rush:'slow',twister:'bind',swoop:'stun',
    spring:'numb',vortex:'bind',rain:'slow',
    crescent:'poison',mirage:'confuse',stars:'sleep',
    quake:'stun',wall:'freeze',wheel:'freeze',
    rift:'sealed',jet:'burn',sun:'burn'
  };
  function effect(kind,art){
    return kind?.boss?guardian[art?.type]:habitats[kind?.tier-1]?.[kind?.row];
  }

  const medicines=new Map();
  for(const r of DongfuProduction.alchemy){
    if(r.heal)medicines.set(r.key,{percent:r.heal,desc:r.desc});
    if(r.cure)medicines.set(r.key,{cures:[r.cure],seconds:5,desc:r.desc});
  }
  function create(){
    const active=new Map(),wards=new Map();
    let controlGrace=0;
    const has=(id,now)=>active.get(id)?.until>now;
    const locked=now=>has('stun',now)||has('freeze',now)||has('sleep',now);
    const rooted=now=>locked(now)||has('bind',now);
    function add(id,now){
      if(!states[id]||wards.get(id)>now||has(id,now))return false;
      if(['freeze','stun','sleep','bind'].includes(id)){
        if(now<controlGrace)return false;
        controlGrace=now+states[id].ms+1400;
      }
      active.set(id,{until:now+states[id].ms,next:now+1000});
      return true;
    }
    function cure(med,now){
      const cured=med.cures.filter(id=>has(id,now));
      for(const id of cured){
        active.delete(id);
        wards.set(id,now+med.seconds*1000);
      }
      return cured;
    }
    function tick(now,max){
      let damage=0;
      for(const [id,s] of active){
        const rate=states[id].tick;
        // Fractional frame times can leave the final periodic tick just beyond expiry.
        while(rate&&s.next<=now+.000001&&s.next<=s.until+.000001){
          damage+=Math.max(1,Math.round(max*rate/100));s.next+=1000;
        }
        if(now>=s.until)active.delete(id);
      }
      for(const [id,end] of wards)if(now>=end)wards.delete(id);
      return damage;
    }
    function clear(){active.clear();wards.clear();controlGrace=0;}
    return {active,wards,has,locked,rooted,add,cure,tick,clear};
  }
  // Effects and HUD use the same painted motifs. The two passes share the
// hero's foot anchor and simulation time, including when motion is reduced.
const motifs={slow:0,stun:1,freeze:2,burn:3,poison:4,numb:5,sleep:6,bind:7,confuse:8,sealed:9};
const gear={atk:'blade1',def:'coat1',hp:'pendant1',speed:'relicFeather'};
const artRoot='pixel/regions/spirits/';
const sheet=typeof Image==='undefined'?null:new Image();
if(sheet)sheet.src=artRoot+'conditions.webp';
function paint(c,care,now,x,y,height,calm,behind){
  if(!care.active.size||!sheet?.naturalWidth)return;
  const t=calm?1.8:now*.001,has=id=>care.has(id,now);
  const wave=Math.sin(t*3.2);
  c.save();c.translate(x,y);c.scale(height/100,height/100);
  function draw(i,dx,dy,w,h,opacity=1,r=0,split=false){
    const offset=split&&!behind ? .5:0,part=split ? .5:1;
    c.save();c.translate(dx,dy);c.rotate(r);c.globalAlpha*=opacity;
    {c.save();c.imageSmoothingEnabled=false;c.drawImage(sheet,i%4*224,((i>>2)+offset)*224,224,224*part,-w/2,(offset-.5)*h,w,part*h);c.restore();}
    c.restore();
  }
  if(has('slow'))draw(motifs.slow,0,-4,104+wave*4,51,.94,0,true);
  if(has('freeze'))draw(motifs.freeze,0,-51,105,130,behind ? .94:.43);
  if(has('bind'))draw(motifs.bind,0,-27+wave,86,65,.98,-.14,true);
  if(behind){
    if(has('burn'))draw(motifs.burn,-17,-23,56,64,.91,.08*wave);
    if(has('poison'))draw(motifs.poison,9,-26,87,71,.74);
    c.restore();return;
  }
  if(has('freeze')){
    draw(10,1,-14,76,57);
    draw(11,29,-81,17,24,.76+.21*wave);
  }
  if(has('burn')){
    draw(motifs.burn,14,-16,39,46+wave*4,.96,-.09*wave);
    draw(motifs.burn,-15,-9,27,28-wave*3,.93);
  }
  if(has('poison')){
    const drift=(t*.71)%1;
    draw(motifs.poison,-13,-8+wave*2,52,40);
    draw(motifs.poison,-30+wave*4,-18-drift*55,30,32,.92*Math.sin(drift*Math.PI));
  }
  if(has('numb')){
    draw(motifs.numb,28,-47+wave*3,37,64,.79+.2*Math.sin(t*9));
    draw(motifs.numb,-26,-31,30,47,.84,-.74);
  }
  const crown=has('stun')||has('sleep');
  if(has('stun'))draw(motifs.stun,0,-110+wave*2,62,42,1,.13*wave);
  if(has('sleep'))draw(motifs.sleep,18+wave*2,-111+wave*3,43,43);
  if(has('confuse'))draw(motifs.confuse,crown?-37:0,crown?-86:-112,47,46,1,t*1.4);
  if(has('sealed'))draw(motifs.sealed,19,-42+wave,37,37,1,.07*wave);
  c.restore();
}
function drawBehind(c,care,now,x,y,height,calm){paint(c,care,now,x,y,height,calm,true);}
function drawStates(c,care,now,x,y,height,calm){paint(c,care,now,x,y,height,calm,false);}
function showIcon(bar,id,label,seconds,wards,boost){
  const node=document.createElement('span'),icon=document.createElement('i');
  node.dataset.state=id;node.setAttribute('role','img');
  node.title=label+' · 剩余 '+seconds+' 秒';node.setAttribute('aria-label',node.title);
  node.className=wards?'ward':boost?'sigil':'harm';
  icon.setAttribute('aria-hidden','true');
  if(boost)icon.style.backgroundImage='url("'+artRoot+gear[id]+'.webp")';
  else{
    const i=motifs[id];
    icon.style.backgroundImage='url("'+sheet.src+'")';
    icon.style.backgroundSize='400% 300%';
    icon.style.backgroundPosition=(i%4*100/3)+'% '+((i>>2)*50)+'%';
  }
  const time=document.createElement('small');time.textContent=seconds+'s';
  node.append(icon,time);bar.append(node);
}
function display(bar,care,now,boosts,sigil,visible){
  const list=[];
  if(visible){
    for(const [id,s] of care.active)if(s.until>now)list.push([id,states[id].name+' · '+states[id].hint,Math.ceil((s.until-now)/1000)]);
    for(const [id,end] of care.wards)if(end>now)list.push([id,'免疫'+states[id].name,Math.ceil((end-now)/1000),true]);
    for(const [id,s] of Object.entries(boosts||{})){
      const boost=sigil(id);
      if(boost)list.push([id,boost.label+' +'+boost.percent+'%',Math.ceil((s.until-now)/1000),false,true]);
    }
  }
  const key=list.join('|');
  if(key===bar.dataset.signature)return;
  bar.dataset.signature=key;bar.replaceChildren();bar.hidden=!list.length;
  for(const entry of list)showIcon(bar,...entry);
}
return {effect,states,medicines,create,drawBehind,drawStates,display};
})();
