function createElement(type, props, ...children) {
  return {
    type,
    props: {
      ...(props || {}),
      children: children
        .filter(child => child != null && child !== false)  // Filter out null, undefined, false
        .map(child =>
          typeof child === "object" && child !== null ? child : createTextElement(child)
        )
    }
  };
}

function createTextElement(text) {
  return {
    type: "TEXT_ELEMENT",
    props: { nodeValue: text, children: [] }
  };
}

function createDom(fiber) {
  const dom =
    fiber.type === "TEXT_ELEMENT"
      ? document.createTextNode("")
      : document.createElement(fiber.type);

  updateDom(dom, {}, fiber.props);

  return dom;
}

const isEvent = key => key.startsWith("on");
const isProperty = key => key !== "children" && !isEvent(key) && key !== "ref";
const isNew = (prev, next) => key => prev[key] !== next[key];
const isGone = (prev, next) => key => !(key in next);

function updateDom(dom, prevProps, nextProps) {
  // Safety checks
  if (!prevProps) prevProps = {};
  if (!nextProps) nextProps = {};
  
  // Remove old or changed event listeners
  Object.keys(prevProps)
    .filter(isEvent)
    .filter(key => !(key in nextProps) || isNew(prevProps, nextProps)(key))
    .forEach(name => {
      const eventType = name.toLowerCase().substring(2);
      dom.removeEventListener(eventType, prevProps[name]);
    });

  // Remove old properties
  Object.keys(prevProps)
    .filter(isProperty)
    .filter(isGone(prevProps, nextProps))
    .forEach(name => {
      dom[name] = "";
    });

  // Set new or changed properties
  Object.keys(nextProps)
    .filter(isProperty)
    .filter(isNew(prevProps, nextProps))
    .forEach(name => {
      dom[name] = nextProps[name];
    });

  // Add new event listeners
  Object.keys(nextProps)
    .filter(isEvent)
    .filter(isNew(prevProps, nextProps))
    .forEach(name => {
      const eventType = name.toLowerCase().substring(2);
      dom.addEventListener(eventType, nextProps[name]);
    });

  // Handle ref
  if (nextProps.ref) {
    nextProps.ref.current = dom;
  }
}

function render(element, container) {
  wipRoot = {
    dom: container,
    props: {
      children: [element]
    },
    alternate: currentRoot
  };
  deletions = [];
  nextUnitOfWork = wipRoot;
}

let nextUnitOfWork = null;
let currentRoot = null;
let wipRoot = null;
let deletions = null;

function workLoop(deadline) {
  let shouldYield = false;
  
  while (nextUnitOfWork && !shouldYield) {
    nextUnitOfWork = performUnitOfWork(nextUnitOfWork);
    shouldYield = deadline.timeRemaining() < 1;
  }

  if (!nextUnitOfWork && wipRoot) {
    commitRoot();
  }

  requestIdleCallback(workLoop);
}

requestIdleCallback(workLoop);

function performUnitOfWork(fiber) {
  const isFunctionComponent = fiber.type instanceof Function;
  
  if (isFunctionComponent) {
    updateFunctionComponent(fiber);
  } else {
    updateHostComponent(fiber);
  }

  if (fiber.child) {
    return fiber.child;
  }

  let nextFiber = fiber;
  while (nextFiber) {
    if (nextFiber.sibling) {
      return nextFiber.sibling;
    }
    nextFiber = nextFiber.parent;
  }
}

let wipFiber = null;
let hookIndex = null;

function updateFunctionComponent(fiber) {
  wipFiber = fiber;
  hookIndex = 0;
  wipFiber.hooks = [];
  
  const children = [fiber.type(fiber.props)];
  reconcileChildren(fiber, children);
}

function useState(initial) {
  const oldHook =
    wipFiber.alternate &&
    wipFiber.alternate.hooks &&
    wipFiber.alternate.hooks[hookIndex];

  const hook = {
    state: oldHook ? oldHook.state : initial,
    queue: []
  };

  const actions = oldHook ? oldHook.queue : [];
  actions.forEach(action => {
    hook.state = typeof action === "function" ? action(hook.state) : action;
  });

  const setState = action => {
    hook.queue.push(action);
    
    wipRoot = {
      dom: currentRoot.dom,
      props: currentRoot.props,
      alternate: currentRoot
    };
    nextUnitOfWork = wipRoot;
    deletions = [];
  };

  wipFiber.hooks.push(hook);
  hookIndex++;
  
  return [hook.state, setState];
}

function useEffect(callback, deps) {
  const oldHook =
    wipFiber.alternate &&
    wipFiber.alternate.hooks &&
    wipFiber.alternate.hooks[hookIndex];

  const hasChangedDeps = oldHook
    ? !deps || !deps.every((dep, i) => dep === oldHook.deps[i])
    : true;

  const hook = {
    callback,
    deps,
    cleanup: oldHook ? oldHook.cleanup : null
  };

  if (hasChangedDeps) {
    hook.hasChangedDeps = true;
  }

  wipFiber.hooks.push(hook);
  hookIndex++;
}

// NEW: useRef Hook
function useRef(initialValue) {
  const oldHook =
    wipFiber.alternate &&
    wipFiber.alternate.hooks &&
    wipFiber.alternate.hooks[hookIndex];

  const hook = {
    current: oldHook ? oldHook.current : initialValue
  };

  wipFiber.hooks.push(hook);
  hookIndex++;
  
  return hook;
}

// NEW: useMemo Hook
function useMemo(factory, deps) {
  const oldHook =
    wipFiber.alternate &&
    wipFiber.alternate.hooks &&
    wipFiber.alternate.hooks[hookIndex];

  const hasChangedDeps = oldHook
    ? !deps || !deps.every((dep, i) => dep === oldHook.deps[i])
    : true;

  const hook = {
    value: hasChangedDeps ? factory() : oldHook.value,
    deps
  };

  wipFiber.hooks.push(hook);
  hookIndex++;
  
  return hook.value;
}

// NEW: useCallback Hook
function useCallback(callback, deps) {
  return useMemo(() => callback, deps);
}

// NEW: Context API
function createContext(defaultValue) {
  const context = {
    _currentValue: defaultValue,
    Provider: null,
    Consumer: null
  };

  // Provider component
  context.Provider = function Provider(props) {
    // Set the context value
    context._currentValue = props.value;
    
    // Return children (handle both single child and array)
    if (Array.isArray(props.children)) {
      return props.children[0];
    }
    return props.children || createElement("div", null);
  };

  // Consumer component (less common, but included)
  context.Consumer = function Consumer(props) {
    return props.children(context._currentValue);
  };

  return context;
}

// NEW: useContext Hook
function useContext(context) {
  return context._currentValue;
}

function updateHostComponent(fiber) {
  if (!fiber.dom) {
    fiber.dom = createDom(fiber);
  }
  const children = fiber.props ? fiber.props.children : [];
  reconcileChildren(fiber, children || []);
}

function reconcileChildren(wipFiber, elements) {
  // Ensure elements is an array
  if (!elements) elements = [];
  if (!Array.isArray(elements)) elements = [elements];
  
  let index = 0;
  let oldFiber = wipFiber.alternate && wipFiber.alternate.child;
  let prevSibling = null;

  while (index < elements.length || oldFiber != null) {
    const element = elements[index];
    let newFiber = null;

    const sameType = oldFiber && element && element.type === oldFiber.type;

    if (sameType) {
      newFiber = {
        type: oldFiber.type,
        props: element.props,
        dom: oldFiber.dom,
        parent: wipFiber,
        alternate: oldFiber,
        effectTag: "UPDATE"
      };
    }

    if (element && !sameType) {
      newFiber = {
        type: element.type,
        props: element.props,
        dom: null,
        parent: wipFiber,
        alternate: null,
        effectTag: "PLACEMENT"
      };
    }

    if (oldFiber && !sameType) {
      oldFiber.effectTag = "DELETION";
      deletions.push(oldFiber);
    }

    if (oldFiber) {
      oldFiber = oldFiber.sibling;
    }

    if (index === 0) {
      wipFiber.child = newFiber;
    } else if (element) {
      prevSibling.sibling = newFiber;
    }

    prevSibling = newFiber;
    index++;
  }
}

function commitRoot() {
  deletions.forEach(commitWork);
  commitWork(wipRoot.child);
  currentRoot = wipRoot;
  wipRoot = null;
  
  runEffects();
}

function runEffects() {
  const runEffectsOnFiber = (fiber) => {
    if (!fiber) return;
    
    if (fiber.hooks) {
      fiber.hooks.forEach(hook => {
        if (hook.hasChangedDeps) {
          if (hook.cleanup) {
            hook.cleanup();
          }
          
          hook.cleanup = hook.callback();
          
          delete hook.hasChangedDeps;
        }
      });
    }
    
    runEffectsOnFiber(fiber.child);
    runEffectsOnFiber(fiber.sibling);
  };
  
  runEffectsOnFiber(currentRoot);
}

function commitWork(fiber) {
  if (!fiber) {
    return;
  }

  let domParentFiber = fiber.parent;
  while (!domParentFiber.dom) {
    domParentFiber = domParentFiber.parent;
  }
  const domParent = domParentFiber.dom;

  if (fiber.effectTag === "PLACEMENT" && fiber.dom != null) {
    domParent.appendChild(fiber.dom);
  } else if (fiber.effectTag === "UPDATE" && fiber.dom != null) {
    updateDom(fiber.dom, fiber.alternate.props, fiber.props);
  } else if (fiber.effectTag === "DELETION") {
    commitDeletion(fiber, domParent);
  }

  commitWork(fiber.child);
  commitWork(fiber.sibling);
}

function commitDeletion(fiber, domParent) {
  if (fiber.dom) {
    runEffectsCleanup(fiber);
    if (fiber.dom.parentNode === domParent) {
      domParent.removeChild(fiber.dom);
    }
  } else {
    if (fiber.child) {
      commitDeletion(fiber.child, domParent);
    }
  }
}

function runEffectsCleanup(fiber) {
  if (!fiber) return;
  
  if (fiber.hooks) {
    fiber.hooks.forEach(hook => {
      if (hook.cleanup) {
        hook.cleanup();
        hook.cleanup = null;
      }
    });
  }
  
  runEffectsCleanup(fiber.child);
  runEffectsCleanup(fiber.sibling);
}

const MiniReact = {
  createElement,
  render,
  useState,
  useEffect,
  useRef,       // NEW
  useMemo,      // NEW
  useCallback,  // NEW
  useContext,   // NEW
  createContext // NEW
};

if (typeof module !== 'undefined' && module.exports) {
  module.exports = MiniReact;
}

if (typeof window !== 'undefined') {
  window.MiniReact = MiniReact;
}
