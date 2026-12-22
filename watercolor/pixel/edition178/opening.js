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
    ['mountainGate','山门','山门通往天岚宗和野外。日后要拜访掌门、买种子或采集材料，都可以从这里出发。','elder'],
    ['altar','修炼阵','看见阵心的裂纹了吗？学会采集三术后，先备齐阵材。我会带你修好阵法，再教你打坐引气。','elder'],
    ['alchemy','炼丹房','这里可以把灵草和收成炼成丹药。炉子还没修好时，也可以去宗门的仙丹炉找陶炉生借炉。','elder'],
    ['forge','炼器房','木材和矿石能用来炼器。等接到修缮委托，去宗门东侧水车旁的天工坊，就能开始修复工坊了。','elder'],
    ['garden','灵植园','这里是灵植园。在灵田里施沃土诀松土，播下金穗灵稻，再用注灵诀浇灌。往后每年都要来注灵一次。','elder'],
    ['nursery','灵兽园','灵兽园里有兽栏和食槽。修好园子后，到御兽峰挑选灵兽蛋，留些金穗稻谷喂养灵兽。','elder'],
    ['talisman','制符坊','制符坊里可以按符方制符。日后灵稻成熟，收获前用一张丰登符，就能多收一些。','elder'],
    ['house','住宅小屋','这就是你的住处。屋前的地向阳，正好种一枝家里的梅花。走，咱们下去，我还有一份入门礼要给你。','elder'],
    ['landing','','',''],
    ['charge','葛青禾','收好这枚储物戒。打开戒中的外门入门礼，依次研读《御木诀》《采灵诀》和《裂岩术》。三术学齐，就到住宅右侧找我。','elder']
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
      if(!line){forward();return;}
      const speaker=extra==='elder'?'葛青禾':name;
      const start=pages.findIndex(p=>p[0]==='mountainGate'),last=pages.findIndex(p=>p[0]==='house');
      const stop=i>=start&&i<=last;
      const topic=stop?'洞府导览 '+(i-start+1)+' / '+(last-start+1)+' · '+name:speaker===name?'':name;
      say(speaker,portraits[extra],line,forward,topic);
      const tour=stop||['welcome','family','handoff','escort','vista'].includes(id);
      if(tour||id==='charge'){
        q('nav').hidden=false;skip.hidden=!tour||i===last;
        skip.textContent='跳过导览';skip.onclick=()=>go('landing');
        next.textContent=id==='charge'?'领取入门礼':i===last?'回到住宅':id==='escort'?'随长老出发':stop||id==='vista'?'下一处':'继续';
      }
      return;
    }
    advance=forward;
    const art=q('.opening-art');art.alt='第 '+(i+1)+' 幕 · '+name;art.src='pixel/edition178/prologue/'+id+'.webp';
    q('h2').textContent=name;q('p').textContent=line;q('.opening-topic').textContent='';q('blockquote').textContent=extra;
    skip.hidden=false;skip.textContent='跳过漫画';skip.onclick=()=>go('welcome');next.textContent=id==='gate'?'入宗':'下一幕';present(true);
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
