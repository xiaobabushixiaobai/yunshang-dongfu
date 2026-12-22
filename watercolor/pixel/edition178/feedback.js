window.DongfuHit=(()=>{
  let until=0,sound=null,shakeStart=-Infinity,weight=1,lastTone=-Infinity,axisX=1,axisY=.4;
  const beats=[.61,.7,.78,.92,1.38],notes=[370,310,420,490,170];
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  function clear(){until=0;shakeStart=-Infinity;}
  function shake(c,zoom){
    const t=(performance.now()-shakeStart)/120;
    if(t<0||t>=1||reducedMotion.matches)return;
    const strength=(1-t)**2*weight/zoom;
    const kick=Math.cos(t*3*Math.PI)*strength;
    c.translate(axisX*kick,axisY*kick);
  }
  function recoil(now,stage,face,force){
    shakeStart=now;weight=force;
    axisX=face*(stage===4?.48:stage===3?1:2.1);
    axisY=stage===4?2.18:stage===3?-1.9:stage===2?0:.56;
  }
  function land(face){
    // The airborne hit and the landing are separate beats. Never deal damage
    // or add another hit pause for the dust at the player's feet.
    if(!reducedMotion.matches)recoil(performance.now(),4,face,.72);
  }
  function prime(){
    if(!GameRules.get('combat.hitSound')||!window.AudioContext)return;
    try{sound??=new AudioContext();if(sound.state==='suspended')sound.resume().catch(()=>{});}catch{}
  }
  function hit(kind,heavy=false,stage,face=1,hitStop=true){
    const melee=kind==='land',hurt=kind==='hurt';
    const base=GameRules.get('combat.hitPause');
    const now=performance.now(),beat=heavy?1.38:melee?(beats[stage]??1):.69;
    if(!reducedMotion.matches){
      if(hitStop)until=Math.max(until,now+base*beat);
      if(!hurt)recoil(now,stage,face,Math.min(1,beat*.85));
    }
    if(sound?.state!=='running'||!GameRules.get('combat.hitSound')||now-lastTone<25)return;
    lastTone=now;
    const t=sound.currentTime,osc=sound.createOscillator(),env=sound.createGain();
    osc.type=melee||hurt?'triangle':'sine';
    osc.frequency.setValueAtTime(hurt?145:melee?(notes[stage]??260):760,t);
    osc.frequency.exponentialRampToValueAtTime(hurt?60:melee?(heavy?55:stage===3?640:90):255,t+.087);
    env.gain.setValueAtTime(.001,t);env.gain.exponentialRampToValueAtTime(heavy?.15:.095,t+.006);env.gain.exponentialRampToValueAtTime(.001,t+.11);
    osc.connect(env);env.connect(sound.destination);osc.start(t);osc.stop(t+.12);osc.onended=()=>{osc.disconnect();env.disconnect();};
  }
  return {clear,hit,shake,land,prime,stopped:now=>now<until};
})();
