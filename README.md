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
| `about.html` | TLC Electric, founder Terry Lee Coffman, and the license, bond, and insurance facts. |
| `service-area.html` | Ballwin base, St. Louis County, the City of St. Louis, and the greater metro. No street address. |
| `estimate.html` | Estimate request form. |
| `404.html` | Missing-page message. Marked `noindex`. |
| `css/styles.css` | All visual styling. |
| `js/main.js` | Mobile menu, and the mailto behavior for the estimate form. |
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

Services listed on the site: residential and small commercial electrical service; panel upgrades and service changes; lighting (interior, exterior, LED retrofits); troubleshooting and repairs; small commercial tenant build-outs; maintenance and on-call service contracts for businesses; EV charger installation (Tesla Wall Connector and Level 2); low-voltage and data cabling.

The service dropdown on `estimate.html` and the `hasOfferCatalog` list in the JSON-LD block should stay in step with `services.html`.

## Estimate form

The form in `estimate.html` posts nowhere on the server. GitHub Pages has no backend. `js/main.js` watches the form and, only when `action` starts with `mailto:`, opens the visitor’s email app with the fields filled in and addressed to `terry@tlcelectric.co`. The visitor still has to send that message. The site does not store the request.

To switch the form to [Formspree](https://formspree.io) later, change one attribute. In `estimate.html`, the form starts like this:

```html
<form id="estimate-form" class="form-card" action="mailto:terry@tlcelectric.co" method="post">
```

Replace the action with the Formspree endpoint, and leave everything else:

```html
<form id="estimate-form" class="form-card" action="https://formspree.io/f/yourFormId" method="post">
```

`js/main.js` lets any action that does not start with `mailto:` submit as a normal POST, which is what Formspree expects. Do not set `enctype="text/plain"`. Formspree needs the default URL encoding.

Field names that Formspree will receive:

| Name | Field |
| --- | --- |
| `name` | Name |
| `phone` | Phone |
| `email` | Email (Formspree uses this as the reply-to address) |
| `address` | Address or city |
| `service` | Service type |
| `description` | Description |
| `contact_method` | Preferred contact method, `Phone` or `Email` |
| `_subject` | Hidden. Email subject: `Website estimate request` |
| `_gotcha` | Hidden honeypot. Leave it in the page. |

Formspree’s default thank-you page is shown after a successful post. After `tlcelectric.co` is connected, you can add a hidden `_next` field if you want people sent back to a page on this site. The same action-URL swap works for another form host that accepts a normal POST of these fields.

The form needs JavaScript for the mailto draft. If JavaScript is off, the page tells the visitor to email or call directly.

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
