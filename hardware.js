import * as T from 'three';
import {group,mesh,material,glow,box,cylinder,disc,torus,tube,label,alloy,graphite,rubber,copper,nickel,batch} from './geometry.js';
const board=material(0x15202a,.35,.49), ceramic=material(0x141723,.23,.49);
function impeller(){
 const pts=[],idx=[];for(let i=0;i<=12;i++){const f=i/12,r=.023+.067*f;
 for(let j=0;j<=4;j++){const s=j/4,a=-.85*f+.40*s+.17*f*f+.30*s*f;pts.push(r*Math.cos(a),r*Math.sin(a),.014*Math.sin(s*Math.PI)+.014*f-.017*s)}
 }for(let i=0;i<12;i++)for(let j=0;j<4;j++){const n=i*5+j;idx.push(n,n+5,n+6,n,n+6,n+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setIndex(idx);g.computeVertexNormals();return g
}
const bladeShape=impeller(),blade=material(0xafc3d6,.18,.39);blade.side=T.DoubleSide;
function boardFace(){
 const c=document.createElement('canvas');c.width=c.height=1024;const ctx=c.getContext('2d');ctx.fillStyle='#28332e';ctx.fillRect(0,0,1024,1024);
 let seed=421;const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 for(let i=0;i<105;i++){const x=random()*920,y=random()*950,run=12+random()*67,elbow=9+random()*35;
 for(let lane=0;lane<3+i%5;lane++){const d=lane*3.2;ctx.strokeStyle=i%4?'#485344':'#7a7560';ctx.lineWidth=1.3;
 ctx.beginPath();ctx.moveTo(x,y+d);ctx.lineTo(x+run,y+d);ctx.lineTo(x+run+elbow,y+elbow+d);ctx.lineTo(x+run+elbow+18,y+elbow+d);ctx.stroke();ctx.fillStyle='#a5a58e';ctx.fillRect(x+run+elbow+18,y+elbow+d,2,2)}}
 for(let i=0;i<120;i++){const x=random()*970,y=random()*980;ctx.strokeStyle='#89917d';ctx.strokeRect(x-2,y-2,14,7);ctx.fillStyle='#b4af98';ctx.fillRect(x,y,10,3);ctx.fillStyle='#434641';ctx.fillRect(x+2,y,6,3)}
 ctx.fillStyle='#b8bca7';ctx.font='16px monospace';for(const [x,y,t] of [[48,100,'CPU_PWR'],[583,96,'DIMM_A1'],[65,850,'PCIEX16'],[650,907,'SATA / 01'],[70,450,'SYS_FAN']])ctx.fillText(t,x,y);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;return new T.MeshStandardMaterial({map,metalness:.37,roughness:.65})
}
const enamel=material(0xc9d0dc,.51,.33), satin=material(0x909aab,.72,.28), white=material(0xdde1e7,.23,.43);
const ice=glow(0x54cdff,1.08), violet=glow(0xa58cff,1.12);
const coolant=new T.MeshPhysicalMaterial({color:0xb3edff,metalness:0,roughness:.08,transmission:.86,thickness:.039,ior:1.333,attenuationColor:0x2780b2,attenuationDistance:.085});
const chrome=material(0xc4d2e0,.96,.16);
const acrylic=new T.MeshPhysicalMaterial({color:0xb1d5e4,roughness:.07,metalness:.45,clearcoat:1,transparent:true,opacity:.16,depthWrite:false});
function fanHousing(){
 const s=new T.Shape(),r=.105,k=.017;s.moveTo(-r+k,-r);s.lineTo(r-k,-r);s.quadraticCurveTo(r,-r,r,-r+k);s.lineTo(r,r-k);s.quadraticCurveTo(r,r,r-k,r);s.lineTo(-r+k,r);s.quadraticCurveTo(-r,r,-r,r-k);s.lineTo(-r,-r+k);s.quadraticCurveTo(-r,-r,-r+k,-r);
 const hole=new T.Path();hole.absarc(0,0,.094,0,Math.PI*2,true);s.holes.push(hole);
 return new T.ExtrudeGeometry(s,{depth:.021,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.0015,bevelThickness:.001,curveSegments:26})
}
const housing=fanHousing();
// The diffuser is fixed to each housing; the impeller and its hub rotate inside it.
function diffuser(color){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=192;
 const ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(96,96,0,96,96,96);
 for(const [offset,alpha] of [[0,0],[.55,.015],[.70,.10],[.775,.36],[.81,.92],[.83,.56],[.875,.13],[.96,0],[1,0]]){
 g.addColorStop(offset,'rgba('+color+','+alpha+')')}
 ctx.fillStyle=g;ctx.fillRect(0,0,192,192);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 return new T.MeshBasicMaterial({map:texture,transparent:true,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false})
}
const blueDiffuser=diffuser('50,155,255'),lilacDiffuser=diffuser('146,101,255');
function screw(g,x,y,z,r=.005){
 disc(g,x,y,z,r,r*.44,chrome);box(g,x,y,z+r*.24,r*1.25,r*.19,.0006,graphite)
}
function fan(mount,x,y,z,scale,rotors,color){
 const g=group(mount,x,y,z);g.scale.setScalar(scale);mesh(g,housing,enamel,0,0,-.021);
 const wheel=group(g,0,0,-.008);wheel.userData.movable=true;
 for(let j=0;j<9;j++){mesh(wheel,bladeShape,blade).rotation.z=j*Math.PI*2/9}
 disc(wheel,0,0,.008,.031,.013,satin);disc(wheel,0,0,.016,.025,.004,graphite);
 torus(wheel,0,0,.019,.017,.0009,nickel);
 for(let i=0;i<3;i++){const m=box(wheel,(i-1)*.005,0,.0195,.002,.013,.0007,satin);m.rotation.z=-.42}
 batch(wheel);rotors.push(wheel);torus(g,0,0,.001,.0945,.0028,color);
 mesh(g,new T.PlaneGeometry(.231,.231),color===violet?lilacDiffuser:blueDiffuser,0,0,.004);
 for(const a of [-1,1])for(const b of [-1,1]){screw(g,.094*a,.094*b,.002,.0042);
 const strut=box(g,.053*a,.053*b,-.023,.12,.006,.003,graphite);strut.rotation.z=a*b*Math.PI/4}
}
function waterLine(parent,points){
 tube(parent,points,.0118,coolant);tube(parent,points,.0152,acrylic)
}
function fitting(parent,x,y,z,direction){
 const g=group(parent,x,y,z);if(direction==='front')g.rotation.x=Math.PI/2;if(direction==='right')g.rotation.z=-Math.PI/2;
 cylinder(g,0,0,0,.021,.021,.021,chrome,12);cylinder(g,0,.012,0,.0185,.0185,.010,graphite,32);
 cylinder(g,0,.019,0,.0195,.0195,.006,satin,32);
 for(let j=0;j<3;j++)cylinder(g,0,-.006+j*.005,0,.0214,.0214,.0014,graphite,36);
}
// Perforations are actual apertures in painted sheet metal.
function grille(parent,x,y,z,w,h,cols,rows,mat){
 const s=new T.Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();
 const spacing=w/(cols+1),radius=Math.min(spacing,h/(rows+1))*.29;
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
 const cx=-w/2+spacing*(i+1+(j%2)*.34),cy=-h/2+h*(j+1)/(rows+1);
 const hole=new T.Path();hole.absarc(cx,cy,radius,0,Math.PI*2,true);s.holes.push(hole)}
 mesh(parent,new T.ShapeGeometry(s,4),mat,x,y,z)
}
export function buildCase(room,loader){
 const pc=group(room,1.02,0,-.075);pc.rotation.y=-.23;
 const rotors=[],leds=[];
 for(const x of [-.307,.307])for(const z of [-.172,.172]){
 box(pc,x,.016,z,.093,.032,.069,rubber,.005);box(pc,x,.040,z,.103,.025,.08,satin,.004)}
 box(pc,0,.074,0,.752,.046,.483,enamel,.008);
 box(pc,0,.114,-.013,.726,.046,.452,graphite,.006);
 box(pc,0,.113,.219,.741,.066,.017,enamel,.004);
 grille(pc,-.145,.112,.229,.335,.043,28,3,satin);
 for(const x of [.163,.207]){box(pc,x,.118,.230,.025,.010,.003,rubber,.001);box(pc,x,.118,.232,.017,.002,.002,ice)}
 disc(pc,.284,.114,.231,.012,.003,graphite);torus(pc,.284,.114,.233,.008,.0012,ice);
 box(pc,0,.841,0,.756,.039,.488,enamel,.007);
 box(pc,0,.861,0,.55,.002,.274,graphite,.0005);
 box(pc,0,.815,-.014,.72,.015,.436,graphite,.003);
 const grilleTop=group(pc,0,.862,0);grilleTop.rotation.x=-Math.PI/2;
 grille(grilleTop,0,0,0,.545,.268,28,12,satin);
 box(pc,0,.456,-.225,.739,.739,.049,enamel,.004);
 for(const x of [-.358,.358])box(pc,x,.474,-.191,.019,.714,.039,satin,.003);
 box(pc,-.366,.472,.003,.014,.703,.447,enamel,.003);
 const rear=group(pc,-.352,.464,.03);rear.rotation.y=Math.PI/2;
 box(rear,0,0,-.002,.30,.56,.008,graphite);
 grille(rear,0,.094,.005,.22,.266,15,16,satin);
 for(let j=0;j<6;j++)box(rear,0,-.12-j*.022,.006,.247,.006,.003,satin);
 for(const y of [.146,.813]){
 box(pc,0,y,.229,.747,.009,.021,satin,.002);box(pc,0,y,.236,.708,.002,.006,rubber)}
 // The board and machined blocks occupy the backplane; the foreground stays open for the side entry.
 box(pc,-.054,.48,-.173,.578,.574,.017,board,.003);
 mesh(pc,new T.PlaneGeometry(.569,.567),boardFace(),-.054,.48,-.1625);
 // VRM heatsinks and rear I/O shield cover the power stages next to the CPU socket.
 box(pc,-.286,.594,-.129,.068,.206,.063,satin,.005);
 for(let j=0;j<16;j++)box(pc,-.286,.505+j*.0114,-.092,.057,.0035,.017,graphite);
 box(pc,-.162,.738,-.13,.185,.032,.06,satin,.004);
 for(let j=0;j<22;j++)box(pc,-.247+j*.008,.737,-.093,.0028,.029,.017,graphite);
 box(pc,-.108,.489,-.147,.253,.036,.023,graphite,.003);
 for(let j=0;j<19;j++){const fin=box(pc,-.219+j*.012,.489,-.13,.004,.03,.008,satin);fin.rotation.z=-.42}
 for(const x of [-.3,-.13,.04])for(const y of [.218,.745])screw(pc,x,y,-.151,.005);
 for(let j=0;j<11;j++){const x=-.286+(j%6)*.035,y=.717-Math.floor(j/6)*.035;
 disc(pc,x,y,-.149,.010,.018,satin);disc(pc,x,y,-.138,.008,.002,nickel)}
 for(const x of [-.053,-.027,-.001,.025]){
 box(pc,x,.601,-.130,.017,.187,.055,graphite,.003);box(pc,x,.601,-.100,.015,.181,.009,satin,.002);
 box(pc,x,.601,-.094,.008,.166,.004,violet,.001);for(let j=0;j<5;j++)box(pc,x,.543+j*.029,-.094,.015,.003,.003,graphite)}
 const badge=(image,x,y,z,w,h)=>{const map=loader.load(image);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8;
 mesh(pc,new T.PlaneGeometry(w,h),new T.MeshStandardMaterial({map,color:0xb8dcf4,roughness:.24,metalness:.60}),x,y,z)};
 box(pc,-.175,.589,-.131,.162,.148,.055,satin,.009);
 badge('cpu-block.webp',-.175,.589,-.101,.14,.132);
 box(pc,-.175,.589,-.096,.137,.129,.013,acrylic,.006);
 for(const a of [-1,1])for(const b of [-1,1])screw(pc,-.175+.074*a,.589+.063*b,-.097,.005);
 const gx=-.079,gy=.356;
 box(pc,gx,gy,-.085,.459,.17,.126,graphite,.006);
 for(let i=0;i<52;i++)box(pc,-.295+i*.0083,.444,-.079,.002,.014,.111,satin);
 box(pc,gx,gy,-.011,.465,.166,.023,enamel,.007);
 box(pc,gx,.439,-.002,.429,.003,.006,ice,.001);
 badge('gpu-block.webp',gx,gy,.003,.439,.149);
 box(pc,gx,gy,.007,.443,.148,.009,acrylic,.004);
 for(const x of [-.282,.121])for(const y of [.299,.411])screw(pc,x,y,.013,.006);
 box(pc,gx,.263,-.015,.448,.012,.099,alloy,.003);label(pc,'GRAPHICS   /   WATERBLOCK',gx,.26,.036,.235,.011);
 // Top radiator and three linked side intakes.
 const rad=group(pc,.228,.492,-.133);
 box(rad,0,0,-.04,.201,.608,.064,graphite,.004);
 for(let j=0;j<63;j++)box(rad,0,-.288+j*.0092,-.006,.183,.002,.013,alloy);
 for(let j=0;j<3;j++)fan(rad,0,(j-1)*.199,.015,.90,rotors,j===2?violet:ice);
 for(let j=0;j<3;j++)tube(pc,[[.317,.25+j*.198,-.118],[.332,.251+j*.198,-.113],[.338,.265+j*.198,-.14],[.334,.265+j*.198,-.195]],.0022,rubber);
 const roof=group(pc,-.018,.79,-.024);roof.rotation.x=Math.PI/2;
 for(let j=0;j<3;j++)fan(roof,(j-1)*.197,0,.003,.9,rotors,violet);
 const floor=group(pc,-.022,.146,-.004);floor.rotation.x=-Math.PI/2;
 for(let j=0;j<3;j++)fan(floor,(j-1)*.197,0,.003,.90,rotors,ice);
 // Sealed reservoir: clear sleeve, visible liquid level, screw collars and pump base.
 const tank=group(pc,.272,.46,.106);
 // The pump rests on an L-bracket fastened to the base, clear of the lower fan bank.
 box(pc,.313,.208,.111,.030,.134,.110,satin,.003);
 box(pc,.276,.278,.106,.114,.010,.114,satin,.002);
 for(const z of [.074,.139]){box(pc,.317,.15,z,.067,.009,.021,graphite,.002)}
 cylinder(tank,0,-.133,0,.061,.061,.073,graphite,48);
 for(const y of [-.089,.113]){cylinder(tank,0,y,0,.054,.054,.032,satin,56);cylinder(tank,0,y+.004,0,.055,.055,.006,graphite,56)}
 cylinder(tank,0,.012,0,.050,.050,.178,acrylic,64);
 cylinder(tank,0,-.002,0,.043,.043,.143,coolant,64);
 cylinder(tank,0,.071,0,.043,.043,.002,acrylic,64);
 const meniscus=torus(tank,0,.072,0,.042,.0011,ice);meniscus.rotation.x=Math.PI/2;
 cylinder(tank,0,.008,0,.009,.009,.16,chrome,24);
 const bubble=new T.SphereGeometry(.0011,6,5);
 for(let j=0;j<32;j++){const a=j*2.39996;mesh(tank,bubble,acrylic,.032*Math.sin(a),-.063+((j*37)%109)*.00115,.032*Math.cos(a))}
 for(const x of [-.043,.043])cylinder(tank,x,.011,.02,.0024,.0024,.192,chrome,12);
 const paths=[
 [[-.208,.611,-.091],[-.208,.611,-.02],[-.208,.624,.012],[-.207,.706,.031],[-.186,.735,.037],[.169,.735,.037],[.211,.734,.013],[.211,.735,-.091]],
 [[-.143,.563,-.091],[-.144,.563,-.008],[-.167,.551,.042],[-.225,.551,.049],[-.245,.534,.049],[-.245,.445,.049],[-.245,.434,.020]],
 [[.071,.432,.006],[.071,.466,.033],[.09,.484,.06],[.176,.484,.104],[.218,.487,.106]],
 [[.269,.311,.106],[.269,.26,.104],[.242,.234,.072],[.179,.234,-.048],[.179,.238,-.111]]];
 paths.forEach(p=>waterLine(pc,p));
 for(const [x,y,z,dir] of [[-.208,.611,-.084,'front'],[-.143,.563,-.084,'front'],[-.245,.434,.018,'up'],[.071,.432,.006,'up'],[.217,.486,.106,'right'],[.269,.316,.106,'up'],[.211,.735,-.082,'front']])fitting(pc,x,y,z,dir);
 for(let j=0;j<9;j++){const x=-.299+j*.0059;tube(pc,[[x,.292,.009],[x,.256,.052],[x-.006,.214,.073],[x-.008,.179,.048],[x-.008,.151,-.017]],.00265,j%3?white:satin)}
 for(const y of [.21,.243])box(pc,-.28,y,.069,.061,.004,.013,graphite,.001);
 for(let i=0;i<4;i++){const light=glow([0x67d9ff,0xa18cff,0x68d8f4,0xc0adfb][i]);disc(pc,-.25+i*.016,.113,.232,.0028,.002,light);leds.push(light)}
 const glass=new T.MeshPhysicalMaterial({color:0xc2d8e6,metalness:.38,roughness:.065,clearcoat:1,transparent:true,opacity:.073,depthWrite:false,side:T.DoubleSide});
 const glassEdge=material(0x77999e,.65,.16);
 const front=group(pc,.363,.478,.004);front.rotation.y=Math.PI/2;
 box(front,0,0,0,.451,.67,.005,glass);
 for(const x of [-.223,.223])box(front,x,0,0,.003,.671,.006,glassEdge);
 const pane=group(pc,0,0,.248);pane.userData.movable=true;
 box(pane,0,.478,0,.733,.67,.005,glass);
 for(const y of [.144,.813])box(pane,0,y,0,.734,.005,.008,satin,.001);
 for(const x of [-.365,.365])box(pane,x,.478,0,.003,.669,.006,glassEdge);
 for(const x of [-.337,.337])for(const y of [.158,.799])screw(pane,x,y,.005,.006);
 batch(pane);return {pc,pane,rotors,leds}
}
