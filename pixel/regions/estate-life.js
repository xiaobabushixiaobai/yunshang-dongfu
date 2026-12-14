// Local positions are measured on the final cutouts at 300 units wide.
// The caller handles world placement, mirrors and the static contact shadow.
window.DongfuEstateLife=(()=>{
  'use strict';
  const {halo,smoke,furnace}=DongfuSectLife;
  // Left, top, width, height, hinge x, maximum rotation, optional lamp centre.
  // Each rectangle isolates a hanging part against transparent space.
  const swings={
    'home-0':[[21,85,21,49,36,.10]],
    'home-1':[[9,83,24,49,21,.14,101],[266,83,25,49,279,.12,101]],
    'home-3':[[36,46,19,35,49,.11],[219,51,22,28,231,.08]],
    'farm-0':[[95,81,20,36,105,.18],[115,81,18,24,124,.14]],
    'farm-1':[[6,60,24,46,18,.14,76],[171,73,19,22,180,.14]],
    'farm-2':[[73,72,23,28,84,.10,84]],
    'farm-3':[[68,73,18,26,77,.11,84],[97,73,18,26,106,.09,84]],
    'alchemy-1':[[1,102,26,49,15,.12,117]],
    'terrace-1':[[167,37,26,49,180,.14,51]],
    'bagua-0':[[274,111,18,38,283,.14]],
    'bagua-1':[[247,96,41,56,267,.043]],
    'gate-0':[[106,64,8,21,110,.18],[185,64,9,21,190,.18]]
  };
  // The painted plume starts immediately above each chimney rim.
  const flues=[null,[[190,41,252]],[[172,38,240]],[[65,27,111],[230,27,260]],[[48,43,94],[242,43,294]]];
  const lights={
    'home-0':[[94,123],[219,123]],'home-1':[[87,106],[218,106]],
    'home-2':[[83,112],[226,112]],'home-3':[[79,137],[231,137],[155,68]],
    'gate-0':[[12,114],[288,114],[238,94]],
    'nursery-2':[[112,98],[195,98]],'nursery-3':[[31,117],[285,117]],
    'terrace-1':[[52,105],[245,105]],'terrace-2':[[56,109],[258,109]],
    'terrace-3':[[34,118],[64,101],[250,101],[281,118]],
    'bagua-1':[[211,90]],'bagua-2':[[110,96],[187,96]],'bagua-3':[[102,105],[180,105]],
    'bagua-4':[[17,114]],'alchemy-2':[[92,110],[213,110]]
  };
  const circles={
    'forge-2':[57,160,19,.74],'forge-3':[43,130,18,.78],
    'terrace-2':[157,86,40,-.5],'terrace-3':[156,90,35,-.57],
    'bagua-3':[141,105,15,-.38],'nursery-4':[151,132,25,-.42]
  };
  function spin(c,im,unit,[x,y,r,speed],t){
    c.save();c.translate(x,y);c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.clip();c.rotate(t*speed);
    c.drawImage(im,(x-r-1)*unit,(y-r-1)*unit,(r+1)*2*unit,(r+1)*2*unit,-r-1,-r-1,2*r+2,2*r+2);c.restore();
    if(speed<0)halo(c,x,y,r*1.3,.28+.14*Math.cos(2.47*t),true);
  }
  function water(c,x,y,w,h,t){
    c.save();c.lineWidth=1.5;
    for(let i=0;i<5;i++){
      const p=(t*1.4+i*.39)%1,px=x+Math.sin(i*7)*w*.27;
      c.globalAlpha=.66*Math.sin(Math.PI*p);c.strokeStyle='#fffef2';
      c.beginPath();c.moveTo(px,y+p*h);c.lineTo(px+.6,y+p*h+4);c.stroke();
    }
    const u=t*1.3%1;
    c.globalAlpha=.68*(1-u);c.beginPath();c.ellipse(x,y+h+3,w*(.4+u),1+u*2,0,0,Math.PI*2);c.stroke();
    c.restore();
  }
  function draw(c,im,name,w,h,clock){
    const [role,level]=name.split('-'),n=Number(level);
    if(!Number.isInteger(n)){c.drawImage(im,0,0,w,h);return;}
    const unit=im.naturalWidth/300,H=im.naturalHeight/unit,t=clock*.001+n*.91+role.length*.4;
    const parts=swings[name],vents=role==='forge'&&flues[n];
    c.save();c.scale(w/300,h/H);
    if(parts||vents){
      c.save();c.beginPath();c.rect(0,0,300,H);
      if(parts)for(const [x,y,a,b] of parts)c.rect(x,y,a,b);
      if(vents)for(const [x,y,end] of vents)c.rect(x-13,0,end-x+13,y);
      c.clip('evenodd');c.drawImage(im,0,0,300,H);c.restore();
      if(parts)for(const [x,y,a,b,px,sway,bulb] of parts){
        c.save();c.translate(px,y);c.rotate(sway*(.77*Math.sin(2.26*t+px*.007)+.23*Math.sin(3.7*t)));
        c.drawImage(im,x*unit,y*unit,a*unit,b*unit,x-px,0,a,b);
        if(bulb)halo(c,0,bulb-y,17,.43+.14*Math.sin(t*3));
        c.restore();
      }
      if(vents)for(const [x,y,end] of vents){
        const phase=t*1.87+x;
        c.save();c.translate(x,y);
        c.rotate(.13*Math.sin(phase)+.055*Math.sin(phase*1.71));
        c.drawImage(im,(x-13)*unit,0,(end-x+13)*unit,y*unit,-13,-y,end-x+13,y);
        c.restore();
      }
    }else c.drawImage(im,0,0,300,H);
    // Move the loose ends, leaving the cord and the upper folds fixed.
    if(name==='bagua-2'||name==='bagua-3'||name==='bagua-4'){
      const slips=n===2?[[109,109],[187,109]]:n===3?[[102,113],[180,113]]:[[76,112],[246,112]];
      for(const [x,y] of slips){
        const tag=n===4,half=tag?6:2,length=tag?24:15;
        c.save();
        c.fillStyle=tag?'#edcca1':'#f6debd';
        c.fillRect(x-half,y,half*2,length);
        c.translate(x,y);c.rotate(.15*Math.sin(t*3+x));
        c.drawImage(im,(x-half)*unit,y*unit,half*2*unit,length*unit,-half,0,2*half,length);
        c.restore();
      }
    }
    if(circles[name])spin(c,im,unit,circles[name],t);
    if(lights[name])for(const [x,y] of lights[name])
      halo(c,x,y,role==='home'?27:16,.33+.14*Math.sin(t*2.1+x)+.055*Math.sin(t*5.1));
    if(n>0&&role==='forge'){
      const [x,y,k]=[null,[140,173,.63],[156,174,.60],[148,141,.51],[149,154,.52]][n];
      c.save();c.translate(x,y);c.scale(k,k);furnace(c,0,0,t,true);c.restore();
    }
    if(n>0&&role==='alchemy'){
      const [x,y]=[null,[152,167],[154,165],[151,179],[154,169]][n];
      c.save();c.translate(x,y);c.scale(.31,.17);furnace(c,0,0,t,false);c.restore();
      halo(c,x,y-6,29,.38+.16*Math.sin(7.9*t));
      smoke(c,x-3,y-58,31,t);
    }
    if(role==='nursery'&&n>=3)water(c,n===3?244:234,n===3?121:116,13,n===3?16:30,t);
    if(name==='bagua-4')halo(c,159,109,37,.36+.24*Math.sin(t*2));
    c.restore();
  }
  return {draw};
})();
