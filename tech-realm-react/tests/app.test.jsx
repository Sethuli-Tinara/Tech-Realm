import {StrictMode} from 'react';
import {it,expect,vi} from 'vitest';
import {render,screen} from '@testing-library/react';
vi.mock('../src/hooks/useExperienceMotion.js',()=>({useExperienceMotion:()=>({changeView:()=>{},navigate:()=>false})}));
import App from '../src/App.jsx';
it('renders the complete page with assets, team and unique anchors in Strict Mode',()=>{const {container}=render(<StrictMode><App/></StrictMode>);expect(screen.getByRole('heading',{level:1}).textContent).toBe('Find your path in tech. Build the skills to follow it.');['Vinuda Sasmitha','Hirun Uyanage','Sanuka Ramasinghe','Sanuth Opatha','Sethuli Tinara'].forEach(name=>expect(screen.getByRole('heading',{name})).toBeTruthy());expect(container.querySelectorAll('#partners img').length).toBe(5);const ids=[...container.querySelectorAll('[id]')].map(el=>el.id);expect(new Set(ids).size).toBe(ids.length);container.querySelectorAll('a[href^="#"]').forEach(link=>expect(ids).toContain(link.getAttribute('href').slice(1)));expect(container.querySelector('a[href="https://github.com/VinudaSasmitha"]')).toBeTruthy();});
