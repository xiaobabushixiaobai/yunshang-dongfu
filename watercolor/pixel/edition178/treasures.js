// The ten treasures are unique. Their levels are independent of random-quality
// equipment and of forge proficiency. Level index 0..9 = 炼气一层..筑基初期.
window.DongfuTreasures=(()=>{
  const specs=[
    ['Seal','镇岳印',0,12,2,v=>'生命低于一半时，受到的伤害降低 '+v+'%'],
    ['Dew','回春瓶',35,16,2,v=>'立即恢复生命上限的 '+v+'%'],
    ['Pearl','凝霜珠',0,8,2,v=>'飞剑诀伤害提高 '+v+'%'],
    ['Bell','听潮钟',25,22,4,v=>'立即恢复灵力上限的 '+v+'%'],
    ['Mirror','望舒镜',0,18,4,v=>'斩剑诀最后一击伤害提高 '+v+'%'],
    ['Banner','引星幡',30,16,3,v=>'接下来 8 秒，造成的伤害提高 '+v+'%'],
    ['Feather','踏雪羽',0,10,3,v=>'闪身冷却缩短 '+v+'%'],
    ['Frost','玄冰鼎',35,18,3,v=>'凝成相当于生命上限 '+v+'% 的护盾，持续 10 秒'],
    ['Qilin','赤麟珏',0,2,1,v=>'击败野怪时恢复生命上限的 '+v+'%'],
    ['Fan','离火扇',22,280,38,v=>'对身边 185 步内的妖兽造成 '+v+'% 攻击伤害']
  ];
  const materialRank=tier=>1+Math.floor(tier/2);
  const {raw,item,processed,localDrop}=DongfuProduction;
  // Each relic keeps its own casting method while the local catalyst changes by region.
  const solid=['brookScute','bellShell','astralQuill','iceHorn','magmaCore'];
  const spirit=['redSpiritCap','lotusPearl','ravenEye','snowHeart','amberNectar'];
  const plume=['cloudRayScale','jadeWing','batDust','owlPlume','ashPlume'];
  const armor=['jadeBambooJoint','carpScale','violetSpark','wolfShard','flameScute'];
  const patterns={
    Seal:[solid,lv=>raw('ore',lv,2)],
    Dew:[spirit,lv=>processed('alchemy',lv)],
    Pearl:[spirit,()=>item('dragonScale')],
    Bell:[solid,()=>item('turtleShell')],
    Mirror:[armor,lv=>raw('ore',lv)],
    Banner:[plume,lv=>processed('talismans',lv)],
    Feather:[plume,()=>item('craneFeather',2)],
    Frost:[armor,()=>item('turtleShell',2)],
    Qilin:[spirit,()=>item('deerVelvet')],
    Fan:[plume,()=>item('phoenixPlume')]
  };
  const defs=specs.map(([code,name,seconds,base,step,describe])=>{
    const value=tier=>base+step*tier,mode=seconds?'主动':'被动';
    function costAt(tier){
      const lv=materialRank(tier);
      const [drops,component]=patterns[code];
      return [processed('forge',lv),localDrop(lv,drops[lv-1],1+lv+tier%2),component(lv)];
    }
    return {key:'eq:relic'+code,code,name,slot:'relic',lv:1,realmLayer:1,gear:true,treasure:true,
      art:'relic'+code,hp:0,atk:0,def:0,years:1,out:1,cost:costAt(0),costAt,
      mode,seconds,value,detail:tier=>describe(value(tier)),desc:mode+' · '+describe(base),
      bonus:seconds?'共用冷却 '+seconds+' 秒':'佩戴生效'};
  });
  const lookup=new Map(defs.map(d=>[d.key,d]));
  const get=key=>lookup.get(key);
  const odds=tier=>95-5*tier;
  function next(d,tier,realm){
    if(tier>=9)return null;
    const cost=d.costAt(tier+1);
    return {key:d.key,rank:materialRank(tier+1),years:1,cost,chance:odds(tier),locked:realm<=tier};
  }
  return {defs,get,next,odds};
})();
