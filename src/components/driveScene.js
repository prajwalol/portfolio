// Dependency-free, perspective-projected night drive. All scenery is procedural.
export const LENGTH = 4200;
export const STOPS = [
  { at: 460, side: -1, name: "About Avenue", sign: "ABOUT ME", section: "about", color: "#73e6ff", detail: "Meet Prajwal Shrestha, a Computer Science student in Nepal who enjoys building practical digital experiences." },
  { at: 1110, side: 1, name: "Project District", sign: "PROJECTS", section: "projects", color: "#f8a8ff", detail: "Explore my software projects, from early Python experiments to more recent development and data projects." },
  { at: 1760, side: -1, name: "Tech Garage", sign: "SKILLS", section: "skills", color: "#8af7b9", detail: "Programming, web development, algorithms and the tools I use to keep learning." },
  { at: 2410, side: 1, name: "University Campus", sign: "EDUCATION", section: "education", color: "#ffd38a", detail: "Computer Science at King's College, Nepal, through Westcliff University." },
  { at: 3060, side: -1, name: "Career Center", sign: "RÉSUMÉ", section: "resume", color: "#9fbbff", detail: "Download my existing résumé for more information about my background." },
  { at: 3710, side: 1, name: "Contact Café", sign: "CONTACT", section: "contact", color: "#ff9aaf", detail: "Connect with me through GitHub, LinkedIn or email." }
];
const W = 1200, H = 700, HORIZON = 270;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const rnd = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const curve = s => Math.sin(s / 620) * 115 + Math.sin(s / 1280) * 80;
const polygon = (ctx, pts, fill) => {
  ctx.beginPath(); pts.forEach(([x,y],i) => i ? ctx.lineTo(x,y) : ctx.moveTo(x,y));
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
};
const rect = (ctx,x,y,w,h,color) => { ctx.fillStyle=color; ctx.fillRect(x,y,w,h); };
const glow = (ctx,x,y,r,color) => {
  const g=ctx.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,color); g.addColorStop(1,"transparent");
  rect(ctx,x-r,y-r,r*2,r*2,g);
};
const gradient = (ctx,x1,y1,x2,y2,stops) => {
  const g=ctx.createLinearGradient(x1,y1,x2,y2); stops.forEach(([p,c])=>g.addColorStop(p,c)); return g;
};
function project(s,z,lane=0) {
  const p=235/(235+Math.max(0,z));
  const half=560*p;
  return { p, y:HORIZON+(H-HORIZON)*p, x:W/2+(curve(s+z)-curve(s))*p+lane*half, half };
}
function backdrop(ctx,s) {
  rect(ctx,0,0,W,H,gradient(ctx,0,0,0,H,[[0,"#050815"],[.27,"#131b38"],[.48,"#573352"],[.72,"#111b29"],[1,"#080f19"]]));
  glow(ctx,850,210,280,"rgba(235,117,166,.19)");
  glow(ctx,260,210,245,"rgba(72,105,221,.17)");
  for(let i=0;i<125;i++){
    const x=(rnd(i+30)*W-s*.013+W*10)%W,y=12+rnd(i+160)*215;
    rect(ctx,x,y,i%12===0?2:1,i%12===0?2:1,"rgba(210,229,255,"+(.24+rnd(i+400)*.61)+")");
  }
  glow(ctx,910,93,82,"rgba(153,199,255,.12)");
  ctx.beginPath();ctx.arc(910,93,35,0,Math.PI*2);ctx.fillStyle="#dce7f1";ctx.fill();
  ctx.beginPath();ctx.arc(925,82,33,0,Math.PI*2);ctx.fillStyle="#10182e";ctx.fill();
  for(let layer=0;layer<3;layer++){
    const pts=[[0,HORIZON+60]];
    for(let i=0;i<=18;i++){
      const x=i*80-80,y=222-layer*8-rnd(i+layer*27)* (layer===0?104:65);
      pts.push([x,y]);
      if(layer===0 && i%3===0)pts.push([x+35,y-25],[x+50,y+8]);
    }
    pts.push([W,HORIZON+60]);polygon(ctx,pts,["#29354d","#222e44","#142435"][layer]);
  }
  for(let layer=0;layer<2;layer++){
    for(let i=0;i<35;i++){
      const w=24+rnd(i+layer*90)*37,h=22+rnd(i+71+layer*50)*(layer?112:74);
      const x=((i*43-s*(layer ? .11 : .04))%(W+120)+(W+120))%(W+120)-60,y=HORIZON+8-h;
      rect(ctx,x,y,w,h,layer?"#111e30":"#26364c");
      rect(ctx,x,y,w,2,layer?"#38425b":"#415067");
      if(i%5===0)rect(ctx,x+w*.5,y-14,2,14,"#4d5871");
      for(let xx=x+5;xx<x+w-3;xx+=9)for(let yy=y+8;yy<HORIZON;yy+=12){
        if(rnd(i*13+xx*.3+yy*.2)>.64)rect(ctx,xx,yy,3,5,layer?"#a88f88":"#657a99");
      }
    }
  }
  rect(ctx,0,HORIZON+8,W,H-HORIZON-8,gradient(ctx,0,HORIZON,0,H,[[0,"#182435"],[1,"#08121b"]]));
}
function road(ctx,s){
  const strip=28,far=3600;
  for(let z=far;z>0;z-=strip){
    const a=project(s,z),b=project(s,Math.max(0,z-strip));
    const n=Math.floor((s+z)/strip),alt=n%2===0;
    const quad=(l,r,col)=>polygon(ctx,[[a.x+a.half*l,a.y],[a.x+a.half*r,a.y],[b.x+b.half*r,b.y],[b.x+b.half*l,b.y]],col);
    quad(-1.23,1.23,alt?"#28333e":"#25303a");
    quad(-1,1,alt?"#222936":"#202733");
    quad(-1.02,-.99,"#78adbe");quad(.99,1.02,"#78adbe");
    if(Math.floor((s+z)/75)%2===0){quad(-.018,.018,"#c3c3c5");}
    if(n%4===0){quad(-1.15,-1.04,"#6b5363");quad(1.04,1.15,"#6b5363");}
    quad(-.96,-.952,"#4d6575");quad(.952,.96,"#4d6575");
  }
}
function lamp(ctx,q,side,i){
  const x=q.x,y=q.y,p=q.p,h=255*p;
  rect(ctx,x-3*p,y-h,6*p,h,"#415365");
  rect(ctx,x-14*p,y-h,28*p,5*p,"#96dfff");
  glow(ctx,x,y-h,47*p,"rgba(121,222,255,.33)");
  polygon(ctx,[[x-8*p,y-h+4*p],[x+8*p,y-h+4*p],[x+side*30*p+95*p,y],[x+side*30*p-95*p,y]],"rgba(127,220,255,.035)");
  glow(ctx,x-side*35*p,y,84*p,"rgba(118,202,255,.075)");
  if(i%3===0)rect(ctx,x-5*p,y-12*p,10*p,12*p,"#6d7284");
}
function building(ctx,q,side,i){
  const p=q.p,w=(130+rnd(i+8)*160)*p,h=(130+rnd(i+28)*310)*p;
  const x=q.x+(side<0?-w:0),y=q.y-h,depth=40*p;
  rect(ctx,x,y,w,h,gradient(ctx,x,y,x+w,y+h,[[0,"#2d3b50"],[1,"#101a2c"]]));
  polygon(ctx,[[x,y],[x+side*depth,y-depth*.45],[x+w+side*depth,y-depth*.45],[x+w,y]],"#435067");
  const sx=side<0?x:x+w;
  polygon(ctx,[[sx,y],[sx+side*depth,y-depth*.45],[sx+side*depth,q.y-depth*.45],[sx,q.y]],"#182536");
  rect(ctx,x,y,w,3*p,"#526c82");
  const cols=4,rows=Math.max(3,Math.floor(h/(23*p)));
  for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    const wx=x+8*p+col*(w-16*p)/cols,wy=y+10*p+row*(h-15*p)/rows;
    rect(ctx,wx,wy,w/cols*.47,7*p,rnd(i*99+row*8+col)>.62?"#cfaf89":"#152237");
  }
}
function landmark(ctx,q,stop){
  const p=q.p,side=stop.side,x=q.x,y=q.y,w=310*p,h=215*p;
  const bx=x+(side<0?-w:0),by=y-h;
  const depth=45*p;
  rect(ctx,bx,by,w,h,gradient(ctx,bx,by,bx+w,by+h,[[0,"#263249"],[.5,"#142338"],[1,"#0b1524"]]));
  polygon(ctx,[[bx,by],[bx+side*depth,by-depth*.6],[bx+w+side*depth,by-depth*.6],[bx+w,by]],"#3d4c64");
  rect(ctx,bx,by,w,4*p,stop.color);
  glow(ctx,bx+w/2,by+25*p,130*p,stop.color+"22");
  for(let i=0;i<4;i++){
    const wx=bx+12*p+i*74*p;
    rect(ctx,wx,by+78*p,57*p,76*p,"#0a1626");
    rect(ctx,wx+3*p,by+81*p,51*p,70*p,gradient(ctx,wx,by+81*p,wx,by+151*p,[[0,"#324d61"],[1,"#1a2e45"]]));
    rect(ctx,wx+27*p,by+81*p,2*p,70*p,"#101c2c");
  }
  rect(ctx,bx+w*.38,y-52*p,w*.24,52*p,"#0a1422");
  rect(ctx,bx+9*p,by+18*p,w-18*p,47*p,"#090f20");
  ctx.strokeStyle=stop.color;ctx.lineWidth=Math.max(.5,1.6*p);ctx.strokeRect(bx+9*p,by+18*p,w-18*p,47*p);
  ctx.save();ctx.shadowBlur=13*p;ctx.shadowColor=stop.color;ctx.fillStyle=stop.color;ctx.font="700 "+Math.max(5,27*p)+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.fillText(stop.sign,bx+w/2,by+42*p,w-28*p);ctx.restore();
  glow(ctx,x,y,80*p,stop.color+"18");
  const signX=x-side*25*p;
  rect(ctx,signX-2*p,y-92*p,4*p,92*p,"#546575");
  rect(ctx,signX-15*p,y-104*p,30*p,28*p,"#11192b");
  ctx.fillStyle=stop.color;ctx.font="bold "+24*p+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(side<0?"‹":"›",signX,y-90*p);
}
function car(ctx,lane,steer,speed){
  const x=W/2+lane*360,y=595;
  glow(ctx,x,y+43,140,"rgba(249,50,99,.16)");
  polygon(ctx,[[x-55,y-40],[x+55,y-40],[x+155,y-220],[x-155,y-220]],gradient(ctx,x,y-220,x,y-40,[[0,"rgba(151,214,255,0)"],[1,"rgba(151,214,255,.10)"]]));
  ctx.save();ctx.translate(x,y);ctx.rotate(steer*.055);
  ctx.beginPath();ctx.ellipse(0,52,94,23,0,0,Math.PI*2);ctx.fillStyle="#080b12";ctx.fill();
  for(const a of [-1,1])rect(ctx,a<0?-87:65,6,22,42,"#05070c");
  polygon(ctx,[[-85,23],[-76,-9],[-56,-42],[-43,-57],[43,-57],[56,-42],[76,-9],[85,23],[79,46],[-79,46]],gradient(ctx,0,-57,0,46,[[0,"#94b9d4"],[.24,"#4e7594"],[.48,"#253e58"],[.75,"#395570"],[1,"#142435"]]));
  polygon(ctx,[[-51,-39],[-36,-54],[36,-54],[51,-39],[59,-10],[-59,-10]],gradient(ctx,0,-55,0,-8,[[0,"#7898b7"],[.4,"#233c57"],[1,"#0b1425"]]));
  polygon(ctx,[[-58,-8],[58,-8],[70,12],[-70,12]],"#5e7c94");
  polygon(ctx,[[-83,19],[-67,12],[67,12],[83,19],[80,35],[-80,35]],"#122133");
  rect(ctx,-70,20,140,3,"#f04472");
  for(const a of [-1,1]){
    const xx=a<0?-76:42;
    glow(ctx,xx+17,25,30,speed<8?"rgba(255,39,69,.75)":"rgba(255,54,92,.42)");
    rect(ctx,xx,21,34,10,"#ff426a");rect(ctx,xx+3,22,28,3,"#ffe0e7");
  }
  rect(ctx,-30,30,60,12,"#0b1522");rect(ctx,-22,31,44,10,"#bbd6df");
  ctx.fillStyle="#102032";ctx.font="bold 7px monospace";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText("PRAJWAL",0,36);
  rect(ctx,-75,42,150,4,"#263c51");rect(ctx,-58,46,15,4,"#7e8b99");rect(ctx,43,46,15,4,"#7e8b99");
  ctx.restore();
}
export function renderDrive(ctx,state,width,height){
  ctx.setTransform(width/W,0,0,height/H,0,0);
  backdrop(ctx,state.distance);road(ctx,state.distance);
  const objects=[];
  const s=state.distance;
  for(let i=Math.floor(s/155);i<Math.ceil((s+2900)/155);i++){
    const z=i*155-s;if(z<5)continue;
    for(const side of [-1,1]){
      objects.push({z,kind:"lamp",side,i});
      if(i%2===0 && !STOPS.some(t=>Math.abs(t.at-i*155)<130 && t.side===side))objects.push({z:z+45,kind:"building",side,i:i*2+(side>0?1:0)});
    }
  }
  for(const stop of STOPS){const z=stop.at-s;if(z>=5&&z<3000)objects.push({z,kind:"stop",side:stop.side,stop});}
  objects.sort((a,b)=>b.z-a.z);
  for(const obj of objects){
    const lane=obj.side*(obj.kind==="lamp"?1.15:1.37);
    const q=project(s,obj.z,lane);
    if(q.x<-320||q.x>W+320)continue;
    if(obj.kind==="lamp")lamp(ctx,q,obj.side,obj.i);
    else if(obj.kind==="building")building(ctx,q,obj.side,obj.i);
    else landmark(ctx,q,obj.stop);
  }
  car(ctx,state.lane,state.steer,state.speed);
  const vignette=ctx.createRadialGradient(W*.5,H*.45,170,W*.5,H*.5,730);
  vignette.addColorStop(0,"transparent");vignette.addColorStop(1,"rgba(0,3,12,.64)");rect(ctx,0,0,W,H,vignette);
}
export function advance(state,keys,dt){
  const gas=keys.has("up"),brake=keys.has("down"),steer=Number(keys.has("right"))-Number(keys.has("left"));
  const target=brake?-115:gas?330:0;
  const speed=state.speed+(target-state.speed)*Math.min(1,dt*(brake?4.8:gas?1.6:2.5));
  const distance=clamp(state.distance+speed*dt,0,LENGTH);
  return {distance,speed:((distance===0&&speed<0)||(distance===LENGTH&&speed>0))?0:speed,lane:clamp(state.lane+steer*dt*(.45+Math.abs(speed)/280),-.86,.86),steer:state.steer+(steer-state.steer)*Math.min(1,dt*7)};
}
