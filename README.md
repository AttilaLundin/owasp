# owasp.se starter

Edit `index.md` for the headline and introduction (front matter), and shared global resource links (Markdown), `_includes/chapters/gothenburg.md` and `_includes/chapters/stockholm.md` for local content, `assets/style.css` for design. The Jekyll layout is `_layouts/default.html`. No client-side JavaScript or dependencies.

1. Review the sample English copy and links. Confirm the domain/name use with OWASP if presenting this as an official site; the supplied footer assumes an independent link directory.
2. Put these files at the root of your GitHub repository (main branch). Do not add a `.nojekyll` file.
3. Settings > Pages > Build and deployment > Deploy from a branch > main > / (root).
4. Verify owasp.se in your GitHub account or organization settings. In the repository's Pages settings, add `owasp.se` as the custom domain before pointing DNS at GitHub. GitHub may create/update the included CNAME file.
5. Follow the DNS instructions at https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site and enable Enforce HTTPS once available. Check existing DNS before changing anything.

For new directory links, append Markdown list items (optionally with a description inside the link label, e.g. `[OWASP Top 10 — Know the critical risks](https://owasp.org/www-project-top-ten/)`) under the appropriate `###` heading (Open resources or Get involved). The stylesheet automatically styles them. The sample is not intended as an exhaustive list of Swedish chapters.

The local chapter switch uses native radio buttons and CSS, defaults to Gothenburg on each page load, and never hides the shared sections below. Edit `_includes/local-chapters.html` only if you need to change the switch itself.

Chapter information and leader lists were checked against OWASP's public repositories on 2026-12-19. Names link to their published OWASP email addresses. Update these lists in the two chapter Markdown files as leadership changes. Sources: https://github.com/OWASP/www-chapter-gothenburg/blob/master/leaders.md and https://github.com/OWASP/www-chapter-stockholm/blob/master/leaders.md. The new official chapter URLs are used for event information; no external feeds are embedded.

2026-12-19 revision: The admin pages https://admin.owasp.org/chapters/gothenburg and https://admin.owasp.org/chapters/stockholm could not be read for leader data. The existing rosters were rechecked against the public OWASP chapter repositories and retained unchanged; verify against the admin portal before publishing. The chapter Markdown files contain the verification link.

Brand adaptation: based on the current OWASP homepage and the redesign agency visual reference (https://www.antimatterai.agency/case-study/owasp). Uses local system font fallbacks for Poppins and Barlow; no remote font requests. Existing leader lists and their verification notes are preserved.
