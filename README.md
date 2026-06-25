# Express URL Shortener Example

A small, real URL-shortening service built with Node.js and Express.

It stores URLs in memory for demonstration purposes, while keeping the storage logic behind a tiny `db` object so it can be replaced with real database queries later.

## Run it

```bash
npm install
npm start
```

The API runs at `http://localhost:3000` by default.

Optional environment variables:

```bash
PORT=3000
BASE_URL=https://your-short-domain.com
```

## Create a short URL

```bash
curl -X POST http://localhost:3000/shorten \
  -H "Content-Type: application/json" \
  -d '{"url":"https://example.com/some/really/long/path"}'
```

Example response:

```json
{
  "code": "xQ7pL2a",
  "originalUrl": "https://example.com/some/really/long/path",
  "shortUrl": "http://localhost:3000/xQ7pL2a"
}
```

Opening the returned short URL sends a `302` redirect to the original URL.

## Database placeholder

The `db.findByCode()` and `db.create()` methods in `server.js` are the only pieces that need to be replaced with actual database queries.

A basic PostgreSQL table could look like this:

```sql
CREATE TABLE short_urls (
  id BIGSERIAL PRIMARY KEY,
  code VARCHAR(16) NOT NULL UNIQUE,
  original_url TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
```

The unique constraint on `code` should remain the final collision safeguard in a production system.

## License

MIT
