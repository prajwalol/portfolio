# PRAJWAL.EXE | After Hours

An interactive cyberpunk-themed developer portfolio set in a fictional futuristic Kathmandu. An autonomous car travels through six districts featuring projects, skills, education, professional experience and contact information.

**Live site:** https://prajwalol.netlify.app/

## Experience

- Real-time procedural WebGL city with neon bloom, atmospheric fog and cinematic drifting.
- Automatic district transitions with pause, previous, next and direct navigation.
- Responsive service windows, reduced-motion support and adaptive rendering resolution.
- Canvas compatibility mode and an optional classic portfolio.

## Stack

React, JavaScript, CSS, WebGL and Canvas. Built with Create React App and hosted on Netlify.

## Local development

```sh
npm ci
npm start
```

Open http://localhost:3000.

```sh
npm test -- --watchAll=false
npm run build
```

The production build is generated in `build/`.

## Project structure

- `src/components/cyberCity.js`: WebGL geometry, shaders and post-processing.
- `src/components/DrivingPortfolio.js`: tour state and controls.
- `src/components/DriveThroughWindow.js`: district information panels.
- `src/components/driveScene.js`: route data and Canvas compatibility renderer.
- `src/components/profileData.js`: shared professional content.
- `public/Resume.pdf`: downloadable résumé.

## Contact

[GitHub](https://github.com/prajwalol) · [LinkedIn](https://www.linkedin.com/in/prajwalshresthaa)
