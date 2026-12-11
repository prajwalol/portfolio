import { render, screen } from '@testing-library/react';
import App from './App';

test('renders the portfolio heading and navigation', () => {
  render(<App />);
  expect(screen.getByRole('heading', { level: 1, name: /hello! i’m prajwal/i })).toBeInTheDocument();
  const nav = screen.getByRole('navigation', { name: /main navigation/i });
  expect(nav).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Projects' })).toHaveAttribute('href', '#projects');
  expect(screen.getByRole('link', { name: 'Résumé' })).toHaveAttribute('href', expect.stringMatching(/\/Resume\.pdf$/));
  expect(screen.getByRole('heading', { name: /contact me/i })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: /live demo/i })).not.toBeInTheDocument();
});
