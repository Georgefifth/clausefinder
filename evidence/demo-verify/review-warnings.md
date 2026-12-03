# Demo Verification Notes (attempt 1/2)

L1 failed (1 failure(s)). At most 1 repair round(s) remaining.

## Checks
- [PASS] `streams_and_resolution`: observed="1920x1080, dur=117.0s" (expected: video+audio, width>=1280, dur>1s)
- [PASS] `decode_clean`: observed="clean" (expected: 0 decode errors)
- [PASS] `voice_silence_gap`: observed="1.076s (8 gaps)" (expected: PASS<=1.5s, hard FAIL>3.0s)
- [PASS] `loudness_lufs`: observed="-16.24 LUFS, peak -1.47 dBTP" (expected: target -16 +-2.5 LUFS, peak <=0 dBTP)
- [PASS] `product_first_entry`: observed="12.93s" (expected: <= 45.0s before live UI)
- [PASS] `live_product_ratio`: observed="52.4%" (expected: >= 50% target (FAIL < 42%))
- [PASS] `narration_wpm`: observed="138.4 WPM" (expected: target 135-175 WPM (FAIL <115 or >195))
- [PASS] `spotlight_bounds`: observed="all in bounds" (expected: all rects within [0..100]%)
- [FAIL] `srt_sidecar`: observed="0 cues" (expected: >= 1 subtitle cue)

Inspect 24-frame contact sheet: `/home/yap/Hack/devwoc/evidence/demo-verify/contact-24.jpg`
