# One Bit Away: The Octal Pencil
A self-contained React 19 studio for Ramadyne Explorations, with Gray-map activities, a six-box spectator/listener simulator, forward and inverse maps, an optimal eight-card deck and a finite-field polynomial extension.

Serve the contents of dist/ under /octal-pencil/. All paths are relative; no external CDN, login, personal data, or backend. The tabs also accept #k-map, #pencil and #bridge. Single-digit printed labels are unpadded octal, while map addresses show both digits. The sample eight-card deck is constructed, not attributed to a historical deck.

For editing: npm ci, npm test, npm run build. src/model.mjs is the math model. src/App.jsx is the interface. tests/model.test.mjs checks all 384 box choices, map symmetry, seam and folded edges, examples, and unique deck labels. static math SVGs are rendered from LaTeX with Lucida Bright; the expressions and build helper are in tools/math-assets.py. Standard Lucida Bright is used for body headings where locally available; otherwise Georgia. No font binaries are bundled. See LICENSES/ for third-party components. Thought Museum branding remains the property of its owner.

Version 1.1: Two linked coordinate cubes in the live map, plus a link to the standalone Karnaugh Maps lesson. The inverse view shows excluded edges dashed.
