// src/App.js
// Real React app using createElement directly (no JSX needed!)

const h = MiniReact.createElement;
const { useState, useEffect } = MiniReact;

function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    document.title = `Count: ${count}`;
  }, [count]);

  return h('div', { className: 'counter' },
    h('h2', null, '🔢 Counter'),
    h('div', { className: 'count-display' }, count.toString()),
    h('button', { onClick: () => setCount(count - 1) }, '➖ Decrement'),
    h('button', { onClick: () => setCount(count + 1) }, '➕ Increment'),
    h('button', { onClick: () => setCount(0) }, '🔄 Reset')
  );
}

function TodoList() {
  const [todos, setTodos] = useState(['Learn Fiber', 'Build Hooks', 'Master JSX']);
  const [input, setInput] = useState('');

  const addTodo = () => {
    if (input.trim()) {
      setTodos([...todos, input]);
      setInput('');
    }
  };

  const deleteTodo = (index) => {
    setTodos(todos.filter((_, i) => i !== index));
  };

  return h('div', { className: 'todo-app' },
    h('h2', null, '📝 Todo List'),
    h('div', { className: 'input-group' },
      h('input', {
        value: input,
        onInput: (e) => setInput(e.target.value),
        placeholder: 'New todo...'
      }),
      h('button', { onClick: addTodo }, 'Add')
    ),
    h('div', { className: 'todos' },
      ...todos.map((todo, i) =>
        h('div', { className: 'todo-item', key: i },
          h('span', null, todo),
          h('button', { onClick: () => deleteTodo(i) }, '❌')
        )
      )
    )
  );
}

function App() {
  const [activeTab, setActiveTab] = useState('counter');

  return h('div', { className: 'app' },
    h('h1', null, '⚛️ Mini React App'),
    
    h('div', { className: 'tabs' },
      h('button', {
        onClick: () => setActiveTab('counter'),
        className: activeTab === 'counter' ? 'active' : ''
      }, 'Counter'),
      h('button', {
        onClick: () => setActiveTab('todo'),
        className: activeTab === 'todo' ? 'active' : ''
      }, 'Todo List')
    ),

    h('div', { className: 'content' },
      activeTab === 'counter' ? h(Counter) : h(TodoList)
    )
  );
}

// Export for our build system
if (typeof window !== 'undefined') {
  window.App = App;
}

