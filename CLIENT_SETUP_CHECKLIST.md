# MuSoci — Foundation Client Setup & Google Drive Handoff Checklist

This repository is now a **Foundation Framework v2.2 Thin Overlay Child Site** (`earlalex/foundation`), left in a **Clean-Slate Client-Ready State (`isInstalled: false`)** so you can fill in MuSoci LLC's client details and launch without touching Foundation Core.

---

## 1. Fill In Client Details (`site/client-config.js`)

Open [`site/client-config.js`](./site/client-config.js) and replace every `TODO(client)` field:
- `identity.productionDomain` — e.g. `https://musoci.tv`
- `identity.adminEmails` & `identity.supportEmail` — MuSoci owner + agency admin emails
- `identity.phone`, `address`, `city`, `state`, `zip` — MuSoci LLC business profile
- `links.rokuChannelUrl`, `fireTvAppUrl`, and verify `youtube` / `instagram` / `tiktok` URLs
- `stripeCatalogIds` — paste public Stripe Test & Live Product/Price IDs (or Payment Links) for all 7 plans once client Stripe is connected *(never paste Stripe secret keys in code)*

---

## 2. Upload Staged Media to MuSoci's Google Workspace Account

All **46 optimized media files (`21.43 MB`, down from `186.34 MB`)** are pre-organized in Foundation's canonical `01_`–`07_` Shared Drive structure locally at:

```text
C:\Users\Earl\Documents\MuSoci_Google_Drive_Upload\
```

1. Create a Google Workspace Shared Drive in MuSoci's Google account (e.g. **`MuSoci Master Storage`**).
2. Add the Firebase/GCP Service Account email strictly as **Content Manager**.
3. Drag and drop `01_Branding_&_Site_Assets` through `07_Corporate_Binder` into the Shared Drive root.
4. Bind the Shared Drive ID to `GOOGLE_SHARED_DRIVE_ID` and `GOOGLE_DRIVE_ROOT_FOLDER_ID` as Cloudflare Pages Encrypted Secrets.
5. *(Optional R2 CDN)* Create Cloudflare R2 bucket `musoci-media` and add `"r2_buckets": [{ "binding": "MEDIA_BUCKET", "bucket_name": "musoci-media" }]` to `wrangler.json` (never add `"vars"` to `wrangler.json`).

---

## 3. Deploy to Cloudflare Pages & Run the 5-Step Setup Wizard

1. Connect `earlalex/musoci` in **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Set **Build command:** `npm run build` and **Build output directory:** `dist`.
3. Add **Encrypted Secret** `FOUNDATION_GITHUB_TOKEN` (fine-grained read-only Contents PAT for private `earlalex/foundation`).
4. Deploy and open the live site — because `isInstalled` is `false`, Foundation launches the **5-Step Zero-Secret Master Setup Wizard** to connect MuSoci's Firebase, Google Workspace Drive/R2, Stripe, Resend, and Gemini secrets.
