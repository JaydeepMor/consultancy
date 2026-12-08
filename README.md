# Jaydeep Mor — consultancy site

One-page consultancy site, served by GitHub Pages at
**https://jaydeepmor.github.io/consultancy/**

Plain HTML, CSS and JavaScript with no build step and no dependencies. The 3D
architecture stack in the hero is pure CSS 3D transforms.

```
index.html              all content (pre-rendered, so search engines see everything)
404.html                not-found page
sitemap.xml             submit this in Google Search Console
assets/css/site.css     styles and design tokens (colours at the top)
assets/js/site.js       menu, 3D stack, working-hours bar, inquiry form
assets/fonts/           Archivo variable font (SIL Open Font License), self-hosted
assets/img/             favicon, Apple touch icon, social share image (1200×630)
.nojekyll               tells GitHub Pages to serve files as they are
```

## Connect the inquiry form (one-time, 2 minutes)

The form sends inquiries to email through [Web3Forms](https://web3forms.com).

1. Go to https://web3forms.com, enter `it.jaydeep.mor@gmail.com` and create an access key.
   The key arrives by email.
2. In `index.html`, find `data-access-key="YOUR_WEB3FORMS_ACCESS_KEY"` and paste your key.
   The key is designed to be public, so committing it is fine.
3. Commit and push. Send yourself a test inquiry from the live site.

Until the key is set, the form shows visitors your email address instead.

Spam protection: a hidden honeypot field, Web3Forms' own spam filter, and an hCaptcha
check that loads only when someone starts filling the form.

## Local preview

```bash
cd ..   # the folder that contains consultancy/
python3 -m http.server 8000
# open http://localhost:8000/consultancy/
```

## SEO checklist after launch

- [ ] Add a Google Search Console property for `https://jaydeepmor.github.io/consultancy/`
      (URL-prefix type), verify with the HTML tag method by pasting the tag where
      `index.html` says "Google Search Console", then submit `sitemap.xml`.
- [ ] Do the same in Bing Webmaster Tools (it can import from Search Console).
- [ ] Check the share preview with LinkedIn Post Inspector: https://www.linkedin.com/post-inspector/
- [ ] Put the site link in your LinkedIn profile (Featured and Contact info), GitHub profile,
      Stack Overflow profile and email signature. These links are how Google finds the site.
- [ ] When you buy a domain, add it under Settings → Pages → Custom domain, then update the
      canonical URL, `og:url`, `og:image`, JSON-LD URLs and `sitemap.xml` in this repo.

Note: `robots.txt` only works at the root of a domain, so it isn't used on a
`github.io/consultancy` project site. Crawlers are allowed by default, and the sitemap
is submitted through Search Console instead.

## Editing content

- **Availability badge:** search for `Open to new engagements` in `index.html`.
- **Working hours:** `data-start="10" data-end="22"` on the Working hours panel (IST, 24-hour).
- **Case studies and experience:** plain HTML in the `#work` and `#experience` sections.
- After editing, update `dateModified` in the JSON-LD and `<lastmod>` in `sitemap.xml`.

## Credits

Designed and built by Jaydeep Mor, with AI assistance from
[Claude Code](https://claude.com/claude-code) for research, design and code.

## License

The code (HTML structure, CSS and JavaScript) is released under the [MIT License](LICENSE),
so feel free to reuse it for your own site.

The written content, case studies, career history, name and images are © 2026 Jaydeep Mor,
all rights reserved, and are not covered by the MIT License. Please replace them with your own.

The Archivo font is by Omnibus-Type and is used under the
[SIL Open Font License 1.1](https://openfontlicense.org).
