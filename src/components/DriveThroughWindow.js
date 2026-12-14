import React from "react";
import { profile } from "./profileData";
const asset=path=>process.env.PUBLIC_URL+path;
export default function DriveThroughWindow({stop,index,progress,paused,onPause,onHold,onNext}){
 const end=stop.seconds===0;
 return <section className={"pit-window pit-"+stop.section} aria-labelledby="pit-title" style={{"--pit":stop.color}}>
   <div className="pit-header"><span><i/> DISTRICT {String(index+1).padStart(2,"0")} / 06</span><span>{end?"DESTINATION COMPLETE":paused?"TOUR PAUSED":Math.max(1,Math.ceil(stop.seconds*(1-progress)))+"s · AUTOPLAY"}</span></div>
   <div className="pit-body" onFocusCapture={onHold} onWheel={onHold} onTouchStart={onHold}>
    <div className="pit-overline">{stop.detail}</div><h2 id="pit-title">{stop.name}<span>.</span></h2>
    {stop.section==="about"&&<div className="pit-about-layout"><img src={asset("/images/IMG_1905.JPG")} alt="Prajwal Shrestha"/><div><span className="pit-tag">{profile.location}</span><h3>{profile.name}</h3><strong>{profile.role}</strong><p>{profile.summary}</p></div></div>}
    {stop.section==="projects"&&<div className="city-projects">{profile.projects.map(p=><article key={p.title}><i className={"fa fa-"+p.icon} aria-hidden="true"/><div><span className="pit-tag">{p.type}</span><h3>{p.title}</h3><p>{p.description}</p><div className="city-tags">{p.stack.map(t=><span key={t}>{t}</span>)}</div>{p.url&&<a href={p.url} target="_blank" rel="noreferrer">Source ↗</a>}</div></article>)}</div>}
    {stop.section==="skills"&&<div className="pit-toolbox">{profile.skills.map(([name,tags])=><article key={name}><h3>{name}</h3><div>{tags.map(t=><span key={t}>{t}</span>)}</div></article>)}</div>}
    {stop.section==="education"&&<div><div className="city-gpa"><strong>3.84<span>/4.00</span></strong><div><span className="pit-tag">GPA</span><h3>{profile.degree}</h3><p>{profile.college} · {profile.graduation}</p></div></div><div className="city-achievements">{profile.achievements.map((a,i)=><div key={a}><span>0{i+1}</span>{a}</div>)}</div></div>}
    {stop.section==="resume"&&<div className="city-career">{profile.experience.map(e=><article key={e.company}><span className="pit-tag">{e.date||"INTERNSHIP"}</span><h3>{e.role}</h3><strong>{e.company}</strong><p>{e.description}</p></article>)}<a className="city-download" href={asset("/Resume.pdf")} download="Prajwal-Shrestha-Resume.pdf"><i className="fa fa-file-pdf-o" aria-hidden="true"/> Download résumé ↓</a></div>}
    {stop.section==="contact"&&<div className="pit-cafe"><h3>Let's build something.</h3><p>Open to conversations about development, technology and collaboration.</p><div className="pit-contact-links">{[["envelope","Email","mailto:"+profile.email],["github","GitHub",profile.github],["linkedin","LinkedIn",profile.linkedin]].map(([icon,label,url])=><a key={label} href={url} target={url.startsWith("mailto:")?undefined:"_blank"} rel="noreferrer"><i className={"fa fa-"+icon} aria-hidden="true"/><span>{label}</span><span aria-hidden="true">↗</span></a>)}</div></div>}
   </div>
   <div className="pit-footer">{!end&&<button className="drive-outline" onClick={onPause}>{paused?"Resume tour":"Pause to read"}</button>}<button className="drive-primary" onClick={onNext}>{end?"Replay ride":"Next district →"}</button></div>
   {!end&&<div className="city-dwell" aria-hidden="true"><b style={{width:Math.min(100,progress*100)+"%"}}/></div>}
 </section>;
}
