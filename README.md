# DAWA DOST — Render-ready frontend

This is a frontend-only React + Vite project. The project files, including `package.json`, are at the repository root so Render can find them without a Root Directory setting.

## Deploy on Render

1. Extract this ZIP.
2. Upload **the contents inside the extracted folder** to the top level of a new GitHub repository. `package.json`, `index.html`, `src/`, and `vite.config.js` must be visible at the repository's first level.
3. In Render choose **New → Static Site** and connect that repository.
4. Set:
   - Root Directory: leave blank
   - Build Command: `npm install && npm run build`
   - Publish Directory: `dist`
5. Deploy.

A `render.yaml` Blueprint file is also included with the static-site configuration.

## Run locally

Requires Node.js 18+:

```bash
npm install
npm run dev
```

## Notes

- No backend, API key, or environment variables are required.
- Prescription OCR runs in the browser with Tesseract.js. OCR output must be checked against the original prescription by a doctor or pharmacist; it is not used to determine medicine names or doses.
- The assistant only explains a small set of common abbreviations and is not an AI medical advisor.
- Medicine data is stored in browser localStorage on that device only; there is no account, cloud sync, or backup.
- Browser notifications and speech features depend on browser support and permissions.
