# 🚀 Mini React - React from Scratch

A complete implementation of React's core features from scratch, including a custom JSX transformer!

## 📦 What's Included

### ⚛️ Mini React (`mini-react.js`)
A fully functional React implementation with:

- **Fiber Architecture** - Non-blocking, interruptible rendering
- **Reconciliation Algorithm** - Efficient DOM diffing and updates
- **Function Components** - Modern React component style
- **Hooks** - Full implementation of:
  - `useState` - State management
  - `useEffect` - Side effects and lifecycle
  - `useRef` - Mutable references
  - `useMemo` - Memoized values
  - `useCallback` - Memoized functions
  - `useContext` - Context API
- **Event Handling** - onClick, onChange, onInput, etc.
- **Reconciliation** - Only updates what changed

### 🛠️ Mini Babel (`mini-babel.js`)
A JSX transformer that converts JSX syntax to JavaScript:

- **Character-by-Character Parser** - Like real Babel
- **JSX Parsing** - Tags, attributes, children
- **Expression Support** - {variables}, {functions()}
- **Self-Closing Tags** - `<input />`, `<br />`
- **Nested Elements** - Recursive parsing
- **Props Handling** - String and expression values

---

## 🎯 Quick Start

### Option 1: With Our Mini Babel (No Build Step!)

```html
<!DOCTYPE html>
<html>
<head>
  <script src="mini-react.js"></script>
  <script src="mini-babel.js"></script>
</head>
<body>
  <div id="root"></div>
  
  <script>
    const transformer = new AdvancedJSXTransformer('MiniReact.createElement');
    const { useState } = MiniReact;
    
    const jsxCode = `
      function Counter() {
        const [count, setCount] = useState(0);
        return (
          <div>
            <h1>{count}</h1>
            <button onClick={() => setCount(count + 1)}>+</button>
          </div>
        );
      }
      <Counter />
    `;
    
    const jsCode = transformer.transform(jsxCode);
    const element = eval(jsCode);
    
    MiniReact.render(element, document.getElementById('root'));
  </script>
</body>
</html>
```

### Option 2: Without JSX (Direct createElement)

```javascript
const { createElement: h, useState } = MiniReact;

function Counter() {
  const [count, setCount] = useState(0);
  
  return h('div', null,
    h('h1', null, count.toString()),
    h('button', { onClick: () => setCount(count + 1) }, '+')
  );
}

MiniReact.render(h(Counter), document.getElementById('root'));
```

### Option 3: With Real Babel (Browser)

```html
<script src="https://unpkg.com/@babel/standalone/babel.min.js"></script>
<script src="mini-react.js"></script>

<script type="text/babel">
  /* @jsx MiniReact.createElement */
  const { useState } = MiniReact;

  function Counter() {
    const [count, setCount] = useState(0);
    return (
      <div>
        <h1>{count}</h1>
        <button onClick={() => setCount(count + 1)}>+</button>
      </div>
    );
  }

  MiniReact.render(<Counter />, document.getElementById('root'));
</script>
```

---

## 📚 Demos

### Step-by-Step Learning Demos:
- `demo-step1.html` - Fiber Architecture basics
- `demo-step2.html` - Reconciliation (diffing)
- `demo-step3.html` - Function Components
- `demo-step4.html` - useState Hook
- `demo-step5.html` - useEffect Hook
- `demo-step6.html` - useRef, useContext, useMemo, useCallback

### Advanced Demos:
- `demo-jsx.html` - Using real Babel for JSX
- `demo-babel-transform.html` - See Babel transformation
- `demo-final.html` - **🌟 Complete showcase of everything!**

---

## 🎓 Learning Path

1. **Start with Fiber** (`demo-step1.html`)
   - Understand non-blocking rendering
   - See requestIdleCallback in action

2. **Learn Reconciliation** (`demo-step2.html`)
   - How React updates efficiently
   - Virtual DOM diffing

3. **Function Components** (`demo-step3.html`)
   - Modern React style
   - How components work

4. **Master Hooks** (`demo-step4-6.html`)
   - useState for state
   - useEffect for side effects
   - Other hooks for optimization

5. **Explore JSX** (`demo-final.html`)
   - Write real JSX
   - See transformation
   - Build real apps!

---

## 📖 API Reference

### MiniReact.createElement(type, props, ...children)
```javascript
MiniReact.createElement('div', { className: 'box' }, 'Hello', 'World');
```

### MiniReact.render(element, container)
```javascript
MiniReact.render(element, document.getElementById('root'));
```

### useState(initialValue)
```javascript
const [count, setCount] = useState(0);
setCount(1);                    // Set to value
setCount(prev => prev + 1);     // Functional update
```

### useEffect(callback, dependencies)
```javascript
useEffect(() => {
  // Effect runs after render
  
  return () => {
    // Cleanup runs before next effect or unmount
  };
}, [dependency]);  // Run when dependency changes
```

### useRef(initialValue)
```javascript
const inputRef = useRef(null);
// inputRef.current persists across renders
// Changing .current doesn't trigger re-render
```

### useMemo(factory, dependencies)
```javascript
const expensive = useMemo(() => {
  return computeExpensiveValue(a, b);
}, [a, b]);  // Only recompute when a or b changes
```

### useCallback(callback, dependencies)
```javascript
const handleClick = useCallback(() => {
  doSomething(a, b);
}, [a, b]);  // Same function reference if deps unchanged
```

### createContext(defaultValue) & useContext(context)
```javascript
const ThemeContext = MiniReact.createContext('light');

function App() {
  return h(ThemeContext.Provider, { value: 'dark' },
    h(Component)
  );
}

function Component() {
  const theme = MiniReact.useContext(ThemeContext);
  return h('div', null, theme);  // 'dark'
}
```

---

## 🏗️ Architecture

### Fiber Structure
```javascript
{
  type: "div" | FunctionComponent,
  props: { children: [...], ...otherProps },
  dom: DOMNode,
  parent: Fiber,
  child: Fiber,
  sibling: Fiber,
  alternate: Fiber,        // Previous version
  effectTag: "PLACEMENT" | "UPDATE" | "DELETION",
  hooks: []                // For function components
}
```

### Hook Structure
```javascript
// useState
{
  state: any,
  queue: [actions]
}

// useEffect
{
  callback: Function,
  deps: Array,
  cleanup: Function
}

// useRef
{
  current: any
}

// useMemo/useCallback
{
  value: any,
  deps: Array
}
```

---

## 🔬 How It Works

### Rendering Flow
```
1. render(element, container)
   ↓
2. Create wipRoot (work in progress root)
   ↓
3. workLoop() runs during browser idle time
   ↓
4. performUnitOfWork() processes each fiber
   - Create DOM
   - Reconcile children (diff with previous)
   - Return next unit of work
   ↓
5. When all work done, commitRoot()
   - Apply all changes to actual DOM
   ↓
6. runEffects() - Execute useEffect callbacks
```

### Reconciliation Algorithm
```
For each child:
  1. Compare old fiber with new element
  2. Same type? → UPDATE (reuse DOM)
  3. Different type, new element? → PLACEMENT (create DOM)
  4. Different type, old fiber? → DELETION (remove DOM)
```

### JSX Transformation
```
<div className="box">Hello</div>

↓ (Mini Babel)

MiniReact.createElement("div", { className: "box" }, "Hello")

↓ (Mini React)

{
  type: "div",
  props: {
    className: "box",
    children: [{ type: "TEXT_ELEMENT", props: { nodeValue: "Hello" } }]
  }
}
```

---

## 📊 Stats

- **Mini React**: ~480 lines of code
- **Mini Babel**: ~340 lines of code
- **Total**: ~820 lines to rebuild React's core!

### What's Included:
✅ 6 hooks  
✅ Full reconciliation  
✅ Fiber architecture  
✅ Event handling  
✅ JSX transformer  
✅ Function components  

---

## 🎯 Real React Differences

| Feature | Mini React | Real React |
|---------|-----------|------------|
| **Fiber** | ✅ Basic implementation | ✅ Advanced with priorities |
| **Reconciliation** | ✅ Type-based diffing | ✅ Key-based + type |
| **Hooks** | ✅ 6 hooks | ✅ 14+ hooks |
| **Concurrent Mode** | ❌ | ✅ Full implementation |
| **Suspense** | ❌ | ✅ |
| **Error Boundaries** | ❌ | ✅ |
| **Fragments** | ❌ | ✅ |
| **Portals** | ❌ | ✅ |
| **Context Scoping** | ❌ Basic | ✅ Full stack |
| **Lines of Code** | ~820 | ~50,000+ |

---

## 🚀 Performance

Our Mini React uses the same core optimizations as real React:

1. **Interruptible Rendering** - Uses `requestIdleCallback`
2. **Efficient Updates** - Only changes what's different
3. **Batched Updates** - Multiple setState calls batched
4. **Memoization** - useMemo and useCallback prevent recalculations

---

## 🐛 Known Limitations

- No key-based reconciliation (only type-based)
- No fragments (`<></>`)
- No error boundaries
- No Suspense
- Context doesn't handle nested providers correctly
- No synthetic event system
- No server-side rendering

These are intentional simplifications to keep the code educational and readable!

---

## 🌐 Deploy (GitHub Pages)

This repo uses **GitHub Actions** to deploy to GitHub Pages.

1. On GitHub, open **Settings** → **Pages**.
2. Under **Build and deployment**, set **Source** to **GitHub Actions**.
3. Push to `main` (or run the workflow manually from the **Actions** tab). Your site will be at:
   - **https://rachanpadmanabha.github.io/mini-react/**

Open `index.html` or any `demo-*.html` from that URL to try the demos in the browser.

---

## 📝 License

MIT - Feel free to learn from and modify this code!

---

## 🎓 Learning Resources

### To Learn More:
- [React Fiber Architecture](https://github.com/acdlite/react-fiber-architecture)
- [Build Your Own React](https://pomb.us/build-your-own-react/)
- [React Reconciliation](https://reactjs.org/docs/reconciliation.html)
- [How React Hooks Work](https://www.netlify.com/blog/2019/03/11/deep-dive-how-do-react-hooks-really-work/)

---

## 🙏 Credits

Built from scratch to understand React internals!

Inspired by:
- React by Facebook
- Preact by Jason Miller
- Didact tutorial by Rodrigo Pombo

---

## 🎉 What You've Learned

By studying this code, you now understand:

✅ How virtual DOM works  
✅ How reconciliation/diffing works  
✅ How Fiber architecture enables concurrent rendering  
✅ How hooks store state  
✅ How effects are scheduled  
✅ How JSX transforms to JavaScript  
✅ How React updates the DOM efficiently  

**You've built React from scratch! 🚀**

