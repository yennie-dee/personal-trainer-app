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

## GitHub backup

Use the private yennie-dee/personal-trainer-app origin. Review and commit source changes before deploying. Both commands build, push the current branch and confirm the tested commit on GitHub. Production requires main. Preview uses the Cloudflare preview branch named preview. Keep credentials out of Git.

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

