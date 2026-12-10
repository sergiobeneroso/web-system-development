import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite con el plugin de React (traduce el JSX)
export default defineConfig({
  plugins: [react()],
});
