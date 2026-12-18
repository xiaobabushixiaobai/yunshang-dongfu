window.DongfuMeditation=(()=>{
  const dialog=document.createElement('dialog');
  dialog.id='meditationDialog';dialog.setAttribute('aria-labelledby','meditationTitle');
  dialog.innerHTML='<section class="rest-choice"><h2 id="meditationTitle">打坐修炼</h2><div><button type="button" value="0">自由打坐<small></small></button><button type="button" value="1">打坐一会<small>一个季度</small></button><button type="button" value="4">闭关修炼<small>一年</small></button></div><button type="button" data-back>返回</button></section><section class="rest-film" hidden><canvas width="440" height="360" aria-hidden="true"></canvas><strong></strong><p></p></section>';
  document.body.append(dialog);
  dialog.insertAdjacentHTML('beforeend','<section class="rest-result" hidden><h2 id="meditationResultTitle"></h2><dl><dt>获得修为</dt><dd data-gain="exp"></dd><dt>吸收灵气</dt><dd data-gain="qi"></dd><dt>恢复生命</dt><dd data-gain="hp"></dd><dt>恢复灵力</dt><dd data-gain="mana"></dd></dl><button type="button" data-finish>确定</button></section>');
  const receipt=dialog.querySelector('.rest-result'),finish=receipt.querySelector('[data-finish]');
  const choice=dialog.querySelector('.rest-choice'),film=dialog.querySelector('.rest-film'),canvas=film.querySelector('canvas'),c=canvas.getContext('2d');
  const still=new Image();still.src='pixel/hero-meditate-175.webp';
  const calm=matchMedia('(prefers-reduced-motion: reduce)');
  let anim=0,session=null,playing=false;
  function cancel(){
    cancelAnimationFrame(anim);session=null;playing=false;
    if(dialog.open)dialog.close();
    dialog.classList.remove('playing','settled');choice.hidden=false;film.hidden=true;receipt.hidden=true;
    dialog.removeAttribute('aria-label');
    dialog.setAttribute('aria-labelledby','meditationTitle');
  }
  dialog.querySelector('[data-back]').onclick=cancel;
  finish.onclick=cancel;
  function result(title,gains){
    receipt.querySelector('h2').textContent=title;
    for(const value of receipt.querySelectorAll('[data-gain]')){
      value.textContent='+'+(gains[value.dataset.gain]||0).toLocaleString('zh-CN',{maximumFractionDigits:value.dataset.gain==='mana'?0:2});
    }
    choice.hidden=true;film.hidden=true;receipt.hidden=false;dialog.classList.add('settled');
    dialog.setAttribute('aria-labelledby','meditationResultTitle');dialog.showModal();finish.focus();
  }
  dialog.oncancel=e=>{e.preventDefault();if(!playing)cancel();};
  const seasons=['春','夏','秋','冬'];
  const date=(ms,year,cycle)=>{
    const n=Math.floor(ms/year);
    return (n>=cycle?'第 '+(Math.floor(n/cycle)+1)+' 轮 · ':'')+'第 '+(n%cycle+1)+' 年 · '+seasons[Math.floor(ms/(year/4))%4]+'季';
  };
  function draw(ms,year,t){
    c.clearRect(0,0,440,360);c.save();c.translate(220,86);
    c.strokeStyle='#9c956f';c.lineWidth=2;c.beginPath();c.arc(0,0,54,0,Math.PI*2);c.stroke();
    for(let i=0;i<12;i++){
      c.save();c.rotate(i*Math.PI/6);c.strokeStyle='#ecdcab';c.beginPath();c.moveTo(0,-50);c.lineTo(0,i%3?-46:-41);c.stroke();c.restore();
    }
    c.font='16px GameUI,serif';c.fillStyle='#dddaa9';c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<4;i++){const a=i*Math.PI/2;c.fillText(seasons[i],Math.sin(a)*69,-Math.cos(a)*69);}
    c.rotate(ms/year*Math.PI*2);c.lineCap='round';c.strokeStyle='#f8da8c';c.lineWidth=4;c.beginPath();c.moveTo(0,6);c.lineTo(0,-38);c.stroke();c.restore();
    if(session.altar&&!calm.matches)DongfuEstateLife.absorb(c,220,298,t*3000,147,{x:220,y:86});
    if(!DongfuHeroSequence.draw(c,'meditate',220,337,147,1,calm.matches?0:t*2)&&still.naturalWidth)c.drawImage(still,140,177,160,160);
  }
  function start(count){
    if(!session||playing)return;
    if(count===0){const {commit}=session;cancel();commit(0);return;}
    playing=true;choice.hidden=true;film.hidden=false;dialog.classList.add('playing');dialog.setAttribute('aria-label',count===1?'打坐一会':'闭关修炼');dialog.removeAttribute('aria-labelledby');
    dialog.focus();
    const {from,year,cycle,commit}=session,delta=count*year/4,began=performance.now();
    film.querySelector('strong').textContent=count===1?'打坐一会':'闭关修炼';
    const caption=film.querySelector('p');let lastDate='';
    function frame(now){
      const t=Math.min(1,(now-began)/3000),phase=Math.min(1,Math.max(0,(t-.05)/.86));
      const at=from+delta*(phase*phase*(3-2*phase));
      draw(at,year,t);
      const shown=date(at,year,cycle);if(shown!==lastDate){caption.textContent=shown;lastDate=shown;}
      if(t<1){anim=requestAnimationFrame(frame);return;}
      cancel();commit(delta);
    }
    frame(began);
  }
  for(const b of choice.querySelectorAll('[value]'))b.onclick=()=>start(Number(b.value));
  return {get open(){return dialog.open;},cancel,result,choose(from,year,cycle,commit,standKey){
    if(dialog.open)return;
    const free=choice.querySelector('[value="0"]');free.hidden=!standKey;free.querySelector('small').textContent='按 '+standKey+' 起身';
    session={from,year,cycle,commit,altar:!!standKey};dialog.showModal();choice.querySelector('[value]:not([hidden])').focus();
  }};
})();
