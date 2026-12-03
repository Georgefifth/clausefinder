# Real-input fixtures (processes_user_input)

The app processes arbitrary pasted text. These fixtures are real public documents fetched on 2026-12-03 (converted to plain text in `evidence/ruleset-validation/corpus/`) plus negative and edge inputs. They are exactly the documents the ruleset was validated against (`evidence/ruleset-validation/report.md`), and the same ones the UI was driven with end to end. The engine-side ground truth is asserted on every `npm test` run (`scripts/smoke-ruleset.ts`).

- case 1 — Discord Terms of Service (positive: the representative case; expects ARB-1, ARB-4, CAW-1, IND-1, TRM-1 among the findings). Source: https://discord.com/terms (fetched 2026-12-03; text: `corpus/discord.txt`, 9,769 words).
- case 2 — Microsoft Services Agreement (positive: binding arbitration + individual-claims-only). Source: https://www.microsoft.com/en-us/servicesagreement (fetched 2026-12-03; text: `corpus/microsoft.txt`, 17,891 words — also the large-paste performance case).
- case 3 — Steam Subscriber Agreement (positive: unilateral amendment "at any time", termination without notice). Source: https://store.steampowered.com/subscriber_agreement/ (fetched 2026-12-03; text: `corpus/steam.txt`, 7,726 words).
- case 4 — Spotify Terms of Use (positive: 1-year claim deadline, trial converts to paid, moral rights waived). Source: https://www.spotify.com/legal/end-user-agreement/ (fetched 2026-12-03; text: `corpus/spotify.txt`, 6,814 words).
- case 5 — Apple Media Services Terms and Conditions (positive: indemnification, perpetual royalty-free content licence). Source: https://www.apple.com/legal/internet-services/itunes/us/terms.html (fetched 2026-12-03; text: `corpus/apple.txt`, 8,647 words).
- case 6 — Google Terms of Service (positive: exclusive venue "resolved exclusively in the courts of Santa Clara County", liability capped at US$500). Source: https://policies.google.com/terms (fetched 2026-12-03; text: `corpus/google.txt`, 4,725 words).
- case 7 — negative: benign ordinary prose ("winter market", 317 characters, `evidence/fixtures/benign-prose.txt`) — engine-verified to produce 0 findings; used for the no-flags UI state.
- case 8 — edge: an 11-character paste ("Too short.") — below the 200-character minimum; expects the input error message with focus retained and typed text preserved.

Instagram (https://help.instagram.com/581066165581870) and WhatsApp (https://www.whatsapp.com/legal/privacy-policy) were attempted for the corpus but returned a bot-wall on scripted fetch on 2026-12-03; recorded as an access limitation, not used.
