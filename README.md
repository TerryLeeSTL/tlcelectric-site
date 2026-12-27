# TLC Electric website

Static marketing site for TLC Electric LLC, a licensed electrical contractor based in Ballwin, Missouri. The pages are plain HTML and CSS, with one small JavaScript file for the menu and the estimate form. There is no build step.

Open `index.html` in a browser, or preview it with a local server so links resolve the same way they will online:

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080

Internal links and assets use relative paths (`services.html`, `css/styles.css`, `assets/logo-white-gold.svg`). Those paths work at the root of `https://tlcelectric.co/` and still work at `https://terryleestl.github.io/tlcelectric-site/`. Do not change them to root-absolute paths such as `/css/styles.css`. Those break on the project site, where the site lives under `/tlcelectric-site/`.

## Brand

Customer-facing copy uses the DBA **TLC Electric**. The legal name TLC Electric LLC stays in the copyright line, in structured data as `legalName`, and on the About page legal-name row.

The header and footer use `assets/logo-white-gold.svg` (white and `#F4B82A`) because those surfaces are charcoal. `assets/logo-color.svg` and `assets/logo-color.png` are the black-and-gold logo for light backgrounds, print, and the logo URL in structured data. The favicon is the gold lightning bolt from that mark.

Palette: ink `#111111`, charcoal `#1A1A1A` and `#222222`, gold `#F4B82A` with `#111111` text on gold buttons, hover `#D99B16`, and `#8A5E0A` where gold is text on white (small text needs that darker gold to stay WCAG AA). Neutrals are `#FFFFFF` and `#F7F7F5`.

## Pages

| File | What it is |
| --- | --- |
| `index.html` | Home. Hero, free-estimate and click-to-call buttons, license strip, service grid, short company note, service-area summary. |
| `services.html` | The eight services, each with a short description. |
| `about.html` | TLC Electric, founder Terry Lee Coffman, and the license, bond, insurance, and workmanship facts. |
| `service-area.html` | Ballwin base, St. Louis County, the City of St. Louis, and the greater metro. No street address. |
| `estimate.html` | Estimate request form. |
| `404.html` | Missing-page message. Marked `noindex`. |
| `css/styles.css` | All visual styling. |
| `js/main.js` | Mobile menu, photo previews, and client-side photo compression for the estimate form. |
| `sitemap.xml`, `robots.txt` | Crawling. |
| `site.webmanifest`, `assets/` | Name, icons, the official logo files, and the social sharing image. |

The header, footer, license lines, and mobile call bar are copied on every page. A phone, email, or license change has to be made in each HTML file. Canonical URLs, Open Graph URLs, JSON-LD, `sitemap.xml`, and `robots.txt` use `https://tlcelectric.co`.

## Facts to keep exact

Use only the facts already on the site. Do not add reviews, star ratings, testimonials, years in business, prices, project photos, or certifications that are not already stated.

- TLC Electric LLC, doing business as TLC Electric
- Founded by Master Electrician Terry Lee Coffman, IBEW Local 1 member, union-trained electrician
- Customer-facing service, request, scheduling, and follow-up copy uses TLC Electric, our team, we, and us. Keep founder mentions on About and short company notes. Do not imply that only Terry goes out to clients.
- Based in Ballwin, Missouri. Do not publish a street address.
- Service area: St. Louis County, the City of St. Louis, and the greater St. Louis metro
- Phone `314-486-2844` (`tel:+13144862844`), email `terry@tlcelectric.co`
- Missouri Statewide Electrical Contractor License No. 2025016826
- St. Louis County Electrical Contractor License ES4541
- Bonded in St. Louis County and the City of St. Louis
- Insured with $1M general liability
- All electrical work TLC Electric provides is backed by a 1-year workmanship guarantee
- Fixtures and devices are covered under their own respective manufacturer warranties

Services listed on the site: residential and small commercial electrical service; panel upgrades and service changes; lighting (interior, exterior, LED retrofits); troubleshooting and repairs; small commercial tenant build-outs; maintenance and on-call service contracts for businesses; EV charger installation (Tesla Wall Connector and Level 2); low-voltage and data cabling.

The service dropdown on `estimate.html` and the `hasOfferCatalog` list in the JSON-LD block should stay in step with `services.html`.

## Estimate form

The form in `estimate.html` POSTs to [FormSubmit](https://formsubmit.co) at `https://formsubmit.co/terry@tlcelectric.co`. GitHub Pages has no backend. FormSubmit emails the request to `terry@tlcelectric.co`. This website does not store it.

The form uses `method="post"` and `enctype="multipart/form-data"` so optional photos can travel with the request. FormSubmit’s AJAX endpoint is documented with JSON bodies, which cannot carry file bytes, so this site uses a normal HTML POST. After a successful send, FormSubmit redirects to `https://tlcelectric.co/estimate.html?sent=1`, and the page shows a confirmation banner.

Hidden FormSubmit fields:

| Name | Field |
| --- | --- |
| `_subject` | Email subject: `New TLC Electric Estimate Request` |
| `_template` | `table` |
| `_honey` | Honeypot. Leave it in the page. |
| `_next` | `https://tlcelectric.co/estimate.html?sent=1` |
| `_url` | `https://tlcelectric.co/estimate.html` |

Visitor fields: `name`, `phone`, `email`, `address`, `service`, `description`, `contact_method`. The `email` field is also FormSubmit’s reply-to address.

Photos are optional, up to 5 images. The picker uses `accept="image/*"` and `multiple`. `js/main.js` shows a thumbnail, file name, and size for each photo, with a Remove button. It resizes each image to about 1600px on the longest side and re-encodes it as JPEG at quality 0.82, then writes the smaller files back onto the file input with `DataTransfer`. If the browser cannot decode a file, such as some HEIC photos, the original file is kept. The form will not submit if the photos still add up to more than 9.5 MB.

FormSubmit’s documentation allows several file input fields, with a 10 MB combined limit, and does not document a single `multiple` input. On submit, JavaScript therefore puts each photo on its own named field: `attachment`, `attachment_2`, `attachment_3`, `attachment_4`, and `attachment_5`. Without JavaScript, the original `attachment` field still posts.

The first submission to a new FormSubmit address sends a one-time activation email to `terry@tlcelectric.co`. Open that message and confirm the form. Until that confirmation, later requests are not delivered as normal estimate emails, and uploaded files from the unconfirmed period are not kept. After activation, send one more test request with a photo and confirm it arrives.

If JavaScript is off, the HTML form still submits. The page also lists the phone number and email address.

## Publish on GitHub Pages

`.github/workflows/pages.yml` runs on every push to `main`. It checks out the repo, runs `actions/configure-pages` with `enablement: true`, uploads the site with `actions/upload-pages-artifact`, and publishes it with `actions/deploy-pages`.

The public site is `https://tlcelectric.co`. The project address `https://terryleestl.github.io/tlcelectric-site/` still serves the same files.

A `CNAME` file at the repository root contains `tlcelectric.co`. GitHub Actions deploys ignore that file. Set the custom domain under **Settings > Pages > Custom domain**: enter `tlcelectric.co` and save. Turn on **Enforce HTTPS** after GitHub issues the certificate.

`enablement: true` asks GitHub to turn Pages on. GitHub’s built-in workflow token is not allowed to do that. If the “Configure GitHub Pages” step fails on a new repository, turn Pages on once by hand:

1. Open the repository on GitHub.
2. Go to **Settings > Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. Open the **Actions** tab, open the failed **Deploy to GitHub Pages** run, and click **Re-run**.

After Pages is set to GitHub Actions, later pushes to `main` publish on their own. You can also run the workflow with **Run workflow** on the Actions tab.

## Custom domain

The custom domain is `tlcelectric.co`. It is set under **Settings > Pages > Custom domain**. GitHub Actions deploys ignore the `CNAME` file, so that setting is what attaches the domain. The file is still in the repo, and its only line is `tlcelectric.co`.

DNS for the apex domain points at GitHub Pages. Remove any other `A`, `AAAA`, or `CNAME` records on `@` that would conflict, including a default parking record some registrars add.

- `A` records on `@`:
  - `185.199.108.153`
  - `185.199.109.153`
  - `185.199.110.153`
  - `185.199.111.153`
- `AAAA` records on `@`:
  - `2606:50c0:8000::153`
  - `2606:50c0:8001::153`
  - `2606:50c0:8002::153`
  - `2606:50c0:8003::153`
- Optional `www`: a `CNAME` from `www` to `terryleestl.github.io`.

Confirm those addresses still match GitHub’s current documentation: [Managing a custom domain for your GitHub Pages site](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site). DNS can take a while to update. GitHub also recommends verifying the domain so someone else cannot claim it.
