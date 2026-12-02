# growthZ.ai — Home v2 (GSAP)

Homepage redesign built from `growthZ.ai — Website Brief.pdf` (§6.1 section order, §5 tokens/tones/motion), styled toward an Awwwards SaaS feel.

Files: `index.html` · `assets/styles.css` · `assets/main.js` · `assets/icons/` (brand + ui sources) · `tools/build_sprite.py` · `tools/sync.sh`

## Icons
- **Brand logos** are the official full-colour marks (Iconify `logos` set; simple-icons paths for Snapchat, Amazon, BigQuery, HubSpot, Stripe, recoloured to brand colours). They always sit on white tiles so they stay accurate on dark bands.
- **UI icons** are Lucide outlines with `stroke-width="3"` + `vector-effect="non-scaling-stroke"`, so every line renders at exactly 3 px at any size.
- After adding an SVG to `assets/icons/`, run `python3 tools/build_sprite.py`. It injects the inline sprite between `<!--sprite:start-->` and `<!--sprite:end-->`.

## Motion
GSAP 3.13 (ScrollTrigger, SplitText, CustomEase, MotionPathPlugin) + Lenis 1.1.13 smooth scroll (lerp 0.075), all from jsDelivr.
Eases follow the brief: `gz` = cubic-bezier(.23,1,.32,1) for entrances, `gzio` = (.77,0,.175,1) for on-screen moves, linear only for constant motion (marquees, pulses, progress bars).
`prefers-reduced-motion` (or `?static`) skips the loader and Lenis and shows final states.

| Section | Motion |
|---|---|
| Loader | gradient Z draws, 0→100 counter, panel lifts. Plays once per session (`?intro=1` forces it) |
| Hero | masked word reveal; channel word blur-crossfades every 3 s while its logo settles from a slight turn; window tilts 26°→12° on load, then flattens on scroll; cards drift with the pointer and parallax on scroll; KPIs count up; Genius copy types in |
| Statement | words light up as you scroll (scrubbed) |
| Platform flow | lines draw on scroll, nodes light in order, pulses travel products → brain → channels |
| Explorer | auto-advances every 7 s with a progress fill (only in view, pauses on hover/focus, stops for good on first click); blur crossfade between demos, each with its own build-in |
| Solutions | tab indicator slides; cards swap with a stagger; a spotlight follows the pointer inside each card |
| Rainbow + Opus | prompt types, then creatives reveal by clip-path; reel loops while in view |
| Before / after | timeline fills with scroll and lights each step |
| Results | 6 s auto-rotate with progress bar; pauses on hover/focus; no autoplay on mobile |
| Connectors | two belts moving opposite ways; one smoothed speed per frame (scroll speed adds up to 4×, scroll direction steers them, hover glides a belt to a stop) |
| Footer | wordmark rises letter by letter with scroll |

Rules kept: GSAP owns `transform` wherever it animates, so CSS transform transitions are switched off on magnetic buttons and on solution cards while they tween. Two tweens never drive the same property on one element: the intro moves `.hero__horizon`, while the scroll parallax moves its children.

## Review URLs
`?ex=genius|rainbow|opus|wildcard|thrive|hawkeye` · `?sol=industry|business|need` · `?r=0|1|2` · `?open=products|solutions|resources|company` · `?nav=solid` · `?tbc=1` (outlines every placeholder metric/quote) · `?static`

## Preview
The preview server can't read `~/Documents`, so run `tools/sync.sh <scratchpad>/gz-v2-preview` and start launch config `growthz-home-v2` (port 8782).

## Not done yet
- Mobile burger sheet (the burger icon is there, but the sheet isn't built)
- Every metric, quote and client stat is still a placeholder (`data-tbc`), as the brief requires until confirmed
- Ad creatives are CSS compositions; swap in real Rainbow/Opus output when it exists
