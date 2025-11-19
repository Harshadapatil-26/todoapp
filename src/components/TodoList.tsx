import { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';

type Todo = {
  id: string;
  text: string;
  completed: boolean;
};

export function TodoList() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodo, setNewTodo] = useState('');
  const API_BASE = import.meta.env.VITE_API_URL || '';

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`${API_BASE}/api/todos`);
        const data: Todo[] = await res.json();
        setTodos(data);
      } catch (err) {
        console.error(err);
      }
    };
    load();
  }, [API_BASE]);

  const addTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodo.trim()) return;

    try {
      const res = await fetch(`${API_BASE}/api/todos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: newTodo.trim() }),
      });
      const todo: Todo = await res.json();
      setTodos([todo, ...todos]);
      setNewTodo('');
    } catch (err) {
      console.error(err);
    }
  };

  const toggleTodo = async (id: string) => {
    try {
      const res = await fetch(`${API_BASE}/api/todos/${id}/toggle`, { method: 'PATCH' });
      const updated: Todo = await res.json();
      setTodos(todos.map(todo => (todo.id === id ? updated : todo)));
    } catch (err) {
      console.error(err);
    }
  };

  const deleteTodo = async (id: string) => {
    try {
      await fetch(`${API_BASE}/api/todos/${id}`, { method: 'DELETE' });
      setTodos(todos.filter(todo => todo.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-amber-50 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="mb-8">
          <h1 className="text-5xl font-bold" style={{ fontFamily: 'Courier New, monospace' }}>
            TODO LIST
          </h1>
        </div>

        <form onSubmit={addTodo} className="mb-8">
          <div className="flex gap-2">
            <input
              type="text"
              value={newTodo}
              onChange={(e) => setNewTodo(e.target.value)}
              placeholder="ADD NEW TASK..."
              className="flex-1 px-4 py-3 border-2 border-black bg-white"
              style={{ fontFamily: 'Courier New, monospace' }}
            />
            <button
              type="submit"
              className="bg-green-400 border-2 border-black px-6 py-3 font-bold hover:bg-green-500 flex items-center gap-2"
              style={{ fontFamily: 'Courier New, monospace', boxShadow: '4px 4px 0px 0px rgba(0,0,0,1)' }}
            >
              <Plus size={20} />
              ADD
            </button>
          </div>
        </form>

        <div className="space-y-3">
          {todos.length === 0 ? (
            <div className="bg-amber-100 border-2 border-black p-8 text-center">
              <p className="text-lg" style={{ fontFamily: 'Courier New, monospace' }}>
                NO TASKS YET. ADD ONE ABOVE!
              </p>
            </div>
          ) : (
            todos.map((todo) => (
              <div
                key={todo.id}
                className="bg-amber-100 border-2 border-black p-4 flex items-center gap-4"
                style={{ boxShadow: '4px 4px 0px 0px rgba(0,0,0,1)' }}
              >
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo.id)}
                  className="w-6 h-6 border-2 border-black cursor-pointer"
                />
                <span
                  className={`flex-1 text-lg ${todo.completed ? 'line-through opacity-50' : ''}`}
                  style={{ fontFamily: 'Courier New, monospace' }}
                >
                  {todo.text}
                </span>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="bg-red-400 border-2 border-black p-2 hover:bg-red-500"
                  style={{ boxShadow: '2px 2px 0px 0px rgba(0,0,0,1)' }}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
