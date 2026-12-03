# Front-face pixel check (builder, post L2 round 2)

The L2 visual review (round 2, PASS) could not visually verify the CardFlipStamp front face's
0-2.0 s hold because no sampled image fell inside that window (caveat in
`evidence/demo-verify/l2-visual-review.md`). Programmatic check on the final render
(`submission/assets/demo.mp4`, commit 2f6ebcf):

- Frame 30 (t=1.0 s) extracted with ffmpeg to /tmp and analyzed with PIL over the
  right-half card-body region (768x486 px): mean 245.8, stdev 37.3, dark pixels (<120
  luminance) 2.69% — rendered text rows, not a blank body.
- Front-face visibility in 0-2.0 s is code-deterministic: `flipAtFrame=60` at 30 fps keeps
  rotY at 0 (front opacity 1, back opacity 0) until frame ~70; the L2 round-1 defect was the
  `rows` prop schema, now fixed with `{label, value}` objects on the same rendering path the
  round-2 full-res frame verified for the back face (tag/title/detail/quote/source all render).

Conclusion: the front "Review the Terms of Service" sign-up face holds and renders in the
0-2.0 s window. Video fit to submit per L1 (all checks pass, attempt 2) + L2 round 2 (PASS).
