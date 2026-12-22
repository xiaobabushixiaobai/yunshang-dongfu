// The far layer follows the landscape's camera, never the walkable front plane.
window.DongfuSkyLife=(()=>{
  'use strict';
  // Body anchors in the six painted cells. The second row leaves room for the downstroke.
  const cranes=new Image();
  cranes.src=new URL('tianlan/cranes.webp',document.currentScript.dataset.moduleUrl||document.currentScript.src).href;
  const stroke=[2,1,0,0,1,2,3,4,5,2];
  function crane(c,x,y,dir,size,t){
    if(!cranes.naturalWidth)return;
    // Three strokes followed by a short glide, with a slight lift from the downstroke.
    const cycle=t*1.08%4.45,frame=cycle<3?stroke[Math.floor(cycle*10)%10]:2;
    const cell=cranes.naturalWidth/3,k=43*size/512;
    c.save();c.translate(x,y+Math.sin(t*2.1)*.65*size);c.scale(dir*k,k);
    c.drawImage(cranes,frame%3*cell,frame<3?0:cell,cell,cell,
      -[260,246,255,260,246,255][frame],frame<3?-343:-216,512,512);
    c.restore();
  }
  function draw(c,view,dx,dy,festival,time){
    const {x,y,w,h}=view,t=(time??0)*.001;
    const wide=w+dx*.53,high=h+dy*.36;
    c.save();c.translate(x*.47,y*.64);
    // Curling wisps cross in front of the falls, but behind all platforms.
    // Share the odd eleventh wisp between two passes. The extra travel
    // is entirely off screen, so it never fades in or out in the viewport.
    for(let i=0;i<6;i++){
      const width=90+i*31%115;
      const px=(wide*.61+i*517+t*(6.2+i%4*2.2))%((wide+230)*(i===5?2:1))-215;
      const py=high*(.09+((i*337)%810)/1000)+Math.sin(t*.4+i)*3;
      if(px+width<x*.53||px>x*.53+w)continue;
      c.globalAlpha=.20+.04*(i%4);
      const hd=festival.naturalWidth/1536;
      c.drawImage(festival,521*hd,730*hd,474*hd,181*hd,px,py,width,width*181/474);
    }
    if(time!=null)for(let i=0;i<4;i++){
      const dir=i%2?-1:1,span=wide+230;
      const progress=(span*(.54+i*.258)+t*(31+i*4))%span;
      const px=(dir===1?progress:span-progress)-115;
      const py=high*(.17+i*.184)+Math.sin(t*.59+i)*8;
      if(px+120<x*.53||px-120>x*.53+w||py+50<y*.36||py-50>y*.36+h)continue;
      c.globalAlpha=.84;
      for(let j=0;j<(i%2?3:5);j++){
        const row=Math.ceil(j*.5),height=py+(j%2?1:-1)*row*11;
        crane(c,px-row*(j%2?28:36)*dir,height+Math.sin(t*1.3+i+j)*3,dir,(1-row*.12)*(.92-i*.045),t+i+j*.52);
      }
    }
    c.restore();
  }
  return {draw,crane};
})();
