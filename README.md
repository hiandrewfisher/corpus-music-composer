# Corpus Music Composer — physical corpus v4

[Open the standalone composer](https://hiandrewfisher.github.io/corpus-music-composer/).

## Run
No instrument imports, recorded sample bank, external API or General MIDI. Serve the repository over HTTP or open the GitHub Pages site. The worker generates original scores and renders coded acoustic mechanisms at 44.1 kHz. The required model data is bundled in the repository. A missing/corrupt model is an explicit error, not a fallback.

## Recovered corpus knowledge
The original Promo Bed Composer's `music-knowledge/compact.mjs`, `production-v9.mjs`, `model.json`, `native-arrangement.mjs`, and `studio-calibration.js` were copied from the original repository. The model includes 67 profiles, 56 detailed analyses, 40,164 harmonic observations, 17,225 broadband observations, 143,417 resonances, 156,068 harmonic relationships and 24,482 spatial windows. The original evidence distinguishes mixture-derived estimates from verified physical sources.

The independent composer now directly executes the original recordingDirection, jointDirection, V9.extend, pitchCost, chordWeight, phraseCells, compositionReview, melodyReview, thematicReview, noveltyReview, grammarReview, jointArrangement, ensembleDirection, performanceShape, shapeNotes, jointPerformance, finalPerformance, productionPlan, roleStrip, foregroundBalance, jointMix, pathPlan, finishAudio, measuredProduction, spectralAudit, V9.loudness and V9.master functions. Native-arrangement.mjs is archived for future direct integration; the standalone score engine remains responsible for note construction. The historical grammar contains 4,418 score reductions. The seven corpus families are mapped to the 18 requested genre categories with authored mappings.

## Acoustic synthesis
`modal-bank.json` contains losslessly compressed quantized physical response parameters fitted from 1,190 extracted candidate sound observations across 33 accessible recordings. 34 pitch/intensity states, 16 modal tracks, six residual noise bands, six control times per track, plus measured bandwidths, detunings and typical duration. Adler32 is checked at load. No source waveforms or recording-specific phase corrections. The earlier `acoustic-bank.json` contributes 88 piano key positions, 61 Raz positions, and eight additional pitched response states from Better Now and Deep Blue Sea.

`physical.mjs` renders continuously driven damped complex resonators with independent phase, time-varying force, stochastic excitation, dynamic envelopes, band-shaped residual sound, pitch/force-dependent response interpolation and original corpus pressure shaping. Recorded audio is not played. The seven fitted mechanisms are coarse functional groups, not seven verified physical instruments. Physical identity, quality, and full-reference accuracy remain unresolved; held-out amplitude-trajectory errors range from approximately 0.81 to 1.31, not the full stereo spectral comparator. The old 0.001 reference-reconstruction results required separate reference-specific controls and do not establish independent instrument fidelity.

## Production
Recovered corpus-dependent channel strips, compression, foreground protection, complementary EQ, original studio calibration for analogous roles, stereo microphone bleed and reflections, seeded damped eight-line room network and room modes, filtered reverb sends, bass mono control, saturation, master glue, and gated K-weighted loudness estimate with a -1 dB sample-peak ceiling. Reverb and production are independent of the physical instrument definitions. These are functional adaptations, not a claim of identical original room/plugin reconstruction.

## Recovered instrument archives (v4)
The supplied consolidated-instruments, a-sophisticated-place-modal-vocabulary, and instrument-study archives provide overlapping measurements: 1,234 pitched candidates, 548 inharmonic candidates, 617 broadband candidates, 35,719 modal trajectories, 252,251 modal observations, and 197,662 component observations. Archive-acoustic-rules.json contains register/duration-conditioned partial statistics and six-band relative phase observations. Two of eight time-frequency energy maps improved on pooled maps in both alternating temporal holdouts; only these two are active. Phase and transient-spectrum corrections are bounded, unvalidated priors, not isolated room measurements.

The engine separates lead and harmony tracks even when they use the same mechanism. It preserves foreground attacks when pitches overlap, applies musician-specific expression and timing, and uses original musicianship.js to rank actual scheduled notes. Exact candidate seeds are retained. The instrument bank is internal and no instrument audition controls are shown. Existing older history is preserved for novelty comparison, but previous versions cannot be reproduced exactly by v4.

## Validation
Run node test.cjs (or node test.cjs --all for full renders). The current report records 18 short symbolic tests and three 44.1 kHz stereo renders. The original musicianship score ranged from 44 to 65 in these short tests. This is not evidence of artistic excellence. Full 0.001 reconstruction, independent acoustic realism, complete prior physical model integration, and complete original arrangement/performance/production parity are not achieved.
