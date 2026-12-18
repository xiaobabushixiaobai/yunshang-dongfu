// A painted 2D map. Ground, pointer hits and pathfinding share a single outline.
window.QingheLand=canvas=>{
  'use strict';
  const {sin,cos,abs,max,min,hypot,PI,atan2}=Math,tau=PI*2;
  const span=32.65,depth=18.8;
  function boundary(a){
    const r=(abs(cos(a)/span)**3.3+abs(sin(a)/depth)**3.3)**(-1/3.3);
    return r+.51*sin(9*a-.3)+.27*sin(17*a)+.18*cos(33*a)+.09*cos(55*a)
  }
  function edge(a,t=1){
    const r=boundary(a)*t;
    return {x:r*cos(a),z:r*sin(a)}
  }
  const coast=(x,z)=>boundary(atan2(z,x))-hypot(x,z);
  const water=(x,z,margin=0)=>hypot((x+23.28)/(4.67+margin),(z-6.73)/(3.05+margin))<1;
  function project(v,x,z,y=0){
    const u=x-v.x,t=z-v.z,d=u*v.sin+t*v.cos;
    return {x:v.w*.5+(u*v.cos-t*v.sin)*v.pixels,y:v.h*.5+(d*v.s-y)*v.pixels,scale:v.pixels,d}
  }
  function unproject(v,x,y){
    const u=(x-v.w*.5)/v.pixels,t=(y-v.h*.5)/(v.pixels*v.s);
    return {x:v.x+u*v.cos+t*v.sin,z:v.z-u*v.sin+t*v.cos}
  }
  const paths=[
    [[0,-8.45],[0,-3.81],[.05,-.25],[-.24,5.33],[0,9.92],[0,16.91]],
    [[-23.3,-5.62],[-20.3,-3.88],[-16.5,-3.94],[-10.85,-4.66],[-7.15,-3.39],[-3.59,-3.31],[0,-3.81],
     [3.82,-3.7],[7,-3.08],[11.27,-4.31],[15.02,-3.66],[18.42,-3.18],[21.16,-3.71],[23.7,-5.68]],
    [[-10.85,-4.66],[-10.88,-6.4]],[[11.27,-4.31],[11.27,-6.78]]
  ];
  const trail=[];
  paths.forEach((row,j)=>{
    for(let i=1;i<row.length;i++){
      const [x,z]=row[i-1],dx=row[i][0]-x,dz=row[i][1]-z,n=Math.ceil(hypot(dx,dz)/.46);
      for(let k=0;k<n;k++)trail.push({x:x+dx*k/n,z:z+dz*k/n,angle:atan2(dz,dx),wide:!j})
    }
  });
  const road=(x,z)=>trail.some(o=>(x-o.x)**2+(z-o.z)**2<(o.wide?1.7:1.4)**2);
  let seed=571;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rand=(l,h)=>l+(h-l)*rnd(),choose=a=>a[Math.floor(rnd()*a.length)];
  const outline=new Path2D(),points=[];
  for(let i=0;i<600;i++){
    const p=edge(i*tau/600);
    outline.lineTo(p.x,p.z);points.push(p)
  }
  outline.closePath();
  // Bake the washes, fine meadow strokes, paving stones and lily pond just once.
  const map=document.createElement('canvas'),unit=56;
  map.width=70*unit;map.height=42*unit;
  const g=map.getContext('2d');
  g.translate(map.width/2,map.height/2);g.scale(unit,unit);
  function oval(x,z,w,h,ink,a=0){
    g.fillStyle=ink;g.beginPath();g.ellipse(x,z,w,h,a,0,tau);g.fill()
  }
  function wash(x,z,r,ink){
    const t=g.createRadialGradient(x,z,0,x,z,r);t.addColorStop(0,ink);t.addColorStop(1,ink.slice(0,7)+'00');
    oval(x,z,r,r,t)
  }
  function stroke(points,ink,w){
    g.beginPath();for(const [x,z] of points)g.lineTo(x,z);
    g.lineCap='round';g.lineJoin='round';g.strokeStyle=ink;g.lineWidth=w;g.stroke()
  }
  function blossom(x,z,r,color){
    oval(x+.015,z+.047,r*1.11,r*.8,'#43573163');
    for(let i=0;i<5;i++){
      const a=tau*i/5;
      oval(x+cos(a)*r*.53,z+sin(a)*r*.71,r*.55,r*.44,color,a)
    }
    oval(x,z,r*.35,r*.44,'#e7ac3d')
  }
  function slab(x,z,a,w,h){
    const b=min(w,h)*.51;
    const coords=[[-w+b,-h],[w-b,-h],[w,-h+b],[w,h-b],[w-b,h],[-w+b,h],[-w,h-b],[-w,-h+b]]
      .map(([u,v])=>[u+rand(-.049,.049),v+rand(-.04,.04)]);
    g.save();g.translate(x,z);g.rotate(a);g.scale(.91,.93);g.globalAlpha=.86;
    for(const [lift,ink] of [[.096,'#88725185'],[.048,'#ae9874'],[0,choose(['#e4d5b0','#f3e3bf','#f6e8c7','#ddd3bb','#ecdaba'])]]){
      g.fillStyle=ink;g.beginPath();for(const [u,v] of coords)g.lineTo(u,v+lift);
      g.closePath();g.fill()
    }
    stroke([coords[7],coords[0],coords[1],coords[2]],'#fffae1',.032);
    for(let i=0;i<7;i++)oval(rand(-w*.72,w*.72),rand(-h*.68,h*.68),rand(.012,.083),.018,'#a4865626',rand(-.42,.42));
    g.restore()
  }
  function pond(){
    g.save();g.translate(-23.28,6.73);g.scale(1,.653);
    const edge=new Path2D();
    for(let i=0;i<170;i++){
      const a=tau*i/170,r=4.65+.19*sin(5*a)+.096*sin(14*a);
      edge.lineTo(r*cos(a),r*sin(a))
    }
    edge.closePath();
    for(const [w,ink] of [[.75,'#b7ba74'],[.53,'#f8dda0'],[.24,'#a18d56']]){
      g.lineWidth=w;g.strokeStyle=ink;g.stroke(edge)
    }
    const t=g.createRadialGradient(0,-.75,0,0,0,5);
    ['#5fa09b','#7bc4b3','#a8dfc3','#e2edc7'].forEach((v,i)=>t.addColorStop([0,.58,.85,1][i],v));
    g.fillStyle=t;g.fill(edge);
    g.save();g.clip(edge);
    for(let i=0;i<255;i++)oval(rand(-4.8,4.8),rand(-4.8,4.8),rand(.05,.62),rand(.012,.051),choose(['#fffff970','#21758026','#b3efda52']));
    for(const [x,z] of [[2.53,.67],[-2.47,1.7],[.51,3.4],[-3.5,-1.27]]){
      for(let i=0;i<8;i++){
        const dx=x+rand(-1,1),dz=z+rand(-.76,.76),r=rand(.18,.48);
        oval(dx,dz+.09,r,r*.92,'#4b8179');oval(dx,dz,r,r*.9,choose(['#7fa96a','#abd278','#6eaa7c']));
        stroke([[dx,dz],[dx+.14,dz-r*.8]],'#dceda0',.018)
      }
      blossom(x,z,.33,'#fff2ec');blossom(x+.5,z-.05,.29,'#f9aeb8')
    }
    g.restore();g.restore()
  }
  g.save();g.clip(outline);
  g.fillStyle='#bdd37e';g.fillRect(-35,-21,70,42);
  for(let i=0;i<1120;i++)wash(rand(-33,33),rand(-19,19),rand(1,6.3),
    choose(['#5caa805b','#ebb75052','#fbea8c71','#8dc49365','#6ba17643','#ffefad6d']));
  for(const [w,color] of [[4.9,'#55845130'],[2.5,'#60885635'],[1.32,'#707b3d3d'],[.42,'#ffe398df']]){
    g.strokeStyle=color;g.lineWidth=w;g.stroke(outline)
  }
  for(let i=0;i<41000;i++){
    const x=rand(-34,34),z=rand(-20,20);
    oval(x,z,rand(.029,.36),rand(.015,.129),choose(['#fff6a733','#dcef993a','#ede6974e','#76954223','#5787541c']),rand(-1.1,1.1))
  }
  for(const p of trail)wash(p.x,p.z,p.wide?1.79:1.31,'#e3be7c9e');
  for(const [x,z] of [[0,-7.9],[-10.9,-6.28],[11.26,-6.73],[-23.22,-5.12],[23.7,-5.54],[0,16.6]]){
    wash(x,z,4.1,'#edc885cb');wash(x+1,z,2,'#ebcb89a5');wash(x-1,z,2,'#e2b5699d')
  }
  for(const p of trail){
    for(let i=0;i<25;i++){
      const x=p.x+rand(-1.03,1.03),z=p.z+rand(-.87,.87);
      oval(x,z,rand(.018,.139),rand(.015,.059),choose(['#bb864447','#ffefb374','#ae81503a']),rand(-1.26,1.26))
    }
  }
  for(let i=0;i<trail.length;i+=2){
    const p=trail[i],wide=p.wide;
    g.save();g.translate(p.x,p.z);g.rotate(p.angle);
    if(wide||rnd()>.64){
      slab(0,-.31,rand(-.086,.086),rand(.33,.407),rand(.185,.308));
      slab(.01,.31,rand(-.099,.099),rand(.26,.4),rand(.177,.3))
    }else slab(.02,rand(-.17,.17),rand(-.173,.173),.36,rand(.33,.48));
    g.restore()
  }
  // Narrow flower borders sit behind the split bamboo rails.
  for(const side of [-1,1])for(let i=0;i<97;i++){
    const x=side*rand(4.18,8.26),z=rand(-5.85,-5.04);
    oval(x,z,.18,.16,'#699150a3');
    for(let j=0;j<4;j++)oval(x+rand(-.15,.15),z+rand(-.23,.18),.19,.052,choose(['#788949','#a7c264','#c8d576']),rand(-1.4,1.4));
    blossom(x,z,rand(.1,.21),choose(['#fff7ea','#ffcf9c','#faaf8c','#fffdeb']))
  }
  for(let i=0;i<6300;i++){
    const x=rand(-33,33),z=rand(-19,19);
    if(road(x,z))continue;
    for(let j=0;j<5;j++){
      const u=x+rand(-.18,.18),v=z+rand(-.138,.138),r=rand(.065,.192);
      oval(u,v,r,r*.2,choose(['#628a4255','#6f8c3768','#f8ed8e9b','#fdfbb09e','#629a6086']),rand(-1.2,1.2))
    }
    if(rnd()<.047){
      const ink=choose(['#fffef3','#fffdec','#ffe69a','#ffd5ba','#fffaf0']);
      for(let k=0;k<6;k++)blossom(x+rand(-.42,.42),z+rand(-.38,.38),rand(.051,.128),ink)
    }
  }
  pond();
  g.restore();
  // Individual stone ribs and trailing greenery along the visible rim.
  const rocks=points.map(()=>({drop:rand(2.12,3.86),moss:rand(.12,.61),vein:rand(-.33,.31),
    tone:choose(['#9ba498','#859997','#a2a28e','#a6b0a0','#8e9f98','#acaf99'])}));
  const ctx=canvas.getContext('2d');
  let last='';
  function draw(v){
    const key=[v.x,v.z,v.pixels,v.yaw,v.s,canvas.width,canvas.height,v.w,v.h].join('|');
    if(last===key)return;
    last=key;
    ctx.setTransform(canvas.width/v.w,0,0,canvas.height/v.h,0,0);
    ctx.clearRect(0,0,v.w,v.h);
    const s=v.pixels;
    // Only the near side of the outline has a visible rock face.
    const ridge=points.map(p=>project(v,p.x,p.z));
    const face=(pts,ink,stroke)=>{
      ctx.beginPath();for(const p of pts)ctx.lineTo(p[0],p[1]);
      ctx.closePath();ctx.fillStyle=ink;ctx.fill();
      if(stroke){ctx.lineWidth=.018;ctx.strokeStyle=stroke;ctx.stroke()}
    };
    ctx.save();ctx.scale(s,s);
    ctx.lineJoin='round';
    for(let i=0;i<ridge.length;i++){
      const a=ridge[i],b=ridge[(i+1)%ridge.length];
      if(a.x<=b.x||a.x< -2*s||a.x>v.w+2*s||a.y>v.h+s||a.y< -4.3*s)continue;
      const {drop,moss,vein,tone}=rocks[i],x=a.x/s,y=a.y/s,l=b.x/s-.023,z=b.y/s;
      const mid=(x+l)*.5;
      const bottom=y+drop,tip=mid+vein;
      face([[x+.02,y-.08],[l,z-.08],[l-.13+vein,z+1.96],[tip-.09,bottom-.1],
        [tip,bottom],[tip+.15,bottom-.24],[x+.15+vein,y+1.64]],tone,'#6d8179');
      face([[x,y+.64],[mid,y+.94],[tip,bottom],[tip+.14,bottom-.29],[x+.13+vein,y+1.66]],'#5877844a');
      face([[x,y+.11],[l,z+.1],[l,z+.93],[mid+vein,y+1.44],[x+.06,y+.97]],'#b1a47a9c');
      face([[x+.02,y-.05],[l,z-.05],[l-.03,z+.29],[mid,y+moss+.15],[x+.03,y+.26]],'#82924c','#756d44');
      face([[x+.02,y-.04],[l,z-.04],[l,z+.18],[mid,y+moss],[x,y+.17]],'#d8cc6b');
      for(let j=1;j<4;j++){
        const u=l+(x-l)*j/4,t=z+(y-z)*j/4+.05;
        const len=moss*(1+.61*sin(i*j));
        face([[u-.048,t],[u+.057,t+.018],[u+.023,t+len*.57],[u-.055,t+len]],j===2?'#a7b655':'#f4de85')
      }
      if(i%7===1){
        const h=moss*2+.95;
        ctx.beginPath();ctx.moveTo(mid,y);ctx.quadraticCurveTo(mid-.2,y+.45,mid+.08,y+h);
        ctx.strokeStyle='#606d42';ctx.lineWidth=.026;ctx.stroke();
        for(let j=0;j<7;j++){
          const w=mid-.07+.13*(j/7)**3,t=y+h*(j+1)/8,off=j%2?.15:-.15;
          face([[w,t],[w+off,t-.055],[w+off*1.4,t+.15],[w+off*.4,t+.08]],j%2?'#a4ac54':'#c9cf65','#758146')
        }
      }
    }
    ctx.restore();
    ctx.save();
    ctx.translate(v.w*.5,v.h*.5);ctx.scale(s,s*v.s);ctx.rotate(v.yaw);
    ctx.translate(-v.x,-v.z);
    ctx.drawImage(map,-35,-21,70,42);
    ctx.restore()
  }
  return {draw,project,unproject,coast,edge,road,water,height:()=>0}
};
QingheLand.extent=35;
