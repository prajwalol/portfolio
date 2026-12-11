import React, { useEffect, useState } from "react";
import "font-awesome/css/font-awesome.min.css";
import "./App.css";
import About from "./components/About";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import DrivingPortfolio from "./components/DrivingPortfolio";

function App() {
  const [mode,setMode]=useState("drive");
  const [destination,setDestination]=useState("");
  const explore=section=>{
    if(section==="resume"){const link=document.createElement("a");link.href=process.env.PUBLIC_URL+"/Resume.pdf";link.download="Resume.pdf";link.click();return;}
    setDestination(section);setMode("classic");
  };
  useEffect(()=>{
    if(mode==="classic"&&destination){document.getElementById(destination)?.scrollIntoView({behavior:"instant"});}
    else window.scrollTo(0,0);
  },[mode,destination]);
  if(mode==="drive")return <DrivingPortfolio onExplore={explore} onExit={()=>{setDestination("");setMode("classic");}}/>;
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
        <section id="education" className="classic-education"><h2>Education</h2><h3>Computer Science</h3><p>King's College, Nepal · Westcliff University</p></section>
        <Contact />
      </main>
      <footer className="site-footer">© {new Date().getFullYear()} Prajwal Shrestha</footer>
    </>
  );
}
export default App;
