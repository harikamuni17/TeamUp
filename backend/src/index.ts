import express from "express";
import "dotenv/config";
import bcrypt from "bcryptjs";
import cookieParser from "cookie-parser";
import pg from "pg";
import { createHash, randomBytes } from "node:crypto";

const app = express();
app.use(express.json());
app.use(cookieParser());
const port = Number(process.env.PORT ?? "3001");

const pool = new pg.Pool({
  host: process.env.PGHOST,
  database: process.env.PGDATABASE,
  user: process.env.PGUSER,
  password: process.env.PGPASSWORD
});

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.get("/api/profiles", async (_request, response) => {
  try {
    const { rows } = await pool.query(`
      SELECT id, name, bio, avatar, skills, location,
             tech_stack AS "techStack",
             open_to_collaborate AS "openToCollaborate"
      FROM profiles
      ORDER BY name
    `);

    response.json(rows);
  } catch (error) {
    console.error("Could not load profiles:", error);
    response.status(500).json({ error: "Could not load profiles" });
  }
});

app.get("/api/profiles/:id", async (request, response) => {
  const { id } = request.params;
  const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

  if (!uuidPattern.test(id)) {
    response.status(400).json({ error: "Invalid profile ID" });
    return;
  }

  try {
    const { rows } = await pool.query(`
      SELECT id, name, bio, avatar, skills, location,
             tech_stack AS "techStack",
             open_to_collaborate AS "openToCollaborate",
             github, linkedin, contact_email AS "contactEmail"
      FROM profiles
      WHERE id = $1
    `, [id]);

    if (rows.length === 0) {
      response.status(404).json({ error: "Profile not found" });
      return;
    }

    response.json(rows[0]);
  } catch (error) {
    console.error("Could not load profile:", error);
    response.status(500).json({ error: "Could not load profile" });
  }
});

app.post("/api/auth/register", async (request, response) => {
  const body = request.body ?? {};
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    response.status(400).json({ error: "Enter a name and a valid email" });
    return;
  }

  if (password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
    response.status(400).json({ error: "Use at least 12 characters and at most 72 bytes" });
    return;
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const { rows } = await pool.query(
      `WITH new_account AS (
         INSERT INTO accounts (email, password_hash)
         VALUES ($1, $2)
         RETURNING id
       )
       INSERT INTO profiles (account_id, name)
       SELECT id, $3 FROM new_account
       RETURNING id, name`,
      [email, passwordHash, name],
    );

    response.status(201).json(rows[0]);
  } catch (error) {
    if ((error as { code?: string }).code === "23505") {
      response.status(409).json({ error: "That email is already registered" });
      return;
    }

    console.error("Could not register account:", error);
    response.status(500).json({ error: "Could not register account" });
  }
});

app.post("/api/auth/login", async (request, response) => {
  const body = request.body ?? {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password || Buffer.byteLength(password, "utf8") > 72) {
    response.status(400).json({ error: "Enter a valid email and password" });
    return;
  }

  try {
    const { rows } = await pool.query(
      "SELECT id, password_hash FROM accounts WHERE email = $1",
      [email],
    );

    const account = rows[0];
    if (!account || !(await bcrypt.compare(password, account.password_hash))) {
      response.status(401).json({ error: "Invalid email or password" });
      return;
    }

    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const sessionDuration = 24 * 60 * 60 * 1000;
    const expiresAt = new Date(Date.now() + sessionDuration);

    await pool.query(
      "INSERT INTO sessions (token_hash, account_id, expires_at) VALUES ($1, $2, $3)",
      [tokenHash, account.id, expiresAt],
    );

    response.cookie("teamup_session", token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: sessionDuration,
    });
    response.json({ status: "ok" });
  } catch (error) {
    console.error("Could not log in:", error);
    response.status(500).json({ error: "Could not log in" });
  }
});

app.get("/api/auth/me", async (request, response) => {
  const token = request.cookies.teamup_session;

  if (typeof token !== "string" || !token) {
    response.status(401).json({ error: "Not signed in" });
    return;
  }

  try {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const { rows } = await pool.query(
      `SELECT profiles.id, profiles.name, accounts.email
       FROM sessions
       JOIN accounts ON accounts.id = sessions.account_id
       JOIN profiles ON profiles.account_id = accounts.id
       WHERE sessions.token_hash = $1
         AND sessions.expires_at > now()`,
      [tokenHash],
    );

    if (!rows[0]) {
      response.status(401).json({ error: "Not signed in" });
      return;
    }

    response.json(rows[0]);
  } catch (error) {
    console.error("Could not load session:", error);
    response.status(500).json({ error: "Could not load session" });
  }
});

app.post("/api/auth/logout", async (request, response) => {
  const token = request.cookies.teamup_session;

  try {
    if (typeof token === "string" && token) {
      const tokenHash = createHash("sha256").update(token).digest("hex");
      await pool.query("DELETE FROM sessions WHERE token_hash = $1", [tokenHash]);
    }

    response.clearCookie("teamup_session", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
    });
    response.status(204).end();
  } catch (error) {
    console.error("Could not log out:", error);
    response.status(500).json({ error: "Could not log out" });
  }
});

app.listen(port, "127.0.0.1", () => {
  console.log(`TeamUp API listening on http://127.0.0.1:${port}`);
});
