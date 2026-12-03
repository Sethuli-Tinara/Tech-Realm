import {afterEach,vi} from 'vitest';
import {cleanup} from '@testing-library/react';
Object.defineProperty(window,'matchMedia',{writable:true,value:vi.fn(query=>({matches:false,media:query,addEventListener:vi.fn(),removeEventListener:vi.fn(),addListener:vi.fn(),removeListener:vi.fn()}))});
globalThis.matchMedia=window.matchMedia;
globalThis.IntersectionObserver=class{observe(){}unobserve(){}disconnect(){}};
window.scrollTo=vi.fn();
afterEach(()=>{cleanup();vi.useRealTimers();localStorage.clear();document.documentElement.dataset.theme='light';});
