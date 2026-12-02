# Cloud Flowers (`cloud-flowers-canvas`)

An interactive, 60 FPS HTML5 Canvas animation inspired by night-blooming *Gypsophila* (baby's breath / "cloud flowers") bouquets swaying gently under a starry night sky.

## Project Structure

```text
cloud-flowers-canvas/
├── .gitignore
├── README.md
├── index.html
├── css/
│   └── styles.css
└── js/
    ├── main.js
    ├── floretSprite.js
    └── branchBuilder.js
```

- **`index.html`**: Entry point loading the stylesheet and ES module `js/main.js`.
- **`css/styles.css`**: Full-viewport night sky styling, canvas layout, and subtle caption fade-in animation.
- **`js/floretSprite.js`**: Offscreen sprite generator that pre-renders a 5-petal cloud floret once for smooth 60 FPS rendering.
- **`js/branchBuilder.js`**: Procedural generator creating multi-level branching stems, leaves, floret clusters, twinkling stars, and floating fireflies.
- **`js/main.js`**: Animation loop (`requestAnimationFrame`), high-DPI canvas scaling, and viewport resize handling.

## How to Run Locally

Because `js/main.js` uses native ES modules (`<script type="module">`), browsers block module imports over `file://`. Serve the project folder over HTTP:

### Using Python
```bash
cd cloud-flowers-canvas
python3 -m http.server 8080
```
Then open `http://localhost:8080` in your browser.

### Using Node.js (`npx`)
```bash
cd cloud-flowers-canvas
npx serve .
```

### Using VS Code
Install and run the **Live Server** extension and open `index.html`.

## Publishing to GitHub & GitHub Pages

```bash
git init
git add .
git commit -m "feat: initial cloud flowers canvas animation"
git branch -M main
git remote add origin https://github.com/<your-username>/cloud-flowers-canvas.git
git push -u origin main
```

To publish online via **GitHub Pages**, go to **Settings → Pages** in your repository, select the `main` branch and `/ (root)` folder, and save.

## Recommendations & Possible Improvements

1. **Interactive Click / Touch Burst:** Spawn floating cloud florets or soft light particles where the user clicks or taps on the canvas.
2. **Customizable Theme Presets:** Add a toggleable control panel to switch between night sky, dusk, or pastel palettes, or customize the header message via URL query parameters (e.g., `?msg=...`).
3. **Reduced Motion Support:** Respect `prefers-reduced-motion: reduce` in `css/styles.css` and `js/main.js` to minimize motion for users who prefer reduced animation.
4. **Audio & Export:** Optionally pair the visual scene with ambient music (respecting browser autoplay policies) or add a button to export a PNG snapshot using `canvas.toDataURL("image/png")`.
