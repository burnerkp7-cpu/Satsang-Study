# Group-3-kishan-em-

Satsang Study opens on an exam-level picker. Choosing a level opens its study dashboard. From inside the study area, select the Satsang Study logo to return to the picker or Home to return to your current dashboard. The theme button saves your light or dark preference on this device.

## Run locally

From this directory, run `python3 -m http.server 8000 --bind 127.0.0.1` and open [Satsang Study](http://127.0.0.1:8000/).

## Opening screen artwork

Both themes use the same interactive level cards. The backgrounds were generated with built-in ImageGen from the dashboard reference and saved as WebP.

<details>
<summary>Artwork prompts</summary>

- `assets/temple-welcome.webp` — Use case: precise-object-edit. Produce the clean background photograph for this Satsang Study website design. The reference image is the edit target. Remove ALL website interface elements, including top header and brand, all text, all card frames and buttons, all gold illustrations, divider, and footer. Fill those areas naturally with the original background scene. Preserve the reference composition, camera framing and diffuse dreamy blur: warm dusk around a carved Hindu mandir complex beside reflective water, main ornate central temple tower near x=14 percent on the left side, secondary temple wing at the far right, a very open soft muted warm peach and plum area through the central 60 percent for the website overlay, glowing golden windows and reflections, lilac-mauve clouds, and small soft pink foreground blossoms in both bottom corners. The waterline is approximately halfway down the frame. The original color range is muted sunset peach, antique rose, and soft lavender shadows with touches of deep plum, plus warm amber lamps. Preserve soft-focus cinematic photography and subtle atmospheric texture. Landscape 16:9. Edge-to-edge photograph only. No text, no typography, no ornaments superimposed, no boxes, no borders, no people.
- `assets/temple-welcome-night.webp` — Use case: precise-object-edit. Create the clean background artwork for the exact Satsang Study dark appearance shown in the supplied screenshot. Remove every layer of the UI from this image: the translucent navigation bar, brand and moon button, the heading, lotus and rules, seven glass cards including their outlines, all gold icons and their glows, all labels, and footer. Inpaint those areas with the underlying sky, mandir, lake, and reflections. Keep the scene outside those areas as close to the reference as possible: same wide 16:9 crop, deep ink indigo top, muted violet and lavender atmosphere near the horizon, soft-focus stone Hindu mandir with its tall main tower at about 14 percent across, illuminated wing on the far right, glowing warm amber lights and long reflections, waterline near the vertical midpoint, pink foreground flowers at the lower corners. The center is quiet open sky and water and dark enough for cream text. Keep the light halos around the temple lights, cinematic field of focus, and the reference’s balanced indigo and amber palette. No interface, text, icons, ornaments, frame, moon, people, or added objects. Output only the edge-to-edge photograph.

</details>
