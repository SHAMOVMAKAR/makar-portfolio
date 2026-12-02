import * as T from 'three';
// Draw the same HTML layout onto the distant mesh so other objects can occlude its lettering.
// At reading distance the original elements supply native text, focus and links.
export function printSurface(source,plane,width,height){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8;
 const overlay=source.id==='monitor';
 const mat=new T.MeshBasicMaterial({map:texture,toneMapped:false,transparent:overlay,depthWrite:!overlay,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 const sheet=new T.Mesh(new T.PlaneGeometry(width,height),mat);sheet.position.z=.00015;plane.add(sheet);
 function capture(){
 const mirror=source.cloneNode(true);mirror.inert=true;mirror.setAttribute('aria-hidden','true');
 Object.assign(mirror.style,{position:'fixed',visibility:'hidden',left:'0',top:'0',transform:'none',zoom:'1',pointerEvents:'none',zIndex:'-99'});
 document.body.append(mirror);try{
 const originalCanvases=source.querySelectorAll('canvas');mirror.querySelectorAll('canvas').forEach((el,i)=>{const src=originalCanvases[i];el.width=src.width;el.height=src.height;el.getContext('2d').drawImage(src,0,0)});
 const root=mirror.getBoundingClientRect();const w=mirror.offsetWidth,h=mirror.offsetHeight;if(canvas.width!==w||canvas.height!==h){texture.dispose();canvas.width=w;canvas.height=h}
 ctx.clearRect(0,0,w,h);if(!overlay){ctx.fillStyle='#f1e4ca';ctx.fillRect(0,0,w,h)}
 function visit(el){
 const css=getComputedStyle(el),b=el.getBoundingClientRect(),x=b.x-root.x,y=b.y-root.y;
 if(css.display==='none')return;
 ctx.save();ctx.globalAlpha*=Number(css.opacity);
 if(css.backgroundColor!=='rgba(0, 0, 0, 0)'){ctx.fillStyle=css.backgroundColor;ctx.fillRect(x,y,b.width,b.height)}
 for(const side of ['Top','Bottom','Left','Right']){const size=parseFloat(css['border'+side+'Width']);if(!size)continue;ctx.fillStyle=css['border'+side+'Color'];const hor=side==='Top'||side==='Bottom';ctx.fillRect(x+(side==='Right'?b.width-size:0),y+(side==='Bottom'?b.height-size:0),hor?b.width:size,hor?size:b.height)}
 if(el.tagName==='CANVAS'){ctx.drawImage(el,x,y,b.width,b.height);ctx.restore();return}
 ctx.font=[css.fontStyle,css.fontWeight,css.fontSize,css.fontFamily].join(' ');ctx.fillStyle=css.color;ctx.textBaseline='alphabetic';
 if('letterSpacing' in ctx)ctx.letterSpacing=css.letterSpacing==='normal'?'0px':css.letterSpacing;
 for(const child of el.childNodes){if(child.nodeType===1){visit(child);continue}if(child.nodeType!==3||!child.textContent.trim())continue;
 const content=child.textContent,range=document.createRange(),tokens=content.matchAll(/\S+/gu);
 for(const token of tokens){range.setStart(child,token.index);range.setEnd(child,token.index+token[0].length);const pos=range.getBoundingClientRect();
 const val=css.textTransform==='uppercase'?token[0].toLocaleUpperCase('ru'):token[0];
 const metrics=ctx.measureText(val);const ascent=metrics.fontBoundingBoxAscent||parseFloat(css.fontSize)*.85,descent=metrics.fontBoundingBoxDescent||parseFloat(css.fontSize)*.2;
 ctx.fillText(val,pos.left-root.left,pos.top-root.top+(pos.height-ascent-descent)/2+ascent)}}
 ctx.restore()
 }visit(mirror);texture.needsUpdate=true
 }finally{mirror.remove()}
 }
 return {capture,material:mat}
}
