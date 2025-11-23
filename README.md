This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Features

- Next.js App Router + TypeScript
- Supabase authentication & Postgres backend
- Tailwind CSS design system (glassmorphism + warm gradients)
- Framer Motion animations
- Reusable UI primitives in `app/components/ui` (button, card, input, textarea, badge, skeleton, etc.)
- Animated geometric hero component (`shape-landing-hero.tsx`)

## UI Components Path

All reusable UI and animated showcase components live under `app/components/ui`. This mirrors the shadcn/ui style of isolating presentational concerns. If you add new design-focused elements (e.g. a pricing section, hero, carousel) place them here for consistency alongside the `cn` utility in `utils.ts`.

If your project did not already have this folder, creating `app/components/ui` avoids scattering styles across pages and eases tree-shaking & code ownership. It provides a single place for design tokens & variants.

## HeroGeometric Component

File: `app/components/ui/shape-landing-hero.tsx`

Props:
- `badge?: string` – label chip text
- `title1?: string` – first headline line
- `title2?: string` – second headline line (gradient accent)
- `description?: string` – supporting paragraph

The demo wrapper (`demo-hero-geometric.tsx`) exports `DemoHeroGeometric` customized for RecipeShare copy.

Usage example:

```tsx
import { HeroGeometric } from '@/components/ui/shape-landing-hero';

export default function Landing() {
	return (
		<HeroGeometric
			badge="RecipeShare"
			title1="Elevate Your"
			title2="Culinary Vision"
			description="Discover, cook, and share inspiring recipes enriched by a vibrant community."
		/>
	);
}
```

Responsive behavior: Shapes reposition using percentage offsets; typography scales via Tailwind responsive classes. Motion staggers chip, headings, description. The component is purely presentational—no external state required.

Optional image enhancement: Wrap with a parent overlaying an Unsplash food background such as `https://images.unsplash.com/photo-1504674900247-0877df9cc836` (food spread) or `https://images.unsplash.com/photo-1512058564366-c9e3e0468e27` (ingredient flat lay), e.g.

```tsx
<div className="relative bg-cover bg-center" style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1400&q=80)' }}>
	<HeroGeometric />
</div>
```


## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
