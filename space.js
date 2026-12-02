import * as T from 'three';
import {RoomEnvironment} from './vendor/RoomEnvironment.js';
import {buildStudio} from './studio.js';
import {buildCase} from './hardware.js';
import {group,batch,v} from './geometry.js';
import {printSurface} from './surface-texture.js';
import {createAtlas} from './atlas.js';
const clamp=T.MathUtils.clamp;
const smooth=(a,b,t)=>T.MathUtils.smoothstep(t,a,b);
function spot(scene,pos,aim,color,power,angle,distance,shadow=false){
 const l=new T.SpotLight(color,power,distance,angle,.84,2);l.position.copy(pos);l.target.position.copy(aim);scene.add(l,l.target);
 if(shadow){l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.00015;l.shadow.normalBias=.001;l.shadow.camera.near=.15}return l
}
function surface(node,anchor,width,height){
 const vp=new T.Matrix4(),clip=new T.Matrix4();
 return (camera,W,H,interactive,visible,frontOn=false)=>{node.inert=!interactive;node.style.visibility=visible?'visible':'hidden';if(!visible)return;
 vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);clip.multiplyMatrices(vp,anchor.matrixWorld);const e=clip.elements;
 const w=node.offsetWidth,h=node.offsetHeight,ux=width/w,uy=-height/h;
 const base=[0,1,2,3].map(i=>e[12+i]-width*.5*e[i]+height*.5*e[4+i]);
 if(base[3]<=.013){node.style.visibility='hidden';return}
 const col=(x,y,k)=>[(x+k)*W*.5,(k-y)*H*.5,0,k];
 const a=col(e[0]*ux,e[1]*ux,e[3]*ux),b=col(e[4]*uy,e[5]*uy,e[7]*uy),o=col(base[0],base[1],base[3]);
 const coeff=[...a,...b,0,0,1,0,...o].map(x=>x/base[3]);
 if(frontOn){const scale=coeff[0];node.style.zoom=scale;node.style.left=coeff[12]/scale+'px';node.style.top=coeff[13]/scale+'px';node.style.transform='none'}
 else{node.style.zoom='1';node.style.left='0';node.style.top='0';node.style.transform='matrix3d('+coeff.join(',')+')'}
 }
}
export class Workspace{
 constructor(canvas){
 this.renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:false,powerPreference:'high-performance'});
 const renderer=this.renderer;renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.12;
 this.scene=new T.Scene();this.scene.background=new T.Color(0x302a22);
 const env=new RoomEnvironment();const pm=new T.PMREMGenerator(renderer);
 const reflection=pm.fromScene(env,.04);this.scene.environment=reflection.texture;env.dispose();pm.dispose();
 this.camera=new T.PerspectiveCamera(42,1,.009,30);
 this.room=group(this.scene);const manager=new T.LoadingManager(()=>{this.texturesReady=true});const loader=new T.TextureLoader(manager);Object.assign(this,buildStudio(this.room,loader),buildCase(this.room,loader));
 this.monitorRoot=this.screen.parent;this.cardRoot=this.card.parent;
 this.monitorRoot.userData.movable=true;this.cardRoot.userData.movable=true;this.photoStand.userData.movable=true;batch(this.monitorRoot);batch(this.cardRoot);batch(this.photoStand);batch(this.room);
 this.scene.add(new T.HemisphereLight(0xffe6c6,0x645141,1.02));
 this.keyLight=spot(this.scene,v(-2.2,2.4,1.8),v(-.22,.05,-.2),0xffcf9a,46,1.05,8,true);
 spot(this.scene,v(2.35,1.5,.7),v(.75,.35,-.3),0xa9d7e3,16,.91,6);
 for(let i=0;i<5;i++)spot(this.scene,v(-3+i*1.03,1.72,-.70),v(-3+i*1.03,.82,-1),0xffa75b,3.8,.85,3);
 for(const [x,y,z,tint,power] of [[-.27,.65,.08,0x829aff,.50],[.24,.31,.06,0x39cfff,.41]]){
 const light=new T.PointLight(tint,power,.95);light.position.copy(this.pc.localToWorld(v(x,y,z)));this.scene.add(light)}
 this.atlas=createAtlas(this.screen,loader);
 this.monitorRoot.position.x+=.04;
 this.photoStand.position.set(-1.585,0,.075);this.cardRoot.position.x=-1.13;this.cardFoot.position.x=-1.13;
 this.projectMonitor=surface(document.getElementById('monitor'),this.screen,1.344,.756);
 this.projectCard=surface(document.getElementById('paper'),this.card,.54,.331);
 this.monitorPrint=printSurface(document.getElementById('monitor'),this.screen,1.344,.756);
 this.cardPrint=printSurface(document.getElementById('paper'),this.card,.54,.331);
 this.resize()
 }
 resize(){const W=this.W=innerWidth,H=this.H=innerHeight;const narrow=this.narrow=W<690&&H>W;
 this.renderer.setPixelRatio(Math.min(devicePixelRatio||1,narrow?1.6:1.55));this.renderer.setSize(W,H,false);
 this.camera.aspect=W/H;this.camera.updateProjectionMatrix();
 this.scene.updateMatrixWorld(true);this.route=this.poses();this.cardPrint.capture();this.monitorPrint.capture()
 }
 poses(){const n=this.narrow,a=this.camera.aspect;const hw=1.344,hh=.756;
 const onScreen=this.screen.getWorldPosition(v());const fit=(w,h,fx,fy,fov)=>Math.max(w/(a*fx),h/fy)/(2*Math.tan(fov*Math.PI/360));
 const md=fit(hw,hh,.944,.81,38);
 // Shift the lens target and the camera together to leave reading space below the physical objects.
 if(n)onScreen.y-=md*Math.tan(19*Math.PI/180)*.17;
 const monitorCam=onScreen.clone().add(v(0,0,md));
 const cp=(x,y,z)=>this.pc.localToWorld(v(x,y,z));
 const center=this.card.getWorldPosition(v());
 const cd=fit(.895,.39,n?.965:.85,.73,38);
 const contactAim=center.clone().add(v(-.155,n?-cd*Math.tan(19*Math.PI/180)*.22:0,0));
 const contactCam=contactAim.clone().add(v(0,cd*Math.tan(.088),cd));
 const homeCam=n?v(2.5,1.35,Math.max(3.55,md*1.12)):v(1.66,1.19,2.81);
 const homeAim=n?v(.27,.40,-.12):v(-.46,.46,-.20);
 const centerOfCase=cp(0,.46,0);
 return [
 [0,homeCam,homeAim,43],[.37,n?monitorCam.clone().add(v(1.05,.43,.38)):v(.87,.99,1.99),onScreen.clone().add(v(-.14,-.07,0)),42],
 [.93,monitorCam,onScreen,38],[2.05,monitorCam,onScreen,38],
 [2.28,n?v(.78,.88,md*.75):v(.49,.85,1.62),v(.35,.57,-.15),45],
 [2.49,cp(1.08,.75,1.05),centerOfCase,49],[2.72,cp(.46,.59,.78),cp(.09,.48,-.04),53],
 [2.90,cp(.12,.48,.43),cp(.01,.45,-.08),58],[3.00,cp(n?.095:.045,.474,.235),cp(n?-.145:-.016,.46,-.105),n?78:64],
 [3.16,cp(n?.095:.045,.474,.235),cp(n?-.145:-.016,.46,-.105),n?78:64],
 [3.36,cp(-.002,.53,.80),centerOfCase,52],[3.55,v(.39,.92,1.47),v(-.24,.23,.05),46],
 [3.75,n?contactCam.clone().add(v(.44,.24,.42)):v(-.76,.63,1.08),contactAim,41],[4,contactCam,contactAim,38]
 ]
 }
 render(t,elapsed,dt,motion,service,report){
 const r=this.route;let i=0;while(i<r.length-2&&t>r[i+1][0])i++;
 const a=r[i],b=r[i+1],f=clamp((t-a[0])/(b[0]-a[0]),0,1);
 // Time-aware Hermite tangents keep the orbit continuous even at unevenly spaced waypoints.
 const interp=k=>{const p=r[Math.max(0,i-1)],q=r[Math.min(r.length-1,i+2)];
 const left=b[k].clone().sub(p[k]).multiplyScalar((b[0]-a[0])/(b[0]-p[0]));
 const right=q[k].clone().sub(a[k]).multiplyScalar((b[0]-a[0])/(q[0]-a[0]));
 if(i===0||p[k].equals(a[k])||a[k].equals(b[k]))left.set(0,0,0);
 if(i===r.length-2||q[k].equals(b[k])||a[k].equals(b[k]))right.set(0,0,0);
 return a[k].clone().multiplyScalar(2*f**3-3*f*f+1).addScaledVector(left,f**3-2*f*f+f).addScaledVector(b[k],-2*f**3+3*f*f).addScaledVector(right,f**3-f*f)};
 this.camera.position.copy(interp(1));this.camera.lookAt(interp(2));this.camera.fov=T.MathUtils.lerp(a[3],b[3],f*f*(3-2*f));this.camera.updateProjectionMatrix();this.camera.updateMatrixWorld();
 this.pane.position.x=-.744*(smooth(2.47,2.82,t)-smooth(3.35,3.62,t));
 if(motion)this.rotors.forEach((g,j)=>g.rotation.z=(g.rotation.z+dt*(6.3+j*.45))%(2*Math.PI));
 this.leds.forEach((l,j)=>l.emissiveIntensity=j===service?2+(motion?.52*Math.sin(elapsed*3.1):0):.45);
 const reading=t>=.93&&t<=2.05,cardReading=t>3.87;
 const signature=[report.mode,report.hyp,report.last,report.typed].join('/');
 if(!reading&&signature!==this.signature&&(this.wasReading||!this.nextCapture||elapsed>=this.nextCapture)){
 this.monitorPrint.capture();this.signature=signature;this.nextCapture=elapsed+.42}
 this.wasReading=reading;this.monitorPrint.material.visible=!reading;
 if(motion)this.atlas.clock.value+=dt;
 this.atlas.diagnostic.value=report.mode===1?1:0;
 this.atlas.selection.value=report.hyp;
 const evening=smooth(3.5,4,t);this.monitorPrint.material.color.setScalar(1-.86*evening);this.keyLight.intensity=46-12*evening;
 this.atlas.level.value=1-.86*evening;
 this.renderer.render(this.scene,this.camera);
 this.projectMonitor(this.camera,this.W,this.H,reading,reading,reading);
 this.projectCard(this.camera,this.W,this.H,cardReading,cardReading,t===4)
 }
}
