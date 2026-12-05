# The Karnaugh Map
Standalone Thought Museum React exploration of three-variable Boolean functions. Deploy the contents of dist/ under /karnaugh-maps/ alongside /octal-pencil/. Assets are bundled locally. To run locally, serve dist/ using a static server. To rebuild, install the pinned dependencies with npm install and run npm test && npm run build. The example uses A and B as switches, C as a safety lock. Students select one-cells, validate subcubes and check their cover against the complete truth table.

Version 1.1 adds a two-bit Gray-order warm-up before the first map.
The lamp room links wall switches and the safety lock to the selected truth-table and map cell.
Version 1.2 presents the lamp room before the truth table. The bulb illuminates the dark room without line rays.
