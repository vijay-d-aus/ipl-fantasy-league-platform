# IPL Fantasy League Platform

A full-stack IPL fantasy sports project built with React, Node.js, Express, and MongoDB.

## Features

- User registration and login with JWT authentication
- Budget-based fantasy squad builder
- Captain and vice-captain fantasy point multipliers
- Contest joining and leaderboard rankings
- Live match score simulation with Socket.IO updates
- Responsive dashboard inspired by modern fantasy sports apps

## Tech Stack

- Frontend: React, Vite, Socket.IO Client
- Backend: Node.js, Express.js, MongoDB, Mongoose, Socket.IO
- Auth: JWT and bcrypt

## Getting Started

1. Install dependencies:

```bash
npm install
npm run install:all
```

2. Create `server/.env` from the sample:

```bash
cp server/.env.example server/.env
```

3. Start MongoDB locally, then run:

```bash
npm run seed --prefix server
npm run dev
```

The frontend runs on `http://localhost:5173` and the backend runs on `http://localhost:5001`.
