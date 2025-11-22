import '@testing-library/jest-dom';
import { vi } from 'vitest';

// Mock next/navigation hooks if needed
vi.mock('next/navigation', () => {
  return {
    useRouter: () => ({
      push: vi.fn(),
      replace: vi.fn(),
      refresh: vi.fn(),
    }),
  };
});

// Mock AuthContext for isolated component tests; individual tests can override
vi.mock('./app/contexts/AuthContext', () => {
  return {
    useAuth: () => ({
      user: null,
      profile: null,
      loading: false,
      signOut: vi.fn(),
    }),
    AuthProvider: ({ children }: { children: React.ReactNode }) => children,
  };
});
