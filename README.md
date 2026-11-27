# Still Moving — landing page

Static page (`index.html`, `styles.css`, `main.js`, `assets/`) plus one Vercel function (`api/subscribe.js`) that adds signups to a Kit form.

## Deploy on Vercel

1. Push this folder to a GitHub repo and import it in Vercel (Framework preset: **Other**, no build command).
2. In Vercel → Project → Settings → Environment Variables, add:
   - `KIT_API_KEY`: Kit → Settings → Developer → create a **v4** API key
   - `KIT_FORM_ID`: the number in your Kit form's URL (e.g. `app.kit.com/forms/1234567/edit` → `1234567`)
3. Redeploy so the variables take effect.

In Kit, keep **double opt-in** (the confirmation email) turned on for the form. The success message on the page tells people to check their inbox.

## Local preview

`node scripts/dev-server.mjs` serves the site at http://localhost:4173. It **fakes** `/api/subscribe`, so no one gets added to Kit.

## Adding the author photo

Put the photo at `assets/author.jpg`. In `index.html`, find the `.author__photo` div, remove `hidden`, and put `<img src="/assets/author.jpg" alt="Jonathan Dioli">` inside it.
