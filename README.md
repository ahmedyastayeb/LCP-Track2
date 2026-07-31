# LCP Track concept

A presentation prototype showing how rule-led market monitoring, approved
scheme data, AI-assisted drafting and consultant approval could support timely
client communications.

All scheme names, people and figures in this demonstration are fictional or
illustrative. This is not an official LCP product.

## Deploy to Vercel

1. Create a new private GitHub repository.
2. Upload the contents of this folder to the repository root.
3. In Vercel, select **Add New → Project** and import the repository.
4. Leave the detected framework as **Next.js**.
5. Keep the standard settings:
   - Build command: `next build`
   - Output directory: Next.js default
   - Install command: `npm install`
6. Select **Deploy**.

No environment variables or database are required.

## Run locally

Use Node.js 20.9 or later:

```bash
npm install
npm run dev
```

Then open `http://localhost:3000`.

The approval, return and edited-draft demo states are stored in the browser's
local storage. Use **Reset demonstration** in the app to restore the initial
four-scheme state.
