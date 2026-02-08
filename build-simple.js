#!/usr/bin/env node
// build-simple.js - Simple build without JSX transformation

const fs = require('fs');
const path = require('path');

console.log('🔨 Building Mini React App...\n');

// Configuration
const config = {
  entry: './src/App.js',
  output: './dist/bundle.js'
};

// Step 1: Read source file
console.log('📖 Reading source file:', config.entry);
const sourceCode = fs.readFileSync(config.entry, 'utf-8');

// Step 2: Create bundle (no transformation needed - plain JS!)
console.log('📦 Creating bundle...');

const bundle = `
// Mini React App Bundle
// Generated: ${new Date().toISOString()}

(function() {
  'use strict';
  
  ${sourceCode}
  
  // Auto-initialize when DOM is ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
  
  function init() {
    const root = document.getElementById('root');
    if (root && window.App) {
      MiniReact.render(
        MiniReact.createElement(window.App),
        root
      );
      console.log('✅ App rendered!');
    }
  }
})();
`;

// Step 3: Create dist directory if it doesn't exist
const distDir = path.dirname(config.output);
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Step 4: Write bundle
fs.writeFileSync(config.output, bundle);

console.log('✅ Build complete!');
console.log('📦 Bundle created:', config.output);
console.log('📊 Bundle size:', (bundle.length / 1024).toFixed(2), 'KB\n');

// Show stats
const lines = bundle.split('\n').length;
console.log('📈 Stats:');
console.log(`   Lines: ${lines}`);
console.log(`   Size: ${bundle.length} bytes`);
console.log('\n🚀 Open index.html to see your app!');

