# Roots in Motion

React and SVG lab for real and complex roots of degree 0–6 polynomials with a nonzero real leading coefficient. The modulus is sampled at real x and is always available; the signed real graph is gated by exact multiset matching of the roots with their conjugates. Both views share the real probe. Coordinates of freely dragged roots snap to steps of 0.05; keyboard number inputs also allow explicit coordinates. Paired roots are represented using the real quadratic (x-u)^2+s. Plots use a fixed real-input range and a configurable vertical scale. Expanded coefficients and graph evaluation are floating point.

Install/build: `npm ci && npm test && npm run build`. Open `dist/index.html`; no remote libraries or backend are needed. Source and offline build are included in the release.

The lab deliberately plots |p(x)| for **real** x, not a surface over the complex plane. The roots panel displays the complex plane.

