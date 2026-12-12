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
     shader-lab-v6; next time set shader-lab-v7. This refreshes the cache on users' devices.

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
   - Menu "...": shader language (GLSL/HLSL), examples and "My shaders", save / delete / download /
     open file, show the final GLSL, textures, render to ZIP, window transparency and height, preview
     quality, frameless window, time and FPS, theme.
   - Drag on the image (mouse or finger) to rotate the camera; mouse wheel or pinch to zoom.
   - Keyboard: in the editor Tab inserts an indent; press Esc and then Tab (or Shift+Tab) to leave the
     editor. On the image: arrow keys rotate, + and - zoom, 0 resets the camera.

Your own APK (optional)
   Open your site's address on pwabuilder.com -> Package for stores -> Android. You get an APK/AAB
   (Trusted Web Activity) that installs like a regular app.


Shader Lab — установка как приложения (PWA)

Зачем хостинг. Чтобы Chrome на Android предложил установку и убрал адресную строку, файлы должны
открываться по https:// (или с localhost). Из файлового менеджера (file://) установка недоступна.
Содержимое папки: index.html, manifest.webmanifest, sw.js и папка icons. Загружайте их вместе, в одну папку.

1) Бесплатный хостинг (любой вариант)
   • GitHub Pages: создайте репозиторий, загрузите все файлы, включите Settings → Pages.
   • Netlify: откройте app.netlify.com/drop и перетащите папку.
   • Cloudflare Pages: Create project → Direct Upload.

2) Установка на Android
   Откройте адрес в Chrome → меню ⋮ → «Установить приложение» (или «Добавить на главный экран»).
   Либо нажмите «⋯ → Установить приложение» внутри Shader Lab. Иконка появится на экране, приложение
   откроется без адресной строки. После первого запуска оно работает и без интернета.

3) Windows
   Chrome или Edge: значок установки в адресной строке (или меню → «Установить Shader Lab»).
   Приложение откроется в отдельном окне без вкладок и адресной строки.

4) Если не получается установить
   Кнопка ⛶ в шапке включает полноэкранный режим прямо в браузере (работает и из file://).

Настройки
   • Режим «весь экран, без строки состояния» задан в manifest.webmanifest: "display": "fullscreen".
     Чтобы строка состояния с часами и батареей оставалась, замените на "standalone"
     (и удалите display_override).
   • При обновлении файлов увеличьте номер версии V в sw.js (например, shader-lab-v2),
     тогда кэш на устройствах обновится.

Свой APK (по желанию)
   Откройте адрес вашего сайта на pwabuilder.com → Package for stores → Android. Получится APK/AAB
   (Trusted Web Activity), которое можно установить как обычное приложение.
