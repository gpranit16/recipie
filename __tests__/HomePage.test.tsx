import { render, screen } from '@testing-library/react';
import Home from '../app/page';
import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('../app/contexts/AuthContext', () => {
  return {
    useAuth: () => ({ user: null }),
  };
});

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe('Home page - guest', () => {
  it('shows Start Creating button when not logged in', () => {
    render(<Home />);
    expect(screen.getByText(/Start Creating/i)).toBeInTheDocument();
  });
});

describe('Home page - logged in', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.doMock('../app/contexts/AuthContext', () => {
      return {
        useAuth: () => ({ user: { id: '123' } }),
      };
    });
  });

  it('shows Go to Dashboard button when logged in', async () => {
    const H = (await import('../app/page')).default;
    render(<H />);
    expect(screen.getByText(/Go to Dashboard/i)).toBeInTheDocument();
  });
});
