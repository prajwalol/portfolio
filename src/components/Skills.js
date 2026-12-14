import React from "react";
import "./Skills.css";
import { profile } from "./profileData";
export default function Skills(){return <section id="skills"><h2 className="skills-title">My Skills</h2><div className="skills-container">{profile.skills.map(([title,tags])=><article className="skill" key={title}><h3>{title}</h3><p>{tags.join(" · ")}</p></article>)}</div></section>;}
