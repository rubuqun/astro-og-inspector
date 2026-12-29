# Astro Open Graph Inspector

**Implementation specification · Desktop roadmap · Current increment [Issue #12](https://github.com/rubuqun/astro-og-inspector/issues/12)**

[Repository](https://github.com/rubuqun/astro-og-inspector) · npm package `astro-og-inspector` · MIT · Andrei Paramonov

## Goal

A developer working on localhost should be able to answer four questions in seconds.

1. What Open Graph and X Card tags does this page actually declare?
2. Did the intended image files load, and can I spot a wrong host, version or size?
3. Where does each visible part of a simulated card come from, and how is its image cropped?
4. Which requirements does each card meet, what needs fixing and what could not be checked?

Keep the answers visible together wherever possible. A developer comparing nearly identical images should be able to isolate one source without inspecting every caption.

## Delivery status

| Feature                            | Status                                                                     | Scope                                                                 |
| ---------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| Metadata Inspector                 | Merged in [#9](https://github.com/rubuqun/astro-og-inspector/pull/9)       | Page metadata, thumbnails, warnings, copying and four footer controls |
| Image Overview                     | Merged in [#11](https://github.com/rubuqun/astro-og-inspector/pull/11)     | Desktop image comparison and file information                         |
| Social Cards Preview               | [#12](https://github.com/rubuqun/astro-og-inspector/issues/12) in progress | Desktop dialog, eleven platforms, themes and filters                  |
| Background Analysis and Caching    | Planned after #12                                                          | Shared page analysis, progress and four toolbar states                |
| Image Validation and Card Analysis | Planned after section 4                                                    | Per-declaration diagnostics and documented platform checks            |
| Documentation and GitHub Sponsors  | Planned                                                                    | Resource list with bundled fallback and an approved sponsor link      |
| Mobile Inspector                   | Deferred                                                                   | Dedicated mobile interface and viewport switching                     |

Sections 1 and 2 describe merged behavior on `main`. Section 3 defines the target for #12. Sections 4–7 describe future work. Footer controls can appear before their destinations are implemented. Preserve the existing narrow-screen rules until mobile work begins.

Publishing, compatibility with older Astro majors and changes to the Python og-preview project are outside the current scope.

## Design reference

Use the Penpot file **UI Design** in read-only mode. The following 33 active boards define the layout. Numbers refer to boards within each page. Ignore hidden archive boards and the early concepts on Design Explorations.

| Penpot page                              | Boards to inspect                                                                                                                                                                 |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Metadata Inspector                       | 01 Compact, 02 Copy on hover, 04 Multiple images, 05 Missing site, 06 Local URL warning, 09 No metadata, 10 No image tag, 11 Image unavailable, 12 Long values, 13 Image overflow |
| Metadata Inspector · Background analysis | 14 Analyzing, 15 Ready, 16 Warning, 17 Error, 18 Analysis in progress                                                                                                             |
| Image Overview                           | 01 All loaded, 02 Load error, 03 External URLs                                                                                                                                    |
| Social Card Previews                     | 01 All, 02 Mobile, 03 Mobile filter on desktop, 05 Format menu, 06 Image menu, 07 Image 2 selected                                                                                |
| Card Analysis                            | 01 Preview warnings, 02–04 WhatsApp and 05–07 X / Twitter (Large, Compact and Mobile for each)                                                                                    |
| Documentation                            | 01 Documentation, 02 Bundled documentation                                                                                                                                        |

Use Penpot for appearance and this document for behavior. Examples on different boards use different datasets. Never hardcode their URLs, counts, image IDs, dimensions, version strings or timestamps. Ask the owner about material conflicts.

### Icons

Use [Phosphor Icons](https://github.com/phosphor-icons/core) for interface symbols and platform marks. Reuse the project's local SVG paths in `src/icons.ts` and preserve the MIT attribution in `LICENSE`. Keep SVGs local and static. Preserve the custom OG Inspector mark and Astro's own toolbar controls. The 23 px panel mark keeps its purple accent regardless of toolbar status.

- **Status** — Warning Fill (yellow triangle, `#FFCB6B`), WarningCircle Fill (red circle, `#FF7E8D`) and Info Fill (blue, `#85C4FF`). Use the same visual language across panels, dialogs, tooltips and analysis. Use CheckCircle and Question for passed and unknown checks. Keep text labels or accessible names. Avoid punctuation glyphs as icons.
- **Controls** — use Regular for Image, SquaresFour, BookOpen, Heart, Copy, Code, X, Check, CaretDown, DotsThree, ArrowLeft and ArrowUpRight. Use Sun Fill and Moon Fill for theme controls. Follow Penpot for dimensions, spacing and color. Decorative SVGs are hidden from assistive technology.
- **Platforms** — use Phosphor Fill logos for WhatsApp, Facebook, Telegram, X, Reddit, LinkedIn, Discord, Slack and Mastodon. Use ChatCircle Fill for iMessage and Butterfly Fill for Bluesky as depicted in Penpot. Keep the platform names visible.

## Shared behavior

- Keep the UI in English. Use native controls and the existing Astro toolbar styling where practical. Give icon-only buttons accessible names, visible focus and tooltips. Make hover actions available to keyboard and touch users.
- Open dialogs over the current page. Keep focus inside the active dialog, support Escape and return focus to the initiating button on close. A click inside a dialog must not trigger the panel's outside-click handler. Close the active menu first on Escape, then the dialog, then the Inspector on separate presses. If navigation disables the trigger, return focus to an enabled footer action or the panel.
- Read the current document head and refresh after navigation, including Astro client-side swaps. Coalesce Astro navigation events and relevant head mutations into one refresh after 100 ms. Preserve focus, scroll position and loaded thumbnails when image declarations are unchanged. After a ClientRouter swap, restore native modality and focus inside the dialog if it was open. Discard late results from the previous page. Reopening after a full server restart must show current data. A full reload may close the dialog.
- Through #12, opening the Inspector starts image loading. Section 4 moves this work to page readiness. Fetch documentation only when Documentation opens. Keep all inspector assets and development services out of the production site.

## 1. Metadata Inspector

### Header and URLs

Preserve the toolbar tooltip `OG Inspector`, panel heading `Open Graph Inspector` and version from `package.json`. Use the shared mark from `src/constants.ts` with the toolbar variants defined in section 4 and the fixed panel treatment in Icons. Keep the current 640 px maximum panel width, narrow-screen header layout and support for left, center and right placement.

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

Reuse loaded images and load states across all views. Through #12, reopening the Inspector forces a new load cycle. Section 4 replaces this behavior with shared caching and targeted invalidation.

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

- Through #12, request same-origin file information when Image Overview opens. Section 4 moves the lookup into the shared analysis run and decouples cancellation from dialog closure. Use the Astro toolbar’s dev-only messaging channel. Deduplicate paths, correlate replies by request ID and respond only to the requesting client. Abort obsolete requests and ignore stale replies. The current limits are 64 paths, 2,048 characters per path and a three-second client timeout.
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

## 4. Background Analysis and Caching (planned after #12)

### Lifecycle

- Start analysis once the development page is ready, even with the Inspector closed. Keep toolbar initialization and page rendering responsive. Observe relevant head changes and Astro navigation throughout the session. Coalesce overlapping events using the existing 100 ms debounce.
- Collect metadata, resolve image declarations, load valid resources and obtain file information through sections 1 and 2. Compute the available diagnostics and preview sources in the background. As section 5 ships, include its platform rules in the same run. Render grids and detail views only when requested.
- Share one result across Metadata Inspector, Image Overview, Social Cards Preview and Card Analysis. Opening a surface during analysis joins the current run. Closing any surface leaves the run and its results intact. Theme, placement, filters, focus and visibility changes affect rendering only.
- Limit concurrent image loads and give each request a finite timeout. A failed or timed-out operation must settle. Report a confirmed load failure as an error and unavailable evidence as Unknown. Never infer an HTTP status. An empty page or a run with no eligible resources finishes without waiting for image events.
- Background loading may contact external image hosts before the Inspector opens. Document this in the integration's usage notes. Use only the declared image sources allowed by section 1. Never proxy external images through the dev server, probe social platforms or fetch Documentation during analysis.

### Cache and invalidation

Use bounded, in-memory storage per document. Keep the active page snapshot separate from reusable resource measurements. Share in-flight work and completed results. Release unused image references and evict old entries. A full reload starts fresh. Do not persist analysis in browser storage or share it across tabs.

| Change                                                          | Work to perform                                                                                                                                                      |
| --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unchanged inputs, duplicate Astro events or unrelated CSS edits | Reuse the current result. No new analysis or loading state.                                                                                                          |
| Title, description, alt text or declared dimensions change      | Update the affected fields, fallbacks and dependent checks. Keep unchanged images and measurements.                                                                  |
| An image is added, removed, reordered or edited                 | Rebuild declaration IDs and structured-property associations in source order. Reuse valid resources and load only new or invalidated ones.                           |
| A local file changes at the same URL                            | Use a relevant dev-server file change or invalidation signal to expire the image, size, timestamp and dependent checks, including every declaration using that file. |
| ClientRouter navigation, page URL, site or base URI changes     | Refresh page-specific data and resolve URLs again. Reuse valid resources with unchanged keys. Preserve the dialog behavior in Shared behavior.                       |

Use the resolved URL without its fragment as the resource key. Preserve query strings. Keep declaration IDs, raw URLs and per-field provenance separate even when resources coincide. Use the full relevant input snapshot, including ordered tags, for change detection. An image URL list alone misses text-only edits.

Cancel superseded work where possible and ignore late callbacks from obsolete runs. A previous page must never overwrite current progress, findings or toolbar state. Browser caching still applies. Do not append cache-busting parameters or promise detection of remote file changes at an unchanged URL.

### Toolbar and progress

Use four custom **20 × 20 px** SVGs. Keep the Inspector mark recognizable and place each status glyph in its lower-right corner. Use static artwork throughout. The 4× samples in Penpot are for inspection only.

| Penpot board | State     | Toolbar artwork                     | Condition                                               |
| ------------ | --------- | ----------------------------------- | ------------------------------------------------------- |
| 14           | Analyzing | White Phosphor ArrowsClockwise Bold | The current run is pending.                             |
| 15           | Ready     | Original monochrome Inspector mark  | The run finished without errors or warnings.            |
| 16           | Warning   | Yellow Warning Fill triangle        | At least one warning and no errors.                     |
| 17           | Error     | Red WarningCircle Fill circle       | At least one error, including when warnings also exist. |

Aggregate current findings across the page, independent of visible filters and selected formats. Before section 5 ships, include existing URL warnings, the missing-site preview warning, invalid image declarations and confirmed load errors. Treat invalid image declarations as errors. A missing metadata format by itself is an empty state. While work is pending, show Analyzing. On completion, replace it with the highest applicable status in one update. Unknown, informational and inapplicable checks do not raise severity. Ready does not guarantee platform acceptance. Opening or dismissing the Inspector never clears a finding.

Follow the Eclipse approach. Swap the SVG artwork inside the Inspector's own toolbar button. Preserve its identity, focus, events and accessible name. Expose the status as accessible text and keep the tooltip base label `OG Inspector`. Do not use Astro's native notification badges or modify other apps. Isolate the toolbar DOM lookup and tolerate a missing target, including in the overflow menu. Leave the default icon intact if the lookup fails. Apply the current state again when the button becomes available.

**Board 18 · Analysis in progress.** If opened mid-run, keep the normal panel shell, header, version and URL. Show “Analyzing metadata”, a progress bar, the current stage and completed versus total work. Use real counts for the current stage, such as “Checking images” with 3 of 4 unique resources settled and 75%. Include failures and timeouts in completed work. Skip empty stages. Use an indeterminate bar when the total is unknown. Provide an accessible label and announce stage changes. Show the progress view only if analysis is still pending 200 ms after it started. If the panel opens later, show progress immediately while the run is pending. Never delay a completed result. Replace the progress view automatically with the current Inspector, including its empty or failure states. Keep the panel closable throughout.

## 5. Image Validation and Card Analysis (planned)

Validate every image declaration independently of preview selection. Four declarations must yield four results even if only two are used in previews. Keep the original order, IDs, raw values and copy behavior. Never remove a candidate, switch images, change a crop or alter a filter because of a finding. A local check cannot predict which asset a crawler will fetch or cache.

### Evidence and results

- Read metadata, image load state, intrinsic dimensions and file information from the shared analysis in section 4. Opening details must not start another lookup. No additional image requests, remote probes or new dependencies.
- Evaluate common checks once per declaration and platform checks for each applicable source, including unselected candidates in Image Overview. Use the actual source ID for preview findings, including fallbacks. Share measurements by resource, never by filename. Re-evaluate changed tags even if the URL stays the same. Discard stale results after navigation.
- Each check has a stable rule ID, scope (common or named platform), required evidence and a source for platform rules. Return the affected declaration ID or field, observed value, expected value and a fix for each issue. Deduplicate by affected subject, rule ID and scope. Include the variant only for variant-specific rules. Count errors and warnings only.
- An error means a broken declaration, observed load failure or violation of a documented limit. A warning indicates a mismatch, portability risk or missed recommendation. Information supplies context only. Distinguish pending measurements, unavailable evidence, inapplicable checks and passed checks. Never turn missing evidence into a pass, a zero or a failure. Suppress dependent checks after a definitive URL or load error.

### Common checks

- Preserve “No metadata” and “No image” when no declaration exists. Report an empty or invalid image reference once. Report a failed load as a local observation without guessing the HTTP status or crawler outcome.
- Warn about relative references and local hosts using the existing URL classification and messages. Avoid duplicate warnings on the same row. Preserve the resolved preview and the raw value.
- Flag invalid declared dimensions (positive integers required) and compare each supplied dimension with the loaded image. Show both values and suggest the corrected tag. Omitted optional dimensions are valid. Only flag a MIME mismatch with reliable evidence of the actual type. A filename extension alone is insufficient.
- Recommend descriptive alt text when missing or blank. Treat repeated resource URLs as information only. Keep structured properties attached to their own declaration.

### Initial platform checks

| Scope and source                                                            | Limits                                  | Recommendations                                                                                                                           |
| --------------------------------------------------------------------------- | --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| [Facebook](https://developers.facebook.com/docs/sharing/webmasters/images/) | At least 200 × 200 px and at most 8 MB  | Aim for 1200 × 630 px or larger. Below 600 × 315 px explain the risk of a smaller preview. Emit only the most relevant dimension finding. |
| [WhatsApp](https://developers.facebook.com/docs/whatsapp/link-previews/)    | Use the common absolute URL check       | Under 600 KB, width at least 300 px and width divided by height at most 4.                                                                |
| [LinkedIn sharing](https://www.linkedin.com/help/linkedin/answer/a521928)   | At most 5 MB and at least 1200 × 627 px | Suggest a 1.91:1 crop as guidance only. Do not flag rounding differences.                                                                 |

Compare raw bytes before rounding. Use decimal KB and MB as a project convention (1,000 and 1,000,000 bytes). Show exact bytes near a threshold. Use the relevant rule only for its documented sharing surface. Other platforms receive common checks only until their rules are verified. Never imply complete coverage or guaranteed acceptance.

### Card Analysis

- Every simulated card opens **Card Analysis** for that platform and variant, including cards with no issues, missing fields or failed images. Reuse the resolved card and its actual source references from section 3. Record provenance during resolution. Never reconstruct the source by matching rendered strings, filenames or URLs.
- **Field sources** maps each visible content element to its original tag occurrence or computed source. Cover title, description, image, site name, displayed domain or URL, overlays and any other rendered metadata. Distinguish direct, fallback, derived and missing values. Omitted layout fields are not missing metadata. Show the raw value and explain any truncation, normalization or crop. Link the selected image to its numbered declaration, original tag, URL and intrinsic dimensions. Distinguish a declared format from a simulation.
- Resolve fallbacks per field. For example, X Compact may take its title from `twitter:title`, description from `og:description` because `twitter:description` is absent, and image from `og:image` because `twitter:image` is blank. Preserve a nonempty broken image and explain the failure. For the page link, show the section 1 derivation from Astro site and path or the current page. Check `og:url` independently.
- **Platform requirements** lists every documented rule in the platform profile, including successful checks. Separate required limits from recommendations and common diagnostics. For each row show the subject, expected condition, observed value and a labeled result (Pass, Error, Warning, Unknown, Pending or Not applicable). Explain missing evidence and offer a concrete fix for each problem. Mark dependent checks as not applicable with a reason after a load failure. Link the platform documentation. If a platform has no verified profile, say so and show common checks only. Never award a global score or guarantee.
- For [WhatsApp](https://developers.facebook.com/docs/whatsapp/link-previews/), include separate nonempty head checks for `og:title`, `og:description` and `og:url`, an absolute image URL and the three image recommendations above. Show original head placement within the first 300 KB as Unknown without original response bytes. The live DOM cannot prove byte position. Do not issue another request. Keep the 80-character description guidance separate from hard limits.

### Desktop presentation

Follow the Card Analysis boards for the warning grid and each selected card. Preserve the panel and dialog dimensions, preview artwork, numbered badges, footer, load summary and grid density.

1. **Metadata Inspector** — place a Phosphor status button beside the affected value, keeping Copy accessible. Anchor missing-field or resource findings to the root image row. Show common findings only.
2. **Image Overview** — place one compact status button between the tag and dimensions. Show the highest severity and total issue count for this declaration across scopes. Group details by Common and platform. Keep unused declarations inspectable.
3. **Social Cards Preview** — show a concise warning summary next to each affected platform heading, outside the simulations. Count shared findings once across visible variants. Identify variant-only issues in the corresponding caption. Keep unknown evidence separate. Never hide the image because of a recommendation.
4. **Card Analysis** — replace the grid inside the same desktop dialog. Keep the chosen simulation on the left with its platform, format and image ID. Place field sources and requirements on the right with independent scrolling as needed. Hover or focus a source row to highlight the corresponding preview element. Make the mapping readable without hover. Back or Escape restores the previous filters, theme, scroll position and keyboard focus. Close the active menu first. On page changes discard stale details and return to the refreshed grid if the card disappears.

For the Inspector and Overview, use a compact anchored popover for findings. Show a question icon without a count for unavailable evidence alone. Hide clean indicators. Escape dismisses details before the parent dialog. Keep the entire simulated card keyboard accessible with Enter and Space even without a badge. Use Phosphor icons, text labels and visible focus. Avoid nested interactive controls and accidental navigation to the simulated URL.

## 6. Documentation (planned)

Load [docs/resources.md](https://github.com/rubuqun/astro-og-inspector/blob/main/docs/resources.md) from the [raw main branch URL](https://raw.githubusercontent.com/rubuqun/astro-og-inspector/main/docs/resources.md) whenever this dialog opens. Do not add a 24-hour application cache. A resource-list change on GitHub must be usable without releasing the extension.

1. Parse the title, ISO last-updated date, section headings, linked list entries with descriptions, separator and footer link. Use a small parser with no new dependencies. Render text safely and accept only valid HTTPS destinations. Never execute supplied HTML.
2. Show Open Graph and Platforms sections. Each row contains the resource name, purpose, host and external-link indicator. Open links in a new tab. Keep the Open Graph protocol link at the bottom.
3. If fetching or parsing the remote file fails, show the copy shipped with the installed extension. Show a blue information panel above the list only in this state. Read the date from that copy.
4. Ensure the release contains the fallback. The current npm allowlist omits `docs/`. Include the specific file or bundle its contents and verify the packed artifact with the remote source unavailable.

Fallback copy example:

> **Using bundled documentation · Last updated Dec 14, 2026**
>
> We couldn’t load the latest links from GitHub, so you’re seeing the copy included with this extension.

## 7. Mobile Inspector (deferred)

Penpot already defines the mobile Social Card Previews layout on board 02. Implement the dedicated mobile interface and switching behavior in a later issue. In that mode, use a full-screen view with Back. Show all card variants, image captions and theme controls without the format or image filters. Do not change viewport breakpoints or existing narrow-screen behavior in #12.

## Engineering and review

- Follow the repository's [AGENTS.md](../AGENTS.md). The owner manages Git, issues, PRs, releases and architecture. The implementation agent edits only authorized files, runs relevant checks and reports limitations. Keep code, UI, comments, issues and PRs in English. Discuss decisions with the owner in Russian.
- Retain strict TypeScript, ESM, the Astro peer range `^7.5.1` and Node.js `>=22.23.4`. Prefer public Astro and native browser APIs. Preserve existing placement behavior. Avoid new frameworks, dependencies and speculative abstractions.
- Use the sibling `astro-playground` project with its relative file dependency and existing `astro-meta-tags` comparison integration. Keep local watch tooling in the playground. Run the extension's `npm run dev` and the playground's `npm run dev:inspector` for live testing. A rebuild can restart the server and close the panel.
- Use `npm run lint`, `npm run format:check`, `npm run typecheck` and `npm run build` for extension changes. Verify the playground production build when integration behavior changes. Inspect package contents when packaging changes. CI covers Node.js 22, 24 and 26. Distinguish browser tests from static or simulated checks.

### Acceptance checks by increment

| Check                                                                       | Expected result                                                                                                         |
| --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Panel with different OG and X titles and images                             | Both remain independent. Copy returns the full declared value.                                                          |
| Only one format, no tags, no image, broken image                            | Four distinct states. Missing data never creates synthetic metadata.                                                    |
| Repeated image tags with structured properties                              | Order and associations survive. Counts include repeated tags.                                                           |
| Configured site and missing site on a nested path                           | Headers stay local. Simulated cards use the intended URL. Local tag warnings remain independent.                        |
| Navigate, edit, reopen and change toolbar placement                         | Current page data only. No duplicate rows or listeners. Check the desktop reference size and shorter desktop viewports. |
| Images with similar filenames, version queries and long CDN paths           | Full image, host, version, size and date are comparable. Missing metadata stays distinct from load failure.             |
| Select one image, then change format                                        | Source IDs stay fixed. Nonmatching cards disappear. A one-card group becomes a single card.                             |
| Validation — four declarations, two selected, three variants sharing one ID | Four results in Overview. One shared finding per affected platform group. Selection stays unchanged.                    |
| Validation — declared height 600, actual 630, then correct the tag          | Show the mismatch and clear it without reloading the image.                                                             |
| Validation — WhatsApp 599,999 B, 600,000 B and unknown                      | Pass, warning and unavailable respectively. Check both sides of each platform threshold.                                |
| Validation — failed load, filters, navigation and keyboard dismissal        | No cascading size errors or stale findings. Escape closes details first.                                                |
| Mobile issue only — check 320, 375, 390 and 640 px                          | All formats remain accessible without mobile filters. No horizontal overflow.                                           |
| Documentation issue only — remote list reachable, offline, then reachable   | Remote list, dated release copy, then remote list on the next open.                                                     |
| Packaging and production playground                                         | The production site contains no inspector UI or services. Once Documentation ships, verify its packed fallback offline. |

For #12, compare the five desktop reference scenarios above. Check both themes, intersections with no matches, repeated URLs with distinct IDs, missing Twitter fields, long text and failed images. Verify Escape and focus after Back/Forward navigation, including a page with no tags. Check a nested page with and without `site` and with a custom `base`.

Use the existing calibration images `og.png` (1200 × 630), `twitter.png` (1200 × 600), `square.png` (1200 × 1200) and `portrait.png` (630 × 1200). Compare edge markers, center and aspect ratio. Add test scenarios only within the approved task scope.

### Background analysis acceptance checks

- Load a development page with the Inspector closed. Observe Analyzing, then the appropriate final icon. Verify mixed severity, unknown evidence alone, zero tags and recovery after a fix.
- Use four declarations pointing to two resources. Verify two unique loads, four results and one shared in-flight operation per resource. Open and close the panel mid-run. Verify progress, automatic completion and no extra requests or calculations on reopening, filtering or switching themes.
- Edit a title, change a query, replace a local file at the same URL and navigate during a slow load. Check targeted invalidation and rejection of stale responses. Verify timeouts settle and rapid updates coalesce.
- Compare all four icons at 20 px and the progress panel with boards 14–18. Verify accessible status, keyboard dismissal, toolbar overflow and graceful operation without the expected SVG target. Check that production pages start no analysis or related requests.

### Card Analysis acceptance checks

- Open a clean card and a failed card by mouse and keyboard. Both show the same source IDs as the grid. Back restores the exact grid context.
- With three WhatsApp variants and one oversized file, count one size warning. Show the measured bytes and the recommendation on each affected card. Unknown file size never passes.
- With a configured site and missing `og:url`, the derived URL remains visible while the metadata check fails. A rule for a missing tag must not pass because a fallback renders.
- Test independent X fallbacks, repeated identical values, an omitted layout field, an image crop and a truncated title. Preserve each exact source and full original value.

### Decisions still open

- Social Cards Preview — exact per-platform selection among multiple eligible images, fallback precedence beyond the agreed OG and Twitter rules, and crops for cases outside the mockups. Verify platform behavior before making fidelity claims.
- Special formats — platform applicability, required metadata and static layouts for Icon, Player and App. The three menu entries are in scope for #12.
- Mobile Inspector — breakpoint and transition behavior. Persistence across full reloads is optional and remains undecided.
- GitHub Sponsors destination and release timing. No automatic npm publication or older Astro support is included.
