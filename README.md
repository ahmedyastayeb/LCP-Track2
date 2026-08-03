# LCP Track concept

A presentation prototype showing how rule-led market monitoring, approved
scheme data and AI-assisted drafting could support timely client communications.
Each scheme's Client Care Leader reviews the evidence and draft, approves it,
sends it through Outlook and manages any client follow-up.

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

## Security and scope

This repository is a static presentation prototype containing fictional data.
It includes defensive response headers and stores demo decisions only in the
current browser. It does not include production authentication, authorisation,
an LCP data connection or real email delivery. Those controls must be designed
and tested before the concept is connected to live client or scheme data.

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
