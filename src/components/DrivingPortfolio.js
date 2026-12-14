import React, { useEffect, useRef, useState } from "react";
import { STOPS, renderDrive } from "./driveScene";
import { createCyberCity } from "./cyberCity";
import DriveThroughWindow from "./DriveThroughWindow";
import "./DrivingPortfolio.css";

const init=()=>({distance:0,speed:0,lane:0,steer:0,yaw:0,drift:0,brake:0,index:0,phase:"intro",elapsed:0,paused:false});
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const goal=i=>STOPS[i].at-105;
const smooth=t=>t*t*t*(t*(t*6-15)+10);
const lerp=(a,b,t)=>a+(b-a)*t;
const travelDuration=i=>i===0?2.15:2.65;
export function tickRide(state,dt){
 if(state.paused||state.phase==="intro"||state.phase==="end")return state;
 if(state.phase==="stop"){
  const elapsed=state.elapsed+dt;
  if(elapsed>=STOPS[state.index].seconds)return {...state,index:state.index+1,phase:"travel",elapsed:0};
  return {...state,elapsed};
 }
 // Deterministic cinematic trajectory: ease off the curb, swing across the road,
 // countersteer into the next bay, and settle before the content appears.
 const i=state.index,duration=travelDuration(i),elapsed=Math.min(duration,(state.elapsed||0)+dt),u=elapsed/duration;
 const start=i===0?0:goal(i-1),target=goal(i),side=STOPS[i].side;
 const originLane=i===0?0:STOPS[i-1].side*.72;
 const p=smooth(u),distance=lerp(start,target,p);
 const swing=Math.sin(Math.PI*u)*Math.sin(Math.PI*u);
 const lane=clamp(lerp(originLane,side*.72,p)-side*.20*Math.sin(Math.PI*2*u)*swing,-.86,.86);
 const drift=side*Math.sin(Math.PI*u)*Math.sin(Math.PI*u);
 const yaw=drift*.52;
 const speed=(target-start)/duration*30*u*u*(1-u)*(1-u);
 const brake=clamp((u-.65)/.25,0,1)*Math.sin(Math.PI*u);
 if(u>=1)return {...state,distance:target,speed:0,lane:side*.72,steer:0,yaw:0,drift:0,brake:0,elapsed:0,phase:i===STOPS.length-1?"end":"stop"};
 return {...state,distance,speed,lane,steer:drift,yaw,drift,brake,elapsed};
}
export default function DrivingPortfolio({onExit}){
 const canvas=useRef(null),fallback=useRef(null),world=useRef(init()),frame=useRef(0);
 const [view,setView]=useState(init),[quality,setQuality]=useState("loading");
 const sync=()=>setView({...world.current});
 const begin=()=>{world.current={...init(),phase:"travel"};sync();};
 const pause=()=>{world.current={...world.current,paused:!world.current.paused};sync();};
 const jump=i=>{const index=clamp(i,0,STOPS.length-1);world.current={...init(),index,distance:goal(index),lane:STOPS[index].side*.72,phase:index===STOPS.length-1?"end":"stop",paused:true};sync();};
 const next=()=>{const s=world.current;if(s.phase==="end"||s.phase==="intro"){begin();return;}if(s.phase==="travel"){jump(s.index);world.current={...world.current,paused:false};sync();return;}world.current={...s,index:s.index+1,phase:"travel",paused:false,elapsed:0};sync();};
 const hold=()=>{if(world.current.phase==="stop"&&!world.current.paused){world.current={...world.current,paused:true};sync();}};
 useEffect(()=>{
  const c=canvas.current,back=fallback.current;
  let renderer,ctx,last=0,lastUi=0,observer,lastDraw=0,slowFrames=0,fastFrames=0,scale=1,lastView=null;
  const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches||false;
  try{renderer=createCyberCity(c,STOPS);}catch(e){console.warn("WebGL fallback",e);}
  if(!renderer){try{ctx=back.getContext("2d");}catch(e){console.warn("Canvas fallback unavailable",e);}}
  setQuality(renderer?"3D":ctx?"2D":"static");
  const resize=()=>{const r=c.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,1.35)*scale;
   for(const el of [c,back]){const w=Math.max(1,Math.round(r.width*ratio)),h=Math.max(1,Math.round(r.height*ratio));if(el.width!==w)el.width=w;if(el.height!==h)el.height=h;}
  };
  resize();if(typeof ResizeObserver!=="undefined"){observer=new ResizeObserver(resize);observer.observe(c);}else window.addEventListener("resize",resize);
  const tick=t=>{
   const raw=(t-(last||t))/1000,dt=Math.min(.10,raw);last=t;
   const prev=world.current;
   world.current=tickRide(prev,reduced&&prev.phase==="travel"&&!prev.paused?3:dt);
   const s=world.current,moving=s.phase==="travel"&&!s.paused;
   if(moving&&raw>0){slowFrames=raw>.028?slowFrames+1:Math.max(0,slowFrames-1);fastFrames=raw<.020?fastFrames+1:0;
    if(slowFrames>24&&scale>.65){scale=Math.max(.65,scale-.15);slowFrames=0;fastFrames=0;resize();}
    else if(fastFrames>150&&scale<1){scale=Math.min(1,scale+.10);fastFrames=0;resize();}
   }
   if(!document.hidden&&(moving||t-lastDraw>=65||prev.phase!==s.phase)){
    const visual=reduced?{...s,yaw:0,drift:0,steer:0}:s;
    if(renderer)renderer.draw(visual,reduced?0:t/1000);else if(ctx)renderDrive(ctx,visual,back.width,back.height);
    lastDraw=t;
   }
   if((t-lastUi>=100&&lastView!==s)||prev.phase!==s.phase){lastUi=t;lastView=s;setView({...s});}
   frame.current=requestAnimationFrame(tick);
  };
  frame.current=requestAnimationFrame(tick);
  const visibility=()=>{if(document.hidden){world.current={...world.current,paused:true};setView({...world.current});}};
  document.addEventListener("visibilitychange",visibility);
  const lost=e=>{e.preventDefault();renderer?.dispose();renderer=null;try{ctx=back.getContext("2d");}catch(err){console.warn(err);}setQuality(ctx?"2D":"static");};
  c.addEventListener("webglcontextlost",lost);
  return()=>{cancelAnimationFrame(frame.current);observer?.disconnect();window.removeEventListener("resize",resize);document.removeEventListener("visibilitychange",visibility);c.removeEventListener("webglcontextlost",lost);renderer?.dispose();};
 },[]);
 const stop=STOPS[view.index],isStop=view.phase==="stop"||view.phase==="end";
 const progress=view.phase==="end"?1:clamp(view.distance/goal(STOPS.length-1),0,1);
 return <main className="drive-shell city-shell" aria-label="Cyberpunk portfolio ride">
  <header className="city-header"><div className="city-brand"><b>PRAJWAL<span>.EXE</span></b><small>AFTER HOURS / INTERACTIVE PORTFOLIO</small></div><button className="drive-outline" onClick={onExit}>Classic portfolio ↗</button></header>
  <div className={"city-stage "+(isStop?"city-parked":"")} id="drive" style={{"--district":stop.color}}>
   <canvas ref={canvas} className="city-canvas" aria-hidden="true" style={{visibility:quality==="3D"?"visible":"hidden"}}/>
   <canvas ref={fallback} className="city-canvas" aria-hidden="true" style={{visibility:quality==="2D"?"visible":"hidden"}}/>
   <div className="city-rain" aria-hidden="true"/><div className="city-vignette" aria-hidden="true"/>
   <div className="city-hud"><div><div className="drive-eyebrow"><span className="drive-dot"/> {quality==="3D"?"REAL-TIME 3D":quality==="2D"?"COMPATIBILITY MODE":"CITY TOUR"} / KATHMANDU 2088</div><strong>{isStop?"DISTRICT "+String(view.index+1).padStart(2,"0"):view.phase==="intro"?"NIGHT CITY":"EN ROUTE"}</strong><small>{stop.name}</small></div><div className="city-speed">{String(Math.round(view.speed*.38)).padStart(3,"0")}<small>KM/H</small></div></div>
   {view.phase==="intro"&&<div className="city-intro"><div className="drive-eyebrow">TRANSMISSION 001 · NEPAL</div><h1>PRAJWAL<span>.EXE</span></h1><h2>After hours.</h2><p>A cinematic ride through my work, experience and ideas. Start once, then let the city take you through every district.</p><button className="drive-primary" onClick={begin}>Enter Night City →</button><small>One click · Short cinematic transitions · Pause anytime</small></div>}
   {view.phase==="travel"&&<div className="city-arrival"><span>{Math.abs(view.drift)>.45?"DRIFT SEQUENCE":"APPROACHING DISTRICT"} {String(view.index+1).padStart(2,"0")}</span><strong>{stop.name}</strong><div><b style={{width:clamp(view.elapsed/travelDuration(view.index)*100,0,100)+"%"}}/></div></div>}
   {isStop&&<DriveThroughWindow key={view.index} stop={stop} index={view.index} progress={stop.seconds?view.elapsed/stop.seconds:1} paused={view.paused||view.phase==="end"} onPause={pause} onHold={hold} onNext={next}/>}
   <div className="city-bottom"><span>NEPAL / FICTIONAL FUTURE CITY</span><span>{view.paused?"PAUSED":"AUTONOMOUS DRIVE"}</span></div>
  </div>
  <div className="city-console"><div className="city-route"><div className="drive-label"><span>THE NIGHT ROUTE</span><span>{String(view.index+1).padStart(2,"0")} / 06</span></div><div className="city-line"><b style={{width:progress*100+"%"}}/></div><div className="city-stops">{STOPS.map((s,i)=><button key={s.at} aria-label={"Jump to "+s.name} aria-current={i===view.index?"step":undefined} onClick={()=>jump(i)} style={{"--stop":s.color}}><span>0{i+1}</span>{s.name}</button>)}</div></div>
  <div className="city-actions"><button className="drive-outline" onClick={()=>jump(view.index-1)} disabled={view.index===0}>← Previous</button><button className="drive-primary" onClick={view.phase==="intro"||view.phase==="end"?begin:pause}>{view.phase==="intro"?"Start tour":view.phase==="end"?"Replay":view.paused?"▶ Resume":"Ⅱ Pause"}</button><button className="drive-outline" onClick={next} disabled={view.phase==="end"}>Next →</button></div></div>
  <footer className="drive-footer"><span>DESIGNED FOR THE CURIOUS / 2026</span><span>© PRAJWAL SHRESTHA</span></footer>
 </main>;
}
