# Astro Open Graph Inspector

**Implementation specification · Desktop scope through [Issue #12](https://github.com/rubuqun/astro-og-inspector/issues/12)**

[Repository](https://github.com/rubuqun/astro-og-inspector) · npm package `astro-og-inspector` · MIT · Andrei Paramonov

## Goal

A developer working on localhost should be able to answer three questions in seconds.

1. What Open Graph and X Card tags does this page actually declare?
2. Did the intended image files load, and can I spot a wrong host, version or size?
3. Which image and crop would each social preview use?

Keep the answers visible together wherever possible. A developer comparing nearly identical images should be able to isolate one source without inspecting every caption.

## Delivery status

| Feature                           | Status                                                                     | Scope                                                                 |
| --------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Metadata Inspector                | Merged in [#9](https://github.com/rubuqun/astro-og-inspector/pull/9)       | Page metadata, thumbnails, warnings, copying and four footer controls |
| Image Overview                    | Merged in [#11](https://github.com/rubuqun/astro-og-inspector/pull/11)     | Desktop image comparison and file information                         |
| Social Cards Preview              | [#12](https://github.com/rubuqun/astro-og-inspector/issues/12) in progress | Desktop dialog, eleven platforms, themes and filters                  |
| Documentation and GitHub Sponsors | Planned                                                                    | Resource list with bundled fallback and an approved sponsor link      |
| Mobile Inspector                  | Deferred                                                                   | Dedicated mobile interface and viewport switching                     |

Sections 1 and 2 describe merged behavior on `main`. Section 3 defines the target for #12. Sections 4 and 5 describe future work. Footer controls can appear before their destinations are implemented. Preserve the existing narrow-screen rules until mobile work begins.

Publishing, compatibility with older Astro majors and changes to the Python og-preview project are outside the current scope.

## Design reference

Use the Penpot file **UI Design** in read-only mode. The following 21 active boards define the layout. Numbers refer to boards within each page. Ignore hidden archive boards and the early concepts on Design Explorations.

| Penpot page          | Boards to inspect                                                                                                                                                                 |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Metadata Inspector   | 01 Compact, 02 Copy on hover, 04 Multiple images, 05 Missing site, 06 Local URL warning, 09 No metadata, 10 No image tag, 11 Image unavailable, 12 Long values, 13 Image overflow |
| Image Overview       | 01 All loaded, 02 Load error, 03 External URLs                                                                                                                                    |
| Social Card Previews | 01 All, 02 Mobile, 03 Mobile filter on desktop, 05 Format menu, 06 Image menu, 07 Image 2 selected                                                                                |
| Documentation        | 01 Documentation, 02 Bundled documentation                                                                                                                                        |

Use Penpot for appearance and this document for behavior. Examples on different boards use different datasets. Never hardcode their URLs, counts, image IDs, dimensions, version strings or timestamps. Ask the owner about material conflicts.

## Shared behavior

- Keep the UI in English. Use native controls and the existing Astro toolbar styling where practical. Give icon-only buttons accessible names, visible focus and tooltips. Make hover actions available to keyboard and touch users.
- Open dialogs over the current page. Keep focus inside the active dialog, support Escape and return focus to the initiating button on close. A click inside a dialog must not trigger the panel's outside-click handler. Close the active menu first on Escape, then the dialog, then the Inspector on separate presses. If navigation disables the trigger, return focus to an enabled footer action or the panel.
- Read the current document head when the panel opens. Refresh after navigation, including Astro client-side swaps. Coalesce Astro navigation events and relevant head mutations into one refresh after 100 ms. Preserve focus, scroll position and loaded thumbnails when image declarations are unchanged. After a ClientRouter swap, restore native modality and focus inside the dialog if it was open. Discard late results from the previous page. Reopening after a full server restart must show current data. A full reload may close the dialog.
- Defer image requests until the inspector opens and documentation requests until Documentation opens. Keep all inspector assets and development services out of the production site.

## 1. Metadata Inspector

### Header and URLs

Preserve the toolbar tooltip `OG Inspector`, panel heading `Open Graph Inspector` and version from `package.json`. Use the shared icon from `src/constants.ts`, monochrome in the toolbar (20 px) and white with a purple accent in the desktop header (23 px). Keep the current 640 px maximum panel width, narrow-screen header layout and support for left, center and right placement.

| Surface                               | Without a configured site                         | With a configured site                 |
| ------------------------------------- | ------------------------------------------------- | -------------------------------------- |
| Inspector header                      | Current development URL and blue information icon | Current development URL                |
| Social Cards header                   | Current development URL and warning icon          | Current development URL                |
| URL displayed inside a simulated card | Current page URL                                  | Configured site plus current page path |
| Metadata rows                         | Exact declared values                             | Exact declared values                  |

The headers identify the page being inspected even when multiple development servers are open. Do not add a header copy button. Read `site` from `astro:config/client`. Image Overview also shows the current development URL. Preserve any configured base path exactly once. Keep image requests tied to the actual asset URL.

- Inspector information tooltip — “The site option is not set in astro.config.mjs.”
- Social Cards warning — “Set site in astro.config.mjs to preview production URLs. Until then, cards use the current page URL (Astro.url).”
- Flag local URLs in individual tag values independently of the site setting. Check values that consist entirely of an absolute HTTP(S) URL. Use “This URL points to localhost.” for localhost and loopback addresses, and “This URL points to a local network address.” for private network addresses and `.local` hosts. Do not scan prose for embedded URLs.

### Metadata and images

- Collect all declared `og:*` and `twitter:*` metadata, including repeated and unfamiliar properties. Handle the conventional `property` and `name` attributes. Preserve source order, raw values and empty entries. Count each matching meta element once.
- Show Open Graph and X / Twitter as separate sections. Preserve relative order within each section. Never fill missing inspector values with another format's data. Only preview rules may apply fallbacks.
- Associate each image's structured properties with its root declaration in document order. Each `og:image`, `og:image:url`, `twitter:image` or `twitter:image:src` starts a new image, even when the previous URL is identical. Track the latest root separately for each format. Width, height, type, alt text and secure URL fields do not create extra images. See the [Open Graph protocol](https://ogp.me/).
- Assign each image declaration a one-based number in page order across both formats. Reuse that number and its colored badge in Images and Social Cards. Filtering, sorting, request completion and failures must never renumber images. Cycle the six colors from `src/badge-palette.ts`. Color supplements the number.
- Show two side-by-side source blocks on desktop, even when only one format is present. Show “No metadata” for a missing source, “No image” when tags exist without an image, and “Failed to load” for a broken image. When neither format exists, use the single empty state from board 09 with zero tags.
- Show uncropped thumbnails, filenames and intrinsic dimensions. Keep multiple images visible together. Board 13 shows five Open Graph images and one X image without a carousel. Preserve useful version information and make failures visible directly in the panel.
- Keep the header and footer visible while the tag list scrolls. Wrap long values, including unbroken URLs. Copy the full original value using the row action on hover, focus or touch. Show “Copy failed” when clipboard access fails. Reserve the total tag count for the footer.

### Image loading

Resolve relative URLs against `document.baseURI`. Preserve absolute URLs and their queries. Never substitute the dev origin for the configured site or append cache-busting parameters. Accept HTTP, HTTPS and embedded data URLs. Skip requests for empty or invalid values, unsupported schemes, bare queries, fragments and references to the current document. Preserve the original row and copy value in every case.

Reuse the Inspector’s loaded images and load states in both dialogs. Opening a dialog should not download the same images again. Replacing a file at an unchanged URL can leave an existing preview stale. Reopening the Inspector starts a new load cycle. Browser caching still applies.

### Footer actions

| Order | Control                                       | Destination                                     |
| ----- | --------------------------------------------- | ----------------------------------------------- |
| 1     | Images with image icon                        | Image Overview                                  |
| 2     | Social Cards with grid icon                   | Social Cards Preview                            |
| 3     | Book icon, accessible name Documentation      | Documentation                                   |
| 4     | Heart icon, accessible name Sponsor on GitHub | Owner-approved GitHub Sponsors URL in a new tab |

Match the first two buttons in height, color and typography. Disable unavailable preview actions when there is no metadata. Keep the Documentation control accessible even with zero tags. Issue #12 connects Social Cards only. The sponsor destination is pending registration. Do not guess a URL or embed a payment widget.

## 2. Image Overview

Show a responsive grid with three columns at the desktop reference width. At 1440 × 960, fit six cards in a 1184 × 872 dialog without scrolling. Scroll the grid on shorter screens. Preserve aspect ratio and the entire image, including outer edges. Keep failed images in their original slots. Do not require a hover preview, slideshow or per-file viewer.

Each entry displays the shared badge, declaring tag, intrinsic pixel dimensions or error, file URL, modification date and time to the second, and exact size in bytes with digit grouping (for example, `184,321 B`). Show the tag once. For remote images keep the scheme and host visible, distinguish the path from query parameters and wrap long URLs without dropping the filename or version. Reserve at least 140 px for the preview area. Scroll URLs exceeding four lines within their own region. Keep the complete URL accessible by keyboard.

| State      | Summary example                                                |
| ---------- | -------------------------------------------------------------- |
| All loaded | Total: **1,165 KB**　 **6** Images                             |
| Load error | Total: **981 KB**　 **6** Images　 Loaded **5**　 Failed **1** |

### Counting and unavailable data

- Count every declaration, including duplicates, empty URLs and failures. Keep each card in source order. With no declarations show “No image declarations found”.
- Sum known bytes once per successfully loaded resource. Use the resolved URL without the fragment as the key. Different query strings remain distinct. Two declarations of the same URL have two badges and contribute bytes once.
- Show exact bytes below 1,000 B. Otherwise round a complete total to the nearest decimal KB (1 KB = 1,000 B). This measures resource sizes, not network traffic.
- If some loaded resources have unknown sizes, show a lower bound and the count of unique unknown resources. For example, 430,600 known bytes plus one unknown yields “Total: ≥ 430 KB” and “1 size unknown”. Round the lower bound down. If no sizes are known, show “Total: Unavailable”.
- Only load failures turn the summary amber and add Loaded and Failed counts. Exclude failures from both the byte sum and the unknown-size count. Use “Unavailable” for missing file information and a dash for a failed image’s size.

### File information

- Request same-origin pathnames on demand while Image Overview is open. Use the Astro toolbar’s dev-only messaging channel. Deduplicate paths, correlate replies by request ID and respond only to the requesting client. Abort obsolete requests and ignore stale replies. The current limits are 64 paths, 2,048 characters per path and a three-second client timeout.
- Resolve paths against the configured `publicDir`. Strip `base` once at a path boundary. Decode individual segments and reject traversal, hidden files, invalid separators and unsupported extensions. Check the canonical root and target, including symlinks. Return only size and modification time for permitted regular image files. Never expose filesystem paths or file contents.
- For external and transformed images, use a positive `PerformanceResourceTiming.decodedBodySize` for the displayed resource when available. Show “Unavailable” for modification time. Never substitute the original file’s size for a transform, use transfer bytes as file size, or send extra HTTP requests to obtain metadata. Browser cache and cross-origin timing restrictions can hide sizes.
- File timestamps, matching sizes and version parameters cannot establish cache freshness. Content hashing is outside scope.

## 3. Social Cards Preview

Show simulations for quick visual checks. Preserve each platform's own hierarchy, dimensions, crop and text treatment where supported by evidence. Do not claim to reproduce a platform's cache or guarantee the exact result of sharing a URL.

### Desktop layouts

Open **Social Cards Preview** from the Social Cards button. Keep the Inspector underneath. The dialog header shows the current development URL, format controls, image selector and Light/Dark switch. Start with **All**, **All images** and **Dark**. Apply the selected theme to the simulations only. Keep the controls visible while scrolling the preview grid.

Use desktop boards 01, 03, 05, 06 and 07. The following matrix describes preview variants in this UI. It makes no claim about which formats a platform supports in every client.

| Platform    | Large | Compact | Mobile |
| ----------- | ----- | ------- | ------ |
| WhatsApp    | Yes   | Yes     | Yes    |
| Facebook    | Yes   | Yes     | Yes    |
| Telegram    | Yes   | Yes     | Yes    |
| X / Twitter | Yes   | Yes     | Yes    |
| iMessage    | Yes   | —       | —      |
| Reddit      | —     | Yes     | —      |
| LinkedIn    | —     | Yes     | —      |
| Discord     | Yes   | —       | —      |
| Slack       | —     | Yes     | —      |
| Bluesky     | Yes   | —       | —      |
| Mastodon    | Yes   | —       | —      |

The Compact column for single-card platforms follows their layout on board 01 and exclusion from Large on board 05. There is no dedicated desktop Compact board.

### Card content

- Build previews from the current page’s metadata and shared image states. Resolve each card’s source before applying either filter. Preserve the image declaration ID even when URLs repeat. Do not edit the inspected page or fabricate missing tag values.
- Prefer Twitter fields for X / Twitter and use applicable Open Graph fallbacks for missing fields. Other platforms use Open Graph metadata. Keep fallback values confined to previews. Use the URL rules in section 1 for visible page links. Do not rewrite asset URLs.
- For X / Twitter, mark `summary_large_image` as Large and `summary` as Compact with “From twitter:card”. Leave alternative simulations available. Never mark an undeclared format as declared.
- Match each platform’s visible fields, image crop, aspect ratio and text limits in Penpot. Keep missing or failed images and long values within the card. Render page-provided content as text.
- Place the numbered badge and filename outside the simulation, right-aligned to the actual card edge. A 312 px card in a 360 px column uses the 312 px edge.
- Keep simulations local. No scraping, platform API requests, embedded players, video playback or app installation.

### Format and image filters

1. Select one format at a time. All shows the available variants. Large, Compact and Mobile show matching variants only. The desktop Mobile filter changes the simulated format while the dialog stays in desktop mode.
2. Include Icon, Player and App in the ellipsis menu shown on board 05. Omit menu titles and platform hints. Show only applicable static previews. If none apply, use the empty result state. The menu alone does not establish which platforms support these variants.
3. The separate **All images** menu lists each declaration with its thumbnail or error state, numbered ID, filename, declaring tag and available dimensions. Mark the current choice. Selecting an ID keeps only cards that already use that declaration. Never replace another card’s image to make it match.
4. Intersect both filters. Omit empty platforms. Group platforms with two or more remaining variants first, in separate rows with dividers. Place single cards in a grid after the groups. Recompute when either selection or the page data changes. If nothing matches, explain the empty result and leave both filters usable.
5. Match the visual order on the relevant board. For All, show WhatsApp, Facebook, Telegram and X / Twitter as groups, then iMessage, Reddit, LinkedIn, Discord, Slack, Bluesky and Mastodon. For Large, follow board 05 with iMessage before X / Twitter. For Mobile, follow board 03 with WhatsApp, Facebook, Telegram and X / Twitter.
6. Keep menus keyboard accessible. Escape dismisses a menu and returns focus to its control before a further Escape closes the dialog. After navigation, update the current URL, content and available sources together. Do not retain a selection that points to an unrelated image on the next page.

### Reference scenarios

| Board                    | Expected behavior                                                                                                                      |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| 01 · All                 | With the reference OG and Twitter data, show 19 standard previews across 11 platforms.                                                 |
| 03 · Mobile filter       | Four mobile previews remain in the desktop dialog. With no site configured, show the warning and current page URL.                     |
| 05 · Large · Format menu | Eight Large previews remain. The ellipsis opens the special formats menu.                                                              |
| 06 · Image menu          | All images is checked. The example lists two distinct sources, `og.png` and `twitter.png`.                                             |
| 07 · Image 2 selected    | With All active and the example’s separate Twitter source selected, only the three X / Twitter variants remain, all carrying badge #2. |

These counts describe the reference data. Derive the actual results from the page and filters.

## 4. Documentation (planned)

Load [docs/resources.md](https://github.com/rubuqun/astro-og-inspector/blob/main/docs/resources.md) from the [raw main branch URL](https://raw.githubusercontent.com/rubuqun/astro-og-inspector/main/docs/resources.md) whenever this dialog opens. Do not add a 24-hour application cache. A resource-list change on GitHub must be usable without releasing the extension.

1. Parse the title, ISO last-updated date, section headings, linked list entries with descriptions, separator and footer link. Use a small parser with no new dependencies. Render text safely and accept only valid HTTPS destinations. Never execute supplied HTML.
2. Show Open Graph and Platforms sections. Each row contains the resource name, purpose, host and external-link indicator. Open links in a new tab. Keep the Open Graph protocol link at the bottom.
3. If fetching or parsing the remote file fails, show the copy shipped with the installed extension. Show a blue information panel above the list only in this state. Read the date from that copy.
4. Ensure the release contains the fallback. The current npm allowlist omits `docs/`. Include the specific file or bundle its contents and verify the packed artifact with the remote source unavailable.

Fallback copy example:

> **Using bundled documentation · Last updated Dec 14, 2026**
>
> We couldn’t load the latest links from GitHub, so you’re seeing the copy included with this extension.

## 5. Mobile Inspector (deferred)

Penpot already defines the mobile Social Card Previews layout on board 02. Implement the dedicated mobile interface and switching behavior in a later issue. In that mode, use a full-screen view with Back. Show all card variants, image captions and theme controls without the format or image filters. Do not change viewport breakpoints or existing narrow-screen behavior in #12.

## Engineering and review

- Follow the repository's [AGENTS.md](../AGENTS.md). The owner manages Git, issues, PRs, releases and architecture. The implementation agent edits only authorized files, runs relevant checks and reports limitations. Keep code, UI, comments, issues and PRs in English. Discuss decisions with the owner in Russian.
- Retain strict TypeScript, ESM, the Astro peer range `^7.5.1` and Node.js `>=22.23.4`. Prefer public Astro and native browser APIs. Preserve existing placement behavior. Avoid new frameworks, dependencies and speculative abstractions.
- Use the sibling `astro-playground` project with its relative file dependency and existing `astro-meta-tags` comparison integration. Keep local watch tooling in the playground. Run the extension's `npm run dev` and the playground's `npm run dev:inspector` for live testing. A rebuild can restart the server and close the panel.
- Use `npm run lint`, `npm run format:check`, `npm run typecheck` and `npm run build` for extension changes. Verify the playground production build when integration behavior changes. Inspect package contents when packaging changes. CI covers Node.js 22, 24 and 26. Distinguish browser tests from static or simulated checks.

### Acceptance checks by increment

| Check                                                                     | Expected result                                                                                                         |
| ------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Panel with different OG and X titles and images                           | Both remain independent. Copy returns the full declared value.                                                          |
| Only one format, no tags, no image, broken image                          | Four distinct states. Missing data never creates synthetic metadata.                                                    |
| Repeated image tags with structured properties                            | Order and associations survive. Counts include repeated tags.                                                           |
| Configured site and missing site on a nested path                         | Headers stay local. Simulated cards use the intended URL. Local tag warnings remain independent.                        |
| Navigate, edit, reopen and change toolbar placement                       | Current page data only. No duplicate rows or listeners. Check the desktop reference size and shorter desktop viewports. |
| Images with similar filenames, version queries and long CDN paths         | Full image, host, version, size and date are comparable. Missing metadata stays distinct from load failure.             |
| Select one image, then change format                                      | Source IDs stay fixed. Nonmatching cards disappear. A one-card group becomes a single card.                             |
| Mobile issue only — check 320, 375, 390 and 640 px                        | All formats remain accessible without mobile filters. No horizontal overflow.                                           |
| Documentation issue only — remote list reachable, offline, then reachable | Remote list, dated release copy, then remote list on the next open.                                                     |
| Packaging and production playground                                       | The production site contains no inspector UI or services. Once Documentation ships, verify its packed fallback offline. |

For #12, compare the five desktop reference scenarios above. Check both themes, intersections with no matches, repeated URLs with distinct IDs, missing Twitter fields, long text and failed images. Verify Escape and focus after Back/Forward navigation, including a page with no tags. Check a nested page with and without `site` and with a custom `base`.

Use the existing calibration images `og.png` (1200 × 630), `twitter.png` (1200 × 600), `square.png` (1200 × 1200) and `portrait.png` (630 × 1200). Compare edge markers, center and aspect ratio. Add test scenarios only within the approved task scope.

### Decisions still open

- Social Cards Preview — exact per-platform selection among multiple eligible images, fallback precedence beyond the agreed OG and Twitter rules, and crops for cases outside the mockups. Verify platform behavior before making fidelity claims.
- Special formats — platform applicability, required metadata and static layouts for Icon, Player and App. The three menu entries are in scope for #12.
- Mobile Inspector — breakpoint and transition behavior. Persistence across full reloads is optional and remains undecided.
- GitHub Sponsors destination and release timing. No automatic npm publication or older Astro support is included.
