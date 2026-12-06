# From slope to curvature
Thought Museum Differential Geometry, Lab 01. Original React activity inspired by the classical curve theory in Michael Spivak’s *A Comprehensive Introduction to Differential Geometry*, Volume II.

Run `npm ci`, `npm test`, and `npm run build`. Open `dist/index.html` directly or host `dist/` on a static server. No runtime network, backend, analytics, or accounts are required; the publisher reference is an optional external link.

Select which of f, f′, or f″ is given. Choose a preset or edit nine points of a natural cubic spline on [−4,4]. The spline and preset curves are represented by polynomials and positive-part powers; differentiation and integration act directly on those terms. Starting values are at x=0. Endpoints are shown using the smooth one-sided continuation implied by the selected model. Signed area renderings are graphical approximations; the corresponding height and slope changes are evaluated from exact antiderivative expressions in floating point. Oriented arc length is numerical (Simpson quadrature).

The geometry view uses equal axis units. It compares two strictly increasing parametrizations at the same point and displays the left normal, signed curvature, and osculating circle where the radius is not too large to display. A graph is a special class of plane curves; arbitrary regular plane curves and recovery from curvature versus arc length are natural next labs.

Version 1.2 separates holding the point from holding the clock when switching maps. Alongside identity and sine presets, the custom editor accepts a two-coefficient family of cubics fixing both endpoints. Its derivative is quadratic; the code checks its minimum on the whole interval before applying. The model stays within regular orientation-preserving parametrizations of the displayed graph.
