# Security Specification — Clínica Mara Mendes Estética

## 1. Data Invariants
1. Public website configuration lives exclusively in `/site_content/main`; no arbitrary document IDs may be created or listed.
2. Only verified administrators (bootstrapped admin `gustavolangue@outlook.com` with `email_verified == true` or UID present in `/admins/{uid}`) may create, update, or delete `/site_content/main` or `/gallery_photos/{photoId}`.
3. Every `/gallery_photos/{photoId}` write must declare `unit` in `["salto", "saopaulo"]`, `isPublished == true`, valid bounded string lengths, and server-verified `createdAt` / `updatedAt` timestamps (`request.time`).
4. On updates to `/gallery_photos/{photoId}`, `createdAt` is immutable and only allowlisted fields may change.
5. `allow list` on `/gallery_photos` strictly evaluates `resource.data.isPublished == true` without performing `get()` or `exists()` lookups.
6. `/admins/{adminId}` cannot be self-created or modified via client SDKs.

## 2. The "Dirty Dozen" Attack Payloads (All Must Yield PERMISSION_DENIED)
1. Unauthenticated `setDoc` on `/site_content/main` -> Denied (`isAdmin()` false).
2. Authenticated non-admin user `updateDoc` on `/site_content/main` -> Denied (`isAdmin()` false).
3. Unverified email matching admin email (`email_verified: false`) writing `/site_content/main` -> Denied.
4. Admin writing `/site_content/other` instead of `main` -> Denied (`docId == 'main'`).
5. Admin injecting ghost field `{ isHack: true }` into `/site_content/main` -> Denied (`hasOnly`).
6. Admin spoofing client timestamp `updatedAt: new Date(0)` -> Denied (`updatedAt == request.time`).
7. Admin creating `/gallery_photos/invalid$id` with invalid characters -> Denied (`isValidId`).
8. Admin creating `/gallery_photos/p1` with `unit: "campinas"` -> Denied (`unit in ['salto', 'saopaulo']`).
9. Admin creating `/gallery_photos/p1` with `title` > 120 chars -> Denied (`.size() <= 120`).
10. Admin updating `/gallery_photos/p1` and mutating `createdAt` -> Denied (`incoming().createdAt == existing().createdAt`).
11. Non-admin deleting `/gallery_photos/p1` -> Denied (`isAdmin()` false).
12. Authenticated user creating `/admins/{uid}` to escalate privileges -> Denied (`allow write: if false`).
