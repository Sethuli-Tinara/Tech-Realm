import {describe,it,expect,vi} from 'vitest';
import {render,screen,fireEvent,act} from '@testing-library/react';
import Hero, { PathExplorer } from '../src/components/Hero.jsx';
import LearningExperience from '../src/components/LearningExperience.jsx';
import Features from '../src/components/Features.jsx';
import ThemeToggle from '../src/components/ThemeToggle.jsx';
import Header from '../src/components/Header.jsx';
import {emailDraft} from '../src/data/content.js';

describe('React interactions',()=>{
 it('updates the career preview and retains the gateway controls',()=>{render(<><Hero view={0} sceneReady={false} onViewChange={()=>{}}/><PathExplorer/></>);const cyber=screen.getByRole('button',{name:"Cyber Security"});fireEvent.click(cyber);expect(cyber.getAttribute('aria-pressed')).toBe('true');expect(document.querySelector('#interest-title').textContent).toBe('Cyber security');expect(screen.getByRole('button',{name:'Overview'}).disabled).toBe(true);});
 it('selects PDL and links to its working preview',()=>{render(<LearningExperience/>);fireEvent.click(screen.getByRole('button',{name:/LEARN THROUGH CHALLENGES/}));expect(screen.getByRole('link',{name:'Try the PDL preview'}).getAttribute('href')).toBe('#logic-lab');expect(screen.getByText('Think it through. Try it out.')).toBeTruthy();});
 it('changes sample career and conversation without reloading',()=>{render(<Features/>);fireEvent.click(screen.getByRole('button',{name:'Data',exact:true}));expect(screen.getByRole('heading',{name:'Data analyst'})).toBeTruthy();fireEvent.click(screen.getByRole('button',{name:'I have a career in mind'}));expect(screen.getByText('I’m curious about becoming a frontend developer.')).toBeTruthy();});
 it('runs the logic preview and clears timers on unmount',()=>{vi.useFakeTimers();const view=render(<Features/>);fireEvent.click(screen.getByRole('button',{name:'Test this logic'}));expect(screen.getByRole('button',{name:'Testing the sample…'}).disabled).toBe(true);act(()=>vi.advanceTimersByTime(1400));expect(screen.getByRole('status').textContent).toBe('Compare 5. Largest number: 8.');fireEvent.click(screen.getByRole('button',{name:'Test again'}));view.unmount();expect(vi.getTimerCount()).toBe(0);});
 it('switches themes and saves preference',()=>{render(<ThemeToggle/>);fireEvent.click(screen.getByRole('button',{name:'Switch to dark theme'}));expect(document.documentElement.dataset.theme).toBe('dark');expect(localStorage.getItem('techrealm-theme')).toBe('dark');fireEvent.click(screen.getByRole('button',{name:'Switch to light theme'}));expect(document.documentElement.dataset.theme).toBe('light');});
 it('closes mobile navigation with Escape',()=>{render(<Header/>);const menu=screen.getByRole('button',{name:'Menu'});fireEvent.click(menu);expect(menu.getAttribute('aria-expanded')).toBe('true');fireEvent.keyDown(document,{key:'Escape'});expect(menu.getAttribute('aria-expanded')).toBe('false');expect(document.activeElement).toBe(menu);});
 it('encodes email drafts correctly',()=>{const url=emailDraft('Hello & welcome','First line\nSecond line');expect(url).toBe('mailto:inquiries@techrealm.lk?subject=Hello%20%26%20welcome&body=First%20line%0ASecond%20line');});
});
