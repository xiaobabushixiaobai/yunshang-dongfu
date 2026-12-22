// Layout in walkable ground coordinates. A façade is anchored at its front step.
window.QingheVillage=(life,land)=>{
  const things=[],walls=[],decor=[];
  function building(img,x,z,w,name,action,recipe){
    things.push({img,x,z,w,name,action,recipe});
    walls.push({x,z:z-.85,rx:w*.397,rz:1.65})
  }
  building('home-2',0,-7.9,10.85,'住宅','休息至明年');
  building('alchemy-2',-10.88,-6.28,7.96,'炼丹房','炼制草露丸',life.recipes[0]);
  building('forge-1',11.26,-6.73,8.34,'炼器房','锻造铁钉',life.recipes[1]);
  building('bagua-2',23.7,-5.54,8.06,'制符坊','绘制聚气符',life.recipes[2]);
  building('terrace-2',-23.22,-5.12,7.06,'修炼阵','静修至明年');
  building('gate-0',0,16.72,10.15,'大门','返回主菜单');

  function prop(key,x,z,w,r=0,flip=false,frame=0){
    const img=key==='wood'?key:'decoration-'+key;
    if(life.plots.some(p=>Math.abs(p.x-x)<1.04+r&&Math.abs(p.z-z)<1+Math.min(1.1,r*.64+.22)))return false;
    decor.push({img,x,z,w,tree:key==='blossom'||key==='wood',prop:true,flip,frame});
    if(r)walls.push({x,z,rx:r,rz:Math.min(1.1,r*.64+.22)});
    return true
  }
  // West garden with a bamboo spring and the meditation circle.
  prop('waterfall',-23.44,4.06,6.42,2.1);
  prop('bamboo',-28.24,7.85,3.42,1.1);
  prop('blossom',-28.48,-3.22,5.27,1.51,true);
  prop('incense',-18.38,-6.27,3.8,1.04);
  prop('lantern',-26.29,-1.11,.93,.33);
  prop('lantern',-20.29,-1.11,.93,.33);
  prop('cranes',-19.75,10.38,3.08,1);
  prop('bamboo',-6.45,-6.01,2.58,.8,true);
  // East garden and the passage through the wisteria arch.
  if(!life.plots.some(p=>Math.abs(p.x-18.5)<2.9&&Math.abs(p.z+4.17)<1.56)){
    prop('moon-gate',18.5,-4.17,4.24);
    for(const sign of [-1,1])walls.push({x:18.5+sign*1.35,z:-4.17,rx:.51,rz:.56})
  }
  prop('blossom',28.79,-2.86,5.24,1.53);
  prop('runnel',25.21,-2.66,2.63,.96);
  prop('armillary',21.8,9.21,4.25,1.3);
  prop('bamboo',17.38,9.79,3.92,1.24);
  prop('lantern',21.34,-2.51,.95,.34);
  prop('fountain',28,4.19,4.15,1.56);
  // Hall, the two work yards and the southern approach.
  for(const sign of [-1,1]){
    prop('lantern',sign*2.1,-1.85,.87,.32);
    prop('lantern',sign*1.91,7.81,.79,.29);
    prop('lion',sign*6.82,16.09,3.5,1.15,sign<0);
    prop('blossom',sign*14.77,10.85,sign>0?5.27:6.32,1.56,sign>0);
    for(let i=0;i<2;i++){
      prop('fence',sign*(10.12+i*2.21),14.3,2.29,.98);
      prop('fence',sign*(5.18+i*2.07),-5.04,2.12,.88)
    }
  }
  prop('bamboo',6.45,-5.94,2.32,.8);
  prop('runnel',-12.88,-3.96,2.52,.85);
  prop('blossom',-6.53,-10.06,6.11,1.42);
  prop('wood',7.04,-10.42,5.45,.67,true,2);
  prop('wood',-14.69,-10.08,6.17,.61,true,2);
  prop('blossom',14.66,-10.01,5.25,1.39,true);
  prop('wood',18.93,-10.72,6.01,.62,false,3);
  prop('wood',-19.17,-10.97,5.22,.65,true,2);
  prop('wood',-20.25,-11.5,4.28,.55,false,2);
  // A deliberately irregular border. Keep the gate, vistas and both wings open.
  let seed=277;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  for(let i=0;i<54;i++){
    const a=(i+rand()*.62)*Math.PI/27;
    const {x,z}=land.edge(a,.90+rand()*.077);
    if((z>11&&Math.abs(x)<27)||(z< -13.5&&Math.abs(x)<10)||(x>24&&z>5)||things.some(b=>Math.hypot(x-b.x,z-b.z)<b.w*.44)||
       [...decor,...life.nodes].some(d=>Math.hypot(d.x-x,d.z-z)<2.41))continue;
    const frame=[2,3,2,2,2,4,3,2][i%8];
    if(i%7===2)prop('blossom',x,z,4.74+rand()*1.39,1.31,i%2===1);
    else prop('wood',x,z,3.28+rand()*2.48,.52,i%2===1,frame)
  }
  return {things,walls,decor}
};
