# Chirpy

An API where users can create posts ("chirps"), manage accounts, and interact with content.

## Getting Started

### Setup

```bash
npm install
npm run dev
```

### Build

```bash
npm run build
npm start
```

### Test

```bash
npm test
```

## API Endpoints

### Health & Admin

- `GET /api/healthz` - Health check
- `GET /admin/metrics` - View page visit metrics
- `POST /admin/reset` - Delete all users and chirps

### Users

- `POST /api/users` - Create a new user
- `PUT /api/users` - Update user info
- `POST /api/login` - Login user
- `POST /api/refresh` - Refresh auth token
- `POST /api/revoke` - Revoke auth token

### Chirps

- `POST /api/chirps` - Create a chirp
- `GET /api/chirps` - Get all chirps (optional: `?authorId=<id>&sort=asc|desc`)
- `GET /api/chirps/:chirpId` - Get a specific chirp
- `DELETE /api/chirps/:chirpId` - Delete a chirp

### Webhooks

- `POST /api/polka/webhooks` - Handle subscription upgrade events
