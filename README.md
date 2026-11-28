# Berkanan

Source for **[berkanan.no](https://berkanan.no)**, the portfolio site of Bjørn Sødal: a computer engineer working on machine vision, signal processing, embedded systems, IoT and autonomous robotics.

The design is inspired by Spirit Yachts. It is quiet and classic, uses a serif display face, pastel tones and gold accents, and has two themes:

| Theme | Name | Look |
|---|---|---|
| Light (default) | *Klassisk marine* | Ivory, pastel sea blue, sand, navy and gold |
| Dark | *Nattseiling* | Deep navy with champagne gold |

The first visit follows the system setting. After that, the toggle in the header remembers the visitor's choice.

---

## Contents

- [Stack](#stack)
- [Features](#features)
- [Project structure](#project-structure)
- [Running locally](#running-locally)
- [Deployment](#deployment)
- [Adding a project](#adding-a-project)
- [Images and video](#images-and-video)
- [Security](#security)
- [Fonts and licences](#fonts-and-licences)

---

## Stack

- **ASP.NET Core Razor Pages** on **.NET 9**. Razor is used only for layouts and partials; the site has no database, forms or server-side logic.
- **Plain CSS and JavaScript.** There is no framework, no build step and no npm. Everything lives in `wwwroot/`.
- **Docker** multi-stage build: SDK image for publishing, ASP.NET runtime image to run. Both base images are pinned by digest.
- **GitHub Actions** builds the image on every push to `main` and pushes it to Docker Hub.

## Features

- **Pages:**
  - Home: full-screen hero with optional background video, disciplines and featured projects.
  - Portfolio: project cards with filters.
  - About: bio, timeline, toolbox and a CV download.
  - A custom 404 page called "Off the chart".
- **Project pages** in the style of Spirit Yachts' boat pages:
  - A hero section and an "At a glance" band.
  - The story, with images, diagrams and video.
  - A gallery and a specification list.
  - Links, and a "More projects" section at the end.
- **Gallery:**
  - One slide at a time, with thin arrows and a `03 / 07` counter.
  - Navigation by keyboard, swipe and wrap-around.
  - Full-screen lightbox built on `<dialog>`.
  - Diagrams in the story (`<a data-zoom>`) open in the same full-screen viewer, so large UML diagrams can be read at full resolution.
  - Without JavaScript, the gallery falls back to a scrollable strip with direct links.
- **CV download** that follows the theme: a light PDF in light mode and a dark PDF in dark mode. Both download as `Bjorn-Sodal-CV.pdf`.
- **One registry for project cards** (`_ProjectCards.cshtml`). It feeds both `/portfolio` and the "More projects" section.
- **Accessibility:**
  - A link to skip to the content.
  - Semantic landmarks and visible focus styles.
  - `prefers-reduced-motion` is respected.
  - All content shows up when JavaScript is off.
- **SEO:**
  - A title, description and canonical URL for each page.
  - Open Graph and Twitter cards, with a separate share image for each project.
  - `sitemap.xml` and `robots.txt`.
- **Self-hosted fonts.** There are no requests to Google Fonts or any other third party.

## Project structure

```
Berkanan/
├── .github/workflows/docker-update.yaml   CI: build and push the Docker image
├── Dockerfile                             Multi-stage build, runs on port 8080
├── Website.sln
└── Website/
    ├── Program.cs                         Pipeline, security headers, 404 handling
    ├── Pages/
    │   ├── Shared/
    │   │   ├── _Layout.cshtml             Header, navigation, theme toggle, footer, meta tags
    │   │   ├── _ProjectLayout.cshtml      Shared layout for every project page
    │   │   └── _ProjectCards.cshtml       Registry of project cards
    │   ├── Index/                         Home page
    │   ├── Portfolio/
    │   │   ├── Index.cshtml               Card grid with filters
    │   │   └── Projects/
    │   │       ├── HugrOptimus.cshtml     /portfolio/hugr-optimus
    │   │       ├── TraftecVr.cshtml       /portfolio/traftec-vr
    │   │       ├── GestureBot.cshtml      /portfolio/gesturebot
    │   │       ├── Berkanan.cshtml        /portfolio/berkanan
    │   │       └── _Template.cshtml       Template for new projects (not routable)
    │   ├── About/
    │   ├── NotFound/                      404 page at /404
    │   └── Error/
    └── wwwroot/
        ├── css/site.css                   All styles, both palettes as CSS variables
        ├── js/theme.js                    Sets the theme before first paint
        ├── js/site.js                     Navigation, reveal animations, filters, gallery, lightbox
        ├── fonts/                         Cardo and Inter (WOFF, Latin subset)
        ├── img/                           Portrait, share image, project images
        ├── media/                         Video files
        ├── files/                         CV PDFs
        ├── favicon.svg, apple-touch-icon.png
        └── robots.txt, sitemap.xml
```

## Running locally

You need the [.NET 9 SDK](https://dotnet.microsoft.com/download/dotnet/9.0).

```bash
cd Website
dotnet run
```

Then open the URL printed in the terminal.

Or run it the way production does:

```bash
docker build -t berkanan .
docker run --rm -p 8080:8080 berkanan
```

Then open <http://localhost:8080>.

**Before pushing, check:**

- [ ] The home page, `/portfolio`, every project page, `/about`, and a made-up URL (it should show "Off the chart").
- [ ] The theme toggle works, and the CV link switches file with the theme.
- [ ] The gallery: arrows, counter, full-screen view, arrow keys, Esc and swipe.
- [ ] Mobile layout at 390 px in DevTools.
- [ ] DevTools → Console shows no 404s and no Content Security Policy errors.

## Deployment

```
push to main ──► GitHub Actions ──► Docker Hub ──► server pulls new image ──► nginx (TLS) ──► container :8080
```

1. A push to `main` runs `.github/workflows/docker-update.yaml`. It builds the image and pushes `:latest` to Docker Hub.
2. On the server, the container sits behind nginx, with Let's Encrypt certificates from certbot.
3. The server picks up the new image automatically. To deploy straight away instead:

   ```bash
   docker compose pull web && docker compose up -d web
   ```

The workflow needs three repository secrets: `DOCKER_HUB_USERNAME`, `DOCKER_HUB_ACCESS_TOKEN` and `DOCKER_HUB_IMAGE`.

## Adding a project

The example below adds a project with the slug `buoy-detection`.

1. **Copy the template.** Copy `Pages/Portfolio/Projects/_Template.cshtml` to `BuoyDetection.cshtml`. The new name must not start with `_`, or the page won't be routable.
2. **Fill in the top of the file:**

   ```cshtml
   @page "/portfolio/buoy-detection"
   @{
       Layout = "_ProjectLayout";
       ViewData["Slug"] = "buoy-detection";
       ViewData["Title"] = "Buoy Detection";
       ViewData["Eyebrow"] = "Master's project · 2027";
       ViewData["Tagline"] = "One line that sells the project.";
       ViewData["Cover"] = "/img/projects/buoy-detection/cover.jpg";
       ViewData["OgImage"] = "/img/projects/buoy-detection/cover.jpg";
   }
   ```

3. **Write the content.** Keep the blocks you need and delete the rest: paragraphs, figures, video, quote, the sections `Glance`, `Gallery`, `Spec` and `Links`. A section you delete also disappears from the page's navigation.
4. **Register the card.** Add a `new { … }` entry to `Pages/Shared/_ProjectCards.cshtml`:
   - `Slug` must match the URL.
   - `Filters` is any of `autonomy`, `embedded`, `vision`, `vr` and `web`.
5. **Add the media.** Images go in `wwwroot/img/projects/buoy-detection/` and video in `wwwroot/media/projects/buoy-detection/`.
6. **Add the URL** to `wwwroot/sitemap.xml`.
7. **Optional:** feature the project on the home page by copying an `<article class="feature">` block in `Pages/Index/Index.cshtml`.

Razor encodes all output automatically, so a title containing `<` or `"` can never turn into markup.

## Images and video

| Use | Format | Size | Max file size |
|---|---|---|---|
| Project hero (`cover.jpg`) | JPG, landscape | ~1920 × 1080 | 400 KB |
| Story and gallery images | JPG (PNG for diagrams) | ~1600–1920 px wide | 300 KB |
| Video | MP4 (H.264), no audio for loops | 1920 × 1080 | 15 MB (hero video 5 MB) |
| Video poster | JPG, first frame | same as the video | 200 KB |

**File names** may only use lowercase `a–z`, digits, `-` and `_`. Spaces and `æøå` are not allowed: the lightbox rejects anything else as a safety rule. Only files hosted on the site itself are allowed; YouTube and Vimeo embeds are blocked by the CSP.

```bash
# Web-ready video and its poster
ffmpeg -i clip.mov -an -vf "scale=1920:-2,fps=30" -c:v libx264 -crf 26 -preset slow \
       -pix_fmt yuv420p -movflags +faststart test-run.mp4
ffmpeg -i test-run.mp4 -frames:v 1 -q:v 3 test-run-poster.jpg

# Resize an image
ffmpeg -i photo.png -vf "scale=1600:-2" -q:v 4 water.jpg
```

**Home page hero video:** put `hero.mp4` (and optionally `hero.webm`) plus `hero-poster.jpg` in `wwwroot/media/`. The hero switches to the video by itself once the video can actually play. It does not autoplay when the visitor prefers reduced motion.

## Security

The site serves only its own static files and keeps the attack surface as small as possible.

- **Security headers**, set in `Program.cs`:

  ```
  Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:;
                           media-src 'self'; font-src 'self'; connect-src 'self'; object-src 'none';
                           base-uri 'self'; form-action 'self'; frame-ancestors 'none'
  ```

  Alongside the CSP: `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy` and `Cross-Origin-Opener-Policy: same-origin`.
- **Scripts:**
  - There are no inline scripts or styles, which is why the theme script lives in `theme.js`.
  - No third-party scripts, CDNs or trackers.
  - No `innerHTML` anywhere. JavaScript builds DOM nodes with `createElement` and `textContent`.
- **Lightbox:** it only opens same-origin paths that match a strict allow-list pattern.
- **Personal data:** the published CVs contain no phone number or date of birth.

## Fonts and licences

The fonts are self-hosted as Latin-subset WOFF files. Both are released under the SIL Open Font License 1.1.

- **Cardo** (headings) by David Perry. The licence is in `wwwroot/fonts/OFL-Cardo.txt`.
- **Inter** (body text) by Rasmus Andersson.

The text, photos, CVs and project media are © Bjørn Sødal, unless stated otherwise.

---

**Contact:** [LinkedIn](https://www.linkedin.com/in/bj%C3%B8rn-s%C3%B8dal/) · [GitHub](https://github.com/BjarkanDev) · [Email](mailto:bjornsodal@gmail.com)
