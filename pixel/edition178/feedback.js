window.DongfuHit=(()=>{
  let until=0,sound=null,shakeStart=-Infinity;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  function clear(){until=0;shakeStart=-Infinity;}
  function shake(c,zoom){
    const t=(performance.now()-shakeStart)/115;
    if(t<0||t>=1||reducedMotion.matches)return;
    const strength=(1-t)**2/zoom;
    c.translate(2.2*Math.cos(t*3*Math.PI)*strength,.9*Math.sin(t*2*Math.PI)*strength);
  }
  function prime(){
    if(!GameRules.get('combat.hitSound')||!window.AudioContext)return;
    try{sound??=new AudioContext();if(sound.state==='suspended')sound.resume().catch(()=>{});}catch{}
  }
  function hit(kind,heavy=false){
    const melee=kind==='land',hurt=kind==='hurt';
    const base=GameRules.get('combat.hitPause');
    if(!reducedMotion.matches){
      const now=performance.now();
      until=Math.max(until,now+base*(heavy?1.55:melee?1:.69));
      if(!hurt)shakeStart=now;
    }
    if(sound?.state!=='running'||!GameRules.get('combat.hitSound'))return;
    const t=sound.currentTime,osc=sound.createOscillator(),env=sound.createGain();
    osc.type=melee||hurt?'triangle':'sine';
    osc.frequency.setValueAtTime(hurt?145:melee?260:760,t);osc.frequency.exponentialRampToValueAtTime(hurt?60:melee?75:255,t+.087);
    env.gain.setValueAtTime(.001,t);env.gain.exponentialRampToValueAtTime(heavy?.15:.095,t+.006);env.gain.exponentialRampToValueAtTime(.001,t+.11);
    osc.connect(env);env.connect(sound.destination);osc.start(t);osc.stop(t+.12);osc.onended=()=>{osc.disconnect();env.disconnect();};
  }
  return {clear,hit,shake,prime,stopped:now=>now<until};
})();
