import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import { api, removeToken } from './api.js';

// Devuelve el mensaje de error del título, o '' si es válido (misma regla que el backend)
const titleError = (title) => (title.trim().length < 1 || title.trim().length > 100 ? 'Title must be 1-100 characters' : '');

// Panel principal: CRUD de tareas
export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // READ: carga las tareas al abrir la página
  useEffect(() => {
    api('/tasks')
      .then(setTasks)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // Ejecuta una operación contra la API y, si falla, enseña el error
  const run = async (operation) => {
    setError('');
    try {
      await operation();
    } catch (err) {
      setError(err.message);
    }
  };

  // CREATE
  const addTask = (e) => {
    e.preventDefault();
    if (titleError(title)) return setError(titleError(title));
    run(async () => {
      const task = await api('/tasks', 'POST', { title });
      setTasks([...tasks, task]);
      setTitle('');
    });
  };

  // UPDATE: sirve para marcar como hecha y para cambiar el título
  const updateTask = (task, changes) =>
    run(async () => {
      const updated = await api(`/tasks/${task.id}`, 'PUT', { title: task.title, done: task.done, ...changes });
      setTasks(tasks.map((t) => (t.id === task.id ? updated : t)));
    });

  const editTitle = (task) => {
    const newTitle = window.prompt('New title', task.title);
    if (newTitle === null) return; // el usuario ha pulsado "Cancelar"
    if (titleError(newTitle)) return setError(titleError(newTitle));
    updateTask(task, { title: newTitle });
  };

  // DELETE
  const deleteTask = (id) =>
    run(async () => {
      await api(`/tasks/${id}`, 'DELETE');
      setTasks(tasks.filter((t) => t.id !== id));
    });

  const logout = () => {
    removeToken();
    navigate('/login');
  };

  return (
    <div className="card">
      <header>
        <h1>My tasks</h1>
        <button className="secondary" onClick={logout}>Log out</button>
      </header>

      <form className="row" onSubmit={addTask}>
        <input placeholder="New task" value={title} onChange={(e) => setTitle(e.target.value)} />
        <button>Add</button>
      </form>

      {error && <p className="error">{error}</p>}
      {loading && <p>Loading tasks...</p>}
      {!loading && tasks.length === 0 && <p>No tasks yet. Add your first one!</p>}

      <ul>
        {tasks.map((task) => (
          <li key={task.id}>
            <input type="checkbox" checked={task.done} onChange={() => updateTask(task, { done: !task.done })} />
            <span className={task.done ? 'done' : ''}>{task.title}</span>
            <button className="secondary" onClick={() => editTitle(task)}>Edit</button>
            <button className="danger" onClick={() => deleteTask(task.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
