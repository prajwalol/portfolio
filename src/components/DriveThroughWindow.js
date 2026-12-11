import React, { useEffect, useRef, useState } from "react";

const asset=path=>process.env.PUBLIC_URL+path;
const projects=[
  {title:"Spotify Analytics",tag:"TEAM PROJECT / DATA & BACKEND",icon:"music",description:"Music analytics and recommendation application explored through Python, Flask and machine learning."},
  {title:"ReFind",tag:"TEAM PROJECT / SYSTEM DESIGN",icon:"search",description:"A lost-and-found system concept, covering requirements, workflows and system design."},
  {title:"Animating Heart",tag:"PYTHON / CREATIVE CODING",icon:"heart",description:"A visual heart animation experiment written in Python.",url:"https://github.com/prajwalol/heart"},
  {title:"To-do List",tag:"FLASK / IN DEVELOPMENT",icon:"list-alt",description:"A task management application under development.",url:"https://github.com/prajwalol/flask-todo"}
];
const groups=[["Web development",["HTML","CSS","JavaScript","React"]],["Programming",["Python","C fundamentals"]],["Problem solving",["Data structures","Algorithms","OOP"]],["Tools",["Git","GitHub","Flask"]]];
const contact=[["envelope","Email","mailto:shresthaprajwal076@gmail.com"],["github","GitHub","https://github.com/prajwalol"],["linkedin","LinkedIn","https://www.linkedin.com/in/prajwal-shrestha-910469307/"],["instagram","Instagram","https://www.instagram.com/prajwalshrestha___/"]];
const labels={about:"THE INTRODUCTION",projects:"THE SHOWROOM",skills:"THE WORKSHOP",education:"THE CAMPUS",resume:"THE CAREER OFFICE",contact:"THE LATE-NIGHT CAFÉ"};
export default function DriveThroughWindow({stop,index,total,onContinue,onNext}){
  const [project,setProject]=useState(0),[pdf,setPdf]=useState(false);
  const closeRef=useRef(null);
  useEffect(()=>{closeRef.current?.focus();},[]);
  const p=projects[project];
  return <section className={"pit-window pit-"+stop.section} aria-labelledby="pit-title" style={{"--pit":stop.color}} onKeyDown={e=>{if(e.key==="Escape"){e.preventDefault();onContinue();}}}>
    <div className="pit-header"><span><i/> WINDOW {String(index+1).padStart(2,"0")} / {String(total).padStart(2,"0")} · {labels[stop.section]}</span><button ref={closeRef} className="pit-close" onClick={onContinue} aria-label="Close drive-through window">×</button></div>
    <div className="pit-body">
      <div className="pit-overline">PARKED / SERVICE WINDOW OPEN</div>
      <h2 id="pit-title">{stop.name}</h2>
      {stop.section==="about"&&<div className="pit-about-layout"><img src={asset("/images/IMG_1905.JPG")} alt="Prajwal Shrestha"/><div><span className="pit-tag">KATHMANDU, NEPAL</span><h3>Hey, I'm Prajwal.</h3><p>Computer Science student at King's College with an interest in software development, AI and practical problem-solving.</p><p>I enjoy learning by building, experimenting and collaborating on real projects.</p></div></div>}
      {stop.section==="projects"&&<div className="pit-showroom"><div className="pit-tabs" aria-label="Select project">{projects.map((item,i)=><button key={item.title} aria-pressed={project===i} onClick={()=>setProject(i)}>{String(i+1).padStart(2,"0")} {item.title}</button>)}</div><article className="pit-project"><i className={"fa fa-"+p.icon} aria-hidden="true"/><div><span className="pit-tag">{p.tag}</span><h3>{p.title}</h3><p>{p.description}</p>{p.url&&<a href={p.url} target="_blank" rel="noopener noreferrer">View repository ↗</a>}</div></article></div>}
      {stop.section==="skills"&&<div className="pit-toolbox">{groups.map(([title,items])=><article key={title}><h3>{title}</h3><div>{items.map(item=><span key={item}>{item}</span>)}</div></article>)}</div>}
      {stop.section==="education"&&<div className="pit-campus"><div className="pit-campus-seal" aria-hidden="true"><i className="fa fa-graduation-cap"/></div><div><span className="pit-tag">ACADEMIC JOURNEY</span><h3>Computer Science</h3><p>King's College, Nepal · Westcliff University</p><div className="pit-timeline"><span>Programming & algorithms</span><span>Databases, cloud & systems</span><span>Applied projects & collaboration</span></div></div></div>}
      {stop.section==="resume"&&<div className="pit-career"><div className="pit-file"><i className="fa fa-file-pdf-o" aria-hidden="true"/><div><h3>Prajwal Shrestha</h3><p>Résumé · PDF</p></div></div><div className="pit-links"><a href={asset("/Resume.pdf")} download="Prajwal-Shrestha-Resume.pdf">Download résumé ↓</a><button onClick={()=>setPdf(v=>!v)}>{pdf?"Hide preview":"Preview résumé"}</button></div>{pdf&&<object className="pit-pdf" data={asset("/Resume.pdf")} type="application/pdf" aria-label="Résumé PDF"><p>PDF preview unavailable. Use the download button.</p></object>}</div>}
      {stop.section==="contact"&&<div className="pit-cafe"><p>Have a project, opportunity or idea? Let's talk.</p><div className="pit-contact-links">{contact.map(([icon,name,href])=><a key={name} href={href} target={href.startsWith("mailto:")?undefined:"_blank"} rel="noopener noreferrer"><i className={"fa fa-"+icon} aria-hidden="true"/><span>{name}</span><span aria-hidden="true">↗</span></a>)}</div></div>}
    </div>
    <div className="pit-footer"><button className="drive-primary" onClick={onContinue}>Continue driving →</button>{index<total-1&&<button className="drive-outline" onClick={onNext}>Next window ⇥</button>}</div>
  </section>;
}
