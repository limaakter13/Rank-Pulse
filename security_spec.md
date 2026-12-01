# RankPulse Security Specification (Phase 0 TDD)

## 1. Data Invariants
1. Only verified admin accounts (`limaakteraid@gmail.com` or an entry in `/admins/{emailDocId}` with `email_verified == true`) can create, edit, or delete `/packages`, `/settings`, or `/admins`, or read/list/update/delete other users' `/orders` and `/consultations`.
2. Public shoppers can read `/packages` and `/settings/storefront` (non-PII catalog and brand config), and submit new `/orders` (`status == 'new'`) and `/consultations` (`status == 'pending'`).
3. Every document write strictly enforces exact field allowlists (`hasAll` + `hasOnly`), bounded string/array lengths, server timestamps (`request.time`), and `isValidId` path checks.
4. `ownerUid` on `/orders` and `/consultations` must be `''` (guest) or strictly equal to `request.auth.uid` on create, and immutable on update.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: Signed-in user with `email: 'limaakteraid@gmail.com'` and `email_verified: false` attempts to create `/packages/test-pkg`.
2. **Shadow Field Injection on Package**: Admin attempts to create `/packages/pkg-1` with an extra undeclared key `featuredOverride: true`.
3. **Client Timestamp Tampering**: Admin attempts to create `/packages/pkg-1` with a backdated `createdAt` instead of `request.time`.
4. **Non-Admin Catalog Mutation**: Authenticated regular user attempts to update `/packages/full-stack-seo` price to `0`.
5. **PII List Scraping on Orders**: Unauthenticated or non-admin user runs `list` on `/orders` without matching `ownerUid`.
6. **Cross-User Order Spoofing**: Signed-in user A creates `/orders/ord-99` with `ownerUid: 'user-B-uid'`.
7. **Order Status Escalation**: Non-admin user attempts to update `/orders/ord-99` status from `'new'` to `'delivered'`.
8. **Invalid Document ID Poisoning**: Attempt to write `/packages/invalid..id/..` or a 200-character ID.
9. **Oversized Payload / Denial of Wallet**: Attempt to submit `/orders/ord-100` with `notes` > 1500 chars or `items.size()` > 15.
10. **Self-Admin Escalation**: Regular user attempts to create `/admins/attacker_gmail_com` with `role: 'admin'`.
11. **Super-Admin Lockout**: Sub-admin attempts to delete `/admins/limaakteraid_gmail_com`.
12. **Consultation Status Hijack**: Unauthenticated user attempts to create `/consultations/call-1` with `status: 'scheduled'` instead of `'pending'`.
