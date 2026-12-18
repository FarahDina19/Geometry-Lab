# Geometry Lab — saved project

This folder contains the complete Geometry Lab application: geometry lessons, simulations, games, practice exercises, the interactive 3D playground, flat nets, formulas and worked examples.

## Run on your computer

1. Extract the ZIP file.
2. Install Node.js 22.13 or newer (with npm).
3. Open a terminal inside the extracted `Geometry-Lab` folder.
4. Run `npm run install:ci` to download the dependencies (internet required).
5. Run `npm run dev`.
6. Open the Local address printed in the terminal, normally http://localhost:5173.

Open the 3D playground from the lesson tabs. Select **Show flat net** to see the net, formula and worked example.

This is a web application project; opening a source file by double-clicking will not run it.

## Included files

- app/: lessons, 3D geometry, nets and styling
- components/: Standard Theme controls
- public/: bundled assets
- tests/: geometry and net checks
- scripts/: installation, development and build helpers
- dist/: the current production build
- package.json and package-lock.json: dependency and command definitions
- .openai/hosting.json: original Sites project configuration

Dependencies, Git history, credentials and cloud runtime caches are excluded.

## Check or rebuild

Run `npm run build` for a checked production build.
Run `node --import tsx --test tests/*.test.ts` for the geometry checks.

Exercise progress is stored in each browser. Progress from the hosted site does not transfer to the local copy.
