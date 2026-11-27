# Practice Sheet Generator 2.1 (older browser-only demo)


> **Current version: v4.0.0.** [Run the live generator](https://explorations.ramadyne.com/practice-sheet-generator/) or download the [named v4.0.0 source and build ZIP](https://github.com/palexander227/ramadyne-explorations/releases/download/practice-sheet-generator-v4.0.0/practice-sheet-generator-4.0.0.zip). The [release page](https://github.com/palexander227/ramadyne-explorations/releases/tag/practice-sheet-generator-v4.0.0) includes its checksum. Use the named asset, not GitHub’s automatically generated “Source code” archive; the latter reflects this older repository snapshot.
>
> This directory documents and contains v2.1 only. The current app runs the original Python/LaTeX workflow and supports archived question IDs. The descriptions below apply only to v2.1.

Thought Museum's browser portfolio edition reproduces the historical ordered-list worksheet workflow, using 160 independently authored, parameterized records in 20 topics. Select explicit legacy SAT or ACT format; select 10-question in-class, 58-question SAT homework, or 60-question ACT homework. The SAT homework places student-produced responses at the end of each calculator section and resets calculator-on numbering. ACT alternates A–E with F/G/H/J/K. These historical formats are not current exam specifications.

Search the cleared public bank by ID, title, topic, or text. Filter by domain and topic. Add individual records and reorder them, or select a text list with one filename per line (for example TM-17-03.tex). Legacy archive IDs do not resolve in the public bank. The import stays in the browser, retains file order, and flags unavailable IDs, invalid names, and repeats. Repeats require an explicit choice. Export the edited list as my_list.txt, and download separate question and answer-key PDFs. SAT student booklets omit record IDs; the separate key crosswalk lists them in order. The ACT sheets retain the existing explicit IDs.

The package contains a runnable browser bundle and source. It does not include the archived bank, private operator code, historical PDFs, user files, question index, or credentials. No backend opens or executes user data in this public edition. Product marks identify formatting only. Artwork is Thought Museum artwork, and third-party notices are in public/licenses/ and dist/licenses/.

## Build and verify

Requires Node 20.19+ or 22.12+. Run npm ci, npm test, and npm run build. Serve dist/ from any static HTTP server. The browser regression expects the app under /practice-sheet-generator/ at http://127.0.0.1:39183 and needs Poppler plus Playwright Chromium; set CHROME_SMOKE to an installed browser executable. Both downloadable PDF filenames and complete order are verified for each format: SAT by printed prompt and answer-key ID, ACT by both printed IDs.

Version 2.1 changes SAT PDF layout only, adding the historical grayscale section strips, two-column questions, stacked choices, work space, practice pagination, and a separate tabular key. The full SAT booklet also includes original section covers and grid-in directions. Layout is a faithful structural reconstruction, not a reproduction of archived artwork or questions. ACT output and input workflows are unchanged.
