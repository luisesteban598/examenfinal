
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
plugins: [react()],
base: '/fruti-valle/', // nombre del repositorio entre barras
});