# Deviser Smart Product Configurator Pro – website and admin panel

The website (React) and the admin panel (Node.js) run from one server. Everything shown on the site can be edited in the admin panel: text, navigation, stats, the hero configurator, products and their configurators, pricing plans, the comparison table, feature tabs, FAQs and product photos. Enquiries from the site are saved and listed in the admin panel.

## Requirements
- Node.js 18 or newer (download from https://nodejs.org)

## First-time setup
```
npm install
npm run build
```

## Start the server
Set an admin password first (use your own):

Windows PowerShell:
```
$env:ADMIN_PASSWORD="choose-a-strong-password"
npm start
```

macOS / Linux:
```
ADMIN_PASSWORD="choose-a-strong-password" npm start
```

- Website: http://localhost:4000
- Admin panel: http://localhost:4000/admin

If no `ADMIN_PASSWORD` is set, the password is `admin123`. Change it straight away in **Settings**.

## Working on the site while developing
Run two terminals:
1. `npm start` (server on port 4000)
2. `npm run dev` (website on http://localhost:5173, which forwards content requests to the server)

## Using the admin panel
- Sign in, then choose a section from the left menu.
- Edit the fields, then click **Save**. The live site updates when you refresh it.
- **Add item** adds a new row. **↑ ↓** change the order. **Remove** deletes a row.
- Photo fields show a thumbnail and an **Upload** button. Use JPG, PNG, WEBP, GIF or SVG.
- Fields marked "advanced, JSON" hold settings such as configurator groups and comparison rows. Keep the JSON valid. The field shows a message if it isn't.
- **Enquiries** lists every enquiry and quote request from the site, with an option to delete.

### Things to know when editing products
- The watch configurator's live preview uses the first three groups in this order: case, strap, dial. Keep that order, or the preview will show the wrong parts.
- The drawings and photos use the product's `slug`, so don't change it after a product is live.

## Where the data is kept
- `server/data/content.json`: all site content. Back this file up before major changes.
- `server/data/admin.json`: the admin password (stored as a hash).
- `server/uploads/`: uploaded photos.

These folders are excluded from Git by `.gitignore`. Do not commit them to GitHub, because they contain your admin password hash and enquiry data.

## Limitations
- One admin account, and the sign-in does not survive a server restart. Sign in again after a restart.
- Content is stored in a JSON file. This suits a small catalogue, but a larger shop should move to a database.
- Uploaded photos are not resized. Resize them before uploading.
- Enquiries are saved in the admin panel only. To receive them by email, add an email service to the server.

## Project structure
- `src/`: the React website. `defaults.js` holds the starting content.
- `admin/index.html`: the admin panel.
- `server/server.js`: the server, API and admin sign-in.
- `public/products/`: optional product photos, used as a fallback before you upload through the admin panel.
