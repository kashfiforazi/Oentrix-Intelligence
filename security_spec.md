# Security Specification for Oentrix Intelligence

## 1. Data Invariants
- A `User` profile must exist for any chat activity.
- `Chat` records must belong to a specific `User`.
- `Message` records must belong to a specific `Chat`.
- `Payments` must be linked to a valid `User` UID.
- Only the `isOwner` or `isAdmin` can read/write private user data.
- System configuration (`app_config`) is publicly readable (for active model info) but only writeable by an admin.
- `training_data` is publicly readable but only writeable by an admin.

## 2. The "Dirty Dozen" Payloads (Denial Tests)

| # | Collection/Path | Payload | Expected | Reason |
|---|-----------------|---------|----------|--------|
| 1 | `users/{userId}` | `{ "isPremium": true }` (by owner) | DENIED | Owner cannot self-promote to premium. |
| 2 | `users/{userId}` | `{ "email": "new@email.com" }` (by owner) | DENIED | Email is immutable after creation. |
| 3 | `users/{userId}` | `{ "createdAt": "2020-01-01" }` (by owner) | DENIED | `createdAt` must be server-timestamped and immutable. |
| 4 | `payments/{id}` | `{ "userId": "attacker_uid", "status": "approved" }` | DENIED | User cannot self-approve payment. |
| 5 | `payments/{id}` | `{ "userId": "victim_uid", ... }` | DENIED | `userId` must match `auth.uid`. |
| 6 | `app_config/main`| `{ "geminiKey": "stolen" }` | DENIED | Only admins can write config. |
| 7 | `users/{u}/chats/{c}` | `{ "userId": "other" }` | DENIED | Cannot inject shadow owner fields. |
| 8 | `users/{u}/chats/{c}` | `{ "title": "A".repeat(1001) }` | DENIED | String size limit exceeded. |
| 9 | `training_data/{id}`| `{ "question": "..." }` | DENIED | Only admins can add training data. |
| 10| `users/{u}/chats/{c}/messages/{m}` | `{ "role": "admin" }` | DENIED | Invalid enum value for role. |
| 11| `users/{userId}` | `{ "isBanned": false }` (by owner) | DENIED | User cannot un-ban themselves. |
| 12| `test/connection` | `{ "ping": true }` | DENIED | Default deny catch-all. |

## 3. Test Runner (firestore.rules.test.ts)

```typescript
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
} from "@firebase/rules-unit-testing";

// Note: This is a conceptual test runner specification as required by Pillar 0.
// Execution requires a running Firestore emulator.

describe("Oentrix Security Rules", () => {
  it("should deny self-promoting to premium", async () => {
    // Test logic here using poisoned payloads
  });
});
```
