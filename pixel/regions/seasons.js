(() => {
  'use strict';
  const skies=[
    ['#87b9cb','#c4d9cf','#f8e5c9'],['#508fac','#91c9d4','#e3e6b8'],
    ['#8096b4','#dbb698','#f8d797'],['#889eb8','#b6c9da','#e7eced']
  ];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const surfaces=new WeakMap();
  // A transparent colour layer derived from the actual opaque pixels of each illustrated island.
  // Warm stone, timber and banners keep their material colours. Snow catches exposed upper edges.
  function surface(img,frame,floor,season,site) {
    if (season===2) return null;
    let cached=surfaces.get(img);
    if (!cached) {cached=new Map();surfaces.set(img,cached);}
    const key=season+':'+floor+':'+site;
    if (cached.has(key)) return cached.get(key);
    const scale=img.naturalWidth/2560;
    const rect=frame?frame.map(v=>v*scale):[0,0,img.naturalWidth,img.naturalHeight];
    const out=document.createElement('canvas');out.width=768;out.height=Math.max(1,Math.round(768*rect[3]/rect[2]));
    const c=out.getContext('2d',{willReadFrequently:true});c.drawImage(img,...rect,0,0,out.width,out.height);
    const im=c.getImageData(0,0,out.width,out.height), data=im.data, alpha=new Uint8Array(out.width*out.height);
    for (let i=0;i<alpha.length;i++) alpha[i]=data[4*i+3];
    const groundY=Math.round(floor*out.height);
    for (let i=0;i<alpha.length;i++) {
      const j=i*4,x=i%out.width,y=Math.floor(i/out.width);
      const r=data[j],g=data[j+1],b=data[j+2];data[j+3]=0;
      if (alpha[i]<118 || y>groundY+12) continue;
      const light=(.34*r+.5*g+.16*b), noise=((x>>2)*37+(y>>2)*17)%53;
      const u=x/out.width,v=y/out.height;
      const maple=site===1 && v<.43 && u>.31 && u<.69 && r>g*1.54 && r>b*1.4 && r>65;
      const petals=site===7 && u>.49 && u<.72 && v<.41 && r>g*1.12 && r>b*.92;
      const houseGarden=site===5 && (u<.32 || u>.78) && v>floor*.47 && r>g*1.65 && r>b*1.5;
      const foliage=maple || petals || houseGarden || (g>r*.80 && g>b*1.32 && g>57) || (g>r*.49 && r>b*1.9 && r>107 && (x<out.width*.28 || x>out.width*.73));
      let colour=null,opacity=.8;
      if (season===3) {
        const above=i-out.width*(2+Math.floor(noise/16));
        const top=above<0 || alpha[above]<55;
        if (top && light>55) {colour=[217+light*.13,228+light*.09,236+light*.06];opacity=.98;}
        else if (foliage) {colour=[91+light*.74,113+light*.69,132+light*.62];opacity=.96;}
        else if(site===5 && u>.22 && u<.79 && v<floor*.48 && r>140 && g>88 && light>108) {colour=[144+light*.42,167+light*.34,185+light*.28];opacity=.92;}
        else if (Math.abs(y-groundY)<5 && light>117) {colour=[197,219,227];opacity=.75;}
      } else if (foliage && season===0) {
        const cluster=Math.sin((x>>2)*.19+(y>>2)*.46)+Math.cos((y>>2)*.25-(x>>2)*.38);
        colour=(maple || petals || houseGarden) && cluster>-.70 ? [134+light*.76,86+light*.65,111+light*.64] : light>130 && cluster>1.15 ? [250,163+light*.22,184+light*.21] : [42+light*.61,77+light*.68,43+light*.43];
        if (maple || houseGarden) opacity=.97;
      } else if (foliage && season===1) {colour=[24+light*.44,61+light*.65,45+light*.35];opacity=.97;}
      if (!colour) continue;
      data[j]=colour[0];data[j+1]=colour[1];data[j+2]=colour[2];data[j+3]=alpha[i]*opacity;
    }
    c.putImageData(im,0,0); cached.set(key,out);return out;
  }
  const hash=n=>{const v=Math.sin(n*127.1+71.53)*43758.5453;return v-Math.floor(v);};
  const mod=(v,r)=>(v%r+r)%r;
  const tile=240;
  const motifs=new Map();
  function motif(season,variant){
    const key=season*2+variant;
    if(motifs.has(key))return motifs.get(key);
    const stamp=document.createElement('canvas');stamp.width=stamp.height=40;
    const c=stamp.getContext('2d');c.translate(20,20);
    if(season===1){
      const light=c.createRadialGradient(0,0,0,0,0,17);
      light.addColorStop(0,'#ffffbb');light.addColorStop(.2,'#ffec6c');
      light.addColorStop(.48,'#e1bd475f');light.addColorStop(1,'#f8d35300');
      c.fillStyle=light;c.fillRect(-18,-18,36,36);
    }else if(season===3){
      c.strokeStyle='#92b6cc';c.lineWidth=3;c.lineCap='round';
      for(const width of [3,1.5]){
        c.lineWidth=width;if(width<2)c.strokeStyle='#fff';
        c.beginPath();
        for(let i=0;i<6;i++){
          c.moveTo(0,0);c.lineTo(0,-10);c.moveTo(-3,-6);c.lineTo(0,-3);c.lineTo(3,-6);c.rotate(Math.PI/3);
        }
        c.stroke();
      }
    }else{
      c.fillStyle=season===0?(variant?'#f2aca3':'#ffcfbf'):(variant?'#d57449':'#e9a455');
      c.strokeStyle=season===0?'#b76862':'#995731';c.lineWidth=1.5;c.beginPath();c.moveTo(-9,4);
      c.bezierCurveTo(-9,-4,-2,-12,9,-8);
      if(season===0)c.quadraticCurveTo(5,-3,10,-4);
      c.bezierCurveTo(9,4,0,10,-9,4);c.fill();c.stroke();
      c.beginPath();c.moveTo(-8,4);c.quadraticCurveTo(0,1,6,-5);c.stroke();
    }
    motifs.set(key,stamp);return stamp;
  }
  function air(c,season,time,cam,w,h){
    const t=reduced.matches?0:time*.001, density=reduced.matches?2:[4,4.5,4.5,6.5][season];
    c.save();
    // The camera only culls tiles. Positions and phases belong to the world.
    for(let row=Math.floor((cam.y-12)/tile);row<=Math.floor((cam.y+h+12)/tile);row++){
      for(let col=Math.floor((cam.x-12)/tile);col<=Math.floor((cam.x+w+12)/tile);col++){
        // Odd counts alternate between neighbours, stable as the camera moves.
        const count=Math.floor(density+((row+col)&1)*.5);
        for(let i=0;i<count;i++){
          const id=row*1763+col*271+i*13,z=.55+hash(id)*.45;
          const phase=t*z+hash(id+1)*90;
          const u=mod(hash(id+2)*tile+Math.sin(phase*.8)*11+phase*[9,1,14,6][season],tile);
          const v=mod(hash(id+3)*tile+phase*[8,-2,13,16][season],tile);
          const edge=Math.min(1,u/12,v/12,(tile-u)/12,(tile-v)/12);
          const size=(season===1?15:season===3?12:16)*z;
          c.save();c.translate(col*tile+u,row*tile+v);
          c.rotate(Math.sin(phase*.9)*.85+hash(id+4)*3);
          c.globalAlpha=edge*(season===1?.48+.52*(1+Math.sin(phase*2))/2:.9);
          c.drawImage(motif(season,i%2),-size/2,-size/2,size,size);c.restore();
        }
      }
    }
    c.restore();
  }
  window.DongfuSeasons={skies,surface,air};
})();
