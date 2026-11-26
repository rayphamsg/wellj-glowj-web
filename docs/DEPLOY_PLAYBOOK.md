# Deploy playbook (Netlify + GitHub + Claude Code)

How GlowJ gets from a change to the live site without surprises. Adapted from the IronJ playbook (`wellj-ironj-web`, `docs/DEPLOY_PLAYBOOK.md`) to GlowJ's repository. Nothing here is configuration that has been verified unless it says **Verified**.

## 0. Status of what is known

| Item | Value | Status |
|---|---|---|
| Netlify **Production branch** | `claude/glowj-coming-soon` | **Verified** by the founder's screenshot of Netlify → Branches and deploy contexts (2026-11-26). Every push to it goes live. |
| Netlify **Branch deploys** | "Let me add individual branches": `claude/glowj-messaging-v2` added; Deploy Previews: pull requests only | **Verified** by the founder (screenshot, then branch added) |
| Commit currently deployed to production | _not provided yet_ | **UNVERIFIED.** Netlify → Deploys → the deploy marked **Production**; note its commit hash here. |
| GitHub default branch | `main` | Verified (repository state, 2026-11-26) |
| What `main` contains | Only the "Initial commit" (`f808208`): a README, no site | Verified |
| `claude/glowj-coming-soon` | `d38ff74`, 18 commits ahead of `main`, no divergence (`main` is its ancestor) | Verified |
| `netlify.toml` in the repo | none: Netlify auto-detects Next.js (`npm run build`, Node from `.nvmrc`) | Verified |
| Netlify Forms | form `glowj-coming-soon`, blueprint `public/__forms.html` | Verified in code; Form detection and a real submission in Netlify are **UNVERIFIED** |

Do not assume the GitHub default branch is the Netlify production branch: for GlowJ it is not (`main` holds only the initial commit). Every push to the production branch goes live, so push there only on the founder's explicit approval. Until the deployed-commit row above is filled in, state that the base of a preview is assumed, not verified.

## 1. Know which branch is production before writing code
- In Netlify: Project configuration → Build & deploy → **Branches and deploy contexts** (or Deploys → Deploy settings). Read **Production branch**.
- Then Deploys: the deploy labelled **Production: …** is live; note its commit.
- Write both into section 0 (and nowhere else as guesses).
- Cleaner setup, once approved: make `main` the production branch (after the approved work is merged into it) and always work on other branches.

## 2. Working branch and preview (no risk to live)
1. Work on a separate branch named `claude/<topic>`. The next one is proposed as `claude/glowj-messaging-v2`. Create it from the **confirmed production commit** (section 0), so a preview shows exactly "live plus this change". If the production commit is behind `claude/glowj-coming-soon`, report the difference first; never reset, force-push, delete or rewrite branches.
2. Never push to the production branch before approval.
3. In Netlify → Branches and deploy contexts → Configure, choose **Let me add individual branches** and add only the working branch. Do not use "Deploy all branches": every extra branch costs build credits.
4. **Trigger deploy** only builds the production branch. A branch deploy starts when a new commit is pushed to a branch that was added.
5. Reading Deploys: **Production: …** is live. **Branch deploy: <branch>** is a preview. The preview toolbar shows **Private** (only logged-in team members can open it).
6. Careful with: **Publish deploy** (makes that deploy live). **Make public** only opens the preview link to anyone with the address; it does not change the live site.
7. Keep the preview Private until claims, wording and image rights are approved. Never publish a preview without the founder's approval.

## 3. Production approval gate
Going live needs the founder's explicit approval of the preview. Then:
1. Re-run the local checklist (section 5) on the exact commit.
2. Fast-forward the approved branch into the production branch (`git push origin <branch>:<production-branch>`), or change the Production branch setting. No force pushes.
3. Check Deploys shows **Production** with the new commit. Open the live domain in a private window, check `/vi` and `/en`, and send a test number (see the Netlify Forms checks below).

Documentation-only commits also trigger a production build if they land on the production branch. Keep docs on the working branch and let them ride with the next approved release.

## 4. Roll back
Deploys → open the previous **Production** deploy → **Publish deploy**. No code is needed. Afterwards, tell the team which commit is live so nobody pushes on top of a stale assumption.

## 5. Local validation checklist (before any push)
If the environment was reset (`next: not found`, missing `node_modules`): `npm ci`.
- `npm test`
- `npm run lint`
- `npm run typecheck`
- `npm run build`
- Open `/vi` and `/en` from a production build (`npm start`): headline, category line, metadata (title, description, Open Graph, Twitter), no horizontal overflow at 390, 820 and 1440 px, and the category line wraps cleanly on mobile.
- `/` redirects to `/vi`, an unsupported locale (`/fr`) is a 404, `noindex` is still on (`src/config/seo.ts`), `robots.txt` still says `Disallow: /`.
- Signup (local has no Netlify, so a real post fails and the form shows the "unavailable" message, correctly): typed number stays on failure, no double submit. `npm run test:e2e` (needs Playwright) checks the flow against a faked Netlify answer.
- `git diff` reviewed for anything outside the intended change. Nothing is pushed until the whole checklist is green.

## 6. Netlify credit optimization
- Batch related changes into one commit and one push.
- Validate locally first; a push that fails CI or review costs a build for nothing.
- Only the intended preview branch is added in Netlify, never all branches.
- Avoid manual redeploys and repeated "Trigger deploy"; one push, one build.
- Docs-only changes do not go to production without approval (section 3).
- A project paused because account credits ran out stops serving web traffic and accepting form submissions. Form submissions themselves are free and unlimited on credit-based plans; the account's other credit limits still apply.

## 7. Technical notes that matter for GlowJ
- **Lead capture:** Netlify Forms. Static blueprint `public/__forms.html`, the visible form POSTs to `/__forms.html` with `fetch`, a Netlify redirect answer counts as accepted (`redirect: "manual"`), anything else shows "unavailable". Success is never shown unless Netlify answered. Keep the blueprint and `src/lib/lead-capture/netlify-forms.ts` in step (a test checks it). After the first deploy, make sure Netlify → Forms shows `glowj-coming-soon`; Form detection must be on.
- **Zalo step:** hidden until both `site.social.zalo` and `site.social.zaloQr` hold real values. Never invented, never a placeholder.
- **Phone numbers:** validated and normalized in the browser.
- **Indexing:** off (`noindex`, `robots.txt` Disallow, empty sitemap) until the founder approves go-live.
- **Share image:** `public/images/glowj-share-{vi,en}.png` (1200×630, absolute apex URL in `og:image` and `twitter:image`, see `shareImageUrl` in `src/lib/seo.ts`). Facebook and Zalo cache the first scrape of a page: after the first production deploy, run Facebook's Sharing Debugger on `/vi` and `/en` and press Scrape Again. To change the image later, give the file a new name (for example `-v2`) and update `shareImageUrl`. Never test sharing with a Private preview link: the platform bots cannot read it.
- **Icons:** the favicon is the official droplet (`src/app/favicon.ico`, `src/app/apple-icon.png`, generated by `scripts/generate-favicon.py`).
- **Copy:** all visible text lives in `src/content/{vi,en}/`, with tests that protect the approved phrases and keep the Vietnamese-only category phrase out of English.
- **Terminology:** Vietnamese identity "Mix Khoáng Rạng Ngời"; "khoáng" means electrolytes; English functional copy says "electrolytes", never "minerals". Claims need review before production.

## 8. Working with Claude Code
- Claude cannot log in to Netlify or reach it from its container. Do the Netlify clicks yourself and send screenshots of each page.
- Never paste passwords or tokens in chat. If an API token is really needed, use the secure credential form and delete the token afterwards.
- The sandbox can be reset in the middle of a session (temporary files and `node_modules` disappear): run `npm ci`.
- Anything not provided yet (Zalo OA, QR, OG image) is hidden or marked as a placeholder, never invented.
- Claude does not commit, push, merge, publish or deploy until the founder approves the specific action.
