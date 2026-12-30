set -eu
root="$PWD"
src="$root/../Personal-memory"
export PATH="$HOME/.nvm/versions/node/v20.19.6/bin:$PATH"
work=$(mktemp -d)
mkdir -p "$work/apps/desktop"
ln -s "$src/node_modules" "$work/node_modules"
ln -s "$src/packages" "$work/packages"
cd "$work/apps/desktop"
ln -s "$src/apps/desktop/node_modules" node_modules
cp -R "$src/apps/desktop/"{src,public,angular.json,tsconfig*.json,package.json} .
sed -i '' 's/import { provideRouter }/import { provideRouter, withHashLocation }/;s/provideRouter(routes)/provideRouter(routes, withHashLocation())/' src/app/app.config.ts
sed -i '' '/private async call<T>/,/^  }$/c\
  private async call<T>(command: string, args?: Record<string, unknown>): Promise<T> { return (window as any).previewInvoke(command,args); }
' src/app/core/services/tauri-ipc.service.ts
../../node_modules/.bin/ng build --base-href ./ > "$root/build.log" 2>&1 || { tail -35 "$root/build.log"; exit 1; }
cd dist/desktop/browser
mkdir -p "$root/preview"
cp -R *.css media logo-mark.png app-icon.png "$root/preview/"
cp ../3rdpartylicenses.txt "$root/preview/"
"$src/node_modules/.bin/esbuild" main-*.js --bundle --format=iife --minify --outfile="$root/preview/app.js"
cp polyfills-*.js "$root/preview/polyfills.js"
sed -E 's@<link rel="modulepreload".*</body>@<script src="polyfills.js"></script><script src="data.js?v=4"></script><script src="app.js"></script></body>@' index.html > "$root/preview/index.html"
cd "$root"
# Initialize preferences without registering native desktop event listeners.
LC_ALL=C sed -i '' 's/!!this.ipc.isDesktopRuntime)try{this.unlistenCapture/true)try{if(this.ipc.isDesktopRuntime)this.unlistenCapture/' preview/app.js
sed -i '' 's@<base href="./">@@' preview/index.html
sed -i '' '/<head>/a\
  <meta http-equiv="Content-Security-Policy" content="connect-src 'none'; img-src \'\''self\'\'' data: blob: file:;">
' preview/index.html
sed -i '' 's@</head>@<link rel="stylesheet" href="layout.css?v=4"></head>@' preview/index.html
