import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App';
import InstallApp from './components/InstallApp';
import './index.css';
import './game/game.css';
import './game/packs.css';
createRoot(document.getElementById('root')).render(<StrictMode><App/><InstallApp/></StrictMode>);

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
 window.addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
}
