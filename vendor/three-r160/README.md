Three.js r160 with OrbitControls, bundled into one classic script
(`three.bundle.js`) that sets `window.THREE` and `window.OrbitControls`.

A classic script, unlike ES module imports, also loads when chamber.html is
opened straight from disk (file://), where browsers block module imports.

Rebuild:

    npm pack three@0.160.0 && tar xzf three-0.160.0.tgz
    # entry.js: import * as THREE from 'three'; import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
    #           window.THREE = THREE; window.OrbitControls = OrbitControls;
    npx esbuild entry.js --bundle --minify --format=iife --legal-comments=inline --outfile=three.bundle.js
