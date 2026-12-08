// ExerciseForm.jsx: formulario de un ejercicio, reutilizado para AÑADIR y para EDITAR.
// No llama a la API: recibe por props la función onSave, que decide qué hacer con los datos.
import { useState } from 'react';
import { validateExercise } from '../utils/validators.js';
import { getErrorMessage, getFieldErrors } from '../utils/apiError.js';

// Valores vacíos para el modo "añadir"
const EMPTY_EXERCISE = { name: '', sets: '', reps: '', weight_kg: '', notes: '' };

// Convierte un ejercicio de la API (números y null) en valores de formulario (texto)
const toFormValues = (exercise) => ({
  name: exercise.name,
  sets: String(exercise.sets),
  reps: String(exercise.reps),
  weight_kg: String(exercise.weight_kg),
  notes: exercise.notes ?? '',
});

// Props:
// - exercise: el ejercicio a editar (si no se pasa, el formulario sirve para añadir)
// - onSave(data): función async que guarda; si lanza un error, el formulario lo muestra
// - onCancel: opcional, muestra el botón Cancel (se usa al editar)
// - submitLabel: texto del botón
const ExerciseForm = ({ exercise, onSave, onCancel, submitLabel }) => {
  const [form, setForm] = useState(exercise ? toFormValues(exercise) : EMPTY_EXERCISE);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Prefijo para los id de los inputs: si hay dos formularios en la página
  // (añadir + editar), los id del HTML tienen que ser distintos
  const idPrefix = exercise ? `exercise-${exercise.id}` : 'new-exercise';

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');

    const errors = validateExercise(form);
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    // Texto -> lo que espera la API. Sin peso -> no se envía y el backend guarda 0
    const exerciseData = {
      name: form.name.trim(),
      sets: Number(form.sets),
      reps: Number(form.reps),
      notes: form.notes.trim() === '' ? null : form.notes.trim(),
    };
    if (form.weight_kg.trim() !== '') exerciseData.weight_kg = Number(form.weight_kg);

    setSubmitting(true);
    try {
      await onSave(exerciseData);
      // Al añadir, se vacía el formulario para poder meter otro ejercicio
      if (!exercise) setForm(EMPTY_EXERCISE);
    } catch (err) {
      setServerError(getErrorMessage(err));
      setFieldErrors(getFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="form exercise-form" onSubmit={handleSubmit} noValidate>
      {serverError && <p className="alert-error" role="alert">{serverError}</p>}

      <div className="field">
        <label htmlFor={`${idPrefix}-name`}>Exercise</label>
        <input id={`${idPrefix}-name`} name="name" type="text" value={form.name} onChange={handleChange} />
        {fieldErrors.name && <p className="field-error">{fieldErrors.name}</p>}
      </div>

      {/* Series, repeticiones y peso en una fila */}
      <div className="field-row">
        <div className="field">
          <label htmlFor={`${idPrefix}-sets`}>Sets</label>
          <input id={`${idPrefix}-sets`} name="sets" type="number" min="1" value={form.sets} onChange={handleChange} />
          {fieldErrors.sets && <p className="field-error">{fieldErrors.sets}</p>}
        </div>
        <div className="field">
          <label htmlFor={`${idPrefix}-reps`}>Reps</label>
          <input id={`${idPrefix}-reps`} name="reps" type="number" min="1" value={form.reps} onChange={handleChange} />
          {fieldErrors.reps && <p className="field-error">{fieldErrors.reps}</p>}
        </div>
        <div className="field">
          <label htmlFor={`${idPrefix}-weight_kg`}>Weight (kg)</label>
          {/* step="0.5" permite decimales (p. ej. 22.5 kg) */}
          <input
            id={`${idPrefix}-weight_kg`}
            name="weight_kg"
            type="number"
            min="0"
            step="0.5"
            value={form.weight_kg}
            onChange={handleChange}
          />
          {fieldErrors.weight_kg && <p className="field-error">{fieldErrors.weight_kg}</p>}
        </div>
      </div>

      <div className="field">
        <label htmlFor={`${idPrefix}-notes`}>Notes (optional)</label>
        <input id={`${idPrefix}-notes`} name="notes" type="text" value={form.notes} onChange={handleChange} />
        {fieldErrors.notes && <p className="field-error">{fieldErrors.notes}</p>}
      </div>

      <div className="form-actions">
        <button type="submit" className="button" disabled={submitting}>
          {submitting ? 'Saving...' : submitLabel}
        </button>
        {onCancel && (
          <button type="button" className="button button-secondary" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
};

export default ExerciseForm;
