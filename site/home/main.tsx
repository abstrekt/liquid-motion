// The sample app: a home in four rooms, under one sky. Everything works, nothing is sent or kept. To remove it, delete this
// folder, its line in ../vite.config.ts and the link to it in ../main.tsx.
import '../../dist/base.css';
import '../../dist/styles.css';
import './home.css';
import { createRoot } from 'react-dom/client';
import { Motion } from '../../src/react/index.ts';
import { Home } from './home.tsx';

createRoot(document.getElementById('root')!).render(<><Motion /><Home /></>);
