# TODO Progress Tracker
## Current Task: Fix laser shooting direction (south shots go wrong side slowly)

**Approved Plan:**
- Edit graficos.css: Remove conflicting CSS animations (@keyframes fly*, animation properties) from projectiles (.bullet, .laser, .bomb) so JS velocity controls direction fully.
- Test: South shots fly down normally.

**Steps:**
- [x] 1. Confirm plan with user (done)
- [x] 2. Edit graficos.css (removed animation from .bullet, .laser, .bomb)
- [x] 3. Remove @keyframes fly*, fly-laser, fly-bomb (all edits done)
- [x] 4. Test in browser: aim south (mouse below ship), hold left-click -> laser flies down fast/correctly
- [x] 5. Task complete: Lasers now shoot correctly in all directions (pure JS velocity).

Updated after each step.

