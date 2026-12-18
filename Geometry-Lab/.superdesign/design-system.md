# Geometry Lab — Design System (Quantum-inspired neon direction)

## Product context
Geometry Lab is a learning site for Form 3 mathematics (curriculum topics 2.4 and 3.1–3.4). Learners explore topics through visual notes, interactive apps, a 3D solids playground, practice questions and a game. Audience: students and teachers. Language: English, with Malay labels in the surface-area app.

## Subtopics (from the curriculum images)
- 3.1 Straight Lines and Angles — parallel and perpendicular lines, angle types, angle properties.
- 3.2 Pythagoras Theorem — right-angled triangles, finding sides.
- 3.3 Perimeters and Areas of Planes — rectangle, square, triangle, circle, parallelogram, trapezium, combined planes.
- 3.4 Surface Areas and Volumes of Solids — cube, cuboid, pyramid, cylinder, cone, sphere, combined solids.
- 2.4 Circular Measures — degrees and radians, arc length, sector and segment.

## Apps to include (each opens as its own page or embedded frame)
- Lines & Angles (3.1) — `LINES&ANGLES.html`
- Perimeter & Area (3.3) — `PERIMETER&AREA.html`
- Surface Area 3D (3.4) — `surface_area_3d.html`
- Solids playground and nets (3.4) — the Next.js lab in this repo
- Pythagoras (3.2) and Circular measures (2.4) — lessons only; no app yet (show "Coming soon" with the lesson notes)

## Visual direction (from the reference image)
- Dark, near-black base (#05050a to #0b0b14). Large rounded glass panels with soft gradient edges.
- Neon gradient accents: magenta (#e040fb), violet (#7c4dff), cyan (#22d3ee), lime (#a3e635). Gradients run diagonally across headings, buttons and glowing 3D shapes.
- Display headings: very large, tight, bold geometric sans (e.g. "Space Grotesk" or "Outfit"), with a single gradient word per heading.
- Body: "Inter", 16–18px, light grey (#c9c9d6) on dark.
- Glossy 3D objects (glass cubes, spheres, rings) as hero and section art; motion streaks as background.
- Pill buttons with a gradient fill; hover adds a glow. Cards are rounded (24px) with a 1px translucent border.
- Navigation: small top bar with logo, links (Topics, Apps, Practice, About), and a pill CTA on the right.
- Grid rhythm: 12-column, generous 120px section spacing, centred hero text.

## Interaction
- Topic cards lift on hover and reveal the subtopic bullets.
- Each subtopic page has tabs: Notes, Apps, Practice.
- Apps embed inside a framed panel with a "Open full screen" link.
- Motion: slow ambient glow loops; 300ms ease-out transitions; respect reduced motion.

## Fidelity rules
- Use ONLY the fonts, colours, spacing and component styles defined above. Do not introduce any other font, colour or visual style.
- Keep the dark base and the gradient accents consistent across every screen.
- Logo: the "Geometry Lab" wordmark with the shapes icon (text + icon; no substitute mark).
