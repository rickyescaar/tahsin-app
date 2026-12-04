# Security Specification — Iqro Nurani Firestore Rules

## 1. Data Invariants
1. **Strict Owner Isolation (PII Protection)**: `/users/{userId}` stores learner `email` (PII). No user can read, list, or write another user's profile or subcollections. Listing `/users` is globally forbidden.
2. **Master Gate on Subcollections**: `/users/{userId}/dailyLogs/{dateId}` and `/users/{userId}/examAttempts/{attemptId}` require the parent `/users/{userId}` document to exist on single-document operations (`get`, `create`, `update`) and bind `data.uid == userId == request.auth.uid`.
3. **Sequential Level Progression Guard**: A new profile MUST start at `unlockedLevel == 1` with `passedLevels == []`. Level unlocks can only increase by at most `+1` per update (`incoming().unlockedLevel <= existing().unlockedLevel + 1`), preventing level-skipping attacks directly via client SDK.
4. **Immutable Exam Audit Trail**: `examAttempts` are append-only terminal records (`allow update, delete: if false;`), preventing retroactive score tampering.
5. **Temporal Integrity**: `createdAt` must equal `request.time` on creation and remain immutable on update; `updatedAt` must equal `request.time` on both create and update.
6. **Verified Identity & Strict Schema**: All writes require `request.auth != null && request.auth.token.email_verified == true`. Every document validates exact allowed/required keys (`hasAll` + `hasOnly`), bounded string lengths, bounded array sizes with element type checks, and ID regex hardening.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Cross-User PII Read**: User B attempts `get(/users/userA)` -> `PERMISSION_DENIED`.
2. **User Enumeration**: Authenticated user attempts `list(/users)` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on Profile Create**: User A creates `/users/userA` with extra key `isAdmin: true` -> `PERMISSION_DENIED`.
4. **Level-Skipping on Profile Create**: User A creates `/users/userA` with `unlockedLevel: 6` -> `PERMISSION_DENIED`.
5. **Level-Skipping on Profile Update**: User A updates `/users/userA` from `unlockedLevel: 1` directly to `unlockedLevel: 5` -> `PERMISSION_DENIED`.
6. **Identity Spoofing**: User A creates `/users/userA/dailyLogs/2026-12-02` with `uid: "userB"` -> `PERMISSION_DENIED`.
7. **Unverified Email Write**: Token with `email_verified: false` attempts to create `/users/userA` -> `PERMISSION_DENIED`.
8. **Timestamp Forgery**: User A creates `/users/userA` with client-backdated `createdAt` (`!= request.time`) -> `PERMISSION_DENIED`.
9. **Immutable Field Tampering**: User A updates `/users/userA` attempting to alter `createdAt` or `email` -> `PERMISSION_DENIED`.
10. **Resource Poisoning (Oversized Payload / Bad ID)**: User A creates `/users/userA` with 500-character `displayName` or invalid `dateId` `"../../etc"` -> `PERMISSION_DENIED`.
11. **Exam Attempt Tampering**: User A attempts `update` on `/users/userA/examAttempts/att1` to change `passed: false` to `passed: true` -> `PERMISSION_DENIED`.
12. **Array Type/Size Poisoning**: User A updates `achievements` with 100 items or an integer at index 0 -> `PERMISSION_DENIED`.
