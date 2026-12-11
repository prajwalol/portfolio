import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';
import { advance, STOPS, LENGTH } from './components/driveScene';

test('offers a classic portfolio without requiring gameplay', () => {
  const mock=jest.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(null);
  const scroll=jest.spyOn(window,'scrollTo').mockImplementation(()=>{});
  render(<App />);
  expect(screen.getByRole('heading',{name:/the road less traveled/i})).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button',{name:/classic portfolio/i}));
  expect(screen.getByRole('heading',{level:1,name:/hello! i’m prajwal/i})).toBeInTheDocument();
  expect(screen.getByRole('link',{name:'Projects'})).toHaveAttribute('href','#projects');
  expect(screen.getByRole('link',{name:'Résumé'})).toHaveAttribute('href',expect.stringMatching(/\/Resume\.pdf$/));
  mock.mockRestore();scroll.mockRestore();
});
test('driving state accelerates and stays inside the route',()=>{
  const state={distance:0,speed:0,lane:0,steer:0};
  expect(advance(state,new Set(['up']),.05).distance).toBeGreaterThan(0);
  expect(advance({...state,distance:LENGTH,speed:330},new Set(['up']),.05).distance).toBe(LENGTH);
  expect(advance({...state,lane:.86},new Set(['right']),.05).lane).toBe(.86);
  expect(STOPS).toHaveLength(6);
});

test('all six service windows open inside the driving portfolio',()=>{
  const mock=jest.spyOn(HTMLCanvasElement.prototype,'getContext').mockReturnValue(null);
  const scroll=jest.spyOn(window,'scrollTo').mockImplementation(()=>{});
  render(<App/>);
  STOPS.forEach(stop=>{
    fireEvent.click(screen.getByRole('button',{name:'Jump to '+stop.name}));
    expect(screen.getByRole('region',{name:stop.name})).toBeInTheDocument();
    expect(screen.getByRole('button',{name:/continue driving/i})).toBeInTheDocument();
    expect(screen.getByRole('button',{name:/classic portfolio/i})).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button',{name:/close drive-through window/i}));
  });
  mock.mockRestore();scroll.mockRestore();
});
