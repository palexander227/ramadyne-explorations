# Poles, Surfaces & Runge

A React complex-analysis lab with Plotly WebGL 3D surfaces and a Canvas top-down fallback. The two horizontal axes represent Re z and Im z. In the atlas, the height is a linear or logarithmically compressed magnitude; the finite ceiling and omitted mesh cells around poles are visual controls. Hover reports pre-clipping magnitude. The Runge error surfaces are restricted to their compact domains, while exact uniform errors come from analytic formulas independent of mesh resolution.

Experiments: geometric polynomial approximants to 1/(1-z) on a disk, contour-integral obstruction for polynomials approximating 1/z on an annulus, and geometric rational approximants to 1/z with their pole at a movable point in the same complementary component.

Run `npm ci && npm test && npm run build`. Open `dist/index.html`; there are no runtime CDN calls. Plotly and its license are included in the offline build. The function atlas is curated, not an arbitrary expression evaluator.

