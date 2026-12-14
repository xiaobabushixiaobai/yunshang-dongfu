// The anchors are in original atlas coordinates. Only detached details move.
window.DongfuSectLife=(()=>{
  'use strict';
  const tau=2*Math.PI;
  // x, y, width, height, hinge x, hinge y, max angle in radians.
  const hinges={
    gate:[[694,176,28,65,708,176,.15],[820,176,28,65,834,176,.15]],
    alchemy:[[800,360,104,53,810,413,.108]],
    repair:[[460,722,24,63,472,722,.17]],
    library:[[82,141,20,35,92,141,.15],[424,141,19,35,433,141,.15],
      [59,248,20,35,69,248,.12],[443,248,20,35,453,248,.12]],
    seeds:[[883,863,113,49,936,863,.044]],
    festoon:[[170,146,54,117,197,146,.12],[236,155,94,132,283,155,.1],[341,144,59,117,370,144,.12]],
    books:[[1411,446,58,123,1440,446,.09]]
  };
  function halo(c,x,y,r,opacity,cool=false){
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,cool?'#f2ffff':'#ffffe1');
    g.addColorStop(.32,cool?'#99f2eb':'#ffda65');
    g.addColorStop(1,cool?'#6cccee00':'#ff943200');
    c.save();c.globalAlpha*=opacity;c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
  }
  function smoke(c,x,y,h,t){
    c.save();c.lineCap='round';
    for(let i=0;i<2;i++){
      c.beginPath();c.moveTo(x+i*6,y);
      for(let j=1;j<=22;j++){
        const p=j/22,u=t*2.4-8*p+i*1.4;
        c.lineTo(x+i*6+h*p*(.18*Math.sin(u)+.24),y-p*h);
      }
      const fog=c.createLinearGradient(x,y,x,y-h);
      fog.addColorStop(0,'#ffe7c1ae');fog.addColorStop(.52,'#fffdfa98');fog.addColorStop(1,'#fff7f000');
      c.strokeStyle=fog;c.lineWidth=h*(i?.034:.07);c.stroke();
    }
    c.restore();
  }
  function furnace(c,x,y,t,forge){
    const pulse=.5+.22*Math.sin(12*t)+.15*Math.cos(19*t)+.13*Math.sin(7*t);
    halo(c,x,y-18,78,.52+.33*pulse);
    for(let i=-2;i<=2;i++){
      const a=x+i*13,u=t*9+i*4,b=6*Math.sin(u),w=13;
      const h=(1-i*i*.09)*(37+12*pulse+10*Math.cos(1.53*u));
      for(let j=0;j<2;j++){
        const v=h*(j?.66:1);
        c.fillStyle=j?'#fffbdc':'#ffae31';
        c.beginPath();c.moveTo(a-w,y);
        c.bezierCurveTo(a-w*1.4,y-v*.52,a+b+5,y-v*.54,a+b,y-v);
        c.quadraticCurveTo(a+w*1.4,y-v*.25,a+w,y);c.closePath();c.fill();
      }
    }
    for(let i=0;i<(forge?10:5);i++){
      const p=(t*(forge?1.45:.76)+i*.413)%1;
      c.fillStyle=i%2?'#ffd156':'#fffbe0';
      c.beginPath();c.arc(x+Math.sin(i*82)*(17+p*(forge?44:17)),y-14-p*68,(1-p)*4+.4,0,tau);c.fill();
    }
  }
  function disk(c,im,x,y,r,angle){
    c.save();c.translate(x,y);c.beginPath();c.arc(0,0,r,0,tau);c.clip();
    c.rotate(angle);c.drawImage(im,x-r,y-r,r*2,r*2,-r,-r,r*2,r*2);c.restore();
  }
  function draw(c,im,name,[sx,sy,sw,sh,feet],scale,x,y,time){
    const t=time*.001+x*.006+y*.013;
    const parts=hinges[name],pulse=.52+.17*Math.cos(t*3)+.08*Math.sin(t*5.2);
    c.save();c.scale(scale,scale);c.translate(-sx-sw/2,-feet);
    if(parts){
      c.save();c.beginPath();c.rect(sx,sy,sw,sh);
      for(const [a,b,w,h] of parts)c.rect(a,b,w,h);
      c.clip('evenodd');
    }
    c.drawImage(im,sx,sy,sw,sh,sx,sy,sw,sh);
    if(parts){
      c.restore();
      for(const [a,b,w,h,px,py,angle] of parts){
        c.save();c.translate(px,py);c.rotate(angle*(.77*Math.sin(t*2.58+a*.008)+.23*Math.sin(t*4.1)));
        c.translate(-px,-py);c.drawImage(im,a,b,w,h,a,b,w,h);
        if(name==='gate'||name==='library'||name==='festoon'||name==='books')halo(c,px,py+h*.36,w*.98,pulse);
        c.restore();
      }
    }
    switch(name){
      case 'alchemy':furnace(c,765,593,t,false);smoke(c,810,412,78,t);break;
      case 'forge':furnace(c,1278,594,t,true);break;
      case 'repair':
        // Keep the axle and timber supports in front of the moving spokes.
        c.save();c.beginPath();c.rect(290,811,127,85);c.rect(290,896,41,41);c.rect(377,896,41,41);c.clip();
        disk(c,im,353,877,57,t*.83);c.restore();
        DongfuBambooLife.flow(c,time,[[426,874,436,949,12,23,1]]);break;
      case 'hall':
        disk(c,im,260,173,26,t*.46);
        for(const u of [84,162,360,435])halo(c,u,u===84||u===435?275:259,39,pulse);break;
      case 'arrays':
        halo(c,259,517,84,pulse,true);
        for(let i=0;i<3;i++){
          const u=t*1.7+i*tau/3;
          halo(c,259+57*Math.cos(u),517+30*Math.sin(u)-36*Math.cos(u),13,.92,true);
        }
        break;
      case 'office':
        halo(c,1138,250,41,pulse);halo(c,1424,250,41,1-pulse);halo(c,1086,275,26,pulse);break;
      case 'tower':
        for(const [i,v] of [105,183,264].entries())halo(c,767,v,49,.45+.25*Math.sin(t*2.7-i*1.6));break;
      case 'house':halo(c,1167,234,64,pulse);halo(c,1391,234,64,.84-pulse);break;
      case 'arch':halo(c,625,570,29,pulse);halo(c,911,570,29,1-pulse);break;
      case 'seeds':
      case 'beasts':{
        const court=name==='beasts',cx=court?1281:759;
        for(const side of [-1,1])halo(c,cx+side*(court?138:144),court?846:871,38,pulse);
        for(let i=0;i<6;i++){
          const u=t*1.6+7*i;
          halo(c,cx+(i%2?-1:1)*(90+17*i)+16*Math.cos(u),918+23*Math.sin(.81*u),12,.59+.4*Math.cos(u),true);
        }
        break;
      }
      case 'incense':smoke(c,1280,511,119,t);break;
      case 'censer':smoke(c,766,462,150,t);break;
      case 'lamp':halo(c,1281,790,84,pulse);break;
      case 'tea':halo(c,462,496,43,pulse);smoke(c,303,564,69,t);break;
      case 'lanternTree':
        for(const [u,v] of [[1127,835],[1300,803],[1419,807]])halo(c,u,v,53,pulse);break;
      case 'arena':
        for(const side of [-1,1]){
          const u=t*1.74+side;
          halo(c,258+side*68*Math.cos(u),570+10*Math.sin(u),20,.88);
        }
        break;
    }
    c.restore();
  }
  return {draw,halo,smoke,furnace};
})();
