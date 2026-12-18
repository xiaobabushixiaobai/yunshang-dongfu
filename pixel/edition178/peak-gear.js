// One definition per tier, slot and quality. Identical rolls stack in the equipment inventory.
window.DongfuMountainGear=(()=>{
  const recipes=[],defs=[];
  // Common weapon attack, coat defence and pendant health. Shop items use the same curve.
  const common=[[4,1,8],[12,5,48],[30,16,144],[68,42,368],[154,102,880]];
  const quality=['普通','上品','极品'];
  const names=[['青篁剑','竹叶斗篷'],['沧浪剑','水纹斗篷'],['星河剑','弦月斗篷'],['凝霜剑','雪绒斗篷'],['流火剑','烬红斗篷']];
  ['青竹佩','双鲤佩','星月佩','雪莲佩','丹凤佩'].forEach((name,i)=>names[i].push(name));
  // Weapon edge, flexible lining and pendant inset each have a local source.
  const fittings=[
    ['brookScute','cloudRayScale','jadeBambooJoint'],
    ['bellShell','otterFin','lotusPearl'],
    ['astralQuill','lunarTuft','ravenEye'],
    ['iceHorn','frostPlume','wolfShard'],
    ['magmaCore','flameScute','amberNectar']
  ];
  const lining=['rabbitFiber','foxSilk','pandaDown','wolfHair','lionMane'];
  const {raw,item,processed,localDrop}=DongfuProduction;
  const fitting=(lv,slot,n=1)=>localDrop(lv,fittings[lv-1][{weapon:0,armor:1,trinket:2}[slot]],n);
  // Repair a hilt, reline a cloak or reset a pendant in the same metal.
  function refineCost(lv,slot,[ore,wood,drop]){
    const part=slot==='weapon'?raw('wood',lv,wood.n):
      slot==='armor'?item(lining[lv-1],wood.n):raw('ore',lv,ore.n);
    return [processed('forge',lv),fitting(lv,slot,drop.n),part];
  }
  for(const [i,pair] of names.entries())for(const [j,name] of pair.entries()){
    const lv=i+1,slot=['weapon','armor','trinket'][j],weapon=j===0,armor=j===1;
    const key='eq:'+['blade','coat','pendant'][j]+lv,realmLayer=lv*2-1;
    const cost=[processed('forge',lv),fitting(lv,slot)];
    if(weapon)cost.push(raw('wood',lv)); // grip
    if(armor)cost.push(item(lining[i],2));
    recipes.push({key,name,slot,realmLayer,gear:true,cost,lv,years:lv+1,out:1});
    for(const [q,label] of quality.entries()){
      const [baseAtk,baseDef,baseHp]=common[i];
      const atk=weapon?baseAtk+q*lv:0,def=armor?baseDef+q*lv:0;
      const hp=j===2?baseHp+q*Math.max(4*lv,Math.round(baseHp*.09)):0;
      const effect=(weapon?[5,10,18]:armor?[4,8,14]:[4,9,16])[q];
      const bonus=weapon?'攻击 +'+atk:armor?'防御 +'+def:'生命 +'+hp;
      const affix=weapon?'破势 · 对首领伤害 +'+effect+'%':armor?'护身 · 妖兽伤害减免 '+effect+'%':'生息 · 法宝治疗 +'+effect+'%';
      defs.push({key:key+'q'+q,slot,name:label+'·'+name,gearLevel:lv,
        quality:q,realmLayer,atk,def,hp,bonus,cost,affix,effect,art:key.slice(3),desc:lv+' 阶 · '+bonus+' · '+affix});
    }
  }
  // A finishing ingredient changes the roll, never the chosen item, tier or guaranteed quality.
  const weights={plain:[60,30,10],alchemy:[35,50,15],forge:[45,30,25],talismans:[40,40,20]};
  const odds=track=>Object.hasOwn(weights,track)?weights[track]:weights.plain;
  function roll(key,random=Math.random,track){
    const [common,fine]=odds(track),chance=random()*100;
    return key+'q'+(chance<common?0:chance<common+fine?1:2);
  }
  return {recipes,defs,common,odds,roll,refineCost};
})();
