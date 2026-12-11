import React, { useCallback, useEffect, useRef, useState } from "react";
import { STOPS, LENGTH, advance, renderDrive } from "./driveScene";
import "./DrivingPortfolio.css";
import DriveThroughWindow from "./DriveThroughWindow";

const initial=()=>({distance:0,speed:0,lane:0,steer:0});
const keyMap={ArrowUp:"up",w:"up",ArrowDown:"down",s:"down",ArrowLeft:"left",a:"left",ArrowRight:"right",d:"right"};
export default function DrivingPortfolio({onExit}){
  const canvas=useRef(null), world=useRef(initial()), keys=useRef(new Set()), frame=useRef(0), discovered=useRef(new Set());
  const [started,setStarted]=useState(false);
  const [hud,setHud]=useState({distance:0,speed:0,near:-1,visited:[]});
  const [supported,setSupported]=useState(true);
  const [paused,setPaused]=useState(false);
  const active=useRef(false);
  const [openStop,setOpenStop]=useState(null);
  const openRef=useRef(null);
  const park=useCallback(i=>{
    const stop=STOPS[i];
    world.current={...initial(),distance:stop.at-205,lane:stop.side*.62};
    keys.current.clear();active.current=false;discovered.current.add(i);openRef.current=i;
    setStarted(true);setPaused(true);setOpenStop(i);
  },[]);
  const updateHud=useCallback(()=>{
    const s=world.current;
    const near=STOPS.findIndex(t=>t.at-s.distance>=-95&&t.at-s.distance<=250);
    // A stop counts as visited only after its service window opens.
    setHud({distance:s.distance,speed:s.speed,near,visited:[...discovered.current]});
  },[]);
  useEffect(()=>{
    const c=canvas.current;if(!c)return;
    const ctx=c.getContext("2d");if(!ctx){setSupported(false);return;}
    let last=0, lastHud=0, observer;
    const resize=()=>{
      const rect=c.getBoundingClientRect(), ratio=Math.min(window.devicePixelRatio||1,1.5);
      c.width=Math.max(1,Math.round(rect.width*ratio));c.height=Math.max(1,Math.round(rect.height*ratio));
      renderDrive(ctx,world.current,c.width,c.height);
    };
    resize();
    if(typeof ResizeObserver!=="undefined"){observer=new ResizeObserver(resize);observer.observe(c);}
    else window.addEventListener("resize",resize);
    const tick=t=>{
      const dt=Math.min(.05,(t-(last||t))/1000);last=t;
      if(active.current){
        const before=world.current.distance;
        world.current=advance(world.current,keys.current,dt);
        const after=world.current.distance;
        const arrived=STOPS.findIndex((stop,i)=>!discovered.current.has(i)&&before<stop.at-205&&after>=stop.at-205);
        if(arrived>=0)park(arrived);
      }
      renderDrive(ctx,world.current,c.width,c.height);
      if(t-lastHud>100){lastHud=t;updateHud();}
      frame.current=requestAnimationFrame(tick);
    };
    frame.current=requestAnimationFrame(tick);
    const clear=()=>keys.current.clear();
    const visibility=()=>{if(document.hidden){clear();active.current=false;setPaused(true);}};
    window.addEventListener("blur",clear);document.addEventListener("visibilitychange",visibility);
    return()=>{cancelAnimationFrame(frame.current);observer?.disconnect();window.removeEventListener("resize",resize);window.removeEventListener("blur",clear);document.removeEventListener("visibilitychange",visibility);};
  },[updateHud,park]);
  const start=()=>{openRef.current=null;setOpenStop(null);active.current=true;setStarted(true);setPaused(false);canvas.current?.focus();};
  const pause=()=>{active.current=false;keys.current.clear();world.current.speed=0;setPaused(true);};
  const jump=i=>{park(i);updateHud();};
  const reset=()=>{openRef.current=null;setOpenStop(null);world.current=initial();discovered.current.clear();keys.current.clear();active.current=false;setStarted(false);setPaused(false);updateHud();};
  const keyDown=e=>{if(openRef.current!==null)return;if(e.key.toLowerCase()==="e"){const i=STOPS.findIndex(t=>Math.abs(t.at-world.current.distance)<260);if(i>=0){e.preventDefault();jump(i);}return;}const k=keyMap[e.key]||keyMap[e.key.toLowerCase()];if(!k)return;e.preventDefault();active.current=true;setStarted(true);setPaused(false);keys.current.add(k);};
  const keyUp=e=>{const k=keyMap[e.key]||keyMap[e.key.toLowerCase()];if(k){e.preventDefault();keys.current.delete(k);}};
  const controls=[["left","←","Steer left"],["down","↓","Brake / reverse"],["up","↑","Accelerate"],["right","→","Steer right"]];
  const nearby=hud.near>=0?STOPS[hud.near]:null;
  const next=STOPS.find(t=>t.at>hud.distance+250);
  return <section className="drive-shell" aria-label="Interactive driving portfolio">
    <header className="drive-header">
      <a className="drive-brand" href="#drive" aria-label="Prajwal World home" onClick={reset}><span className="drive-logo">PS<span>.</span></span><span><strong>AFTER HOURS</strong><small>THE PORTFOLIO DRIVE</small></span></a>
      <button className="drive-outline" onClick={onExit}>Classic portfolio <span aria-hidden="true">↗</span></button>
    </header>
    <div className="drive-stage" id="drive">
      <canvas ref={canvas} className="drive-canvas" tabIndex={0} onKeyDown={keyDown} onKeyUp={keyUp} onBlur={()=>keys.current.clear()} aria-label="Perspective driving game. Arrow keys or WASD to drive. Use destination buttons to explore without driving." />
      <div className="drive-top-overlay">
        <div><div className="drive-eyebrow"><span className="drive-dot"/> NIGHT ROUTE / 01</div><strong>KATHMANDU AFTER DARK</strong><small>Fictional city inspired by Nepal</small></div>
        <div className="drive-speed"><span>{String(Math.round(Math.abs(hud.speed)*.38)).padStart(3,"0")}</span><small>KM/H</small></div>
      </div>
      {!started && <div className="drive-intro">
        <div className="drive-eyebrow">AN INTERACTIVE PORTFOLIO</div>
        <h1>The road<br/>less traveled<span>.</span></h1>
        <p>I'm Prajwal Shrestha. Drive through six unique service windows and discover my story without leaving the city.</p>
        <div className="drive-actions"><button className="drive-primary" onClick={start} disabled={!supported}>Start engine <span aria-hidden="true">→</span></button><button className="drive-outline" onClick={()=>jump(0)}>Visit first window</button></div>
        {!supported&&<p>Your browser does not support Canvas. Use the classic portfolio.</p>}
      </div>}
      {started && <div className="drive-route-overlay"><span>{nearby?nearby.name:next?"Next: "+next.name:"End of route"}</span><small>{nearby?"Drive-through window · E to open":next?Math.max(0,Math.round(next.at-hud.distance))+" m ahead":"All destinations are behind you"}</small></div>}
      <div className="drive-bottom-overlay"><span>W A S D / ARROWS · E TO OPEN WINDOW</span><span>NEPAL · 27°N</span></div>
      {openStop!==null&&<DriveThroughWindow key={openStop} stop={STOPS[openStop]} index={openStop} total={STOPS.length} onContinue={start} onNext={()=>jump(openStop+1)}/>}
    </div>
    <div className="drive-dashboard">
      <div className="drive-map">
        <div className="drive-label"><span>ROUTE MAP</span><span>{hud.visited.length} / {STOPS.length} DISCOVERED</span></div>
        <div className="drive-track" aria-hidden="true"><div className="drive-progress" style={{width:(hud.distance/LENGTH*100)+"%"}}/>{STOPS.map((stop,i)=><span key={stop.at} className={hud.visited.includes(i)?"visited":""} style={{left:(stop.at/LENGTH*100)+"%",background:hud.visited.includes(i)?stop.color:undefined}}/>)}<b style={{left:(hud.distance/LENGTH*100)+"%"}}/></div>
        <div className="drive-destinations">{STOPS.map((stop,i)=><button key={stop.at} onClick={()=>jump(i)} className={hud.near===i?"selected":""} style={{"--stop":stop.color}} aria-label={"Jump to "+stop.name}><span>{String(i+1).padStart(2,"0")}</span>{stop.sign}</button>)}</div>
      </div>
      <div className="drive-controls">
        <div className="drive-label"><span>DRIVING CONTROLS</span><button className="drive-text" onClick={reset}>Reset ↺</button></div>
        <div className="drive-keys">{controls.map(([key,label,desc])=><button key={key} title={desc} aria-label={desc} disabled={openStop!==null} onPointerDown={e=>{e.currentTarget.setPointerCapture(e.pointerId);active.current=true;setStarted(true);setPaused(false);keys.current.add(key);}} onPointerUp={()=>keys.current.delete(key)} onPointerCancel={()=>keys.current.delete(key)} onLostPointerCapture={()=>keys.current.delete(key)} onClick={e=>{if(e.detail===0){if(key==="up")world.current.distance=Math.min(LENGTH,world.current.distance+65);else if(key==="down")world.current.distance=Math.max(0,world.current.distance-65);else world.current.lane=Math.max(-.86,Math.min(.86,world.current.lane+(key==="right" ? .15 : -.15)));setStarted(true);updateHud();}}}>{label}</button>)}</div>
        <button className="drive-outline drive-pause" onClick={paused||!started?start:pause}>{paused||!started?"Drive / resume":"Pause"}</button>
      </div>
    </div>
    <div className="drive-detail" style={{"--stop":nearby?nearby.color:"#72e3ff"}}>
      <div><div className="drive-eyebrow">{nearby?"DESTINATION "+String(hud.near+1).padStart(2,"0"):hud.distance>=LENGTH-5?"ROUTE COMPLETE":"EXPLORE THE CITY"}</div><h2>{nearby?nearby.name:hud.distance>=LENGTH-5?"Thanks for visiting.":"Every stop has a story."}</h2><p>{nearby?nearby.detail:"Drive forward and the first visit to each landmark automatically opens its service window. Use the route map to revisit any stop."}</p></div>
      {nearby?<button className="drive-primary" onClick={()=>jump(hud.near)}>Open service window ↗</button>:<button className="drive-outline" onClick={()=>jump(next?STOPS.indexOf(next):0)}>Jump to {next?"next stop":"start"} →</button>}
    </div>
    <footer className="drive-footer"><span>DESIGNED FOR THE CURIOUS.</span><span>© {new Date().getFullYear()} PRAJWAL SHRESTHA</span></footer>
  </section>;
}
