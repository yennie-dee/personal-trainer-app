# Deployment to Cloudflare Pages

This app is configured to deploy to **Cloudflare Pages** using Wrangler.

## Prerequisites
- Cloudflare account (free tier works great!)
- Wrangler CLI (already included as dev dependency)

## First Time Setup

1. **Login to Cloudflare:**
   ```bash
   npx wrangler login
   ```
   This will open your browser to authenticate with Cloudflare.

2. **Deploy to Cloudflare Pages:**
   ```bash
   npm run deploy:cloudflare
   ```

3. **Your app will be live at:**
   - `https://personal-trainer-app.pages.dev` (or your custom domain)

## Automatic Deployment via GitHub

For automatic deployments on every push:

1. **Push your code to GitHub:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
   git push -u origin main
   ```

2. **Connect to Cloudflare Pages:**
   - Go to [Cloudflare Dashboard](https://dash.cloudflare.com)
   - Navigate to **Pages** → **Create a project**
   - Click **Connect to Git**
   - Select your GitHub repository
   - Configure build settings:
     - **Build command:** `npm run build`
     - **Build output directory:** `dist`
     - **Root directory:** `/` (leave as default)
   - Click **Save and Deploy**

3. **Future deployments:**
   - Every push to `main` will automatically trigger a new deployment
   - Preview deployments are created for pull requests

## Manual Deployment

For one-off deployments:

```bash
npm run deploy:cloudflare
```

## Preview Deployments

To create a preview deployment:

```bash
npm run deploy:cloudflare:preview
```

## Custom Domain

To add a custom domain:
1. Go to your project in Cloudflare Pages
2. Click **Custom domains**
3. Add your domain
4. Follow the DNS configuration instructions

## Notes

- Cloudflare Pages provides fast global CDN
- Automatic HTTPS
- Free tier includes unlimited requests
- Preview deployments for every PR
- Root path (`/`) - no subdirectory needed

