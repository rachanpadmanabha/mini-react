#!/usr/bin/env node
// build-with-babel.js - Professional build using real Babel

const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

console.log('🔨 Building Mini React App with Real Babel...\n');

const config = {
  entry: './src/App.jsx',
  output: './dist/bundle.js'
};

// Step 1: Read source file
console.log('📖 Reading source file:', config.entry);
const sourceCode = fs.readFileSync(config.entry, 'utf-8');

// Step 2: Transform with real Babel
console.log('🔄 Transforming JSX with Babel...');
const result = babel.transformSync(sourceCode, {
  presets: ['@babel/preset-react'],
  plugins: [
    ['@babel/plugin-transform-react-jsx', {
      pragma: 'MiniReact.createElement'
    }]
  ]
});

const transformedCode = result.code;

// Step 3: Create bundle
console.log('📦 Creating bundle...');

const bundle = `
// Mini React App Bundle
// Generated: ${new Date().toISOString()}
// Transformed with: Babel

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
      console.log('✅ App rendered with Mini React!');
    }
  }
})();
`;

// Step 4: Create dist directory
const distDir = path.dirname(config.output);
if (!fs.existsSync(distDir)) {
  fs.mkdirSync(distDir, { recursive: true });
}

// Step 5: Write bundle
fs.writeFileSync(config.output, bundle);

console.log('✅ Build complete!');
console.log('📦 Bundle created:', config.output);
console.log('📊 Bundle size:', (bundle.length / 1024).toFixed(2), 'KB\n');

const lines = bundle.split('\n').length;
console.log('📈 Stats:');
console.log(`   Lines: ${lines}`);
console.log(`   Size: ${bundle.length} bytes`);
console.log(`   Transformed with: Real Babel`);
console.log('\n🚀 Open index.html to see your app!');



