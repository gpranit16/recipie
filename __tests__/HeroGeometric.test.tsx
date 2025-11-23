import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import '@testing-library/jest-dom';
import { HeroGeometric } from '../app/components/ui/shape-landing-hero';

describe('HeroGeometric component', () => {
  it('renders badge, titles and description', () => {
    render(
      <HeroGeometric
        badge="RecipeShare"
        title1="Elevate Your"
        title2="Cuisine"
        description="Discover inspiring recipes."
      />
    );
    expect(screen.getByText('RecipeShare')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Elevate Your/i })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Cuisine/i })).toBeInTheDocument();
    expect(screen.getByText(/Discover inspiring recipes/i)).toBeInTheDocument();
  });
});
