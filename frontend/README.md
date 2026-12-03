# Everly Frontend

Everly is a premium digital gifting MVP built with React, Vite and Tailwind CSS.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Configure the `VITE_FIREBASE_*` values in `.env`. Firebase Admin credentials and other secrets remain server-side.

## Scripts

```bash
npm run dev
npm run build
npm run lint
npm run preview
```

## Gift maker

The protected `/gifts/new` page creates gifts through `POST /api/v1/gifts`.
It sends:

- `title`
- `recipientName`
- `heroImage`
- `photos`
- `letter`
- `audio`
- `surpriseEnabled`
- `surpriseQuestion`
- `noButtonEnabled`

The multipart request includes `wishStatement` and a JSON-encoded `photoCaptions` array.
The backend validates, stores and returns both fields with the gift.

## Recipient journey

Shared gifts use `/card/:publicId`. Recipients verify their six-digit code through
`POST /api/v1/viewer/:publicId/verify`, receive a gift-scoped viewer token, then load
`GET /api/v1/viewer/:publicId`.

Recipient responses use `POST /api/v1/viewer/:publicId/response` with the viewer
bearer token. The backend currently requires both `answer: "yes" | "no"` and an
optional `thankYouMessage`. When the maker disables the surprise question, the
frontend does not invent an answer and therefore does not show the response form.
