# Enquiry administration

The contact form stores enquiries in MongoDB. Open `/admin` to sign in and view them.

Copy `.env.example` to `.env.local` for development, or set these variables in your hosting environment.

- `MONGODB_URI` is the connection string for your MongoDB database.
- `MONGODB_DB` defaults to `petra_steel`.
- `ADMIN_PASSWORD` is the admin sign-in password. Use a long, unique password.
- `ADMIN_TOKEN_SECRET` must contain at least 32 random characters. Generate one with `openssl rand -hex 32`.

The database user needs read, write, and index-creation access to the database. Sessions and login-attempt counters expire through MongoDB TTL indexes. Production cookies require HTTPS.

For per-client login limits, configure your hosting proxy to overwrite `X-Forwarded-For` with the client address. A global limit also applies.
