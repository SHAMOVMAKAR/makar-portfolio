import * as T from 'three';
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js';
import {mergeGeometries} from './vendor/BufferGeometryUtils.js';

export const v=(x,y,z)=>new T.Vector3(x,y,z);
export function material(color,metalness=0,roughness=.55){return new T.MeshStandardMaterial({color,metalness,roughness})}
export function glow(color,strength=1){return new T.MeshStandardMaterial({color,emissive:color,emissiveIntensity:strength,roughness:.36})}
export const alloy=material(0x454947,.84,.27), graphite=material(0x202724,.54,.42), rubber=material(0x141715,.03,.87), copper=material(0xbb8354,.78,.29), nickel=material(0xbcc0bc,.88,.21);
export function group(parent,x=0,y=0,z=0){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g}
export function mesh(parent,geo,mat,x=0,y=0,z=0){const obj=new T.Mesh(geo,mat);obj.position.set(x,y,z);obj.castShadow=!mat.transparent;obj.receiveShadow=true;parent.add(obj);return obj}
export function box(parent,x,y,z,w,h,d,m,r=0){return mesh(parent,r?new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/3,h/3,d/3)):new T.BoxGeometry(w,h,d),m,x,y,z)}
export function cylinder(parent,x,y,z,top,base,h,m,segments=32){return mesh(parent,new T.CylinderGeometry(top,base,h,segments),m,x,y,z)}
export function disc(parent,x,y,z,r,d,m){const obj=cylinder(parent,x,y,z,r,r,d,m);obj.rotation.x=Math.PI/2;return obj}
export function torus(parent,x,y,z,r,t,m){return mesh(parent,new T.TorusGeometry(r,t,8,56),m,x,y,z)}
export function tube(parent,points,r,m){const curve=new T.CatmullRomCurve3(points.map(p=>v(...p)));return mesh(parent,new T.TubeGeometry(curve,Math.max(14,points.length*6),r,8,false),m)}
export function label(parent,text,x,y,z,width,height,fg='#dfddd1',bg=null){
 const c=document.createElement('canvas');c.width=768;c.height=100;const ctx=c.getContext('2d');if(bg){ctx.fillStyle=bg;ctx.fillRect(0,0,c.width,c.height)}
 ctx.fillStyle=fg;ctx.font='600 64px Consolas, monospace';ctx.textBaseline='middle';ctx.fillText(text,8,50,746);
 const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;const obj=mesh(parent,new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z);return obj
}
export function photo(loader,path){const t=loader.load(path);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
// Batch stationary geometry per material. Animated assemblies retain their own coordinate systems.
export function batch(parent){
 parent.updateWorldMatrix(true,true);const inv=parent.matrixWorld.clone().invert(),bins=new Map();
 function visit(obj){for(const child of [...obj.children]){if(child.userData.movable)continue;
 if(child.isMesh&&!child.material.transparent&&!Array.isArray(child.material)){const key=child.material;let list=bins.get(key);if(!list)bins.set(key,list=[]);list.push(child)}visit(child)}}
 visit(parent);for(const [mat,objects] of bins){if(objects.length<2)continue;
 const chunks=objects.map(obj=>{let g=obj.geometry.index?obj.geometry.toNonIndexed():obj.geometry.clone();for(const attr of Object.keys(g.attributes)){if(!['position','normal','uv'].includes(attr))g.deleteAttribute(attr)}
 if(!g.attributes.uv)g.setAttribute('uv',new T.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));
 return g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,obj.matrixWorld))});
 const merged=mergeGeometries(chunks);if(merged){const out=mesh(parent,merged,mat);out.castShadow=objects.some(o=>o.castShadow);for(const o of objects)o.removeFromParent()}chunks.forEach(g=>g.dispose())}
}

