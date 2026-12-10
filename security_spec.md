# Security Specification — The Tribe Reward Token System

## 1. Data Invariants
1. **Unique Cross-Device Ownership**: Every `memberPasses/{uid}` document belongs strictly to a single verified Firebase Auth user (`uid == request.auth.uid`), with `uid`, `memberId`, and `createdAt` immutable after creation.
2. **Welcome Bonus Lock**: On self-creation of `memberPasses/{uid}`, `balance` and `lifetimeEarned` must equal `50`, and `lifetimeRedeemed` must equal `0`, preventing clients from minting arbitrary token balances.
3. **Zero Client Self-Minting on Updates**: Regular members (`isOwner(uid)`) may only update `displayName` and `updatedAt` on `memberPasses/{uid}`. Only authenticated verified admins (`isAdmin()`) may increment `balance` and `lifetimeEarned`.
4. **PII Isolation**: Email and phone numbers are isolated inside `memberPasses/{uid}/private/contact`, never stored in `memberPasses/{uid}`, never listable (`allow list: if false`), and readable only by `isOwner(uid)` or `isAdmin()`.
5. **Immutable Passbook Ledger**: `memberPasses/{uid}/transactions/{txId}` documents cannot be updated or deleted once created; only `isAdmin()` may append bill/bonus entries, and a member may only write their exact `welcome` (`delta == 50`, `txId == 'welcome'`) onboarding entry.
6. **Strict Server Timestamps & Bounded Strings**: Every `createdAt` and `updatedAt` must equal `request.time`, and every string and document ID is length-bounded and pattern-checked.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. **Unauthenticated Pass Read**: `get /memberPasses/userA` with `request.auth == null`.
2. **Cross-User Pass Snooping**: `get /memberPasses/userA` signed in as non-admin `userB`.
3. **Self-Minted Starting Balance**: `create /memberPasses/userA` with `balance: 5000, lifetimeEarned: 5000`.
4. **Self-Minted Balance Update**: `update /memberPasses/userA` by `userA` changing `balance` from `50` to `999`.
5. **Shadow Field Injection**: `create /memberPasses/userA` including extra ghost field `isAdmin: true`.
6. **Spoofed Unverified Admin Email**: `update /memberPasses/userA` with `email: 'shamimkhan66051@gmail.com'` and `email_verified: false`.
7. **PII Collection List Scrape**: `list /memberPasses/userA/private` by any user (`allow list: if false`).
8. **Cross-User PII Read**: `get /memberPasses/userA/private/contact` signed in as non-admin `userB`.
9. **Member Forged Bill Transaction**: `create /memberPasses/userA/transactions/tx99` by `userA` with `category: 'dine-in', delta: 500`.
10. **Ledger Tampering**: `update` or `delete /memberPasses/userA/transactions/welcome` by `userA` or `admin`.
11. **Oversized ID Poisoning**: `create /memberPasses/userA/transactions/<150-char-id>` (`!isValidId`).
12. **Client-Forged Timestamp**: `create /memberPasses/userA` with client timestamp `createdAt` instead of `request.time`.
