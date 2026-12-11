
## Messaging and notifications API

Authenticated doctors and patients can use:

- `GET /api/v1/messages/conversations` — conversations limited to assigned doctor-patient relationships.
- `GET /api/v1/messages/conversations/:counterpartId` — read a conversation and mark incoming messages as read.
- `POST /api/v1/messages/conversations/:counterpartId` with `{ "body": "..." }` — send a message and notify the recipient.
- `GET /api/v1/notifications` — current user's notifications and unread count.
- `PATCH /api/v1/notifications/:id/read` and `PATCH /api/v1/notifications/read-all` — mark notifications read.
- `DELETE /api/v1/notifications/:id` — delete a notification belonging to the current user.

Notifications are created for new messages, doctor-created appointments, appointment status changes, and newly added lab results.

## AI assistant

`POST /api/v1/assistant/chat` requires authentication and accepts a general health question plus up to six prior messages. Configure `GEMINI_API_KEY` server-side and optionally set `GEMINI_MODEL`; never expose the key through frontend environment variables.

The endpoint rejects common personal identifiers, does not persist prompts or replies, and applies a per-user rate limit. Gemini failures return safe, generic responses without provider details.
