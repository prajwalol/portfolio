import React from "react";
import "font-awesome/css/font-awesome.min.css";
import "./App.css";
import About from "./components/About";
import Skills from "./components/Skills";
import Projects from "./components/Projects";
import Contact from "./components/Contact";

function App() {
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
            <a href="#contact">Contact</a>
            <a className="resume-link" href={process.env.PUBLIC_URL + "/Resume.pdf"} download>Résumé</a>
          </div>
        </nav>
      </header>
      <main id="main-content" tabIndex={-1}>
        <About />
        <Projects />
        <Skills />
        <Contact />
      </main>
      <footer className="site-footer">© {new Date().getFullYear()} Prajwal Shrestha</footer>
    </>
  );
}

export default App;
