import express from "express";
import { sampleProfiles } from "./profiles";

const app = express();
const port = process.env.PORT || 3001;

app.get("/api/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.listen(port, "127.0.0.1", () => {
  console.log(`TeamUp API listening on http://127.0.0.1:${port}`);
});

app.get("/api/profiles", (_request, response) => {
    response.json(sampleProfiles);
})