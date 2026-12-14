import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';
import { STOPS } from './components/driveScene';
import { tickRide } from './components/DrivingPortfolio';

let mock,scroll;
beforeEach(()=>{mock=jest.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(null);scroll=jest.spyOn(window,'scrollTo').mockImplementation(()=>{});});
afterEach(()=>{mock.mockRestore();scroll.mockRestore();});
test('classic portfolio is available without gameplay',()=>{
 render(<App/>);expect(screen.getByRole('heading',{level:1,name:/prajwal.exe/i})).toBeInTheDocument();
 fireEvent.click(screen.getByRole('button',{name:/classic portfolio/i}));
 expect(screen.getByRole('heading',{level:1,name:/hello! i’m prajwal/i})).toBeInTheDocument();
 expect(screen.getByRole('link',{name:'Résumé'})).toHaveAttribute('href',expect.stringMatching(/\/Resume\.pdf$/));
});
test('all six districts stay within the tour',()=>{
 render(<App/>);
 STOPS.forEach(stop=>{fireEvent.click(screen.getByRole('button',{name:'Jump to '+stop.name}));expect(screen.getByRole('region',{name:stop.name+'.'})).toBeInTheDocument();expect(screen.getByRole('button',{name:/classic portfolio/i})).toBeInTheDocument();});
});
test('autoplay visits each district and stops at the finale',()=>{
 let s={distance:0,speed:0,lane:0,steer:0,index:0,phase:'travel',elapsed:0,paused:false};
 const visited=new Set();
 for(let i=0;i<10000&&s.phase!=='end';i++){s=tickRide(s,.08);if(s.phase==='stop'||s.phase==='end')visited.add(s.index);}
 expect(s.phase).toBe('end');expect(visited.size).toBe(6);
 expect(tickRide({...s,phase:'travel',paused:true},1).distance).toBe(s.distance);
});
