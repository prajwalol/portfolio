import React, { useEffect, useState } from "react";
import "font-awesome/css/font-awesome.min.css";
import "./App.css";
import About from "./components/About";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import DrivingPortfolio from "./components/DrivingPortfolio";
import { profile } from "./components/profileData";

function App() {
  const [mode,setMode]=useState("drive");
  useEffect(()=>{window.scrollTo(0,0);},[mode]);
  if(mode==="drive")return <DrivingPortfolio onExit={()=>setMode("classic")}/>;
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to content</a>
      <header className="site-header">
        <nav className="site-nav" aria-label="Main navigation">
          <a className="site-brand" href="#about">Prajwal<span>.</span></a>
          <div className="nav-links">
            <a href="#about">About</a>
            <a href="#projects">Projects</a>
            <a href="#skills">Skills</a>
            <a href="#education">Education</a>
            <a href="#experience">Experience</a>
            <a href="#contact">Contact</a>
            <a className="resume-link" href={process.env.PUBLIC_URL + "/Resume.pdf"} download>Résumé</a>
            <button className="classic-drive-link" onClick={()=>setMode("drive")}>Driving experience ↗</button>
          </div>
        </nav>
      </header>
      <main id="main-content" tabIndex={-1}>
        <About />
        <Projects />
        <Skills />
        <section id="education" className="classic-education"><h2>Education</h2><h3>{profile.degree}</h3><p>{profile.college} · GPA {profile.gpa} · {profile.graduation}</p>{profile.achievements.map(a=><p key={a}>{a}</p>)}</section><section className="classic-education" id="experience"><h2>Experience</h2>{profile.experience.map(e=><article key={e.company}><h3>{e.role}</h3><p>{e.company}{e.date?" · "+e.date:""}</p><p>{e.description}</p></article>)}</section>
        <Contact />
      </main>
      <footer className="site-footer">© {new Date().getFullYear()} Prajwal Shrestha</footer>
    </>
  );
}
export default App;
