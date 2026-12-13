# Architecture rules

- Parayanam participation display text comes from participationLabel; keep stored enum values and access/payment logic separate from presentation.
- Existing parayanam name and remarks inputs share CharacterCounter with semantic warning/limit tokens, so create, resumed drafts, and edit fields use the same feedback.

- Member parayanam flows call the existing invite-response RPC or self-join function and rely on server-owned approval/access state; no client checkout is used, keeping member actions separate from owner reconciliation and subscriptions.
- New support-ticket choices use a separate filtered category list while historical category resolution stays intact, preventing unavailable choices without breaking old tickets.
- Home-screen "hide for today" controls store the Asia/Kolkata calendar date in localStorage and never change the server-side assignment, so the dashakam returns by itself the next day and still appears in the queue list.
- Card links into the Listen page carry ?dashakam=N and the Listen page honours that over the restored last-played position, so a card always opens the dashakam it names.
- DashakamGarden renders only its title and the loading message while data is loading; the lotus grid and compact preview appear after loading finishes, so placeholder buds never flash before the real occurrences arrive.
- Both garden hooks read bloom_mode from challenge_sessions and return bloomMode; the mode only selects DashakamGarden's helper wording, while tapping a lotus stays available in every mode.
- Home garden previews consume only useMyDashakamGarden read state and keep exclusive expansion locally; interactive updates remain in the existing MyGardenDialog to preserve garden behaviour.
- The home garden roller card renders in its own section directly after the hero, never inside it, so opening a garden grows the page below the hero and never changes the hero's height.
- Home garden cards resolve group names with a direct groups-by-id lookup (with the groups(...) embed only as fallback), because the embed resolves only for the group's currently active parayanam via groups.active_challenge_session_id and silently drops the name for the rest.
- A home garden card's collapsed state is one row (lotus icon, "group – parayanam" truncated, bloomed/total count, chevron) and the whole row toggles it; the unrolled panel repeats the full name unwrapped, rendered as separate parts so a long name can wrap at the dash.

- Parayanam creation stores bloom_mode and show_garden_on_home on the session row; the bloom-mode choice is offered only for live parayanams and the home-garden opt-in only for group parayanams, both independent of monetization approval.

- The database adds the group owner automatically to SAME_FOR_ALL parayanams, so in the wizard the owner is never invited (null passed to inviteParticipants), never counted as invited, and the include-myself checkbox is hidden; RELAY and other modes keep the checkbox as is.
- Parayanam Guide access reuses the Script Library gate for both navigation and route checks, keeping premium access consistent without a new database gate.
- The Home header registration indicator uses a per-user React Query cache of the existing Nithya registration RPC, with no automatic refetch or retry, so navigation does not repeat the lookup.
