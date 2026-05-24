# Free Public Deployment

This prototype is static, so it can be hosted on Cloudflare Pages, GitHub Pages, Netlify, or any static web host.

## Cloudflare Pages

1. Push this repo to GitHub.
2. In Cloudflare, open **Workers & Pages**.
3. Choose **Create application**, then **Pages**, then **Connect to Git**.
4. Select the `steal-a-student` repository.
5. Use these settings:
   - Build command: leave blank for the static version, or use `npm run build` after installing Vite dependencies.
   - Build output directory: `/` for the static version, or `dist` after using Vite.
6. Deploy.

Cloudflare will give you a free public URL similar to `your-project.pages.dev`.

## GitHub Pages

1. Push this repo to GitHub.
2. Open the repo settings.
3. Go to **Pages**.
4. Set source to the main branch and root folder.
5. Save and wait for the published URL.

## Netlify

1. Push this repo to GitHub.
2. In Netlify, create a new site from Git.
3. Select the repo.
4. For the static version, leave build command blank and publish the root folder.
5. Deploy.

