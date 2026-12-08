// DashboardPage.jsx: lista de entrenamientos del usuario (página principal "/").
// Muestra los tres estados típicos de una petición: cargando, error y lista vacía.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getWorkouts } from '../api/workoutService.js';
import { getErrorMessage } from '../utils/apiError.js';

const DashboardPage = () => {
  const [workouts, setWorkouts] = useState([]);
  // Empieza en true: al montar la página ya se está pidiendo la lista
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Al montar la página (el [] = una sola vez) se piden los entrenamientos al backend
  useEffect(() => {
    const loadWorkouts = async () => {
      try {
        const data = await getWorkouts();
        setWorkouts(data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        // Haya ido bien o mal, ya no se está cargando
        setLoading(false);
      }
    };
    loadWorkouts();
  }, []);

  return (
    <section>
      <div className="page-header">
        <h1>My workouts</h1>
        <Link to="/workouts/new" className="button">
          New workout
        </Link>
      </div>

      {/* Renderizado condicional: solo se pinta UNO de estos estados */}
      {loading && <p className="status">Loading workouts...</p>}

      {error && <p className="alert-error" role="alert">{error}</p>}

      {/* Estado vacío: la petición fue bien pero no hay entrenamientos */}
      {!loading && !error && workouts.length === 0 && (
        <p className="status">You have no workouts yet. Create your first one!</p>
      )}

      {!loading && !error && workouts.length > 0 && (
        // card-grid: rejilla de 1 columna en el móvil, 2 en tablet y 3 en escritorio (index.css)
        <ul className="card-list card-grid">
          {/* key: React necesita un identificador único por elemento para actualizar la lista */}
          {workouts.map((workout) => (
            <li key={workout.id} className="card">
              <Link to={`/workouts/${workout.id}`} className="card-title">
                {workout.title}
              </Link>
              {/* workout_date llega como "YYYY-MM-DD" (texto), se muestra tal cual */}
              <p className="card-meta">
                {workout.workout_date}
                {workout.duration_min && ` · ${workout.duration_min} min`}
                {` · ${workout.exercise_count} exercise${workout.exercise_count === 1 ? '' : 's'}`}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export default DashboardPage;
