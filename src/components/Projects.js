// Projects.js
import "./Projects.css";

function Projects() {
  return (
    <section id="projects">
      <h2>My Projects</h2>
      <div className="projects-container">
        {/* First Project Card */}
        <div className="project-card">
          <img src={process.env.PUBLIC_URL + "/images/heart.jpg"} alt="Heart animation project" loading="lazy" />
          <h3>Animating Heart</h3>
          <p>
            A visual heart animation written in Python. A completed Python animation experiment.
          </p>
          <div className="project-links">
            <a
              href="https://github.com/prajwalol/heart"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </div>
        </div>

        {/* Second Project Card */}
        <div className="project-card">
          <div className="project-placeholder" aria-hidden="true"><i className="fa fa-list-alt" /></div>
          <h3>To-do list</h3>
          <p>
            A to-do list application built to organize tasks. Currently under development.
          </p>
          <div className="project-links">
            <a
              href="https://github.com/prajwalol/flask-todo"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Projects;
