# Corpus Music Composer — recorded corpus v2

[Open the composer](https://hiandrewfisher.github.io/corpus-music-composer/).

## Run
Import the private `private-corpus-bank-v2.json.gz` supplied separately. The file is decoded locally in the worker; the source-derived recordings are not hosted in this public repository. No remote sample fetches, default tones, GM patches, oscillators, or fallback synthesis. Missing or insufficient samples cause an explicit error. Serve the repository through a static HTTP server, or use GitHub Pages.

## Corpus
The private bank contains 1,190 extracted audio events from 33 accessible reference titles, in 83 provisional acoustic clusters (not physical-instrument identifications). It also contains 64 production-profile records for 63 distinct titles, including earlier archived analyses. The 33 raw sources provide 13,385 candidate note events and 519 estimated chord changes. These estimates are not ground-truth transcriptions. The remaining audio was unavailable to this run; complete 67-title raw coverage is not claimed.

The composition engine combines contextual modern observations with the existing 4,418 historical scores (431,753 notes and 68,394 chord changes). It generates original phrases, voice-leading and arrangements. Every musical role is rendered from recorded corpus events, with pitch-range checks, sample selection, overlap-add extension, release shaping and measured six-band stereo balance. Source IDs and actual pitch shifts are reported in exported provenance. Existing recorded ambience is retained rather than claimed as a separately recovered room model.

## Tests
`node test.cjs` verifies deterministic historical composition. `node test.cjs /path/to/private-corpus-bank-v2.json.gz` additionally exercises the full combined grammar and recorded renderer across all 18 genres. The checked-in report describes tests actually completed, not aesthetic certification.

The private bank may contain source-separation bleed. Playback is not proof of exact physical instrument recovery or professional musical quality. Confirm rights before distributing music containing source-derived samples. No claim of 0.001 spectral reconstruction error is made for this version.
