// 月铃涧. All coordinates are in world units. Each run is one uninterrupted
// walk even where the support changes from rock to a wooden span.
(() => {
  'use strict';
  const bounds={w:2880,h:1080};
  const gate={x:1176,y:650},exit={x:2580,y:322};
  const {walks,slabs,run}=DongfuValley.terraces();

  // Continuous riverbank catches every missed jump. The lower path reconnects
  // at the falls, the central court and the monastery.
  run(0,960,[480,'bank'],[860,'rock'],[1380,'bank'],[1770,'bridge'],[2370,'bank'],[2880,'rock']);
  run(0,796,[462,'rock']);
  run(828,814,[1104,'bridge'],[1408,'rock']);
  run(1840,806,[2360,'rock']);
  run(2500,774,[2880,'bank']);

  // The safe arrival court, with a bridge on each side.
  run(390,650,[730,'rock'],[1018,'bridge'],[1328,'jade'],[1608,'bridge'],[1960,'rock']);
  run(2220,622,[2494,'rock'],[2780,'bridge']);
  run(0,490,[300,'bank'],[650,'jade']);
  run(744,490,[996,'rock']);
  run(1560,490,[1810,'rock'],[2050,'bridge'],[2390,'jade']);

  // The little steps across the two gaps allow a running jump as an
  // alternative to descending into the grotto and using the far cloud steps.
  run(270,322,[580,'rock'],[858,'bridge']);
  run(894,322,[954,'rock']);
  run(990,322,[1220,'rock'],[1578,'jade'],[1830,'rock']);
  run(1864,322,[1976,'bridge']);
  run(2010,322,[2330,'bridge'],[2710,'bank']);
  run(644,156,[1140,'jade']);
  run(1720,156,[2230,'rock']);

  const stairs=[
    [182,960,796],[1090,960,814],[2015,960,806],[2740,960,774],
    [430,796,650],[1344,814,650],[1900,806,650],[2300,806,622],[2632,774,622],
    [572,650,490],[888,650,490],[1650,650,490],[2312,622,490],
    [370,490,322],[796,490,322],[1750,490,322],[2148,490,322],
    [802,322,156],[1054,322,156],[1788,322,156],[2180,322,156]
  ].map(([x,bottom,top])=>[[x,bottom],[x,top]]);

  const decks=[],spiritSites={};
  // Stable site numbers, independent of paint order. Keep roots, ore and
  // patrols within the actual walk, clear of doors and cloud landings.
  function site(id,x,y,w,type,level=1,spirit){
    const walk=walks.findIndex(([[a,h],[b]])=>h===y && x>=a && x+w<=b);
    if(walk<0)throw Error('月铃涧落点越界 '+id);
    decks.push({sourceIndex:id,x,y,w,walk,types:[type],level,count:1});
    if(spirit)spiritSites[207000+id]=[type,spirit];
  }
  site(1,976,650,70,'herb');
  site(2,1390,650,80,'ore');
  site(3,617,650,84,'wood');
  site(4,184,490,86,'wood',2);
  site(5,838,814,80,'ore');
  site(6,1205,814,84,'herb',2);
  site(7,260,796,84,'herb');
  site(8,307,960,84,'ore',2);
  site(9,928,960,84,'wood');
  site(10,1794,960,84,'herb',2);
  site(11,2420,960,84,'wood',2);
  site(12,2150,806,84,'ore',2);
  site(13,2710,774,84,'ore');
  site(14,1880,490,72,'herb');
  site(15,1660,322,78,'wood',2);
  site(16,470,322,84,'herb',2);
  site(17,680,156,90,'ore',2);
  site(18,2070,156,82,'herb',2);
  site(19,2402,322,78,'herb');
  site(20,2360,622,72,'wood');
  site(31,665,650,198,'land',1,'mushroom');
  site(32,1540,650,276,'land',1,'bamboo');
  site(33,470,960,365,'land',1,'turtle');
  site(34,1270,322,248,'sky',1,'moth');
  site(35,2370,622,260,'sky',1,'ray');
  site(36,1930,960,370,'land',1,'mushroom');
  site(37,66,796,165,'land',1,'bamboo');
  site(38,1740,156,274,'land',1,'turtle');
  site(39,1880,806,295,'sky',1,'ray');

  const props=[
    ['portal',gate.x,gate.y,125],['trialGate',exit.x,exit.y,132],
    ['pine',474,650,144],['lamp',1076,650,44],['lamp',1276,650,40],['pine',1884,650,141,true],
    ['pillars',78,490,150],['lamp',630,490,42],['lamp',951,490,39],
    ['pillars',2240,490,108],['lamp',1600,490,48],['lamp',2700,622,43],
    ['pine',656,322,144],['lamp',1148,322,45],['lamp',1590,322,39],['lamp',2678,322,49],
    ['pillars',955,156,120],['lamp',1738,156,44],['pine',1920,156,143,true],
    ['pillars',367,796,97],['lamp',1148,814,45],['lamp',1980,806,44],['pine',2824,774,138],
    ['pine',72,960,171,true],['lamp',456,960,40],['pillars',1266,960,101],
    ['lamp',1750,960,52],['lamp',2210,960,44],['pillars',2826,960,152]
  ];

  // Rectangles in the transparent atlases. Last ordinate is the surface
  // in source pixels, including a little moss in front of the walking line.
  const stone={
    rock:[40,103,1180,195,143],jade:[31,369,1190,249,401],
    bridge:[25,681,1200,209,718],bank:[26,945,1203,216,989]
  };
  const trim={
    portal:[12,24,600,547,552],pine:[620,54,631,510,546],
    pillars:[49,590,506,615,1175],lamp:[605,800,647,398,1176]
  };
  function backdrop(c,{x,y,w,h},dx,dy,layer){
    if(y+h>615){
      // The arches move between the far cliffs and the nearer cloud steps.
      const archWidth=bounds.w-.45*dx;
      const archY=662+.07*(y-dy);
      c.save();c.globalAlpha*=.42;
      c.drawImage(layer,.45*x,archY,archWidth,archWidth/3);
      c.restore();
      const mist=c.createLinearGradient(0,archY,0,bounds.h);
      mist.addColorStop(0,'rgba(19,64,89,0)');
      mist.addColorStop(.75,'rgba(19,64,89,.34)');
      mist.addColorStop(1,'rgba(17,39,64,.81)');
      c.fillStyle=mist;c.fillRect(x,archY,w,bounds.h-archY);
    }
  }
  const {prepare,paint}=DongfuValley.scenery({stairs,dir:'moon',sky:'moon',ledges:'ledges',decor:'ruins',
    depth:'depth',bounds,stone,trim,slabs,props,backdrop});
  window.DongfuRegionTerrain.wildMoon={
    name:'月铃涧',bounds,walks,stairs,gate,exit,baseId:207000,grade:2,
    portal:{name:'月铃山门',width:114,height:106,rise:0,color:'#fff5ac'},
    decks,spiritSites,prepare,paint
  };
})();
