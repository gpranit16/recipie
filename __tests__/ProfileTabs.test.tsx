import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import '@testing-library/jest-dom';
import ProfilePage from '../app/profile/page';

// Mock AuthContext provider for isolated tab UI test (Vitest style)
vi.mock('../app/contexts/AuthContext', () => ({
  useAuth: () => ({
    user: { id: 'test-user', email: 'user@example.com' },
    profile: { user_name: 'tester', full_name: 'Test User' },
    loading: false,
    refreshProfile: vi.fn(),
    signOut: vi.fn()
  })
}));

vi.mock('../app/components/ProtectedRoute', () => ({ default: ({ children }: any) => <>{children}</> }));
vi.mock('../app/components/ui/input', () => ({ Input: (props: any) => <input {...props} /> }));
vi.mock('../app/components/ui/button', () => ({ Button: (props: any) => <button {...props} /> }));
vi.mock('../app/components/ui/card', () => ({
  Card: (props: any) => <div data-testid="card" {...props} />,
  CardHeader: (props: any) => <div {...props} />,
  CardTitle: (props: any) => <h2 {...props} />,
  CardContent: (props: any) => <div {...props} />,
  CardFooter: (props: any) => <div {...props} />,
}));

vi.mock('../app/lib/supabase/client', () => ({ supabase: { from: () => ({ select: () => ({ count: 0 }) }) } }));

describe('Profile tabs UI', () => {
  it('switches between tabs', () => {
    render(<ProfilePage />);
    expect(screen.getByText(/Account Details/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Favorites' }));
    expect(screen.getByText(/Favorites/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'My Recipes' }));
    expect(screen.getByText(/My Recipes/i)).toBeInTheDocument();
  });
});
