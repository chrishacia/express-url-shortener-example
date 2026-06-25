import crypto from "node:crypto";
import express from "express";

const app = express();
const port = Number(process.env.PORT) || 3000;
const baseUrl = process.env.BASE_URL || `http://localhost:${port}`;

app.use(express.json({ limit: "10kb" }));

// Temporary in-memory storage.
// Replace the method bodies below with real database queries.
const urls = new Map();

const db = {
  async findByCode(code) {
    // SQL/Knex example:
    // return knex("short_urls").where({ code }).first();
    return urls.get(code) ?? null;
  },

  async create({ code, originalUrl }) {
    // SQL/Knex example:
    // const [record] = await knex("short_urls")
    //   .insert({ code, original_url: originalUrl })
    //   .returning(["code", "original_url", "created_at"]);
    // return record;

    const record = {
      code,
      originalUrl,
      createdAt: new Date(),
    };

    urls.set(code, record);
    return record;
  },
};

function generateCode(length = 7) {
  return crypto.randomBytes(length).toString("base64url").slice(0, length);
}

function normalizeUrl(value) {
  try {
    const url = new URL(value);
    return ["http:", "https:"].includes(url.protocol) ? url.toString() : null;
  } catch {
    return null;
  }
}

app.post("/shorten", async (req, res, next) => {
  try {
    const originalUrl = normalizeUrl(req.body?.url);

    if (!originalUrl) {
      return res.status(400).json({
        error: "A valid HTTP or HTTPS URL is required.",
      });
    }

    let code;

    do {
      code = generateCode();
    } while (await db.findByCode(code));

    await db.create({ code, originalUrl });

    return res.status(201).json({
      code,
      originalUrl,
      shortUrl: `${baseUrl}/${code}`,
    });
  } catch (error) {
    return next(error);
  }
});

app.get("/:code", async (req, res, next) => {
  try {
    const record = await db.findByCode(req.params.code);

    if (!record) {
      return res.status(404).json({ error: "Short URL not found." });
    }

    return res.redirect(302, record.originalUrl);
  } catch (error) {
    return next(error);
  }
});

app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "Internal server error." });
});

app.listen(port, () => {
  console.log(`URL shortener running at ${baseUrl}`);
});
