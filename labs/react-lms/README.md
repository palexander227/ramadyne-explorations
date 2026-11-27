# Thought Museum React Workshop
A small portfolio edition of the restored React learning management system. Explore fictional workspaces as an instructor or a learner, start a discussion as the instructor, and add replies. The newly written post view follows the original workshop's learning workflow without bundling the original application.

All classroom actions are held in memory in the current tab. Refresh or choose Reset demo to discard your changes. This edition has no API, cookies, account creation, file uploads, or shared persistence. The private local restoration separately runs an Express/SQLite API with authenticated messaging; it is not included in this public download.

## Run
Node.js 24 is used for the builds and tests. From a source checkout:
```sh
npm ci --ignore-scripts
npm test
npm run build
npm run preview
```
The release ZIP already includes a verified build; run `npm run preview` without installing dependencies to use it. Open the printed loopback URL. For static hosting, publish only `build/` and give the directory a trailing slash. The application works at the Ramadyne `/react-lms/` path.

Original Thought Museum branding and workshop material are not relicensed by this demo. Third-party React runtime notices are in `build/app.js.LEGAL.txt` and `THIRD-PARTY-NOTICES.txt`.
