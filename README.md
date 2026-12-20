# Thiran360AI — 3D animated website

React + Vite + Tailwind, with a persistent Three.js scene (react-three-fiber), GSAP ScrollTrigger and Lenis smooth scroll.

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # production files in dist/
npm run preview      # test the production build locally
```
Deploying to AWS EC2: see [docs/DEPLOY_EC2.md](docs/DEPLOY_EC2.md).

## How the scroll experience works
- **One 3D scene for the whole page** (`src/canvas/Experience.jsx`). The glowing core moves, scales, changes colour and spins as you pass each section. Positions are the `STOPS` list at the top of that file — edit it to change the choreography.
- Sections opt in to the scene with the `data-scene` attribute.
- **GSAP ScrollTrigger** drives the section animations: word-by-word headings, pinned horizontal Services track (desktop), tab-switch card transitions, counters, and the word-by-word quote.
- **Lenis** handles smooth scrolling and is synced to GSAP's ticker (`src/hooks/useLenis.js`).

## Works on every device (`src/lib/device.js`)
| Tier | Who gets it | What changes |
| --- | --- | --- |
| high | desktop / strong laptop | 900 particles, full-detail core, up to 2x resolution |
| medium | phones, tablets, older laptops | 450 particles, capped resolution |
| low | weak phones | 200 particles, simpler material, no blur effects |
| static | no WebGL, reduced-motion, data-saver | CSS glow only, no animation |

Also: layouts switch between desktop and mobile versions of animations, tilt/magnetic hover is off on touch screens, resolution drops automatically if the GPU struggles, and the page keeps working if WebGL fails.

## Project structure
```
src/
├─ App.jsx, main.jsx, index.css
├─ canvas/        3D scene (lazy-loaded) + error boundary
├─ components/
│  ├─ layout/     Navbar (with mobile menu), Footer, ScrollProgress
│  ├─ sections/   Hero, Services, Products, About, Partners, Leadership, Contact
│  └─ ui/         Preloader, TiltCard, MagneticButton, Counter, SplitWords
├─ data/          siteData.js  ← edit text/content here
├─ hooks/         useLenis, useGsap
└─ lib/           device detection, GSAP setup, shared scroll state
deploy/           nginx.conf, setup-ec2.sh, Dockerfile, docker-compose.yml
docs/             DEPLOY_EC2.md
```

## Adding real images or video
Drop files into `public/images/` and reference them as `/images/your-file.webp`. Prefer WebP/AVIF for images and MP4/WebM (under ~3 MB) for video.
