import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Hapus <StrictMode> untuk mencegah double-render di fase development
createRoot(document.getElementById('root')!).render(
  <App />
)