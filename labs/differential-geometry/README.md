# From slope to curvature
Thought Museum Differential Geometry, Lab 01. Original React activity inspired by the classical curve theory in Michael Spivak’s *A Comprehensive Introduction to Differential Geometry*, Volume II.

Run `npm ci`, `npm test`, and `npm run build`. Open `dist/index.html` directly or host `dist/` on a static server. No runtime network, backend, analytics, or accounts are required; the publisher reference is an optional external link.

Select which of f, f′, or f″ is given. Choose a preset or edit nine points of a C² piecewise quintic on [−4,4]. The spline and preset curves are represented by local polynomials and analytic trigonometric terms; differentiation and integration act directly on those terms. Starting values are at x=0. Endpoints are shown using the smooth one-sided continuation implied by the selected model. Signed area renderings are graphical approximations; the corresponding height and slope changes are evaluated from exact antiderivative expressions in floating point. Oriented arc length is numerical (adaptive Simpson quadrature).

The geometry view uses equal axis units. It compares two strictly increasing parametrizations at the same point and displays the left normal, signed curvature, and osculating circle where the radius is not too large to display. A graph is a special class of plane curves; arbitrary regular plane curves and recovery from curvature versus arc length are natural next labs.

Version 1.2 separates holding the point from holding the clock when switching maps. Alongside identity and sine presets, the custom editor accepts a two-coefficient family of cubics fixing both endpoints. Its derivative is quadratic; the code checks its minimum on the whole interval before applying. The model stays within regular orientation-preserving parametrizations of the displayed graph.

Version 1.3 opens with a cosine benchmark and uses local quintics in sketch mode, matching the value and first two derivatives at the handles. The quartic sample heights reconstruct f(x) = x⁴/64 exactly in the model (up to floating-point evaluation), so f″(x) = 3x²/16, not a piecewise-linear graph.

Version 1.4 includes the nonlinear second-derivative changes described above plus direct entry of all six coefficients through degree five, including the zero polynomial. Degree badges and MathML formulas show the effects of differentiation and reconstruction; rounded display coefficients use ≈.

Version 1.5 accepts rational input P/Q: numerator degree 1–3, denominator degree 1–2. It preserves every real denominator zero as an exclusion, including canceled factors. Curves are plotted separately by interval. Antiderivatives use polynomial division and analytic partial-fraction primitives (powers, logarithms, arctangents); initial height and slope are independent per interval, where applicable. The display is floating point and viewport-limited. Its vertical markers identify excluded points, not a claim that every reconstructed graph has a vertical asymptote there.

Version 1.6 extends the editable polynomial input through degree six, with seven coefficient fields and exact power-rule evaluation (subject to floating-point arithmetic). A degree-six second derivative can yield a degree-eight function. The sample sextic has roots ±1, ±2, ±3. Rational-mode degree limits are unchanged; the decimal discriminant regression fix is included.
