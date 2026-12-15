// vite.chunks.js

export function manualChunks(id) {
  // Core React runtime (kept small and shared)
  // Trailing slashes matter: a bare 'node_modules/react' also matched
  // react-icons, react-masonry-css and every other react-* package.
  if (
    id.includes('node_modules/react/') ||
    id.includes('node_modules/react-dom/') ||
    id.includes('node_modules/scheduler/')
  ) {
    return 'react-core';
  }
  
  // Consent system (lazy loaded)
  if (id.includes('/components/preferences/consent/')) {
    return 'consent';
  }
  
  // Accessibility system (lazy loaded)
  if (id.includes('/components/preferences/accessibility/')) {
    return 'accessibility';
  }
  
  // Language switcher (lazy loaded)
  if (id.includes('/components/preferences/language/')) {
    return 'language';
  }
  
  // Modal system
  if (id.includes('/components/Modal')) {
    return 'modal';
  }
  
  // react-icons and other node_modules are left to the bundler's own
  // splitting, so each page loads only the packages its islands import. A
  // catch-all "vendor" chunk put jsPDF, html2canvas, GSAP, lottie-web and
  // Phaser (2.3 MB) on every page.
}

export function assetFileNames(assetInfo) {
  if (assetInfo.name?.endsWith('.css')) {
    if (assetInfo.name.includes('global') || assetInfo.name.includes('base')) {
      return 'assets/critical-[hash][extname]';
    }
    return 'assets/styles-[hash][extname]';
  }
  return 'assets/[name]-[hash][extname]';
}
