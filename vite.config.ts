import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, (process as any).cwd(), '');
  return {
    plugins: [react()],
    define: {
      // This is crucial: it injects the process.env.API_KEY into the client-side code
      'process.env.API_KEY': JSON.stringify(env.API_KEY),
    },
  };
});