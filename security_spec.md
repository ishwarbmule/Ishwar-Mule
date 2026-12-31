# Security Specification: Firestore Rules & Admin Panel

## 1. Data Invariants
1. **Default Deny:** Every path not explicitly matched is denied for both read and write.
2. **Verified Admin Gate:** Admin privileges require `request.auth != null && request.auth.token.email_verified == true` AND either the verified primary admin email (`ishwar.mule007@gmail.com`) or an existing `/admins/$(request.auth.uid)` record.
3. **PII Isolation (Leads):** `/leads/{leadId}` allows public `create` strictly limited to safe inquiry fields (`status == 'new'`, `priority == 'medium'`, `createdAt == request.time`, `updatedAt == request.time`, zero admin notes/estimates). Public `read`, `list`, `update`, and `delete` are strictly denied.
4. **Public CMS Read, Admin Write:** `/portfolioItems`, `/caseStudies`, `/blogPosts`, `/pageSeo`, `/siteSettings`, and `/liveEdits` allow public `read` so the live site and dynamic `sitemap.xml`/`robots.txt`/`llms.txt` routes work without secrets, while restricting all writes to verified admins.
5. **No Shadow Fields:** Every `create` enforces `hasAll` and `hasOnly`. Every `update` wraps `isValid[Entity](incoming())` and checks `affectedKeys().hasOnly(...)` plus immutable `createdAt`.
6. **Path Hardening:** Every single-document operation enforces `isValidId(id)` (`^[a-zA-Z0-9_\-]+$`, max 128 chars).
7. **Strict Timestamps:** All `createdAt` on create and `updatedAt` on create/update must equal `request.time`.
8. **Audit Log Protection:** `/indexingLog/{logId}` is strictly admin-only read/create/delete, immutable on update, and requires `createdBy == request.auth.uid`.

## 2. Dirty Dozen Attack Payloads (All Must Fail with PERMISSION_DENIED)
1. Unauthenticated `list` on `/leads` (PII dump attempt).
2. Unauthenticated `get` on `/leads/lead-001` (PII read attempt).
3. Signed-in non-admin `list` on `/leads`.
4. Spoofed admin email with `email_verified: false` writing to `/pageSeo/home`.
5. Public `create` on `/leads/lead-x` with `status: "won"` (state shortcutting).
6. Public `create` on `/leads/lead-y` with shadow field `isAdmin: true`.
7. Public `create` on `/leads/lead-z` with forged past `createdAt` timestamp.
8. Public `create` on `/leads/lead-big` with 10,000-character `message` (size overflow).
9. Non-admin `create` on `/blogPosts/hacked`.
10. Non-admin `update` on `/siteSettings/general` injecting foreign verification ID.
11. Admin `create` on `/liveEdits/bad$id!` with illegal characters in path ID.
12. Non-admin `create` on `/admins/attackerUid` (self-role escalation).
