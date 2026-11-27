# Thought Museum Practice Sheet Generator

A React portfolio edition of Peter Alexander's legacy practice-sheet workflow. The restored private Python/LaTeX tool assembles an ordered problem list into a worksheet and answer key; this edition demonstrates the same workflow with new, parameterized math problems. No legacy bank items, historical exam templates, school branding, student or client records, or credentials are included. This is not an SAT/ACT exam simulation.

Choose a topic, quantity of problems, and worksheet version. The same selections reproduce the same sheet. Reveal the key to see short solution explanations. Print to PDF or download editable LaTeX. The key is excluded unless specifically requested. The sample PDF was compiled from the app's own LaTeX export.

## Build

With Node 20.19+ or 22.12+: npm ci; npm test; npm run build. Serve dist/ from a static HTTP server or under a folder on an existing HTTPS site. The build needs no backend or account. The bundled banner is Thought Museum artwork; fonts carry their upstream licenses. No license is granted for reuse of the Thought Museum artwork.

Printable web text uses an installed Lucida Bright where available, with Georgia fallback. KaTeX renders math on screen; standalone LaTeX sources use redistributable Palatino-style math fonts.


Live demo: https://explorations.ramadyne.com/practice-sheet-generator/

The source includes app code, tests, the pinned dependency lock, and the public/ directory containing only the approved banner, original sample PDF, and third-party notices. Serve the prebuilt dist/ over HTTP(S); loading index.html via a file URL is not supported by browsers because it uses JavaScript modules.
