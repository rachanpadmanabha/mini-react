# Mini React - Real Project Structure

This shows how a real React project works with separate source files and a build process!

## 📁 Project Structure

```
mini-react/
├── src/                    # Source code (what you write)
│   └── App.jsx            # Your React app with JSX
│
├── dist/                   # Build output (generated)
│   └── bundle.js          # Compiled JavaScript
│
├── mini-react.js          # Our React implementation
├── mini-babel.js          # Our JSX transformer
├── build.js               # Our build tool
├── index.html             # Entry HTML file
└── package.json           # Project configuration
```

## 🚀 How to Use

### 1. Write Your App

Edit `src/App.jsx` with your React components:

```jsx
function MyComponent() {
  const [state, setState] = MiniReact.useState(0);
  
  return (
    <div>
      <h1>{state}</h1>
      <button onClick={() => setState(state + 1)}>
        Click me
      </button>
    </div>
  );
}
```

### 2. Build Your App

Run the build command:

```bash
npm run build
```

This will:
- Read `src/App.jsx`
- Transform JSX → JavaScript (using our mini-babel)
- Create `dist/bundle.js`

### 3. Open in Browser

Simply open `index.html` in your browser!

```bash
open index.html
# or just double-click it
```

## 🔧 The Build Process

### What Happens When You Run `npm run build`:

```
Step 1: Read src/App.jsx
   ↓
Step 2: Transform JSX with mini-babel.js
   ↓ 
   <div>Hello</div>
   becomes:
   MiniReact.createElement("div", null, "Hello")
   ↓
Step 3: Create bundle in dist/bundle.js
   ↓
Step 4: index.html loads bundle.js
   ↓
Step 5: App renders! 🎉
```

## 📊 Comparison with Real React

### Our Mini Setup:

```bash
npm run build          # Transform JSX
open index.html        # View app
```

### Real React (with Vite):

```bash
npm run dev            # Dev server with hot reload
npm run build          # Production build
npm run preview        # Preview production build
```

### Real React (with Create React App):

```bash
npm start              # Dev server
npm run build          # Production build
npm test               # Run tests
```

## 🎯 Key Concepts

### 1. Source vs Dist

- **`src/`** - Your code (JSX, human-readable)
- **`dist/`** - Compiled code (JS, what browsers run)

### 2. Build Step

Why we need it:
- Browsers don't understand JSX
- Need to transform to JavaScript
- Bundle multiple files together
- Optimize for production

### 3. Development Workflow

```
Edit src/App.jsx
    ↓
npm run build
    ↓
Refresh browser
    ↓
See changes!
```

In real projects, this is automated with hot reload!

## 🔨 Extending This Project

### Add More Components

Create `src/Counter.jsx`:
```jsx
function Counter() {
  const [count, setCount] = MiniReact.useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

Update `build.js` to handle multiple files!

### Add Styles

Create `src/styles.css` and import in your build process.

### Add Routing

Implement a simple router component!

## 📚 Real-World Comparison

### Our Build Tool (build.js)
- ~80 lines
- Transforms JSX
- Creates single bundle
- Simple and educational

### Real Build Tools

**Webpack:**
- Thousands of lines
- Module resolution
- Code splitting
- Hot Module Replacement
- Tree shaking
- Minification
- Source maps

**Vite:**
- ESM-based
- Lightning fast
- Hot Module Replacement
- Optimized production builds

**esbuild:**
- Written in Go
- Extremely fast
- Used by Vite

## 🎓 What You Learned

✅ How React projects are structured  
✅ Why we need build tools  
✅ How JSX transforms to JS  
✅ Source code vs compiled code  
✅ The development workflow  

This is how REAL React apps work - with separate source files and a build step!

## 🚀 Next Steps

1. Try editing `src/App.jsx`
2. Run `npm run build`
3. Refresh `index.html`
4. See your changes!

For automatic rebuilding, you could:
- Use `nodemon` to watch files
- Set up a dev server
- Add hot reload

But this shows the core concept! 🎉

