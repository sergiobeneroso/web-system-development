// NotFoundPage.jsx: errorElement del router. Se muestra si la URL no existe (404)
// o si una página lanza un error inesperado al pintarse.
import { Link, isRouteErrorResponse, useRouteError } from 'react-router-dom';

const NotFoundPage = () => {
  // El error que ha capturado el router
  const error = useRouteError();
  const isNotFound = isRouteErrorResponse(error) && error.status === 404;

  return (
    <div className="error-page">
      <h1>{isNotFound ? '404' : 'Something went wrong'}</h1>
      <p>{isNotFound ? 'This page does not exist.' : 'An unexpected error occurred.'}</p>
      <Link to="/" className="button">
        Back to home
      </Link>
    </div>
  );
};

export default NotFoundPage;
