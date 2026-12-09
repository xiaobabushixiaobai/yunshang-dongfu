window.DongfuOpening=(()=>{
  const pages=[
    ['heirloom','旧宅','族里的田地早已卖尽。祖母搬走那晚，只留下一只漆皮剥落的木盒。','「等你能引气入体，这锁自然会开。」'],
    ['breath','初入炼气','又一个冬夜，你在漏风的窗下坐定。第一缕灵气终于循着经脉，走完了一个周天。','桌上传来轻轻一响。'],
    ['token','盒中旧物','盒底的青玉令是天岚宗的信物。令牌下压着一封旧信，纸上是祖父的笔迹。','「持此令牌，可上天岚宗。」'],
    ['gate','持令拜山','宗主拂去令牌上的尘土，核过背面的旧印，把你的名字写进了外门名册。','「收好。往后，你便是天岚宗外门弟子了。」'],
    ['welcome','秋闻鹤','山下那条石路还好走么？你祖父第一次上山，鞋底都磨穿了。来，先喝口热茶。','master'],
    ['family','主角','谢掌门。老宅后的梅树今年又开了。我走时摘了几枝，托邻居送给祖母。','hero'],
    ['handoff','秋闻鹤','他从前也总惦记那株梅树。往后想家，便下山看看。葛长老，这孩子刚来，劳你领去洞府认认门。','master'],
    ['escort','葛青禾','带上行囊。来，站到我身后，把脚踩稳。这趟我们同乘一剑，我带你认遍洞府的门庭。','elder'],
    ['vista','葛青禾','此处久无人居，石阶生苔，阵台与炉灶亦失于修葺。今日先认清各处门庭，安顿住处，再逐项修缮。','elder'],
    ['mountainGate','山门','青瓦之下是洞府山门。日后往返宗门皆由此通行，归来时便落在门前长坪。','elder'],
    ['altar','修炼阵','阵台尚在，阵纹却已断裂。待你习得采集三术，备齐阵材，便可续纹聚气。','elder'],
    ['alchemy','炼丹房','炉身尚存，炉灶已有残损。修复后，依丹方投药，按火候收丹，便能在洞府自行炼丹。','elder'],
    ['forge','炼器房','檐下铁砧是旧器房的遗物。修复器房后，可将溪纹铁矿锻成铁钉与符坯。日后再以赤纹铜包角、铁钉固板，便可制成铜箍木匣。','elder'],
    ['garden','灵植园','灵植园位于中层长坪东侧。初习栽培，可从下层花盆起手，依次松土、播种、注灵。','elder'],
    ['nursery','灵兽园','此处为灵兽园。修缮园门后，可在空栏安置灵兽蛋，并在同层饲料台备置兽粮。','elder'],
    ['talisman','制符坊','屋檐下挂着符纸的地方是制符坊。修缮后，在这里备好符材、依方绘符。','elder'],
    ['house','住宅小屋','最后是你的住处。往后倦了就回屋歇脚。门前这块地向阳，正好种一枝家里的梅花。','elder'],
    ['landing','','',''],
    ['charge','葛青禾','此戒可收纳随身物品，入门礼已置于其中。请于平地研读御木、采灵、裂岩三册秘籍。习得三术后，至住宅右侧复命，着手续接洞府旧阵。','elder']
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
    const i=pages.findIndex(page=>page[0]===id);
    if(i<0){close();return;}
    const [,name,line,extra]=pages[i],comic=i<4;
    const forward=()=>go(pages[i+1]?.[0]||'done');
    if(!comic){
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
  return {show,say,close,travel,valid:id=>id==='done'||pages.some(p=>p[0]===id),get open(){return dialog.open;}};
})();
