# Security Specification for ConstructHub

## 1. Data Invariants
- A **UserProfile** must be created by the owner of the UID.
- A **Booking** must reference a client and a worker. Only participants can read it.
- A **Chat** must have exactly two participants. Only participants can read/write messages.
- A **Review** must be linked to a worker and a valid booking (or at least a completed job).
- A **JobRequest** can be created by any client and viewed by any worker.

## 2. The Dirty Dozen Payloads (Rejection Targets)

1. **Identity Theft (UserProfile)**: Registering a profile with UID `victim_uid` while being logged in as `attacker_uid`.
2. **Shadow Field Injection**: Adding `isAdmin: true` to a profile during creation.
3. **Ghost Field Update**: Changing `rating` directly in `UserProfile`.
4. **Unauthorized Reading**: An unauthenticated user listing all `users`.
5. **PII Leak**: A worker viewing a client's private email without a booking.
6. **Chat Hijacking**: Adding oneself to a `Chat` document where they are not a participant.
7. **Message Spoofing**: Sending a message as `victim_uid` in a chat.
8. **Booking Status Skip**: Changing status from `pending` to `completed` directly.
9. **Orphaned Booking**: Creating a booking for a `workerId` that doesn't exist.
10. **Review Spam**: Submitting 1MB of junk text in a review comment.
11. **Malicious ID Poisoning**: Creating a document with ID `../../etc/passwd`.
12. **Double Refund/Withdrawal**: (If payments were handled) - attempting to spend more than the balance.

## 3. Test Runner (Draft)

```typescript
// firestore.rules.test.ts
// This file would be used with @firebase/rules-unit-testing
// We will focus on the security rules implementation first.
```
