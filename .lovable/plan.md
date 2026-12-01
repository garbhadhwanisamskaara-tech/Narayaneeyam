# Parayanam Guide

## What will change
- Copy the uploaded `parayanamChecklists.ts` to `src/data/parayanamChecklists.ts` byte-for-byte.
- Add a “Parayanam Guide” More-menu item with the ListChecks icon and a `/parayanam-guide` page route.
- Build the guide page with its three article cards and expandable checklist cards, including immediate tick, untick, and clear-all updates.
- Use the existing Script Library access rule for both the menu’s disabled state and the page route guard.

## Technical details
- The checklist page will read and write `guide_checklist_ticks` for the signed-in user and rely on the table’s existing RLS; no database changes are planned.
- Extend the existing access guard with an optional gate path so this route checks the same `/script` entitlement without changing other routes.
- Keep payment-related wording and controls out of the guide.
- Verify with the existing test suite, type check/build signals, and a browser check of the guide interactions where available.