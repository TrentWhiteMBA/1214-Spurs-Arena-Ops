# Spurs Ops Pulse — Firestore Security Spec (Phase 0)

## 1. Data Invariants
1. Unauthenticated or unverified-email sessions cannot read or write any operational Firestore document.
2. Only verified managers (`isAdmin()`, bootstrapped admin email with `email_verified == true` or `/admins/{uid}`) can create the shared `/spurs_ops_pulse/live_board` document, update `shiftBrief`, or update `games`.
3. Verified crew members registered in `/crew_members/{uid}` cannot self-assign `'ADMIN'` role on create or update, and can only mutate `tasks`, `updatedAt`, `updatedBy`, and `syncedAt` on `/spurs_ops_pulse/live_board`.
4. All document IDs (`adminId`, `userId`, `boardId`) must pass `isValidId()` (`^[a-zA-Z0-9_\\-]+$`, max 128 chars), and `/spurs_ops_pulse/{boardId}` is constrained strictly to `boardId == 'live_board'`.
5. No PII (`email`, `phone`, `address`) is stored in shared crew or board documents.
6. Every server timestamp (`createdAt`, `updatedAt`, `syncedAt`) must equal `request.time`.

## 2. The Dirty Dozen Rejection Payloads
1. Unauthenticated `get` on `/spurs_ops_pulse/live_board` -> PERMISSION_DENIED.
2. Unverified email user (`email_verified: false`) pretending to match admin email -> PERMISSION_DENIED.
3. Collection `list` scraping on `/spurs_ops_pulse` -> PERMISSION_DENIED.
4. Crew member attempting to self-promote `role: 'ADMIN'` in `/crew_members/{uid}` -> PERMISSION_DENIED.
5. Crew member writing `/crew_members/{otherUid}` -> PERMISSION_DENIED.
6. Crew member attempting to overwrite `shiftBrief` or `games` on `/spurs_ops_pulse/live_board` -> PERMISSION_DENIED.
7. Shadow/ghost field injection (`isAdmin: true`) in `/spurs_ops_pulse/live_board` -> PERMISSION_DENIED.
8. Oversized ID poisoning (`boardId` > 128 chars or invalid chars) -> PERMISSION_DENIED.
9. Identity spoofing (`updatedBy` != `request.auth.uid`) -> PERMISSION_DENIED.
10. Client-forged `syncedAt` timestamp (`syncedAt != request.time`) -> PERMISSION_DENIED.
11. Oversized `shiftBrief.notes` (> 8000 chars) or unbounded `tasks` (> 300 items) -> PERMISSION_DENIED.
12. Creating `/spurs_ops_pulse/other_doc` outside `'live_board'` -> PERMISSION_DENIED.
