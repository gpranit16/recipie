import { render, screen } from '@testing-library/react';
import Navigation from '../app/components/Navigation';
import React from 'react';
import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('../app/contexts/AuthContext', () => {
  return {
    useAuth: () => ({
      user: null,
      profile: null,
      loading: false,
      signOut: vi.fn()
    })
  };
});

describe('Navigation - unauthenticated', () => {
  it('shows Sign In and Sign Up', () => {
    render(<Navigation />);
    expect(screen.getByText(/Sign In/i)).toBeInTheDocument();
    expect(screen.getByText(/Sign Up/i)).toBeInTheDocument();
  });

  it('does not show Categories link', () => {
    render(<Navigation />);
    const categoriesLink = screen.queryByText(/Categories/i);
    expect(categoriesLink).toBeNull();
  });
});

describe('Navigation - authenticated', () => {
  beforeEach(() => {
    vi.resetModules();
    vi.doMock('../app/contexts/AuthContext', () => {
      return {
        useAuth: () => ({
          user: { id: '123', email: 'test@example.com' },
          profile: { user_name: 'tester' },
          loading: false,
          signOut: vi.fn()
        })
      };
    });
  });

  it('shows Dashboard and Saved when authenticated', async () => {
    const Nav = (await import('../app/components/Navigation')).default;
    render(<Nav />);
    expect(screen.getByText(/Dashboard/i)).toBeInTheDocument();
    expect(screen.getByText(/Saved/i)).toBeInTheDocument();
  });
});
