import * as T from 'three';
import {group,mesh,material,glow,box,cylinder,tube,disc,label,photo,graphite,alloy,rubber,copper,nickel,v} from './geometry.js';
const paper=material(0xf1dfbb,.02,.78);
function keyboard(room){
 const kb=group(room,-.19,.018,.387);kb.rotation.y=-.045;
 box(kb,0,0,0,.634,.027,.207,alloy,.01);
 const cap=material(0x41433c,.12,.65),lightCap=material(0x727367,.12,.57);
 const rows=['ESC 1 2 3 4 5 6 7 8 9 0 - + DEL','TAB Q W E R T Y U I O P [ ]','CAP A S D F G H J K L : ENTER','SHIFT Z X C V B N M , . / ↑','CTRL WIN ALT SPACE ALT ← ↓ →'].map(s=>s.split(' '));
 const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=380;const ctx=canvas.getContext('2d');ctx.fillStyle='#ded9cc';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='16px Consolas';
 rows.forEach((row,j)=>{const widths=row.map(k=>k==='SPACE'?5:k.length>1?1.55:1),sum=widths.reduce((a,b)=>a+b);let x=-.30;
 row.forEach((k,i)=>{const w=.60*widths[i]/sum,c=x+w/2,z=-.077+j*.038;
 box(kb,c,.023,z,w-.003,.016,.034,j===0&&i===0?copper:k==='ENTER'?lightCap:cap,.003);
 ctx.fillText(k,(c/.634+.5)*1024,(z/.207+.5)*380);x+=w})});
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;const legend=mesh(kb,new T.PlaneGeometry(.634,.207),new T.MeshBasicMaterial({map:tex,transparent:true,depthWrite:false}),0,.0315,0);legend.rotation.x=-Math.PI/2;
 const mouse=mesh(room,new T.SphereGeometry(1,28,18),graphite,.35,.027,.408);mouse.scale.set(.048,.03,.072);
 box(room,.35,.055,.389,.008,.008,.022,rubber,.002);
}
function plant(room,x,z,scale){
 const pot=group(room,x,0,z);pot.scale.setScalar(scale);const clay=material(0x65594a,.15,.65),foliage=[material(0x37513a,.05,.51),material(0x435f37,.05,.47),material(0x526848,.06,.52)];
 cylinder(pot,0,.107,0,.126,.092,.214,clay,48);cylinder(pot,0,.215,0,.124,.125,.017,clay);cylinder(pot,0,.225,0,.116,.116,.006,material(0x241e15));
 foliage.forEach(f=>f.side=T.DoubleSide);
 for(let i=0;i<32;i++){const a=i*2.39996,l=.25+.18*(.5+.5*Math.sin(i*12.3)),reach=.07+.18*(i%7)/7;
 const points=[],indices=[];for(let j=0;j<=10;j++){const f=j/10,w=.029*Math.sin(Math.PI*f)**.8,r=.032+reach*f*f,y=.224+l*f-.11*f**3;
 for(let k=-1;k<=1;k++){points.push(Math.cos(a)*r-Math.sin(a)*w*k,y+(k===0?.008:0)*Math.sin(f*Math.PI),Math.sin(a)*r+Math.cos(a)*w*k)}}
 for(let j=0;j<10;j++)for(let k=0;k<2;k++){const n=j*3+k;indices.push(n,n+3,n+1,n+1,n+3,n+4)}
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setIndex(indices);geo.computeVertexNormals();mesh(pot,geo,foliage[i%3])}
}
export function buildStudio(room,loader){
 const texture=photo(loader,'walnut.webp');texture.wrapS=texture.wrapT=T.RepeatWrapping;const wood=new T.MeshStandardMaterial({map:texture,color:0xdfb394,roughness:.43,metalness:.06});
 const wall=material(0x282620,.03,.9);
 box(room,0,-.071,0,3.98,.14,1.3,wood,.017);
 for(const x of [-1.76,1.76]){for(const z of [-.47,.47])box(room,x,-.508,z,.064,.75,.064,graphite,.006);box(room,x,-.866,0,.067,.042,1.06,graphite,.006)}
 box(room,0,-.917,0,22,.08,18,material(0x302d28,.04,.68));
 box(room,0,1.08,-1.03,12,4,.09,wall);
 const slat=photo(loader,'slat.webp');
 const laths=[0x9b7660,0xb58d73,0x966d52,0xab8063].map(color=>new T.MeshStandardMaterial({map:slat,color,roughness:.49}));
 for(let i=0;i<76;i++)box(room,-3.93+i*.079,1.13,-.94,.054,3.72,.068,laths[(i*7)%4]);
 const lamp=glow(0xffbb79,3);box(room,-.92,1.729,-.797,5.86,.008,.024,lamp,.002);
 box(room,-.92,1.755,-.833,5.87,.031,.064,graphite,.003);
 box(room,-.91,-.017,-.886,5.84,.016,.02,lamp);
 // Recessed window at the corner, painted jamb and mullions around a view of trees.
 box(room,2.77,1.03,-.94,1.52,2.55,.09,graphite);
 const windowMat=new T.MeshBasicMaterial({map:photo(loader,'outside.webp'),color:0xafb3b0});
 mesh(room,new T.PlaneGeometry(1.43,2.44),windowMat,2.77,1.03,-.881);
 box(room,2.78,1.03,-.86,.028,2.46,.04,alloy);
 box(room,2.78,.047,-.836,1.56,.046,.16,alloy,.005);
 const monitor=group(room,-.20,0,-.225);
 box(monitor,0,.019,.013,.46,.033,.25,alloy,.014);box(monitor,0,.244,-.06,.075,.445,.07,graphite,.012);
 const body=box(monitor,0,.622,0,1.387,.803,.053,graphite,.014);
 box(monitor,0,.624,.026,1.362,.775,.009,rubber,.003);
 const screen=group(monitor,0,.624,.033);mesh(screen,new T.PlaneGeometry(1.344,.756),new T.MeshBasicMaterial({color:0x101b1c}));
 label(monitor,'M  /  S',.011,.233,.032,.066,.013);
 tube(room,[[-.18,.38,-.29],[-.26,.19,-.37],[-.1,.017,-.42],[.55,.009,-.41],[.84,.1,-.28]],.007,rubber);
 const pad=material(0x292c25,.05,.92);box(room,-.12,.003,.366,1.13,.006,.42,pad,.003);
 keyboard(room);plant(room,-1.67,-.32,1.16);
 const photoStand=group(room,-1.32,0,.075);const portrait=group(photoStand,0,.19,0);portrait.rotation.x=-.088;portrait.rotation.y=.035;
 const fw=.238,fh=.335;
 box(portrait,0,0,0,fw+.041,fh+.041,.031,wood,.004);
 box(portrait,0,0,.016,fw+.022,fh+.022,.003,paper);
 mesh(portrait,new T.PlaneGeometry(fw,fh),new T.MeshBasicMaterial({map:photo(loader,'makar.jpg')}),0,0,.019);
 box(photoStand,0,.012,0,.30,.02,.12,graphite,.005);
 const stand=group(room,-.862,.188,.107);stand.rotation.x=-.088;
 box(stand,0,0,0,.555,.344,.019,wood,.005);
 box(stand,0,0,.010,.547,.337,.003,paper,.001);
 const card=group(stand,0,0,.013);
 const cardFoot=box(room,-.862,.012,.107,.40,.022,.121,alloy,.004);cardFoot.userData.movable=true;
 // Wide soft contact under physical objects supplements the directional shadows.
 const c=document.createElement('canvas');c.width=c.height=128;const ctx=c.getContext('2d');const grad=ctx.createRadialGradient(64,64,5,64,64,64);grad.addColorStop(0,'rgba(0,0,0,.64)');grad.addColorStop(.55,'rgba(0,0,0,.32)');grad.addColorStop(1,'rgba(0,0,0,0)');ctx.fillStyle=grad;ctx.fillRect(0,0,128,128);
 const shadow=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false});
 for(const [x,z,w,d] of [[1.02,-.075,1.04,.68],[-.86,.10,.65,.25],[-1.32,.08,.42,.24],[-.20,-.22,.66,.48],[-1.67,-.32,.41,.38]]){
 const s=mesh(room,new T.PlaneGeometry(w,d),shadow,x,.001,z);s.rotation.x=-Math.PI/2}
 return {screen,card,photoStand,cardFoot}
}
