# Security Specification — Combinatorics Duel

## 1. Data Invariants
1. **No PII Stored**: Rooms, player profiles, and answer documents store only Firebase Auth UIDs, chosen display names (1–40 chars), scores, question indices, and timestamps—never emails, phone numbers, or addresses.
2. **Verified Authentication Required**: Every read and write operation requires `request.auth != null && request.auth.token.email_verified == true`.
3. **Room Membership Gate**: Subcollections `/rooms/{roomId}/players/{playerUid}` and `/rooms/{roomId}/answers/{answerId}` derive read and write authorization from the parent `/rooms/{roomId}` document's `participantUids` array (strictly bounded to size 1 or 2).
4. **Two-Player Cap & Single Join**: A room starts with `status == 'waiting'`, `guestUid == null`, and `participantUids == [hostUid]`. Exactly one other distinct user may transition it to `status == 'active'` with `startedAt == request.time`.
5. **Immutable Ownership & Scores**: A player may only create or update their own `players/{playerUid}` and `answers/{playerUid}_{questionIndex}` documents. Once an answer reaches `status == 'answered'`, it cannot be altered or reverted to `'skipped'`.
6. **Terminal State Locking**: Once a room reaches `status == 'finished'`, no further updates are permitted on the room document.
7. **Strict Timestamps & Atomic Writes**: All `createdAt`, `updatedAt`, `joinedAt`, `startedAt`, `finishedAt`, and `answeredAt` fields must equal `request.time`. Room creation, joining, and answer writes use atomic `writeBatch` verified with `existsAfter()` / `getAfter()`.

## 2. The "Dirty Dozen" Malicious Payloads
1. **Unauthenticated read/write**: Calling `get` on `/rooms/AB12CD` without `request.auth`. -> `PERMISSION_DENIED`
2. **Unverified email write**: Creating `/rooms/AB12CD` with `email_verified: false`. -> `PERMISSION_DENIED`
3. **ID poisoning**: Creating `/rooms/` with a 150-char or symbol-laden ID (`../evil`). -> `PERMISSION_DENIED`
4. **Ghost/shadow field**: Creating a room with extra field `{ isAdmin: true }`. -> `PERMISSION_DENIED`
5. **Identity spoofing (room)**: Creating a room with `hostUid: "other_user"`. -> `PERMISSION_DENIED`
6. **Self-join / 3rd player hijack**: Joining a room as a 3rd user when `status == 'active'`. -> `PERMISSION_DENIED`
7. **Client timestamp forgery**: Setting `createdAt` or `answeredAt` to a past client date instead of `request.time`. -> `PERMISSION_DENIED`
8. **Score tampering (other player)**: Updating `/rooms/AB12CD/players/otherUid` with `correctCount: 196`. -> `PERMISSION_DENIED`
9. **Answer overwrite after correction**: Updating an existing `answered` doc to change `selectedOption` or `isCorrect: true`. -> `PERMISSION_DENIED`
10. **Blanket room scraping**: Calling `list` on `/rooms` without scoping to `participantUids`. -> `PERMISSION_DENIED`
11. **Terminal state mutation**: Updating `/rooms/AB12CD` after `status == 'finished'`. -> `PERMISSION_DENIED`
12. **Value poisoning**: Setting `players/{uid}.name` to a 500-char string or `answeredCount: 9999`. -> `PERMISSION_DENIED`

## 3. Verification Checklist
All 12 payloads are enforced by `firestore.rules` and verified against `@firebase/eslint-plugin-security-rules`.
