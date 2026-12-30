# Group-3-kishan-em-

Satsang Study opens on an exam-level picker. Choosing a level opens its study dashboard. From inside the study area, select the Satsang Study logo to return to the picker or Home to return to your current dashboard. The theme button saves your light or dark preference on this device.

## Run locally

From this directory, run `python server.py` and open [Satsang Study](http://127.0.0.1:8000/). The app uses Python 3.9 or later, SQLite from the standard library, and IANA time-zone data. This built-in server is for localhost use; do not expose it directly to the public internet.

## Study progress

The dashboard shows progress for the selected exam level. The weekly chart counts answers from finished practice tests and retakes, starting on Monday in the browser’s time zone. The question count and accuracy include all saved sessions. The coverage ring measures how many distinct questions in the current question bank you have answered at least once.

Practice and reading progress is stored locally in `.satsang-data/progress.sqlite3` for this browser profile. You can choose a different database with `python server.py --db C:\path\to\progress.sqlite3`. A failed practice save is queued in the browser and retried with the original completion time. Previous versions stored aggregate statistics without dates, so the chart starts with the first session saved by this server.

The browser submits completed attempts to `POST /api/progress` and reads the selected level’s totals and weekly activity from `GET /api/progress`. These endpoints use the `X-Study-Profile` browser identifier. The server accepts repeat submissions of the same attempt ID without counting them twice.

## Digital library

From your study dashboard, choose **Read and Study** to see the books in your current exam level. Each **Read** button opens the official PDF in the app's PDF.js reader. The reader offers page navigation, zoom, the original PDF, and a way to set up practice for that book.

The reader uses PDF.js 3.11.174 from cdnjs (Apache-2.0; [license](https://github.com/mozilla/pdf.js/blob/v3.11.174/LICENSE)) and fetches study-book PDFs through the local server. The server proxy accepts only BAPS ExamBooks PDF URLs and rejects files larger than 64 MiB. Run the app through `python3 server.py`; opening `index.html` directly does not provide the PDF proxy or profile-backed progress.

The reader counts a page as viewed when at least 20% of it is visible in the reader, then saves the unique viewed-page count and percentage to the anonymous browser profile. This is a page-view estimate, not proof that someone read or understood the page. Progress is stored in `.satsang-data/progress.sqlite3`; if a save fails, it is queued in that browser and retried when the book is opened again.

Reading tracking applies to study books only; exam-paper PDFs remain in the browser's built-in viewer.

## Opening screen artwork

The opening screen is permanently dark and uses the same interactive level cards over the supplied Robbinsville Akshardham sunset photograph in `assets/akshardham-robbinsville-dusk.png`. Its theme control is available on the study pages instead. The previous AI-art prompts below are kept only as archival notes.

<details>
<summary>Archived AI-art prompts (not used by the current site)</summary>

- `assets/temple-welcome.webp` — Use case: precise-object-edit. Produce the clean background photograph for this Satsang Study website design. The reference image is the edit target. Remove ALL website interface elements, including top header and brand, all text, all card frames and buttons, all gold illustrations, divider, and footer. Fill those areas naturally with the original background scene. Preserve the reference composition, camera framing and diffuse dreamy blur: warm dusk around a carved Hindu mandir complex beside reflective water, main ornate central temple tower near x=14 percent on the left side, secondary temple wing at the far right, a very open soft muted warm peach and plum area through the central 60 percent for the website overlay, glowing golden windows and reflections, lilac-mauve clouds, and small soft pink foreground blossoms in both bottom corners. The waterline is approximately halfway down the frame. The original color range is muted sunset peach, antique rose, and soft lavender shadows with touches of deep plum, plus warm amber lamps. Preserve soft-focus cinematic photography and subtle atmospheric texture. Landscape 16:9. Edge-to-edge photograph only. No text, no typography, no ornaments superimposed, no boxes, no borders, no people.
- `assets/temple-welcome-night.webp` — Use case: precise-object-edit. Create the clean background artwork for the exact Satsang Study dark appearance shown in the supplied screenshot. Remove every layer of the UI from this image: the translucent navigation bar, brand and moon button, the heading, lotus and rules, seven glass cards including their outlines, all gold icons and their glows, all labels, and footer. Inpaint those areas with the underlying sky, mandir, lake, and reflections. Keep the scene outside those areas as close to the reference as possible: same wide 16:9 crop, deep ink indigo top, muted violet and lavender atmosphere near the horizon, soft-focus stone Hindu mandir with its tall main tower at about 14 percent across, illuminated wing on the far right, glowing warm amber lights and long reflections, waterline near the vertical midpoint, pink foreground flowers at the lower corners. The center is quiet open sky and water and dark enough for cream text. Keep the light halos around the temple lights, cinematic field of focus, and the reference’s balanced indigo and amber palette. No interface, text, icons, ornaments, frame, moon, people, or added objects. Output only the edge-to-edge photograph.

</details>

## Study and game screens

Practice, readers, games, and overlays share the glass surfaces and typography in `workspace.css`. Study and game backgrounds now use the supplied real photographs `assets/akshardham-robbinsville-courtyard.webp` and `assets/akshardham-robbinsville-dusk.png`.

<details>
<summary>Sunset artwork prompt</summary>

This prompt documents the former AI background, which is no longer used.

```text
Create a single ultra-realistic full-frame architectural photograph, landscape 16:9, for a Satsang Study background. Match the natural carved Hindu mandir materials in the supplied approved reference as a photographic style cue, with a new composition. A real-world BAPS-inspired mandir sandstone colonnade at warm late sunset, photographed from the courtyard on a 35 mm full-frame architectural lens, horizon and perspective corrected. At the far right edge, a real finely chiseled temple doorway and columns with natural tiny wear and seams in the sandstone. Courtyard gently catching amber sunset light, quiet soft lavender and pale peach sky over the left and center two thirds. Sparse garden greenery, minor roughness and realistic reflection on damp sandstone only where it would actually collect. Shadows and the sun's direction consistent. Calm, editorial-grade photograph with subtle optical depth and authentic materials, believable exposure and contrast, no HDR halos or oversaturation. Crucial: it must look like on-location architecture photography. No illustration, CGI, fantasy architecture, invented decorative symbols, text, people, UI, borders, or logo. Keep the center and left visually calm so a glass UI can sit over them. Sunset, not daylight or golden fantasy.
```

</details>

## Dashboard artwork

The dashboard uses the supplied courtyard photo in light mode and the supplied dusk photo in dark mode. The former AI background prompt below is retained for reference only.

<details>
<summary>Archived dashboard AI-art prompt</summary>

The reference theme was `warm sunset` for the light artwork and `darker late dusk` for the dark artwork.

```text
Use case: precise-object-edit. Extract only the clean photographic backdrop for the Satsang Study dashboard from the supplied {reference theme} reference. Remove every drawn layer of the website UI, including nav bar and buttons, line across the top, logo, headline, lotus and thin rules, all translucent dashboard panels and borders, progress ring and chart bars, gold illustrations, numbers, labels and quote. Inpaint the covered scene and keep the original framing, atmosphere, object positions and photographic style. The grand, ornate Hindu mandir and its flag stand prominently on the RIGHT THIRD, above thoughtfully manicured gardens and walkways in the lower half. The complete tall temple tower and most of the right structure remain visible. The left and central regions stay quiet, with a broad textured dusky sky and warm peach, salmon and violet sunset clouds; no foreground structure. Gentle amber temple windows, with rich shadows over the green lawn and soft pink out-of-focus flowers framing the extreme bottom corners. Preserve the brightness and palette of this exact {reference theme} reference. Wide landscape roughly 3:2, edge to edge photograph only, no website interface, type, illustrations, people, frames, watermarks or icons.
```

</details>

## Library artwork

The library uses the supplied dusk photo in light mode and the supplied courtyard photo in dark mode. The former AI background prompt below is retained for reference only.

<details>
<summary>Archived library AI-art prompt</summary>

The reference theme was `warm lilac and peach twilight` for the light artwork and `dark late twilight` for the dark artwork.

```text
Use case: precise-object-edit. Reconstruct the clean photographic backdrop behind this Satsang Study library screen, using the supplied {reference theme} reference as the exact framing and lighting target. Remove the entire web interface including all type, headings, logo, navigation, lines, lotus ornament, three translucent cards including borders, all Read buttons, and footer if present. Inpaint under those layers with the existing sky and setting. Keep the same edge-to-edge wide 16:9 composition and perspective: quiet open {reference theme} sky over the LEFT HALF, distant foliage and a small stone pavilion near center-right, the highly detailed ornate carved stone mandir entrance on the RIGHT, concentric arches and deep stone texture, tall glass doors and windows lit golden amber, and a wet stone courtyard in the lower quarter reflecting the orange sky and glowing lights. Preserve the color and brightness of the reference for this specific theme. No people, graphical elements, letters, logos, ornaments imposed over the sky, boxes or text. Only the continuous photoreal background.
```

</details>
