// src/App.jsx
// This is how you'd write a real React app!

function Counter() {
  const [count, setCount] = MiniReact.useState(0);

  MiniReact.useEffect(() => {
    document.title = `Count: ${count}`;
  }, [count]);

  return (
    <div className="counter">
      <h2>🔢 Counter</h2>
      <div className="count-display">{count}</div>
      <button onClick={() => setCount(count - 1)}>➖ Decrement</button>
      <button onClick={() => setCount(count + 1)}>➕ Increment</button>
      <button onClick={() => setCount(0)}>🔄 Reset</button>
    </div>
  );
}

function TodoList() {
  const [todos, setTodos] = MiniReact.useState(['Learn Fiber', 'Build Hooks', 'Master JSX']);
  const [input, setInput] = MiniReact.useState('');

  const addTodo = () => {
    if (input.trim()) {
      setTodos([...todos, input]);
      setInput('');
    }
  };

  const deleteTodo = (index) => {
    setTodos(todos.filter((_, i) => i !== index));
  };

  return (
    <div className="todo-app">
      <h2>📝 Todo List</h2>
      <div className="input-group">
        <input
          value={input}
          onInput={(e) => setInput(e.target.value)}
          placeholder="New todo..."
        />
        <button onClick={addTodo}>Add</button>
      </div>
      <div className="todos">
        {todos.map((todo, i) => (
          <div className="todo-item" key={i}>
            <span>{todo}</span>
            <button onClick={() => deleteTodo(i)}>❌</button>
          </div>
        ))}
      </div>
    </div>
  );
}

function App() {
  const [activeTab, setActiveTab] = MiniReact.useState('counter');

  return (
    <div className="app">
      <h1>⚛️ Mini React App</h1>
      
      <div className="tabs">
        <button 
          onClick={() => setActiveTab('counter')}
          className={activeTab === 'counter' ? 'active' : ''}
        >
          Counter
        </button>
        <button 
          onClick={() => setActiveTab('todo')}
          className={activeTab === 'todo' ? 'active' : ''}
        >
          Todo List
        </button>
      </div>

      <div className="content">
        {activeTab === 'counter' ? <Counter /> : <TodoList />}
      </div>
    </div>
  );
}

// Export for our build system
window.App = App;

