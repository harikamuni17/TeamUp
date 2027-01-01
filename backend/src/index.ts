import express from "express";
import "dotenv/config";
import pg from "pg";

const app = express();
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

app.listen(port, "127.0.0.1", () => {
  console.log(`TeamUp API listening on http://127.0.0.1:${port}`);
});
