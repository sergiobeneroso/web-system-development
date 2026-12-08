// WorkoutFormPage.jsx: el MISMO formulario sirve para crear (/workouts/new)
// y para editar (/workouts/:id/edit). Se distingue por si la URL trae :id.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { createWorkout, getWorkout, updateWorkout } from '../api/workoutService.js';
import { validateWorkout } from '../utils/validators.js';
import { getErrorMessage, getFieldErrors } from '../utils/apiError.js';

// Fecha de hoy en formato YYYY-MM-DD (hora local), valor por defecto al crear
const today = () => {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
};

const WorkoutFormPage = () => {
  // useParams lee los parámetros de la URL: en /workouts/5/edit, id = '5'; en /workouts/new, undefined
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  // Todos los valores del formulario son TEXTO (así funcionan los inputs)
  const [form, setForm] = useState({ title: '', workout_date: today(), duration_min: '', notes: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // Al editar hay que cargar primero el entrenamiento; al crear no hay nada que cargar
  const [loading, setLoading] = useState(isEditing);
  const [loadError, setLoadError] = useState('');

  // Solo al editar: se piden los datos actuales para rellenar el formulario.
  // [id] = se vuelve a ejecutar si cambia el id de la URL.
  useEffect(() => {
    if (!id) return;
    const loadWorkout = async () => {
      try {
        const workout = await getWorkout(id);
        // null de la base de datos -> '' en el input (un input no puede tener valor null)
        setForm({
          title: workout.title,
          workout_date: workout.workout_date,
          duration_min: workout.duration_min === null ? '' : String(workout.duration_min),
          notes: workout.notes ?? '',
        });
      } catch (err) {
        // 404 -> "workout not found" (no existe o es de otro usuario)
        setLoadError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadWorkout();
  }, [id]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const errors = validateWorkout(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    // Se convierte el texto del formulario a lo que espera la API:
    // número para la duración y null para los campos opcionales vacíos
    const workoutData = {
      title: form.title.trim(),
      workout_date: form.workout_date,
      duration_min: form.duration_min.trim() === '' ? null : Number(form.duration_min),
      notes: form.notes.trim() === '' ? null : form.notes.trim(),
    };

    setSubmitting(true);
    try {
      const saved = isEditing ? await updateWorkout(id, workoutData) : await createWorkout(workoutData);
      // Tras guardar, se va al detalle (donde se añaden los ejercicios)
      navigate(`/workouts/${saved.id}`);
    } catch (err) {
      setServerError(getErrorMessage(err));
      setFieldErrors(getFieldErrors(err));
      setSubmitting(false);
    }
  };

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
    <section className="form-page">
      <h1>{isEditing ? 'Edit workout' : 'New workout'}</h1>

      <form className="form" onSubmit={handleSubmit} noValidate>
        {serverError && <p className="alert-error" role="alert">{serverError}</p>}

        <div className="field">
          <label htmlFor="title">Title</label>
          <input id="title" name="title" type="text" value={form.title} onChange={handleChange} />
          {fieldErrors.title && <p className="field-error">{fieldErrors.title}</p>}
        </div>

        <div className="field">
          <label htmlFor="workout_date">Date</label>
          <input id="workout_date" name="workout_date" type="date" value={form.workout_date} onChange={handleChange} />
          {fieldErrors.workout_date && <p className="field-error">{fieldErrors.workout_date}</p>}
        </div>

        <div className="field">
          <label htmlFor="duration_min">Duration (minutes, optional)</label>
          <input
            id="duration_min"
            name="duration_min"
            type="number"
            min="1"
            value={form.duration_min}
            onChange={handleChange}
          />
          {fieldErrors.duration_min && <p className="field-error">{fieldErrors.duration_min}</p>}
        </div>

        <div className="field">
          <label htmlFor="notes">Notes (optional)</label>
          <textarea id="notes" name="notes" rows="3" value={form.notes} onChange={handleChange} />
          {fieldErrors.notes && <p className="field-error">{fieldErrors.notes}</p>}
        </div>

        <div className="form-actions">
          <button type="submit" className="button" disabled={submitting}>
            {submitting ? 'Saving...' : 'Save'}
          </button>
          {/* Cancelar: al editar vuelve al detalle; al crear, a la lista */}
          <Link to={isEditing ? `/workouts/${id}` : '/'} className="button button-secondary">
            Cancel
          </Link>
        </div>
      </form>
    </section>
  );
};

export default WorkoutFormPage;
