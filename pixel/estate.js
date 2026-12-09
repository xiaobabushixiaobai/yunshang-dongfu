(() => {
  'use strict';
  const rice=(type,lv,n)=>({type,lv,n});
  const standard=['低级','中级','高级','豪华'];
  const workshop=['损坏','初级','中级','高级','豪华'];
  const expansion=[
    [rice('wood',2,5),rice('ore',2,4)],
    [rice('wood',3,5),rice('ore',3,5),{type:'crop',n:3}],
    [rice('wood',4,6),rice('ore',4,6),rice('land',3,2)]
  ];
  const buildings={
    home:{
      key:'u:sprite_1795675981336_4', label:'住宅小屋', npc:'葛青禾', role:'洞府管事',
      start:1,names:standard,
      costs:[[rice('wood',1,5),rice('ore',1,3)],
        [rice('wood',2,5),rice('ore',2,4),{type:'crop',n:3}],
        [rice('wood',3,6),rice('ore',3,5),rice('land',2,2)]]
    },
    farm:{label:'灵植园',start:1,names:standard,costs:expansion},
    terrace:{label:'修炼阵',start:1,names:standard,costs:expansion},
    talismans:{
      label:'制符坊',names:workshop,
      costs:[[rice('wood',1,3),rice('ore',1,4)],...expansion]
    },
    nursery:{
      label:'灵兽园',names:workshop,
      costs:[[rice('wood',1,5),rice('ore',1,2)],...expansion]
    },
    alchemy:{
      key:'u:sprite_1795675981419_6', label:'炼丹房', npc:'陶炉生', role:'丹炉匠',
      names:workshop,
      costs:[[rice('wood',1,4),rice('ore',1,3),{type:'coin',n:12}],
        [rice('ore',2,4),rice('herb',2,4),{type:'crop',n:3}],
        [rice('ore',3,5),rice('herb',3,5),rice('sky',2,2)],
        [rice('ore',4,6),rice('herb',4,6),rice('sky',3,2)]]
    },
    forge:{
      key:'u:sprite_1795675981378_5', label:'炼器房', npc:'桑铁衣', role:'器坊匠',
      names:workshop,
      costs:[[rice('wood',1,4),rice('ore',1,5),{type:'coin',n:12}],
        [rice('wood',2,4),rice('ore',2,6),rice('land',1,2)],
        [rice('ore',3,6),rice('wood',3,5),rice('land',3,2)],expansion[2]]
    }
  };
  // A construction fee is paid with the materials at the same work order.
  const constructionFees=[12,24,45,72];
  const repairFee=500;
  for(const building of Object.values(buildings)){
    building.costs=building.costs.map((cost,i)=>cost.some(c=>c.type==='coin')?cost:[
      ...cost,{type:'coin',n:constructionFees[i+(building.start||0)]}
    ]);
  }
  for(const building of Object.values(buildings))building.costs.forEach((cost,i)=>{
    const fee=cost.find(c=>c.type==="coin");
    fee.n=i===0 && !building.start?repairFee:fee.n*10;
  });
  const roomSizes=[[6,4],[8,5],[10,6],[12,7]];
  const furniture={
    bed:{name:'木榻',w:2,h:2,level:1}, table:{name:'茶几',w:2,h:1,level:1},
    shelf:{name:'藏书架',w:2,h:1,level:2}, incense:{name:'铜香炉',w:1,h:1,level:4},
    lantern:{name:'落地灯',w:1,h:1,level:1}, bamboo:{name:'盆竹',w:1,h:1,level:3}
  };
  const finishes=[['wood','暖木',1],['slate','青砖',2],['jade','浅玉',3]];
  function drawRepair(c,b,footY,label,getImage){
    const image=getImage('estate-scaffold','pixel/estate/repair-scaffold.webp');
    if(!image?.naturalWidth)return;
    const aspect=image.naturalWidth/image.naturalHeight;
    const w=Math.min(b.w*.64,b.h*.64*aspect),h=w/aspect;
    // The feet of the scaffold sit on the building's own platform, even after an editor move.
    const x=b.x+(b.w-w)/2,y=footY+Math.min(8,b.h*.05)-h;
    c.save();c.globalAlpha*=b.alpha??1;
    c.drawImage(image,x,y,w,h);
    if(label){
      const title=label+' · 待修缮';
      c.font='bold 10px GameUI, "Microsoft YaHei UI", sans-serif';c.textAlign='center';
      const width=c.measureText(title).width+10,cx=x+w*.51,cy=y+h*.48;
      c.fillStyle='#755e44';c.fillRect(cx-width/2-1,cy-8,width+2,16);
      c.fillStyle='#efe4c5';c.fillRect(cx-width/2,cy-7,width,14);
      c.fillStyle='#664a33';c.fillText(title,cx,cy+4);
    }
    c.restore();
  }
  window.DongfuEstate=Object.freeze({buildings,repairFee,roomSizes,furniture,finishes,drawRepair});
})();
