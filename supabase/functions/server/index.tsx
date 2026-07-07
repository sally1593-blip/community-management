import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

app.use('*', logger(console.log));

app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check
app.get("/make-server-5e3c4ae2/health", (c) => {
  return c.json({ status: "ok" });
});

// Load app data
app.get("/make-server-5e3c4ae2/data", async (c) => {
  try {
    const data = await kv.get("subway-ad-v6");
    return c.json({ data: data ?? null });
  } catch (e) {
    return c.json({ error: String(e) }, 500);
  }
});

// Save app data
app.post("/make-server-5e3c4ae2/data", async (c) => {
  try {
    const body = await c.req.json();
    await kv.set("subway-ad-v6", body.data);
    return c.json({ success: true });
  } catch (e) {
    return c.json({ error: String(e) }, 500);
  }
});

Deno.serve(app.fetch);
