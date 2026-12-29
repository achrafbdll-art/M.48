# Security Specification & Red Team Audit Plan

## 1. Data Invariants
1. **Board Ownership & Sharing**: Every `/boards/{boardId}` document must have an immutable `ownerId` matching `request.auth.uid` on creation, a 3-item `columnOrder` array containing exactly `['todo', 'in_progress', 'done']`, and server-enforced `createdAt` / `updatedAt` timestamps.
2. **Master Gate Membership**: Access to `/boards/{boardId}/tasks/{taskId}` and `/boards/{boardId}/members/{memberId}` is strictly gated on the parent `/boards/{boardId}` document (`isBoardOwner` or verified member in `/boards/{boardId}/members/{uid}`).
3. **Self-Join Isolation**: A signed-in user can only create a member record at `/boards/{boardId}/members/{request.auth.uid}` as `'collaborator'` if `shareEnabled == true` on the parent board (or `'owner'` atomically with board creation).
4. **PII Isolation**: User emails and private records live exclusively under `/users/{userId}` and `/users/{userId}/alerts/{alertId}`, readable and writable only when `request.auth.uid == userId`. Shared board docs and member docs contain zero emails.
5. **Action-Based Updates**: Collaborators can reorder `columnOrder` on a board or move/update task status, order, and assignee, while only owners/creators can alter board settings, toggle `shareEnabled`, or delete boards.
6. **Fan Engagement & Support Integrity**: `/engagement/{targetId}` counters (`gemsCount`, `usdTotal`, `supportersCount`) only increment atomically (`+1` Gemme or `1..100 $` where `gemDelta == amountUsd`), never decrement, and contain zero PII.
7. **Atomic Support Ledger**: Every `/supportFeed/{entryId}` write is immutable, rejects client-forged `senderUid` or timestamps, enforces `existsAfter(/databases/$(database)/documents/engagement/$(targetId))`, and caps `amountUsd` at `100`.

## 2. The "Dirty Dozen" Attack Payloads
1. **Unauthenticated Board Create**: `request.auth == null` creating `/boards/b1` -> `PERMISSION_DENIED`.
2. **Unverified Email Write**: `request.auth.token.email_verified == false` creating a task -> `PERMISSION_DENIED`.
3. **Identity Spoofing on Board Create**: Setting `ownerId: "victim-uid"` while signed in as `"attacker-uid"` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Creating a task or `/supportFeed` entry with `{ ..., isAdmin: true }` -> `PERMISSION_DENIED` (`hasOnly` rejects ghost key).
5. **ID Poisoning**: Creating `/boards/invalid id with spaces` or `/engagement/bad id!` -> `PERMISSION_DENIED` (`isValidId` rejects).
6. **Privilege Escalation on Join**: Collaborator joining a shared board with `role: "owner"` -> `PERMISSION_DENIED`.
7. **Unauthorized Listing**: Querying `/boards` without `where('ownerId', '==', auth.uid)` or `/supportFeed` without `createdAt` bounds -> `PERMISSION_DENIED`.
8. **Private Board Task Read**: Non-member querying `/boards/privateBoard/tasks` -> `PERMISSION_DENIED`.
9. **Support Tip Overflow / Decrement Tampering**: Sending `amountUsd: 500` or decrementing `gemsCount` on `/engagement/{targetId}` -> `PERMISSION_DENIED`.
10. **Client Timestamp Forgery**: Creating a task or `/supportFeed` record with `createdAt` != `request.time` -> `PERMISSION_DENIED`.
11. **PII Leak Attempt**: Signed-in user reading `/users/otherUserId` -> `PERMISSION_DENIED`.
12. **Orphaned Support Ledger Write**: Writing `/supportFeed/{entryId}` without atomically updating `/engagement/{targetId}` -> `PERMISSION_DENIED` (`existsAfter` check).
