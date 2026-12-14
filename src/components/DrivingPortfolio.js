import React, { useEffect, useRef, useState } from "react";
import { STOPS, LENGTH, renderDrive } from "./driveScene";
import { createCyberCity } from "./cyberCity";
import DriveThroughWindow from "./DriveThroughWindow";
import "./DrivingPortfolio.css";

const init=()=>({distance:0,speed:0,lane:0,steer:0,index:0,phase:"intro",elapsed:0,paused:false});
const clamp=(v,l,h)=>Math.max(l,Math.min(h,v));
const goal=i=>STOPS[i].at-120;
export function tickRide(state,dt){
 if(state.paused||state.phase==="intro"||state.phase==="end")return state;
 if(state.phase==="stop"){
  const elapsed=state.elapsed+dt;
  if(elapsed>=STOPS[state.index].seconds)return {...state,index:state.index+1,phase:"travel",elapsed:0};
  return {...state,elapsed};
 }
 const target=goal(state.index),remaining=target-state.distance;
 const speed=Math.min(240,Math.max(30,remaining*1.6));
 const distance=Math.min(target,state.distance+speed*dt);
 const lane=state.lane+(STOPS[state.index].side*.72*clamp(1-remaining/170,0,1)-state.lane)*Math.min(1,dt*2);
 if(distance>=target)return {...state,distance,speed:0,lane:STOPS[state.index].side*.72,elapsed:0,phase:state.index===STOPS.length-1?"end":"stop"};
 return {...state,distance,speed,lane};
}
export default function DrivingPortfolio({onExit}){
 const canvas=useRef(null),fallback=useRef(null),world=useRef(init()),frame=useRef(0);
 const [view,setView]=useState(init),[quality,setQuality]=useState("loading");
 const sync=()=>setView({...world.current});
 const begin=()=>{world.current={...init(),phase:"travel"};sync();};
 const pause=()=>{world.current={...world.current,paused:!world.current.paused};sync();};
 const jump=i=>{const index=clamp(i,0,STOPS.length-1);world.current={...init(),index,distance:goal(index),lane:STOPS[index].side*.72,phase:index===STOPS.length-1?"end":"stop",paused:true};sync();};
 const next=()=>{const s=world.current;if(s.phase==="end"||s.phase==="intro"){begin();return;}if(s.phase==="travel"){jump(s.index);world.current={...world.current,paused:false};sync();return;}world.current={...s,index:s.index+1,phase:"travel",paused:false,elapsed:0};sync();};
 useEffect(()=>{
  const c=canvas.current,back=fallback.current;
  let renderer,ctx,last=0,lastUi=0,observer;
  try{renderer=createCyberCity(c,STOPS);}catch(e){console.warn("WebGL fallback",e);}
  if(!renderer){try{ctx=back.getContext("2d");}catch(e){console.warn("Canvas fallback unavailable",e);}}
  setQuality(renderer?"3D":ctx?"2D":"static");
  const resize=()=>{const r=c.getBoundingClientRect(),ratio=Math.min(window.devicePixelRatio||1,1.5);for(const el of [c,back]){el.width=Math.max(1,Math.round(r.width*ratio));el.height=Math.max(1,Math.round(r.height*ratio));}};
  resize();if(typeof ResizeObserver!=="undefined"){observer=new ResizeObserver(resize);observer.observe(c);}else window.addEventListener("resize",resize);
  const tick=t=>{const dt=Math.min(.08,(t-(last||t))/1000);last=t;
   world.current=tickRide(world.current,dt);
   if(renderer)renderer.draw(world.current,t/1000);else if(ctx)renderDrive(ctx,world.current,back.width,back.height);
   if(t-lastUi>100){lastUi=t;setView({...world.current});}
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
 const progress=view.phase==="end"?1:view.distance/LENGTH;
 return <main className="drive-shell city-shell" aria-label="Cyberpunk portfolio ride">
  <header className="city-header"><div className="city-brand"><b>PRAJWAL<span>.EXE</span></b><small>AFTER HOURS / INTERACTIVE PORTFOLIO</small></div><button className="drive-outline" onClick={onExit}>Classic portfolio ↗</button></header>
  <div className={"city-stage "+(isStop?"city-parked":"")} id="drive" style={{"--district":stop.color}}>
   <canvas ref={canvas} className="city-canvas" aria-hidden="true" style={{visibility:quality==="3D"?"visible":"hidden"}}/>
   <canvas ref={fallback} className="city-canvas" aria-hidden="true" style={{visibility:quality==="2D"?"visible":"hidden"}}/>
   <div className="city-rain" aria-hidden="true"/><div className="city-vignette" aria-hidden="true"/>
   <div className="city-hud"><div><div className="drive-eyebrow"><span className="drive-dot"/> {quality==="3D"?"REAL-TIME 3D":quality==="2D"?"COMPATIBILITY MODE":"CITY TOUR"} / KATHMANDU 2088</div><strong>{isStop?"DISTRICT "+String(view.index+1).padStart(2,"0"):view.phase==="intro"?"NIGHT CITY":"EN ROUTE"}</strong><small>{stop.name}</small></div><div className="city-speed">{String(Math.round(view.speed*.38)).padStart(3,"0")}<small>KM/H</small></div></div>
   {view.phase==="intro"&&<div className="city-intro"><div className="drive-eyebrow">TRANSMISSION 001 · NEPAL</div><h1>PRAJWAL<span>.EXE</span></h1><h2>After hours.</h2><p>A cinematic ride through my work, experience and ideas. Start once, then let the city take you through every district.</p><button className="drive-primary" onClick={begin}>Enter Night City →</button><small>Automatic tour · No driving required · Pause anytime</small></div>}
   {view.phase==="travel"&&<div className="city-arrival"><span>APPROACHING DISTRICT {String(view.index+1).padStart(2,"0")}</span><strong>{stop.name}</strong><div><b style={{width:clamp(100-(goal(view.index)-view.distance)/6.5,0,100)+"%"}}/></div></div>}
   {isStop&&<DriveThroughWindow key={view.index} stop={stop} index={view.index} progress={stop.seconds?view.elapsed/stop.seconds:1} paused={view.paused||view.phase==="end"} onPause={pause} onNext={next}/>}
   <div className="city-bottom"><span>NEPAL / FICTIONAL FUTURE CITY</span><span>{view.paused?"PAUSED":"AUTONOMOUS DRIVE"}</span></div>
  </div>
  <div className="city-console"><div className="city-route"><div className="drive-label"><span>THE NIGHT ROUTE</span><span>{String(view.index+1).padStart(2,"0")} / 06</span></div><div className="city-line"><b style={{width:progress*100+"%"}}/></div><div className="city-stops">{STOPS.map((s,i)=><button key={s.at} aria-label={"Jump to "+s.name} aria-current={i===view.index?"step":undefined} onClick={()=>jump(i)} style={{"--stop":s.color}}><span>0{i+1}</span>{s.name}</button>)}</div></div>
  <div className="city-actions"><button className="drive-outline" onClick={()=>jump(view.index-1)} disabled={view.index===0}>← Previous</button><button className="drive-primary" onClick={view.phase==="intro"||view.phase==="end"?begin:pause}>{view.phase==="intro"?"Start tour":view.phase==="end"?"Replay":view.paused?"▶ Resume":"Ⅱ Pause"}</button><button className="drive-outline" onClick={next} disabled={view.phase==="end"}>Next →</button></div></div>
  <footer className="drive-footer"><span>DESIGNED FOR THE CURIOUS / 2026</span><span>© PRAJWAL SHRESTHA</span></footer>
 </main>;
}
