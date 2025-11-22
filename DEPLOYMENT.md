# RecipeShare - Vercel Deployment Guide

## Prerequisites
1. Supabase project with database migrations applied (see SUPABASE_SETUP.md)
2. GitHub account
3. Vercel account (sign up at https://vercel.com)

## Step 1: Prepare Environment Variables
You'll need these from your Supabase project:
- `NEXT_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anonymous/public key

**Find these values:**
1. Go to https://app.supabase.com
2. Select your project
3. Navigate to Settings > API
4. Copy the "Project URL" and "anon/public" key

## Step 2: Deploy to Vercel

### Option A: Deploy via Vercel Dashboard (Recommended)
1. Go to https://vercel.com/new
2. Import your GitHub repository: `gpranit16/recipie`
3. Vercel will auto-detect Next.js settings
4. **Before clicking Deploy**, add Environment Variables:
   - Click "Environment Variables"
   - Add `NEXT_PUBLIC_SUPABASE_URL` with your value
   - Add `NEXT_PUBLIC_SUPABASE_ANON_KEY` with your value
   - Make sure they're available for Production, Preview, and Development
5. Click **Deploy**
6. Wait 2-3 minutes for the build to complete

### Option B: Deploy via Vercel CLI
```bash
npm i -g vercel
vercel login
vercel --prod
```
When prompted, add the environment variables.

## Step 3: Verify Deployment
1. Once deployed, Vercel will provide a URL (e.g., `recipie-xyz.vercel.app`)
2. Visit the URL and test:
   - Sign up with a new account
   - Create a recipe
   - Search recipes
   - View recipe details
   - Add comments and favorites

## Step 4: Configure Custom Domain (Optional)
1. In Vercel dashboard, go to your project
2. Navigate to Settings > Domains
3. Add your custom domain
4. Follow DNS configuration instructions

## Troubleshooting

### Build fails with "Missing environment variables"
- Double-check you added both Supabase env vars in Vercel dashboard
- Ensure variables are set for "Production" environment
- Redeploy after adding variables

### Pages load but authentication doesn't work
- Verify Supabase URL and anon key are correct
- Check Supabase > Authentication > URL Configuration
- Add your Vercel domain to "Site URL" and "Redirect URLs"

### Database queries fail (blank pages/cards)
- Verify RLS policies are enabled (see SUPABASE_SETUP.md)
- Check Supabase database migrations are applied
- Review browser console and Vercel logs for errors

### 404 on dynamic routes (/recipes/[id])
- This is fixed in the current build; ensure latest code is pushed
- Check that your `next.config.ts` doesn't have conflicting rewrites

## Production Checklist
- [ ] Environment variables configured in Vercel
- [ ] Database migrations applied in Supabase
- [ ] RLS policies enabled
- [ ] Supabase URL configuration includes Vercel domain
- [ ] Test signup/login flow
- [ ] Test recipe CRUD operations
- [ ] Test search functionality
- [ ] Verify favorites and comments work

## Monitoring
- View build logs: Vercel Dashboard > Deployments > [Latest] > Build Logs
- View runtime logs: Vercel Dashboard > Deployments > [Latest] > Functions
- Supabase logs: Supabase Dashboard > Logs Explorer

## Support
For issues:
1. Check browser console (F12) for client errors
2. Check Vercel Function logs for server errors
3. Check Supabase logs for database errors
4. Verify all environment variables are set correctly
