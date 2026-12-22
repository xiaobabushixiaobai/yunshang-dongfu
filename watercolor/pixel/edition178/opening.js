window.DongfuOpening=(()=>{
  const pages=[
    ['heirloom','旧宅','',''],
    ['breath','初入炼气','',''],
    ['token','盒中旧物','',''],
    ['gate','持令拜山','',''],
    ['welcome','秋闻鹤','随葛青禾前往洞府。','master'],
    // Retain earlier checkpoint IDs when loading a story in progress.
    ['escort','葛青禾','前往洞府','elder'],
    ['vista','葛青禾','前往山门','elder'],
    ['mountainGate','山门','','elder'],
    ['altar','修炼阵','','elder'],
    ['alchemy','炼丹房','','elder'],
    ['forge','炼器房','','elder'],
    ['garden','灵植园','','elder'],
    ['nursery','灵兽园','','elder'],
    ['talisman','制符坊','','elder'],
    ['house','住宅小屋','','elder'],
    ['landing','','',''],
    ['charge','葛青禾','打开入门礼，研读御木诀、采灵诀和裂岩术后到住宅右侧复命。','elder']
  ];
  const dialog=document.createElement('dialog');
  dialog.id='openingStory';dialog.setAttribute('aria-labelledby','openingHeading');
  dialog.innerHTML='<article><img class="opening-art" alt=""><section><div class="opening-copy"><strong class="opening-topic"></strong><p></p><blockquote></blockquote></div><div class="opening-speaker"><img class="opening-face" alt=""><h2 id="openingHeading"></h2></div><nav><button type="button" data-skip>跳过漫画</button><button type="button" data-next>下一幕</button></nav></section></article>';
  document.body.append(dialog);
  const q=s=>dialog.querySelector(s),next=q('[data-next]'),skip=q('[data-skip]');
  let advance=null;
  const preload=pages.slice(0,4).map(([id])=>{const im=new Image();im.src='pixel/edition178/prologue/'+id+'.webp';return im;});
  function close(){advance=null;if(dialog.open)dialog.close();}
  function present(comic){
    dialog.classList.remove('travelling');dialog.classList.toggle('comic',comic);
    q('nav').hidden=!comic;q('.opening-art').hidden=!comic;q('.opening-face').hidden=comic;
    q('blockquote').hidden=!comic;
    if(!dialog.open)dialog.showModal();
    q('.opening-copy').scrollTop=0;q('section').scrollTop=0;
    (comic?next:q('article')).focus({preventScroll:true});
  }
  q('article').tabIndex=-1;
  function say(name,portrait,line,go=close,topic=''){
    q('h2').textContent=name;q('.opening-face').src=portrait;
    q('p').textContent=line;q('.opening-topic').textContent=topic;
    advance=go;present(false);
  }
  function show(id,go,portraits){
    if(id==='family'||id==='handoff')id='welcome';
const i=pages.findIndex(page=>page[0]===id);
    if(i<0){close();return;}
    const [,name,line,extra]=pages[i],comic=i<4;
    const forward=()=>go(id==='welcome'?'vista':pages[i+1]?.[0]||'done');
    if(!comic){
      if(!line){forward();return;}
const speaker=extra==='elder'?'葛青禾':name;
      say(speaker,portraits[extra],line,forward,speaker===name?'':name);return;
    }
    advance=forward;
    const art=q('.opening-art');art.alt='第 '+(i+1)+' 幕 · '+name;art.src='pixel/edition178/prologue/'+id+'.webp';
    q('h2').textContent=name;q('p').textContent=line;q('.opening-topic').textContent='';q('blockquote').textContent=extra;
    skip.onclick=()=>go('welcome');next.textContent=id==='gate'?'入宗':'下一幕';present(true);
  }
  next.onclick=()=>advance?.();
  dialog.addEventListener('click',e=>{
    if(!e.target.closest('button'))advance?.();
  });
  dialog.oncancel=e=>e.preventDefault();
  dialog.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||(!dialog.classList.contains('comic')&&e.key.toLowerCase()==='f')||(['Enter',' '].includes(e.key)&&!e.target.closest('button'))){e.preventDefault();e.stopPropagation();if(!e.repeat)advance?.();}
  });
  function travel(){
    advance=null;dialog.classList.remove('comic');dialog.classList.add('travelling');
    if(!dialog.open)dialog.showModal();
  }
  return {show,say,close,travel,valid:id=>['done','family','handoff'].includes(id)||pages.some(p=>p[0]===id),get open(){return dialog.open;}};
})();
