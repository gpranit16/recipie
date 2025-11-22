import { render, screen } from '@testing-library/react';
import Footer from '../app/components/Footer';
import { describe, it, expect } from 'vitest';

describe('Footer', () => {
  it('renders attribution text', () => {
    render(<Footer />);
    expect(screen.getByText(/Built by Pranit Gupta/i)).toBeInTheDocument();
  });

  it('has dashboard link', () => {
    render(<Footer />);
    const dashboardLink = screen.getByRole('link', { name: /Dashboard/i });
    expect(dashboardLink).toHaveAttribute('href', '/dashboard');
  });
});
