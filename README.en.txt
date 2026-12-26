Shader Lab: installing as an app (PWA)

Why you need hosting. For Chrome on Android to offer installation and hide the address bar, the files
must be opened over https:// (or from localhost). Installation is not available when opening the file
from a file manager (file://).
Folder contents: index.html, manifest.webmanifest, sw.js and the icons folder. Upload them together,
into one folder.

1) Free hosting (any option)
   - GitHub Pages: create a repository, upload all the files, then enable Settings -> Pages.
   - Netlify: open app.netlify.com/drop and drag the folder onto the page.
   - Cloudflare Pages: Create project -> Direct Upload.

2) Installing on Android
   Open the address in Chrome -> menu (three dots) -> "Install app" (or "Add to Home screen").
   Alternatively, tap "... -> Install app" inside Shader Lab (the "..." menu in the top-right corner).
   The icon appears on your home screen and the app opens without the address bar. After the first
   launch it also works without an internet connection.

3) Windows
   Chrome or Edge: use the install icon in the address bar (or menu -> "Install Shader Lab").
   The app opens in its own window, without tabs or an address bar.

4) If you cannot install it
   The full-screen button in the header toggles full-screen mode right in the browser (it also works
   when the file is opened from disk, file://).

Settings
   - The "full screen, no status bar" mode is set in manifest.webmanifest: "display": "fullscreen".
     To keep the status bar with the clock and battery, change it to "standalone"
     (and remove display_override).
   - Every time you update the files, increase the version number V in sw.js. It is currently
     shader-lab-v13; next time set shader-lab-v14 (or use the automatic version, see below). This refreshes the cache on users' devices.

Updating on GitHub Pages
   1. In the repository, replace index.html and sw.js (Add file -> Upload files; files with the same
      names replace the old ones). Upload the other files only if they changed.
   2. Wait 1-2 minutes (Actions tab -> a green check next to "pages build and deployment").
   3. On the device, open the app while online, close it and open it again. If the old version is still
      shown, clear the site data in the browser settings (this also deletes saved shaders, so download
      the ones you need first via "... -> Download file").
   Saved shaders, drafts and textures are stored in the browser and survive updates as long as the
   site address stays the same.

Using the app (short)
   - The header has icon buttons: hide/show the code window (eye), pause, reset, full screen, the cheat
     sheet (document icon) and the "..." menu. Time and FPS are shown in the bottom-right corner on a phone and in the top-right corner on a desktop. A green check under the code means the shader compiled;
     a red triangle means an error (tap the line to expand the full message).
   - Menu "...": shader language (GLSL/HLSL), examples and "My shaders", save / delete / download /
     open file, show the final GLSL, textures, render to ZIP, window transparency (up to 80%), text size, preview quality,
     frameless window, time and FPS, theme.
   - Resize the code window by dragging the handle on its edge (up/down on a phone, left/right on a
     desktop). Double-tap the handle to return to the automatic size; the arrow keys also work when
     the handle is focused.
   - Text size in the editor: pinch with two fingers (Ctrl + mouse wheel on a desktop) or use the A- / A+
     buttons in the menu.
   - Drag on the image (mouse or finger) to rotate the camera; mouse wheel or pinch to zoom.
   - Keyboard: in the editor Tab inserts an indent; press Esc and then Tab (or Shift+Tab) to leave the
     editor. On the image: arrow keys rotate, + and - zoom, 0 resets the camera.

Sources and build (for development)
   - index.html is the build output and is what gets published. Edit the sources in src/:
     src/index.html (markup), src/css/*.css (styles), src/js/*.js (code); files are joined by name.
   - After editing: npm run build (produce index.html) and npm run lint (ESLint and Stylelint).
     npm run check:build verifies that index.html matches src/ (a test checks it too).
   - "A new version is available" banner: when a new service worker takes control of an already open
     page, a bar with an "Update" button appears.

Backup and data storage
   - Menu "..." -> "Backup...": download all shaders, drafts and settings as one JSON file, or restore
     them from such a file (for example on another device).
   - The browser may clear site data when it runs low on space. The app asks the browser for persistent
     storage after the first saved shader and after installation, but you should still make backups.

Tests and CI (optional)
   - The tests/ folder holds Playwright end-to-end tests (examples, the HLSL transpiler, ZIP rendering,
     menu, accessibility, layout, PWA, backup). Run: npm ci, npx playwright install chromium, npm test.
   - On GitHub, .github/workflows/test.yml runs the tests on every push (Actions tab). If the .github
     folder is not uploaded by drag and drop, create the file with Add file -> Create new file, type the
     path .github/workflows/test.yml and paste the contents.
   - Automatic cache version: node scripts/stamp-sw.mjs writes a hash of the app files into sw.js. The
     ready-made .github/workflows/deploy.yml (manual run) publishes the site with that version; for it,
     choose Settings -> Pages -> Source: GitHub Actions.

Your own APK (optional)
   Open your site's address on pwabuilder.com -> Package for stores -> Android. You get an APK/AAB
   (Trusted Web Activity) that installs like a regular app.
