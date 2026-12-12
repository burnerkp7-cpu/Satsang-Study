# Group-3-kishan-em-

Satsang Study opens on an exam-level picker. Choosing a level opens its study dashboard. From inside the study area, select the Satsang Study logo to return to the picker or Home to return to your current dashboard. The theme button saves your light or dark preference on this device.

## Run locally

From this directory, run `python3 server.py` and open [Satsang Study](http://127.0.0.1:8000/). The app uses Python 3.9 or later, SQLite from the standard library, and the system’s IANA time-zone data.

## Study progress

The dashboard shows progress for the selected exam level. The weekly chart counts answers from finished practice tests and retakes, starting on Monday in the browser’s time zone. The question count and accuracy include all saved sessions. The coverage ring measures how many distinct questions in the current question bank you have answered at least once.

Progress is stored in `.satsang-data/progress.sqlite3` and associated with an anonymous browser profile. You can choose a different database with `python3 server.py --db /path/to/progress.sqlite3`. A failed save is queued in the browser and retried with the original completion time. Previous versions stored aggregate statistics without dates, so the chart starts with the first session saved by this server.

The browser submits completed attempts to `POST /api/progress` and reads the selected level’s totals and weekly activity from `GET /api/progress`. Both requests send an anonymous profile ID in the `X-Study-Profile` header. The server accepts repeat submissions of the same attempt ID without counting them twice.

## Digital library

From your study dashboard, choose **Read and Study** to see the books in your current exam level. Each **Read** button opens the official PDF in the app. The reader also offers the original PDF and a way to set up practice for that book.

## Opening screen artwork

Both themes use the same interactive level cards. The backgrounds were generated with built-in ImageGen from the dashboard reference and saved as WebP.

<details>
<summary>Artwork prompts</summary>

- `assets/temple-welcome.webp` — Use case: precise-object-edit. Produce the clean background photograph for this Satsang Study website design. The reference image is the edit target. Remove ALL website interface elements, including top header and brand, all text, all card frames and buttons, all gold illustrations, divider, and footer. Fill those areas naturally with the original background scene. Preserve the reference composition, camera framing and diffuse dreamy blur: warm dusk around a carved Hindu mandir complex beside reflective water, main ornate central temple tower near x=14 percent on the left side, secondary temple wing at the far right, a very open soft muted warm peach and plum area through the central 60 percent for the website overlay, glowing golden windows and reflections, lilac-mauve clouds, and small soft pink foreground blossoms in both bottom corners. The waterline is approximately halfway down the frame. The original color range is muted sunset peach, antique rose, and soft lavender shadows with touches of deep plum, plus warm amber lamps. Preserve soft-focus cinematic photography and subtle atmospheric texture. Landscape 16:9. Edge-to-edge photograph only. No text, no typography, no ornaments superimposed, no boxes, no borders, no people.
- `assets/temple-welcome-night.webp` — Use case: precise-object-edit. Create the clean background artwork for the exact Satsang Study dark appearance shown in the supplied screenshot. Remove every layer of the UI from this image: the translucent navigation bar, brand and moon button, the heading, lotus and rules, seven glass cards including their outlines, all gold icons and their glows, all labels, and footer. Inpaint those areas with the underlying sky, mandir, lake, and reflections. Keep the scene outside those areas as close to the reference as possible: same wide 16:9 crop, deep ink indigo top, muted violet and lavender atmosphere near the horizon, soft-focus stone Hindu mandir with its tall main tower at about 14 percent across, illuminated wing on the far right, glowing warm amber lights and long reflections, waterline near the vertical midpoint, pink foreground flowers at the lower corners. The center is quiet open sky and water and dark enough for cream text. Keep the light halos around the temple lights, cinematic field of focus, and the reference’s balanced indigo and amber palette. No interface, text, icons, ornaments, frame, moon, people, or added objects. Output only the edge-to-edge photograph.

</details>

## Dashboard artwork

The dashboard uses `assets/temple-dashboard.webp` for light mode and `assets/temple-dashboard-night.webp` for dark mode. Both were generated with built-in ImageGen from the corresponding dashboard references.

<details>
<summary>Dashboard artwork prompt</summary>

The reference theme was `warm sunset` for the light artwork and `darker late dusk` for the dark artwork.

```text
Use case: precise-object-edit. Extract only the clean photographic backdrop for the Satsang Study dashboard from the supplied {reference theme} reference. Remove every drawn layer of the website UI, including nav bar and buttons, line across the top, logo, headline, lotus and thin rules, all translucent dashboard panels and borders, progress ring and chart bars, gold illustrations, numbers, labels and quote. Inpaint the covered scene and keep the original framing, atmosphere, object positions and photographic style. The grand, ornate Hindu mandir and its flag stand prominently on the RIGHT THIRD, above thoughtfully manicured gardens and walkways in the lower half. The complete tall temple tower and most of the right structure remain visible. The left and central regions stay quiet, with a broad textured dusky sky and warm peach, salmon and violet sunset clouds; no foreground structure. Gentle amber temple windows, with rich shadows over the green lawn and soft pink out-of-focus flowers framing the extreme bottom corners. Preserve the brightness and palette of this exact {reference theme} reference. Wide landscape roughly 3:2, edge to edge photograph only, no website interface, type, illustrations, people, frames, watermarks or icons.
```

</details>

## Library artwork

The library uses `assets/temple-library.webp` for light mode and `assets/temple-library-night.webp` for dark mode. Both were generated with built-in ImageGen from the corresponding library references.

<details>
<summary>Library artwork prompt</summary>

The reference theme was `warm lilac and peach twilight` for the light artwork and `dark late twilight` for the dark artwork.

```text
Use case: precise-object-edit. Reconstruct the clean photographic backdrop behind this Satsang Study library screen, using the supplied {reference theme} reference as the exact framing and lighting target. Remove the entire web interface including all type, headings, logo, navigation, lines, lotus ornament, three translucent cards including borders, all Read buttons, and footer if present. Inpaint under those layers with the existing sky and setting. Keep the same edge-to-edge wide 16:9 composition and perspective: quiet open {reference theme} sky over the LEFT HALF, distant foliage and a small stone pavilion near center-right, the highly detailed ornate carved stone mandir entrance on the RIGHT, concentric arches and deep stone texture, tall glass doors and windows lit golden amber, and a wet stone courtyard in the lower quarter reflecting the orange sky and glowing lights. Preserve the color and brightness of the reference for this specific theme. No people, graphical elements, letters, logos, ornaments imposed over the sky, boxes or text. Only the continuous photoreal background.
```

</details>
