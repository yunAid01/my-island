# Winter graphic reference: first hour (2026-12-25)

Source: [12-hour original reference supplied by the user](https://www.youtube.com/watch?v=prBDBa7h0Bg&t=2s). Sampled **120/120** official visual storyboard stills at 30-second intervals, 00:00-59:30, 320×180. The user narrowed the scope to the first hour. Four timestamped local contact sheets were reviewed; no video/audio downloads or external game assets were included in the repository.

## Observed visual details (not claims about motion/physics)
- 00:30, 05:30, 11:30, 24:30: deep blue snow and warm house windows, bounded paths; snow caps form natural clusters with dark branches/trunks beneath.
- 05:00, 18:00, 21:00, 23:00: controlled pale coast foam, deep dark water, exposed soft-edged rock shelves. Fish silhouettes and distinct ripples are readable at night.
- 06:30-10:30, 51:30-53:30: inventory items have individual readable silhouettes; group spacing and color are more important than extra buttons.
- 22:00-22:30: interior has warm local pools of light, clear player outline, timber and contact shadows. 38:00-39:30: cafe pendants light the counter with warmer tones than the rear wall. 44:00-44:30 and 54:00-55:00: objects and counter activity read clearly in a compact interior. Reserve the exact external design for reference only.
- 27:30-29:30: cozy plaza seats and warm facade against cool night; visually reviewed stills only. No music or audio sampled.
- 32:00-37:00, 45:30-48:00: snow, dug-soil circles and paths remain visually distinct; exact actions and durations cannot be inferred from stills.

## Independent improvement
Resident cottages only: preserve all five original room footprints, furniture, player movement, activities and save rules. Replace repeated floor plank geometry with one shared 512px original timber atlas, seam/knots/variation, subtle warm baked wall and floor bounce, day/night window colors and local light at entry. The procedural atlas avoids new external assets; no new real-time point lights. Compare 10 fixed camera renders across the five room themes, desktop 1280×720 at 05:00 KST and mobile 390×844 at 15:00 KST. In those isolated scenes, each candidate saves one draw and 9,294-12,462 triangles versus baseline; up to three additional small cached textures across day/night. Actual sustained-device FPS is untested. Do not conflate these isolated metrics with whole-world performance.

Keep Claude's lighting/roads/HUD/fishing work separate from cottage-shell and cottage-floor, then integrate and run the complete verification suite.
