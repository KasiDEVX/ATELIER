# Sound effects

The runtime uses bundled, original sound assets only; it never sends a Gemini
request on answer submission or rewards. Missing assets are safely skipped.
The account menu exposes a browser-local Sound effects switch. Muting also
stops active playback immediately, and the preference survives reload.

## Asset checklist

Generation should use the requested Gemini/Google generation workflow if it
supports original, non-verbal sound effects. The existing Gemini text mentor
implementation does not expose a sound-effect generation API; documented Gemini
TTS creates speech and Lyria creates music, not a dedicated UI foley endpoint.
No paid API calls were made. Do not put API keys in client-side configuration.
If Google adds a suitable tool or provides these original assets, export each
clip as a small MP3 and place it in `src/assets/sounds/`:

| Exact filename | Original sound prompt | Target |
| --- | --- | --- |
| correct.mp3 | A single clean, soft, bright affirmative tick with a little resonant lift, no voices or background music. | 0.15–0.4s |
| incorrect.mp3 | A gentle muted low tap, neutral rather than punishing, no voices or background music. | 0.15–0.3s |
| quest-complete.mp3 | A satisfying original warm metallic forge tap with a short rising resonance, no voices or existing melody. | 0.5–0.8s |
| achievement.mp3 | A refined original soft gold shimmer and bell-like release, no voices or existing melody. | 0.5–1s |
| rank-up.mp3 | A slightly richer original triumphant shimmer and resonant impact, no voices or existing melody. | 0.8–1.2s |

Normalize volume to be comfortable at modest playback levels, ensure no
clipping or long tail, audition each clip, and rebuild. Aim for less than 50 KB
per clip. Check playback from a user action (browsers can block autoplay),
and check that mute survives reload and that achievement/rank feedback plays
only on newly earned rewards.

## Original Gemini cues (December 2026)

Gemini Pro's Create music mode produced an original instrumental sound sheet,
downloaded by Kasi as Moment_of_Success.mp3. Five short cues were trimmed from
that source, with fades and conservative gain; the incorrect tone was
softened with a low-pass filter. The original source remains in the sounds
folder, but only the five exact cue filenames are included in the Vite asset
manifest, so the 1.44 MB source track is not sent in the app bundle.

| File | Source start | Clip length |
| --- | ---: | ---: |
| correct.mp3 | 2.43 s | 0.29 s |
| incorrect.mp3 | 3.65 s | 0.29 s |
| quest-complete.mp3 | 5.89 s | 1.18 s |
| achievement.mp3 | 10.74 s | 1.55 s |
| rank-up.mp3 | 54.98 s | 2.10 s |

The generation did not keep all five cues isolated at the requested times;
the selected cuts use the distinct transients and musical stingers actually
present. Do not treat the original minute-long track as a UI effect.
