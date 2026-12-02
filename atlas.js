import * as T from 'three';

// The display is one emissive surface in the room. Sample the sphere analytically at
// the display's projected resolution, including when the camera moves past the bezel.
export function createAtlas(screen,loader){
 const geography=loader.load('atlas.webp');
 geography.wrapS=T.RepeatWrapping;geography.anisotropy=4;
 const uniforms={geography:{value:geography},clock:{value:0},diagnostic:{value:0},selection:{value:0},level:{value:1}};
 const mat=new T.ShaderMaterial({uniforms,toneMapped:false,
 vertexShader:`varying vec2 coord;
 void main(){coord=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`
 precision highp float;
 uniform sampler2D geography;uniform float clock,diagnostic,selection,level;
 varying vec2 coord;
 const float pi=3.14159265;
 mat2 rot(float a){return mat2(cos(a),sin(a),-sin(a),cos(a));}
 vec3 location(float lon,float lat){float a=radians(lon),b=radians(lat);return vec3(sin(a)*cos(b),sin(b),cos(a)*cos(b));}
 vec3 world(vec3 p){
   p.yz=rot(-.30)*p.yz;p.xz=rot(.45-clock*.031)*p.xz;return p;
 }
 float route(vec3 p,vec3 a,vec3 b,float seed){
   vec3 norm=normalize(cross(a,b));float dist=abs(dot(norm,p));
   float extent=acos(clamp(dot(a,b),-.9999,.9999));
   float len=atan(dot(cross(a,p),norm),dot(a,p));
   float gate=smoothstep(-.008,.004,len)*(1.-smoothstep(extent-.004,extent+.008,len));
   float head=fract(clock*.135+seed)*extent;
   return gate*(.63*exp(-dist*255.)+1.9*exp(-dist*380.)*exp(-abs(len-head)*23.));
 }
 void main(){
   vec2 uv=coord, xy=(uv-vec2(.65,.515))*vec2(1.777778,1.)/.423;
   float r=length(xy),time=clock;
   vec3 azure=mix(vec3(.20,.60,1.),vec3(.30,.87,.94),diagnostic);
   vec3 bg=vec3(.018,.035,.065)+vec3(.014,.028,.052)*(1.-uv.y);
   vec3 color=bg+azure*(.17*exp(-abs(r-1.)*12.)+.05*exp(-abs(r-1.)*3.));
   if(r<1.){
     float z=sqrt(max(0.,1.-r*r));vec3 n=vec3(xy,z),p=world(n);
     float lon=atan(p.x,p.z),lat=asin(clamp(p.y,-1.,1.));
     vec2 st=vec2(.5+lon/(2.*pi),.5+lat/pi);
     vec3 atlas=texture2D(geography,st).rgb;
     float sun=clamp(dot(n,normalize(vec3(-.72,.60,.28))),0.,1.);
     float rim=pow(1.-z,2.1);
     color=mix(vec3(.023,.055,.106),vec3(.048,.151,.239),sun)+azure*rim*.53;
     color+=atlas.r*(vec3(.033,.06,.105)+sun*vec3(.042,.069,.083));
     color+=atlas.g*azure*(.51+.32*sun)+atlas.b*vec3(1.,.88,.66)*1.5;
     float field=sin(lon*2.7+sin(lat*4.5)*.8)+cos(lat*4.-lon*2.)*.55+.21*sin(lat*8.+lon);
     float isoline=abs(fract(field*10.)-.5);
     color+=azure*(1.-smoothstep(.01,.10,isoline))*.16*(1.-atlas.r)*smoothstep(.12,.45,z);
     vec2 grid=abs(fract(vec2(lon/(2.*pi)*24.,lat/pi*12.))-.5);
     color+=vec3(.05,.10,.14)*(1.-smoothstep(.0,.018,min(grid.x,grid.y)))*z;
   }
   if(r<1.035){
     vec2 q=xy/1.035;vec3 p=world(vec3(q,sqrt(max(0.,1.-dot(q,q)))));
     vec3 a=location(10.,48.),b=location(121.,31.),c=location(-46.,-23.),d=location(-74.,40.),e=location(mix(-99.,73.,diagnostic),mix(19.,28.,selection));
     float light=route(p,a,b,.17)+route(p,c,a,.58)+route(p,d,a,.32)+route(p,b,e,.86)+route(p,e,a,.05);
     color+=light*mix(vec3(.31,.77,1.),vec3(.88,.64,.98),diagnostic);
     float ports=min(min(distance(p,a),distance(p,b)),min(distance(p,c),min(distance(p,d),distance(p,e))));
     color+=vec3(.87,.95,1.)*(exp(-ports*110.)+1.3*(1.-smoothstep(.009,.015,ports)));
     float ring=mod(time*.033,.09);
     color+=azure*.43*exp(-abs(ports-ring)*260.)*(1.-ring/.09);
   }
   color+=azure*.46*exp(-abs(r-1.)*200.);
   gl_FragColor=vec4(clamp(color*level,0.,1.),1.);
 }`});
 const image=new T.Mesh(new T.PlaneGeometry(1.344,.756),mat);image.frustumCulled=true;image.position.z=.00007;image.renderOrder=1;screen.add(image);
 return uniforms
}

