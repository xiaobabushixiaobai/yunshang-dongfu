// One definition per tier, slot and quality. Identical rolls stack in the equipment inventory.
window.DongfuMountainGear=(()=>{
  const recipes=[],defs=[];
  const quality=['普通','上品','极品'];
  const names=[['青篁剑','竹叶斗篷'],['沧浪剑','水纹斗篷'],['星河剑','弦月斗篷'],['凝霜剑','雪绒斗篷'],['流火剑','烬红斗篷']];
  for(const [i,pair] of names.entries())for(const [j,name] of pair.entries()){
    const lv=i+1,weapon=!j,key='eq:'+(weapon?'blade':'coat')+lv,realmLayer=lv*2-1;
    const cost=[{type:weapon?'ore':'wood',lv,n:2+i},{type:weapon?'wood':'herb',lv,n:2},
      {type:weapon?'land':'sky',lv,n:1}];
    const r={key,name,realmLayer,gear:true,cost,lv,years:lv+1,out:1};
    recipes.push(r);
    for(const [q,label] of quality.entries()){
      const atk=weapon?4+3*i+q*Math.ceil(lv/2):0;
      const def=weapon?0:[1,2,3,5,7][i]+q;
      const hp=weapon?0:8+7*i+q*(4+2*i);
      const effect=weapon?[5,10,18][q]:[4,8,14][q];
      const bonus=weapon?'攻击 +'+atk:'防御 +'+def+' · 生命 +'+hp;
      const affix=weapon?'破势 · 对首领伤害 +'+effect+'%':'护身 · 妖兽伤害减免 '+effect+'%';
      defs.push({key:key+'q'+q,slot:weapon?'weapon':'armor',name:label+'·'+name,gearLevel:lv,
        quality:q,realmLayer,atk,def,hp,bonus,cost,affix,effect,art:key.slice(3),desc:lv+' 阶 · '+bonus+' · '+affix});
    }
  }
  function roll(key,random=Math.random){
    const chance=random();
    return key+'q'+(chance<.6?0:chance<.9?1:2);
  }
  return {recipes,defs,roll};
})();
