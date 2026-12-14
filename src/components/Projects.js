import "./Projects.css";
import { profile } from "./profileData";
export default function Projects(){return <section id="projects"><h2>My Projects</h2><div className="projects-container">{profile.projects.map(p=><article className="project-card" key={p.title}><div className="project-placeholder" aria-hidden="true"><i className={"fa fa-"+p.icon}/></div><h3>{p.title}</h3><p>{p.description}</p><p>{p.stack.join(" · ")}</p>{p.url&&<div className="project-links"><a href={p.url} target="_blank" rel="noreferrer">GitHub</a></div>}</article>)}</div></section>;}
