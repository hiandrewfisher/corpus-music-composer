# Corpus Music Composer
A standalone browser application for original instrumental music beds. [Open the application](https://hiandrewfisher.github.io/corpus-music-composer/).

## Run
Serve this directory with any static HTTP server (for example `python3 -m http.server 8765`), then open `http://localhost:8765/`. No API key, build step, third-party runtime, or Promo Bed Composer dependency. GitHub Pages is configured to serve main / root. Generation and stereo rendering execute in a dedicated worker.

Choose one of 18 styles, 6–180 seconds, and intensity. Generate uses cryptographically generated seeds and rejects locally recorded fingerprints. Reproduce deliberately regenerates a selected seed. Determinism is version-specific; there is no mathematical guarantee of global uniqueness or artistic quality. Download a 44.1 kHz 16-bit stereo WAV, event JSON, or local listening ratings.

## What is learned
`grammar.json` contains counts derived from 4,418 historical score reductions, including 410 Bach pieces, 431,753 note observations and 68,394 chord changes. The sources are the existing archived historical score data (Ryan 1883, Aird 1782, O'Neill 1903, Bach and a small number of other historical composers); these are not modern recording transcripts. The archive was previously stored in the old project's lib/c00–c20.json. No score library or old engine is required at runtime. Counts rather than source note sequences are distributed here. See composer metadata in grammar.json. Source reductions may include algorithmic harmony. Popularity and genre weights are not learned from this material; the collection is heavily weighted toward traditional music.

The composer evaluates competing chord paths, note-to-note and contextual interval probabilities, phrase statements/answers/contrasts/returns, common-tone voice leading, lower supporting harmonies, dynamic arrangement, and deterministic performance variation. Genre tempo, groove, instrument-role, reverb and articulation mappings are authored heuristics, not learned genre classifiers. The seed is used to select possibilities, not to replay whole source tunes.

## Acoustic bank
`acoustic-bank.json` documents compact quantized per-key piano attack/sustain partial magnitudes derived from Better Now (piano-only) and key-specific weighted modal magnitudes and envelopes derived jointly from Ganymede and Morning Sunbeams. 88 piano key positions (78 with observed events), 61 Raz key positions. These are normalized 12-partial summaries, not the original full-resolution dictionaries. Other effective profiles in engine.js are compact priors from recent corpus analyses, with handcrafted percussion excitation, envelopes and room processing. Role names (bow, air, pluck) are functional synthesis descriptions, not verified physical instrument identities. No reference waveforms, exact spectral correction controls, original audio, MIDI patches, or prerecorded samples are published here. The library is incomplete relative to all 67 references. The previous reference reconstruction threshold of 0.001 was reached with reference-specific controls, not this renderer. No original-track spectral accuracy or professional-quality claim is made.

## Validation
Run `node test.cjs`. The checked-in test-report.json records 216 deterministic/distinct composition tests across all 18 genres, 18 full-rate six-second renders and a full-rate 60-second render. Checks cover finite output, note bounds, final harmonic resolution, repeated-seed equality, and fingerprint diversity, not aesthetic quality. Listening validation remains necessary. The quality-rating export is for future offline calibration; ratings do not automatically train the application.

## Files
- index.html: user interface, player, history, ratings and export
- engine.js: full composition and synthesis implementation
- worker.js: off-main-thread generation
- grammar.json: historical relationship counts
- acoustic-bank.json: compact measured acoustic data and provenance
- test.cjs and test-report.json: runnable validation and recorded results
