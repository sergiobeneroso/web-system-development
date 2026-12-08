// AuthContext.js: el contexto de la sesión y el hook para usarlo.
// Un contexto permite que cualquier componente lea "quién está logueado" sin pasarlo
// por props de padre a hijo en todos los niveles (prop drilling).
// (El componente AuthProvider va en su propio fichero, AuthProvider.jsx, porque la recarga
// en caliente de Vite solo funciona bien si un fichero .jsx exporta únicamente componentes.)
import { createContext, useContext } from 'react';

// El "canal" compartido. Su valor lo pone AuthProvider.
export const AuthContext = createContext(null);

// Hook propio: en cualquier componente basta con "const { user, logout } = useAuth();"
export const useAuth = () => useContext(AuthContext);
