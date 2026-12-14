// Native WebGL 3D city renderer. No network assets or new npm dependencies.
const VS=`
attribute vec3 aPos; attribute vec3 aNormal; attribute vec4 aColor;
uniform vec3 uCamera; uniform vec3 uOffset; uniform float uAspect; uniform float uYaw; uniform float uRoll; uniform float uLook;
varying vec3 vPos; varying vec3 vNormal; varying vec4 vColor; varying float vDepth;
void main(){
 float cy=cos(uYaw),sy=sin(uYaw);
 vec3 p=vec3(aPos.x*cy+aPos.z*sy,aPos.y,-aPos.x*sy+aPos.z*cy)+uOffset;
 vec3 d=p-uCamera;
 float ca=cos(uLook),sa=sin(uLook);
 d=vec3(d.x*ca+d.z*sa,d.y,-d.x*sa+d.z*ca);
 float depth=-d.z*.994-d.y*.109;
 float y=d.y*.994-d.z*.109;
 vec2 q=vec2(d.x,y);float cr=cos(uRoll),sr=sin(uRoll);
 q=vec2(q.x*cr-q.y*sr,q.x*sr+q.y*cr);
 gl_Position=vec4(q.x*1.55/uAspect,q.y*1.55,depth*1.001-0.22,depth);
 vDepth=depth;vPos=p;vNormal=vec3(aNormal.x*cy+aNormal.z*sy,aNormal.y,-aNormal.x*sy+aNormal.z*cy);vColor=aColor;
}`;
const FS=`
precision mediump float;
varying vec3 vPos;varying vec3 vNormal;varying vec4 vColor;varying float vDepth;
uniform float uTime;uniform float uTravel;uniform vec3 uTint;uniform vec2 uDrift;
void main(){
 vec3 n=normalize(vNormal);float sun=max(0.,dot(n,normalize(vec3(-.6,.8,.4))));
 vec3 c=vColor.rgb*(.38+.62*sun)+uTint*.09;
 if(vColor.a>0.5)c=vColor.rgb*(1.05+.10*sin(uTime*2.+vPos.z*.3));
 if(vColor.a<-.5){
  float w=sin(vPos.z*.75+sin(vPos.x*7.)*.3);
  float shimmer=.8+.2*sin(vPos.z*4.+vPos.x*21.);
  float edge=exp(-abs(abs(vPos.x)-5.8)*.62);
  float strip=pow(max(0.,sin(vPos.z*.29)),5.);
  c=vec3(.027,.038,.071)+edge*(vec3(.03,.12,.23)+uTint*.22)*(.25+.75*strip)*shimmer;
  c+=vec3(.23,.035,.12)*exp(-abs(vPos.x+4.4)*.75)*(.2+.8*pow(max(0.,w),4.));
  c+=vec3(.014)*sin(vPos.x*38.+vPos.z*12.);
  float trail=vPos.z+uTravel;
  float rear=uDrift.x+sin(trail*.13)*uDrift.y*2.8;
  float skid=exp(-abs(abs(vPos.x-rear)-.83)*19.)*smoothstep(1.,3.,trail)*(1.-smoothstep(7.,16.,trail))*abs(uDrift.y);
  c*=1.-skid*.72;
  c+=vec3(.24,.025,.045)*exp(-abs(vPos.x-uDrift.x)*.7)*exp(-abs(trail-1.)*.5);
  c+=vec3(.09,.18,.23)*exp(-abs(vPos.x-uDrift.x)*.6)*exp(-abs(trail+7.)*.24);
 }
 float fog=1.-exp(-max(vDepth,0.)*.0125);
 vec3 atmosphere=mix(vec3(.025,.045,.085),vec3(.09,.045,.13),.5);
 c=mix(c,atmosphere,clamp(fog,0.,.94));
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;
const SKYVS=`attribute vec2 aPos;varying vec2 vUv;void main(){vUv=aPos*.5+.5;gl_Position=vec4(aPos,0.,1.);}`;
const SKYFS=`precision mediump float;varying vec2 vUv;uniform float uTime;uniform vec3 uTint;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
void main(){vec2 uv=vUv;vec3 c=mix(vec3(.13,.055,.18),vec3(.006,.012,.04),smoothstep(.35,1.,uv.y));
c+=uTint*.07*exp(-abs(uv.y-.38)*8.);
vec2 st=uv*vec2(180.,100.);float star=step(.991,hash(floor(st)))*max(0.,1.-length(fract(st)-.5)*3.);c+=star*vec3(.6,.8,1.)*smoothstep(.45,.85,uv.y);
float moon=1.-smoothstep(.028,.029,length((uv-vec2(.76,.80))*vec2(1.7,1.)));c+=moon*vec3(.60,.72,.9);
gl_FragColor=vec4(c,1.);}`;
const POSTFS=`precision mediump float;
varying vec2 vUv;uniform sampler2D uScene;uniform vec2 uPixel;uniform float uTime;
vec3 bright(vec2 p){vec3 c=texture2D(uScene,p).rgb;return c*max(0.,max(c.r,max(c.g,c.b))-.37);}
void main(){
 vec2 uv=vUv;vec3 c=texture2D(uScene,uv).rgb;vec3 b=vec3(0.);
 b+=bright(uv+uPixel*vec2(6.,0.))+bright(uv-uPixel*vec2(6.,0.));
 b+=bright(uv+uPixel*vec2(0.,6.))+bright(uv-uPixel*vec2(0.,6.));
 b+=bright(uv+uPixel*vec2(12.,9.))+bright(uv-uPixel*vec2(12.,9.));
 b+=bright(uv+uPixel*vec2(-12.,9.))+bright(uv+uPixel*vec2(12.,-9.));
 c+=b*.21;
 float v=1.-.35*pow(length((uv-.5)*vec2(1.,.8)),1.4);
 float grain=fract(sin(dot(uv*vec2(1103.,683.)+uTime,vec2(12.9898,78.233)))*43758.5453);
 c=pow(max(c,vec3(0.)),vec3(.89))*v+(grain-.5)*.018;
 gl_FragColor=vec4(clamp(c,0.,1.),1.);
}`;
const tint=(h)=>[parseInt(h.slice(1,3),16)/255,parseInt(h.slice(3,5),16)/255,parseInt(h.slice(5,7),16)/255];
const rnd=n=>{const k=Math.sin(n*127.1+311.7)*43758.5453;return k-Math.floor(k);};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
function shader(gl,type,src){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)){const log=gl.getShaderInfoLog(s);gl.deleteShader(s);throw Error(log);}return s;}
function program(gl,vs,fs){const v=shader(gl,gl.VERTEX_SHADER,vs),f=shader(gl,gl.FRAGMENT_SHADER,fs),p=gl.createProgram();gl.attachShader(p,v);gl.attachShader(p,f);gl.linkProgram(p);gl.deleteShader(v);gl.deleteShader(f);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));return p;}
function mesh(){
 const out=[];
 const face=(a,b,c,d,n,col)=>{for(const v of [a,b,c,a,c,d])out.push(...v,...n,...col);};
 const box=(x,y,z,w,h,d,col)=>{
 const X=x+w,Y=y+h,Z=z+d;
 face([x,y,z],[X,y,z],[X,Y,z],[x,Y,z],[0,0,-1],col);
 face([X,y,Z],[x,y,Z],[x,Y,Z],[X,Y,Z],[0,0,1],col);
 face([x,y,Z],[x,y,z],[x,Y,z],[x,Y,Z],[-1,0,0],col);
 face([X,y,z],[X,y,Z],[X,Y,Z],[X,Y,z],[1,0,0],col);
 face([x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z],[0,1,0],col);
 };
 return {out,face,box};
}
const col=(a,b,c,e=0)=>[a,b,c,e];
const neon=(c)=>[...c,1];
function cityGeometry(stops){
 const m=mesh(),B=m.box;
 const asphalt=col(.03,.04,.07,-1),dark=col(.12,.15,.23),glass=col(.07,.10,.18),trim=col(.17,.23,.31);
 m.face([-9,0,35],[9,0,35],[9,0,-490],[-9,0,-490],[0,1,0],asphalt);
 for(const side of [-1,1]){
 B(side<0?-13:9,.01,-490,4,.16,525,dark);
 B(side<0?-9.15:9,.18,-490,.15,.11,525,neon([.18,.47,.70]));
 }
 for(let z=20;z>-480;z-=7)B(-.055,.025,z,.11,.015,2.9,col(.65,.67,.77,.7));
 for(let i=0;i<43;i++){
 const z=20-i*7.7;
 for(const side of [-1,1]){
 const x=side*9.4;
 B(x,.2,z,.14,5.6,.14,trim);
 B(side<0?x:x-1.45,5.7,z,1.45,.12,.19,trim);
 B(side<0?x+.95:x-1.45,5.66,z,.48,.12,.24,neon([.35,.81,1]));
 B(side<0?x+.65:x-.65,.05,z-.3,.18,.025,.6,neon([.12,.37,.66]));
 }
 }
 const accents=[[.16,.78,1],[1,.13,.58],[.50,.25,1],[.20,.92,.68],[1,.48,.19]];
 for(let i=0;i<34;i++){
  const z=12-i*10;
  for(const side of [-1,1]){
   const n=i*7+(side===1?3:0);
   const near=stops.find(s=>s.side===side&&Math.abs(s.at/10+z)<13);
   if(near)continue;
   const w=6+rnd(n)*6,d=6+rnd(n+9)*5,h=8+rnd(n+48)*26;
   const x=side<0?-13-w:13;
   const c=accents[(i+(side===1?2:0))%accents.length];
   B(x,0,z,w,h,d,glass);B(x-.15,h,z-.15,w+.3,.3,d+.3,trim);
   B(x+.2,h+.35,z+.3,w*.72,1.2,d*.7,dark);
   for(let row=1;row<h-1;row+=2.5){
    const faceX=side<0?x+w-.02:x-.07;
    B(faceX,row,z+.4,.08,.9,d-.8,col(.13,.23,.39));
    for(let j=0;j<4;j++)if(rnd(n*90+row*13+j)>.35)B(faceX+(side<0 ? .05 :-.04),row+.13,z+.7+j*(d-1.4)/4,.06,.62,(d-1.7)/5,neon(rnd(n+j+row)>.5?[.52,.42,.25]:[.13,.32,.58]));
    if(Math.floor(row)%5===1)B(faceX,row-.3,z+.15,.1,.06,d-.3,neon(c.map(v=>v*.7)));
   }
   B(x+w*.13,0,z+d+.025,.11,h,.06,neon(c));
   if(i%3===0){B(x+w*.25,h*.7,z+d+.04,w*.5,2,.12,dark);B(x+w*.28,h*.78,z+d+.18,w*.44,.11,.06,neon(c));}
   if(i%4===0){B(x+w*.5,h+1,z+d*.5,.1,4,.1,trim);B(x+w*.5,h+5,z+d*.5,.2,.2,.2,neon([1,.2,.4]));}
  }
 }
 // Districts use distinct 3D silhouettes and color identities.
 const dims=[[8,8,12],[13,13,15],[10,7,12],[12,12,15],[8,22,11],[11,6,12]];
 stops.forEach((s,i)=>{
  const [w,h,d]=dims[i],z=-s.at/10-d/2,x=s.side<0?-12-w:12,c=tint(s.color);
  const edge=s.side<0?x+w:x;
  B(x,0,z,w,h,d,col(.13,.15,.24));B(x-.3,h,z-.3,w+.6,.45,d+.6,trim);
  B(x-.15,h+.5,z-.15,w+.3,.12,d+.3,neon(c));
  B(edge+(s.side<0?0:-.1),2,z+.45,.1,h-3,d-.9,col(.16,.29,.42));
  for(let j=1;j<d;j+=2.2)B(edge+(s.side<0 ? .06 :-.15),2,z+j,.08,h-3,.06,neon(c.map(v=>v*.75)));
  if(i===0){B(x+1,h+.7,z+1,w-2,1.5,d-2,dark);B(x+2,h+2.2,z+2,w-4,.15,d-4,neon(c));}
  if(i===1){B(x+.3,h*.55,z-.2,w-.6,.12,d+.4,neon(c));B(x+.6,h+.5,z+1,w-1.2,2,d-2,glass);}
  if(i===2){for(let j=0;j<3;j++)B(edge+(s.side<0 ? .05 :-.2),.3,z+1+j*3.5,.18,4,2.8,dark);B(x,h+1,z+1,w,1.1,d-2,trim);}
  if(i===3){for(let j=0;j<5;j++)B(edge+(s.side<0 ? .2 :-.6),.2,z+.5+j*3,.45,h-.2,.45,neon(c.map(v=>v*.45)));B(x+1,h+.5,z+1,w-2,3,d-2,trim);}
  if(i===4){B(x+1,h+.5,z+1,w-2,3,d-2,glass);B(x+w/2,h+3,z+d/2,.12,6,.12,neon(c));}
  if(i===5){for(let j=0;j<6;j++)B(x+j*w/6,h*.58,z+d,w/6+.01,.27,1.8,j%2?neon(c):dark);B(x+w*.3,h+.5,z+d*.3,w*.4,2,d*.4,neon(c.map(v=>v*.65)));}
  B(edge+(s.side<0 ? .2 :-1.6),3.8,z+d*.24,1.5,.18,d*.52,neon(c));
  B(edge+(s.side<0 ? .1 :-.15),2.2,z+d*.25,.18,1.6,d*.5,neon(c.map(v=>v*.7)));
  const bay=s.side<0?-8.5:5.8;
  B(bay,.035,z-2,2.7,.02,d+4,col(.10,.13,.20));
  B(bay,.06,z-2,.07,.02,d+4,neon(c));B(bay+2.65,.06,z-2,.07,.02,d+4,neon(c));
 });
 return new Float32Array(m.out);
}
function carGeometry(){
 const m=mesh(),B=m.box,F=m.face;
 const metal=col(.23,.36,.48),roof=col(.35,.46,.55),black=col(.035,.055,.085),win=col(.045,.12,.21);
 B(-.98,.35,-1.85,1.96,.48,3.7,metal);B(-.88,.13,-1.72,1.76,.28,3.44,black);
 B(-.99,.43,1.73,1.98,.29,.18,black);B(-.92,.63,1.89,1.84,.10,.05,neon([1,.035,.18]));
 B(-.78,.38,1.9,1.56,.055,.05,neon([.7,.12,.23]));
 const a=[-.69,.82,-.96],b=[.69,.82,-.96],c=[.57,1.31,-.4],d=[-.57,1.31,-.4];
 F(a,b,c,d,[0,.55,-.8],win);
 F([-.57,1.31,-.4],[.57,1.31,-.4],[.57,1.31,.46],[-.57,1.31,.46],[0,1,0],roof);
 F([-.57,1.31,.46],[.57,1.31,.46],[.82,.82,1.26],[-.82,.82,1.26],[0,.6,.8],win);
 F([-.69,.82,-.96],[-.57,1.31,-.4],[-.57,1.31,.46],[-.82,.82,1.26],[-1,0,0],win);
 F([.69,.82,-.96],[.57,1.31,-.4],[.57,1.31,.46],[.82,.82,1.26],[1,0,0],win);
 for(const side of [-1,1])for(const z of [-1.23,.94])B(side<0?-1.05:.83,.05,z,.22,.55,.62,black);
 B(-.6,.44,-1.9,.42,.10,.08,neon([.6,.9,1]));B(.18,.44,-1.9,.42,.10,.08,neon([.6,.9,1]));
 return new Float32Array(m.out);
}
export function createCyberCity(canvas,stops){
 const gl=canvas.getContext("webgl",{alpha:false,antialias:true,powerPreference:"high-performance"});
 if(!gl)return null;
 let p,sky,post;
 try{p=program(gl,VS,FS);sky=program(gl,SKYVS,SKYFS);post=program(gl,SKYVS,POSTFS);}catch(e){console.warn("3D renderer unavailable",e);return null;}
 const buffer=data=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);return {b,count:data.length/10};};
 const city=buffer(cityGeometry(stops)),car=buffer(carGeometry());
 const skyBuffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const loc={pos:gl.getAttribLocation(p,"aPos"),normal:gl.getAttribLocation(p,"aNormal"),color:gl.getAttribLocation(p,"aColor"),camera:gl.getUniformLocation(p,"uCamera"),offset:gl.getUniformLocation(p,"uOffset"),aspect:gl.getUniformLocation(p,"uAspect"),time:gl.getUniformLocation(p,"uTime"),travel:gl.getUniformLocation(p,"uTravel"),tint:gl.getUniformLocation(p,"uTint"),yaw:gl.getUniformLocation(p,"uYaw"),roll:gl.getUniformLocation(p,"uRoll"),look:gl.getUniformLocation(p,"uLook"),drift:gl.getUniformLocation(p,"uDrift")};
 const sl={pos:gl.getAttribLocation(sky,"aPos"),time:gl.getUniformLocation(sky,"uTime"),tint:gl.getUniformLocation(sky,"uTint")};
 const pl={pos:gl.getAttribLocation(post,"aPos"),scene:gl.getUniformLocation(post,"uScene"),pixel:gl.getUniformLocation(post,"uPixel"),time:gl.getUniformLocation(post,"uTime")};
 const framebuffer=gl.createFramebuffer(),texture=gl.createTexture(),depthBuffer=gl.createRenderbuffer();
 let targetWidth=0,targetHeight=0,complete=false;
 function resizeTarget(w,h){
  if(w===targetWidth&&h===targetHeight)return;
  targetWidth=w;targetHeight=h;gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.bindRenderbuffer(gl.RENDERBUFFER,depthBuffer);gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
  gl.bindFramebuffer(gl.FRAMEBUFFER,framebuffer);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depthBuffer);
  complete=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;gl.bindFramebuffer(gl.FRAMEBUFFER,null);
 }
 let cameraX=0,cameraRoll=0,cameraLook=0,lastTime=null;
 const drawMesh=(obj,x,z,yaw=0)=>{gl.bindBuffer(gl.ARRAY_BUFFER,obj.b);gl.enableVertexAttribArray(loc.pos);gl.enableVertexAttribArray(loc.normal);gl.enableVertexAttribArray(loc.color);gl.vertexAttribPointer(loc.pos,3,gl.FLOAT,false,40,0);gl.vertexAttribPointer(loc.normal,3,gl.FLOAT,false,40,12);gl.vertexAttribPointer(loc.color,4,gl.FLOAT,false,40,24);gl.uniform3f(loc.offset,x,0,z);gl.uniform1f(loc.yaw,yaw);gl.drawArrays(gl.TRIANGLES,0,obj.count);};
 return {
  draw(state,t){
   const w=canvas.width,h=canvas.height;if(!w||!h||gl.isContextLost())return;
   const s=state.distance/10,nearest=stops.reduce((a,b)=>Math.abs(b.at-state.distance)<Math.abs(a.at-state.distance)?b:a,stops[0]),color=tint(nearest.color);
   resizeTarget(w,h);gl.bindFramebuffer(gl.FRAMEBUFFER,complete?framebuffer:null);
   gl.viewport(0,0,w,h);gl.clearColor(.025,.03,.07,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);
   gl.useProgram(sky);gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);gl.enableVertexAttribArray(sl.pos);gl.vertexAttribPointer(sl.pos,2,gl.FLOAT,false,0,0);gl.uniform1f(sl.time,t);gl.uniform3fv(sl.tint,color);gl.drawArrays(gl.TRIANGLES,0,3);
   gl.enable(gl.DEPTH_TEST);gl.useProgram(p);
   const drift=state.drift||0,carX=clamp(state.lane*8.3,-6.7,6.7),dt=Math.min(.15,Math.max(0,t-(lastTime??t)));lastTime=t;
   const k=1-Math.exp(-dt*5.5);
   cameraX+=(carX*.64-cameraX)*k;cameraRoll+=(-drift*.045-cameraRoll)*k;cameraLook+=(drift*.055-cameraLook)*k;
   gl.uniform3f(loc.camera,cameraX,4.2,-s+10.8);gl.uniform1f(loc.aspect,w/h);gl.uniform1f(loc.time,t);gl.uniform1f(loc.travel,s);gl.uniform3fv(loc.tint,color);
   gl.uniform1f(loc.roll,cameraRoll);gl.uniform1f(loc.look,cameraLook);gl.uniform2f(loc.drift,carX,drift);
   drawMesh(city,0,0);drawMesh(car,carX,-s,state.yaw||0);
   if(complete){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.disable(gl.DEPTH_TEST);gl.useProgram(post);gl.bindBuffer(gl.ARRAY_BUFFER,skyBuffer);gl.enableVertexAttribArray(pl.pos);gl.vertexAttribPointer(pl.pos,2,gl.FLOAT,false,0,0);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,texture);gl.uniform1i(pl.scene,0);gl.uniform2f(pl.pixel,1/w,1/h);gl.uniform1f(pl.time,t);gl.drawArrays(gl.TRIANGLES,0,3);}
  },
  dispose(){gl.deleteBuffer(city.b);gl.deleteBuffer(car.b);gl.deleteBuffer(skyBuffer);gl.deleteProgram(p);gl.deleteProgram(sky);gl.deleteProgram(post);gl.deleteFramebuffer(framebuffer);gl.deleteTexture(texture);gl.deleteRenderbuffer(depthBuffer);}
 };
}
