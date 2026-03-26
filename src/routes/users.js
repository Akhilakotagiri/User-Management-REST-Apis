const express = require("express");

const { db, toUserRow } = require("../db");

const router = express.Router();

const ALLOWED_SORT_FIELDS = new Set(["name", "email", "id"]);
const DEFAULT_SORT_FIELD = "name";
const DEFAULT_SORT_ORDER = "asc";

function normalizeSort(req) {
  const sort = req.query.sort ? String(req.query.sort) : DEFAULT_SORT_FIELD;
  const orderRaw = req.query.order ? String(req.query.order) : DEFAULT_SORT_ORDER;

  const order = orderRaw.toLowerCase() === "desc" ? "desc" : "asc";
  const sortField = ALLOWED_SORT_FIELDS.has(sort) ? sort : DEFAULT_SORT_FIELD;

  return { sortField, order };
}

router.get("/", (req, res) => {
  const search = req.query.search ? String(req.query.search).trim() : "";
  const { sortField, order } = normalizeSort(req);

  const whereParts = [];
  const params = [];

  if (search) {
    whereParts.push("(name LIKE ? OR email LIKE ?)");
    const q = `%${search}%`;
    params.push(q, q);
  }

  const whereSql = whereParts.length ? `WHERE ${whereParts.join(" AND ")}` : "";
  const sql = `
    SELECT id, name, email, created_at
    FROM users
    ${whereSql}
    ORDER BY ${sortField} ${order}
  `;

  const rows = db.prepare(sql).all(params);
  res.json(rows.map(toUserRow));
});

router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ message: "Invalid user id" });
  }

  const row = db
    .prepare("SELECT id, name, email, created_at FROM users WHERE id = ?")
    .get(id);

  if (!row) return res.status(404).json({ message: "User not found" });
  return res.json(toUserRow(row));
});

router.post("/", (req, res) => {
  const { name, email } = req.body || {};

  if (!name || typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ message: "name is required" });
  }
  if (!email || typeof email !== "string" || !email.trim()) {
    return res.status(400).json({ message: "email is required" });
  }

  try {
    const stmt = db.prepare(
      "INSERT INTO users (name, email) VALUES (?, ?)"
    );
    const info = stmt.run(name.trim(), email.trim().toLowerCase());
    const row = db
      .prepare("SELECT id, name, email, created_at FROM users WHERE id = ?")
      .get(info.lastInsertRowid);
    return res.status(201).json(toUserRow(row));
  } catch (err) {
    // Unique constraint on email.
    if (String(err && err.message).toLowerCase().includes("unique")) {
      return res.status(409).json({ message: "email already exists" });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ message: "Invalid user id" });
  }

  const { name, email } = req.body || {};
  if (!name || typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ message: "name is required" });
  }
  if (!email || typeof email !== "string" || !email.trim()) {
    return res.status(400).json({ message: "email is required" });
  }

  const existing = db
    .prepare("SELECT id FROM users WHERE id = ?")
    .get(id);
  if (!existing) return res.status(404).json({ message: "User not found" });

  try {
    const stmt = db.prepare("UPDATE users SET name = ?, email = ? WHERE id = ?");
    stmt.run(name.trim(), email.trim().toLowerCase(), id);

    const row = db
      .prepare("SELECT id, name, email, created_at FROM users WHERE id = ?")
      .get(id);
    return res.json(toUserRow(row));
  } catch (err) {
    if (String(err && err.message).toLowerCase().includes("unique")) {
      return res.status(409).json({ message: "email already exists" });
    }
    return res.status(500).json({ message: "Internal server error" });
  }
});

router.delete("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id < 1) {
    return res.status(400).json({ message: "Invalid user id" });
  }

  const info = db.prepare("DELETE FROM users WHERE id = ?").run(id);
  if (info.changes === 0) return res.status(404).json({ message: "User not found" });
  return res.status(204).send();
});

module.exports = router;

