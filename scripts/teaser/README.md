# Pixel’s live show

The portfolio presents seven interactive scenes in real desktop windows. It uses the drawings in `public/images/idea-os`, the two project captures, the bilingual script and the local soundtracks in `public/media/show`. On a computer, the first mouse movement of a tab brings Pixel out to steal the arrow, and the visitor searches the folders for it. The show stops at each entry of `holds` in `show-script.ts` until the visitor makes a move. Between stops it runs off an independent foreground clock. At a stop Pixel speaks a direction from `prompts` (one MP3 each), points at the next move and reacts to what the visitor hovers. If browser audio is disabled, the same sequence continues with captions.

Run `node scripts/test-pixel-show.mjs http://localhost:8397/ar/` against an exported site served locally. Repeat with the English root URL. The test covers the theft, every stop, the arrow’s return, cancelling, click-through, touch, contact drafts and reduced motion.

Pixel's Arabic voice is Gemini TTS, `ar-eg-concierge-1`. `scripts/teaser/pixel-voice.mjs` holds each line with its delivery, records the lines in groups and cuts them apart; the finished lines are in `assets/voice` and `live-audio.py --language ar` builds the soundtrack from them offline. Recording needs `GEMINI_API_KEY` in `.env.local` and the free tier allows ten requests a day per model. The current lines come from `gemini-3.8-flash-lite-tts` (set `PIXEL_TTS_MODEL`), except `intro`, `ask` and `guard`, which come from `gemini-3.8-flash-tts`. English still uses Edge.

To regenerate dialogue, effect tracks and lip timing data, run `python scripts/teaser/live-audio.py --takes build/pixel-takes` from the repo root with edge-tts, Node and FFmpeg installed. A normal site build uses the finished tracks offline. The renderer sends the promotional copy to Edge for speech synthesis. Update both `show-script.ts` and the dialogue table when changing words or timings.

## Standalone trailer archive

The older 36-second MP4s remain standalone files. The website no longer loads a video player.

## Rebuild a film

Run these commands from the project root with Chrome, Node, project dependencies and FFmpeg with libx264 available. The first build provides the self-hosted Alexandria and Archivo fonts.

```sh
npm run build
node scripts/teaser/render.mjs ar
node scripts/teaser/render.mjs en
npm run build
```

For a quick visual check, pass a directory as the last argument, for example `node scripts/teaser/render.mjs ar build/teaser-proof`. That creates stills and leaves the finished media unchanged.

- `storyboard.mjs` draws six scenes using the site's original Pixel character sheets. Times within a scene are relative to its cut.
- `assets/` contains the spoken takes and project captures from the public SATT and center sites. The desktop center image comes from the portfolio's project captures. The dashboard is a motion graphic.
- `voice.mjs` trims the Arabic and English takes at speech pauses and places each phrase and caption on the 36-second timeline. Speech was synthesized with Shakir (Egyptian Arabic) and Andrew Multilingual (US English). The original takes are included for offline editing.
- `foley.mjs` synthesizes the stereo effects from a fixed seed. The mix contains dialogue and effects only.


