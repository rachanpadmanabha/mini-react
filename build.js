#!/usr/bin/env node
// build.js - Our simple build tool (like Webpack/Vite)

const fs = require('fs');
const path = require('path');

// Load our mini-babel transformer
const { AdvancedJSXTransformer } = require('./mini-babel.js');

console.log('🔨 Building Mini React App...\n');

// Configuration
const config = {
  entry: './src/App.jsx',
  output: './dist/bundle.js',
  pragma: 'MiniReact.createElement'
};

// Step 1: Read source file
console.log('📖 Reading source file:', config.entry);
const sourceCode = fs.readFileSync(config.entry, 'utf-8');

// Step 2: Transform JSX to JavaScript
console.log('🔄 Transforming JSX...');

// Try both transformers for better coverage
const { JSXTransformer } = require('./mini-babel.js');
const simpleTransformer = new JSXTransformer(config.pragma);
let transformedCode = simpleTransformer.transform(sourceCode);

// Keep transforming until no JSX remains
let iterations = 0;
while (/<[a-zA-Z][^>]*>/.test(transformedCode) && iterations < 10) {
  transformedCode = simpleTransformer.transform(transformedCode);
  iterations++;
}

console.log(`   Transformation passes: ${iterations + 1}`);

// Step 3: Create bundle
console.log('📦 Creating bundle...');

// In a real bundler, this would:
// - Resolve imports
// - Bundle dependencies
// - Minify code
// - Add source maps
// For our demo, we just wrap it

const bundle = `
// Mini React App Bundle
// Generated: ${new Date().toISOString()}

(function() {
  'use strict';
  
  ${transformedCode}
  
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

// Step 4: Create dist directory if it doesn't exist
const distDir = path.dirname(config.output);
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Step 5: Write bundle
fs.writeFileSync(config.output, bundle);

console.log('✅ Build complete!');
console.log('📦 Bundle created:', config.output);
console.log('📊 Bundle size:', (bundle.length / 1024).toFixed(2), 'KB\n');

// Optional: Show stats
const lines = bundle.split('\n').length;
console.log('📈 Stats:');
console.log(`   Lines: ${lines}`);
console.log(`   Size: ${bundle.length} bytes`);
console.log('\n🚀 Open index.html to see your app!');

