// Render a portable, transparent inventory sprite from recipe data, including offline.
window.DongfuRecipeIcons=(()=>{
  'use strict';
  const size=160,cache=new Map();
  function hash(text){
    let n=2166136261;
    for(const ch of text)n=Math.imul(n^ch.codePointAt(0),16777619);
    return n>>>0;
  }
  function form(track,name){
    name=name.split(' · ')[0];
    if(track==='talismans')return 'paper';
    if(track==='alchemy'){
      if(/[散粉砂膏]$/.test(name))return 'pouch';
      return /[液露汁酒汤]$/.test(name)?'flask':'pills';
    }
    if(/[剑刀匕簪针箭]/.test(name))return 'blade';
    if(/[环扣镯]/.test(name))return 'ring';
    if(/[印佩牌坠]/.test(name))return 'pendant';
    return 'ingot';
  }
  function render(recipe){
    const parts=recipe.cost.map(p=>({id:p.type+':'+(p.key??p.lv),type:p.type,n:p.n}))
      .sort((a,b)=>b.n-a.n||(a.id<b.id?-1:a.id>b.id?1:0));
    const signature=JSON.stringify([recipe.track,recipe.name,recipe.rank,parts]);
    if(cache.has(signature))return cache.get(signature);
    const seed=hash(signature),primary=parts[0],type=primary?.type||'item';
    const hues={ore:201,herb:137,wood:37,plant:106,sky:223,land:19};
    const ticket=recipe.track==='pass';
    const hue=ticket?[170,257,204,9][recipe.rank-2]:((hues[type]??hash(primary?.id||'')%360)+(seed%37)-18+360)%360;
    const tone=(s,l,shift=0)=>'hsl('+((hue+shift+360)%360)+' '+s+'% '+l+'%)';
    const canvas=document.createElement('canvas');canvas.width=canvas.height=size;
    const c=canvas.getContext('2d');c.scale(size/100,size/100);c.lineJoin='round';c.lineCap='round';
    const ink='#503e32',gold='#e4bd71',glint='#fff0bc';
    function gradient(stops,x=25,y=20,xx=75,yy=89){
      const g=c.createLinearGradient(x,y,xx,yy);
      for(const [i,color] of stops)g.addColorStop(i,color);
      return g;
    }
    const glaze=gradient([[0,tone(42,87)],[.22,tone(47,70)],[.52,tone(43,51)],[.79,tone(42,35)],[1,tone(32,56)]]);
    const metal=gradient([[0,'#977749'],[.21,glint],[.38,'#c9a15b'],[.59,'#f3d997'],[1,'#9e7448']]);
    const paper=gradient([[0,'#fff3c8'],[.45,'#f5db94'],[1,'#cfa361']]);
    function path(d,fill,stroke=ink,width=2){
      const p=new Path2D(d);
      if(fill){c.fillStyle=fill;c.fill(p,'evenodd');}
      if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(p);}
    }
    function oval(x,y,rx,ry,fill,stroke=ink,width=1.5){
      c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);
      c.fillStyle=fill;c.fill();if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke();}
    }
    const stamps=[
      'M-7 5 Q-6 -8 7 -7 Q8 4 -5 5 M-7 8 L4 -3',
      'M-9 4 Q-9 -2 -5 -2 Q-4 -10 2 -7 Q7 -6 5 -1 Q12 -1 8 4 Z',
      'M0 -9 L7 0 L0 9 L-7 0 Z M0 -4 L3 0 L0 4 L-3 0 Z',
      'M-8 4 Q-2 3 0 -8 Q3 2 8 4 Q2 3 0 8 Q-3 4 -8 4 Z'
    ];
    function stamp(x,y,scale=1,stroke=glint){
      c.save();c.translate(x,y);c.scale(scale,scale);
      path(stamps[(seed>>>8)%stamps.length],null,stroke,1.8);c.restore();
    }
    function pill(x,y,r){
      const g=c.createRadialGradient(x-r*.38,y-r*.45,r*.08,x,y,r);
      g.addColorStop(0,'#fff4d0');g.addColorStop(.27,tone(46,74));g.addColorStop(.8,tone(53,43));g.addColorStop(1,tone(36,27));
      oval(x,y,r,r,g);oval(x-r*.32,y-r*.4,r*.14,r*.09,'#fff7d5',null);
    }
    const shape=form(recipe.track,recipe.name);
    const tilt=((seed>>>16)%9-4)*Math.PI/180;
    c.translate(50,50);c.rotate(tilt);c.translate(-50,-50);
    if(ticket){
      // A bell, moon, snow crystal or flame stamped in a jade transit token.
      c.translate(50,50);c.rotate(.24);c.translate(-50,-50);
      path('M46 20 Q37 4 50 4 Q63 4 54 20',null,ink,3);
      path('M50 75 Q63 79 63 95 Q49 95 42 90 L48 76',glaze);
      path('M50 77 L49 90 M52 78 L56 92',null,glint,1.4);
      oval(50,76,6,5,metal);
      path('M24 31 Q35 28 35 19 L50 13 L65 19 Q65 28 76 31 L76 66 L50 78 L24 66 Z',metal);
      path('M29 35 Q38 32 39 23 L50 18 L61 23 Q62 32 71 35 L71 63 L50 72 L29 63 Z',glaze,ink,1.4);
      oval(50,25,2.7,2.7,ink,gold);
      path([
        'M37 53 Q41 50 41 43 A9 10 0 0 1 59 43 Q59 50 63 53 Z M47 57 Q50 63 53 57',
        'M57 34 A14 14 0 1 0 64 54 Q44 55 57 34 Z M60 39 L62 43 L66 44 L62 45 L60 49 L58 45 L54 44 L58 43 Z',
        'M50 32 V62 M37 39 L63 55 M37 55 L63 39 M45 35 L50 40 L55 35 M45 59 L50 54 L55 59 M37 46 L44 43 L43 36 M57 58 L56 51 L63 48 M37 48 L44 51 L43 58 M57 36 L56 43 L63 46',
        'M49 61 Q32 55 42 40 L46 46 Q52 42 49 31 Q61 38 57 47 L61 42 Q69 57 53 61 Q58 56 51 49 Q44 55 49 61 Z'
      ][recipe.rank-2],recipe.rank===4?null:glint,glint,2.1);
    }else if(shape==='pills'){
      path('M36 78 Q50 85 64 78 L62 85 Q50 90 38 85 Z',metal);
      path('M11 49 Q13 77 45 81 Q78 85 88 53 Q64 40 11 49 Z',glaze);
      oval(50,51,39,10,metal);oval(50,51,34,7,tone(29,33),ink,1);
      pill(32,47,12);pill(51,32,14);pill(64,47,13);pill(46,51,10);
      path('M12 52 Q49 72 87 54 Q83 77 55 81 Q26 83 15 62 Z',glaze);
      path('M15 56 Q52 72 85 56',null,gold,3);stamp(50,71,.6);
    }else if(shape==='flask'){
      path('M42 13 L60 14 L58 26 L44 26 Z',metal);
      path('M39 24 Q50 21 62 24 L61 30 L57 32 L57 39 Q81 49 78 69 Q76 86 52 88 Q25 88 22 69 Q18 52 43 39 L44 31 L39 29 Z',glaze);
      path('M40 28 Q51 31 60 27 M41 36 Q50 39 59 35',null,gold,3);
      path('M43 45 Q29 51 28 63',null,'#f4ead2',3);
      oval(51,65,13,15,paper);stamp(51,65,.85,tone(47,34));
    }else if(shape==='pouch'){
      path('M32 17 L44 24 L52 13 L58 23 L70 17 L63 36 Q63 40 72 48 Q89 69 78 80 Q64 91 34 85 Q13 84 18 66 Q21 55 35 39 Z',glaze);
      path('M33 30 Q48 38 65 30 M34 36 Q48 42 64 36',null,metal,4);
      path('M62 36 Q79 35 80 49 L73 49 L80 57 L83 47',null,gold,2.5);
      path('M35 46 Q25 61 24 70 M66 52 Q74 66 70 73',null,tone(32,70),2);
      stamp(50,65,1.35);
    }else if(shape==='paper'){
      c.translate(50,50);c.rotate(.18);c.translate(-50,-50);
      path('M25 18 L60 11 L68 79 L54 74 L36 87 Z',tone(34,58));
      path('M32 12 L71 15 L66 89 L51 80 L35 88 Q39 61 32 12 Z',paper);
      path('M37 20 L66 22 M41 73 L62 75',null,'#996442',1.6);
      const cinnabar=tone(55,33);stamp(52,36,1.05,cinnabar);
      path('M44 47 L60 49 L47 56 L61 58 M54 45 L51 68 M45 62 L41 67 M58 64 L61 69',null,cinnabar,2.9);
      path('M53 71 L61 72 L60 79 L52 78 Z',cinnabar,null);
    }else if(shape==='blade'){
      path('M29 64 L50 34 L84 10 L71 35 L40 69 Z',glaze);
      path('M36 65 L80 15 L69 34 Z',metal,ink,.8);
      path('M24 56 L44 72 L40 77 L20 63 Z',metal);
      path('M25 65 L33 70 L21 86 L14 80 Z',tone(40,36));
      path('M22 71 L29 75 M18 77 L25 80',null,gold,2);
      oval(17,84,4,4,metal);stamp(55,41,.43);
    }else if(shape==='ring'){
      path('M18 60 C12 39 29 18 53 16 C77 12 89 31 83 52 C79 74 56 89 35 83 Q21 80 18 60 Z M33 55 C34 67 44 72 56 65 C70 57 78 38 66 31 C54 23 31 40 33 55 Z',glaze);
      path('M22 56 C20 32 42 17 61 19 M35 71 Q52 81 73 59',null,gold,3);
      path('M20 57 L31 51 L43 63 L35 76 L23 72 Z',metal);stamp(31,64,.55,tone(45,33));
    }else if(shape==='pendant'){
      path('M43 26 Q35 11 47 9 Q59 7 57 24',null,ink,4);
      path('M46 68 Q53 81 46 90 M50 70 Q56 81 52 91 M54 69 Q62 78 58 88',null,'#aa5941',3);
      path('M50 19 L75 31 Q81 45 69 58 L52 75 L28 60 Q17 50 24 34 Z',glaze);
      path('M49 26 L69 35 Q73 44 64 56 L52 67 L32 56 Q25 46 30 38 Z',null,gold,2.4);
      oval(49,28,2.5,2.5,ink);stamp(49,47,1.2);
    }else{
      path('M12 47 L28 35 L69 23 L87 32 L79 61 L34 81 L15 68 Z',glaze);
      path('M12 47 L58 31 L87 32 L72 46 L30 63 Z',metal);
      path('M30 63 L34 81 M72 46 L79 61 M17 64 L28 71 M39 69 L66 57',null,ink,1.4);
      stamp(51,45,.76,tone(40,30));
    }
    const url=canvas.toDataURL('image/png');
    if(cache.size>=192)cache.delete(cache.keys().next().value);
    cache.set(signature,url);return url;
  }
  return {render};
})();
