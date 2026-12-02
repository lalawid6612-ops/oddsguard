# SUBMIT CHECKLIST — OddsGuard (Lala-only steps, in order)

**Corrected terms (official page, re-read 1 Dec 23:40 UTC):**
Prize pool **$51,000 total** — main track **$50,000**
(1st $9,900 / 2nd $9,000 / 3rd $8,500 / 4th $8,000 / 5th $7,500 / 6th $7,100)
+ $1,000 PREDICT sponsor bounty (**not** targeted — it requires real
trading traction).
**Submissions close: Tuesday 8 Dec 2026, 4:00pm ET = Wed 9 Dec 2026, 04:00 WIB.**
Judging runs through 15 Dec. Edits to a submission are allowed until close.

Everything below is a step only Lala can do (her accounts, her voice).
Ember has prepared everything else: the app, tests (8/8 passing), the
pitch script, and the final submission text.

---

## Steps

1. **Register (if not already)** at
   https://hackathons.solana.com/hackathons/perps-and-prediction-markets
   — sign in with Google or connect your wallet. No KYC was found on the
   official pages. While there, glance at the submission UI and confirm
   the closing time still reads Tue 8 Dec 4:00pm ET.

2. **Create the public GitHub repo** from this folder
   (`workspace/bounty-pilot/wave2/solana-hackathon/`):
   - Include everything in the folder (README.md, LICENSE, app/, src/,
     data/, test/, tools/, docs/).
   - `STATUS.md` is our internal working log — you may leave it out of
     the repo; nothing in the submission depends on it.
   - Quick sanity check after pushing: the README renders, LICENSE shows
     as MIT.

3. **Deploy the live demo** (static, zero dependencies). Any static host
   works, e.g.:
   - **GitHub Pages:** repo Settings → Pages → deploy from branch, root
     folder. Demo URL will be `https://<user>.github.io/<repo>/app/`
   - **Cloudflare Pages:** create project from the repo, no build command,
     output directory = repo root; open `/app/` on the Pages URL.
   - Open the deployed `/app/` page once and confirm: markets board loads,
     the devnet panel shows a live slot number.

4. **Record the pitch video (≤3 minutes)** using the script in
   `docs/DEMO_SCRIPT.md` (Problem → Board → Paper position → pm-AMM
   simulator → Close). A screen recording with your voice-over is enough.
   Upload it (e.g. YouTube, unlisted is fine) and keep the URL.
   The ≤5-min technical video is optional — skip it unless you have time.

5. **Fill in the submission form** on hackathons.solana.com:
   - Paste the text from `docs/SUBMISSION_FINAL.md`.
   - Replace the three placeholders with your real URLs:
     `[GitHub repo URL]`, `[live demo URL]`, `[pitch video URL]`.
   - Track: **Main track only** (do NOT tick the PREDICT sponsor bounty).
   - Team: solo.
   - The form needs at least one link — you will have all three.

6. **Submit before Wed 9 Dec 2026, 04:00 WIB** (Tue 8 Dec 4:00pm ET).
   Don't aim for the last hour — submit as soon as steps 2–5 are done;
   you can still **edit the submission until the close**, so an early
   complete submission beats a late perfect one.

7. **After submitting:** screenshot the confirmation page and send it to
   Ember so the submission is recorded. Keep the demo deployment and the
   GitHub repo live and public at least until judging ends (15 Dec).

---

## What NOT to do

- Do not use your main Phantom wallet's private key / seed phrase anywhere
  in this process. If a wallet connect is offered, registering with Google
  sign-in is enough.
- Do not claim the PREDICT $1K bounty — it requires real pm-AMM trading
  traction, which we do not have and do not fake.
- Do not pay anything: registration, GitHub, Pages hosting and the
  hackathon itself are all free.
