# Glass Production Intelligence

Engineering workspace for glass process visibility and quality engineering. Includes a React + TypeScript + Vite dashboard, interactive Three.js furnace schematic (illustrative, not CFD), Apache ECharts plus Plotly.js dependencies, empty measurement and prediction stores, ML scaffolding, and OpenFOAM foundation. No production values are fabricated.

## Preview locally
1. Install Node.js 22 LTS from nodejs.org.
2. On GitHub choose Code → Download ZIP, unzip, and open a terminal in the for-CG folder.
3. Run npm install, then npm run dev.
4. Open the local URL (usually http://localhost:5173/for-CG/).
5. For a production preview: npm run build then npm run preview.

## GitHub Pages
The included GitHub Actions workflow builds and publishes dist/ on each push to main. Go to Settings → Pages → Build and deployment → Source and select GitHub Actions. After the first successful workflow, visit https://tayyab000111.github.io/for-CG/. Enable Actions in Settings → Actions → General if needed.

## Data integrity
Connect an authorized historian/API and define tags, units, sampling, and quality flags before adding an adapter. Keep credentials out of frontend code. Static browser apps cannot keep API credentials private or execute model training/OpenFOAM. Run these workloads on a secured server or engineering machine. Measurements, calculated estimates and predictions must stay distinct and preserve source/method/model version, timestamp, and lineage.

See ml/README.md and simulation/openfoam/README.md.
