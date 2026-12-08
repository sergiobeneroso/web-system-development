// WorkoutDetailPage.jsx: detalle de un entrenamiento con sus ejercicios.
// Desde aquí se edita o borra el entrenamiento y se añaden, editan y borran ejercicios.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { deleteWorkout, getWorkout } from '../api/workoutService.js';
import { createExercise, deleteExercise, updateExercise } from '../api/exerciseService.js';
import { getErrorMessage } from '../utils/apiError.js';
import ExerciseForm from '../components/ExerciseForm.jsx';

const WorkoutDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  // workout = { id, title, workout_date, ..., exercises: [...] } tal como lo devuelve la API
  const [workout, setWorkout] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  // Error de una acción (borrar), que se muestra sin ocultar el resto de la página
  const [actionError, setActionError] = useState('');
  // id del ejercicio que se está editando (o null): ese se pinta como formulario
  const [editingExerciseId, setEditingExerciseId] = useState(null);

  // Al montar (y si cambia el id de la URL): GET /api/workouts/:id con sus ejercicios
  useEffect(() => {
    const loadWorkout = async () => {
      try {
        const data = await getWorkout(id);
        setWorkout(data);
      } catch (err) {
        setLoadError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadWorkout();
  }, [id]);

  // ---- Entrenamiento ----

  const handleDeleteWorkout = async () => {
    // Confirmación del navegador: borrar no se puede deshacer (y borra sus ejercicios)
    if (!window.confirm(`Delete "${workout.title}" and all its exercises?`)) return;
    try {
      await deleteWorkout(workout.id);
      navigate('/');
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  // ---- Ejercicios ----
  // En vez de volver a pedir todo el entrenamiento, se actualiza el estado con
  // lo que devuelve la API. Siempre se crea un array NUEVO (React no detecta
  // cambios si se modifica el array existente con push o splice).

  // Añadir: la API devuelve el ejercicio creado y se agrega al final
  const handleAddExercise = async (exerciseData) => {
    const created = await createExercise(workout.id, exerciseData);
    setWorkout({ ...workout, exercises: [...workout.exercises, created] });
  };

  // Editar: se sustituye en el array el ejercicio con ese id por el actualizado
  const handleUpdateExercise = async (exerciseId, exerciseData) => {
    const updated = await updateExercise(exerciseId, exerciseData);
    setWorkout({
      ...workout,
      exercises: workout.exercises.map((exercise) => (exercise.id === exerciseId ? updated : exercise)),
    });
    setEditingExerciseId(null);
  };

  // Borrar: se quita del array con filter
  const handleDeleteExercise = async (exercise) => {
    if (!window.confirm(`Delete "${exercise.name}"?`)) return;
    setActionError('');
    try {
      await deleteExercise(exercise.id);
      setWorkout({
        ...workout,
        exercises: workout.exercises.filter((item) => item.id !== exercise.id),
      });
    } catch (err) {
      setActionError(getErrorMessage(err));
    }
  };

  // ---- Estados de la página ----

  if (loading) return <p className="status">Loading workout...</p>;

  if (loadError) {
    return (
      <section>
        <p className="alert-error" role="alert">{loadError}</p>
        <Link to="/">Back to my workouts</Link>
      </section>
    );
  }

  return (
    <section>
      <Link to="/" className="back-link">
        &larr; Back to my workouts
      </Link>

      <div className="page-header">
        <h1>{workout.title}</h1>
        <div className="form-actions">
          <Link to={`/workouts/${workout.id}/edit`} className="button button-secondary">
            Edit
          </Link>
          <button type="button" className="button button-danger" onClick={handleDeleteWorkout}>
            Delete
          </button>
        </div>
      </div>

      <p className="card-meta">
        {workout.workout_date}
        {workout.duration_min && ` · ${workout.duration_min} min`}
      </p>
      {workout.notes && <p className="notes">{workout.notes}</p>}

      {actionError && <p className="alert-error" role="alert">{actionError}</p>}

      <h2>Exercises</h2>

      {workout.exercises.length === 0 ? (
        <p className="status">No exercises yet. Add the first one below.</p>
      ) : (
        <ul className="card-list">
          {workout.exercises.map((exercise) => (
            <li key={exercise.id} className="card">
              {editingExerciseId === exercise.id ? (
                // Modo edición: el mismo formulario, relleno con los datos del ejercicio
                <ExerciseForm
                  exercise={exercise}
                  submitLabel="Save"
                  onSave={(data) => handleUpdateExercise(exercise.id, data)}
                  onCancel={() => setEditingExerciseId(null)}
                />
              ) : (
                <div className="exercise-row">
                  <div>
                    <p className="card-title">{exercise.name}</p>
                    {/* weight_kg llega como número gracias al setTypeParser del backend */}
                    <p className="card-meta">
                      {exercise.sets} × {exercise.reps}
                      {exercise.weight_kg > 0 ? ` @ ${exercise.weight_kg} kg` : ' · bodyweight'}
                    </p>
                    {exercise.notes && <p className="notes">{exercise.notes}</p>}
                  </div>
                  <div className="form-actions">
                    <button
                      type="button"
                      className="button button-secondary"
                      onClick={() => setEditingExerciseId(exercise.id)}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="button button-danger"
                      onClick={() => handleDeleteExercise(exercise)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <h2>Add exercise</h2>
      <ExerciseForm submitLabel="Add exercise" onSave={handleAddExercise} />
    </section>
  );
};

export default WorkoutDetailPage;
