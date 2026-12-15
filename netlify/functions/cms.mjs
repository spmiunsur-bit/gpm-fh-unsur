// Fungsi penyimpanan untuk fitur "Login Admin" di index.html.
// Protokol (sesuai kode di index.html):
//   GET  /.netlify/functions/cms           -> {regions, docs} atau {empty:true}
//   POST {action:"login", user, pass}      -> 200 jika benar, 401 jika salah
//   POST {action:"save",  user, pass, data:{regions, docs}} -> 200 jika tersimpan
// Data disimpan di Netlify Blobs (otomatis tersedia di Netlify, tanpa konfigurasi).
import { getStore } from "@netlify/blobs";
import { createHash, timingSafeEqual } from "node:crypto";

// Hash SHA-256 dari "username:password" admin. Nilainya sama dengan HASH di index.html,
// jadi login admin yang sudah ada tetap berlaku. Bisa diganti lewat variabel ADMIN_HASH di Netlify.
const DEFAULT_HASH = "fcc5d918bf4c3d40a7bc5916a7206daf17c3c1a9aabe491e4fcbcef03ed1fe76";

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });

function authorized(user, pass) {
  if (typeof user !== "string" || typeof pass !== "string") return false;
  const expected = Buffer.from((process.env.ADMIN_HASH || DEFAULT_HASH).trim().toLowerCase());
  const got = Buffer.from(createHash("sha256").update(`${user}:${pass}`).digest("hex"));
  return got.length === expected.length && timingSafeEqual(got, expected);
}

export default async (req) => {
  const store = getStore("cms");

  if (req.method === "GET") {
    const data = await store.get("content", { type: "json" });
    return json(data ?? { empty: true });
  }

  if (req.method === "POST") {
    let body;
    try { body = await req.json(); } catch { return json({ error: "Permintaan tidak valid" }, 400); }
    if (!authorized(body.user, body.pass)) return json({ error: "Tidak diizinkan" }, 401);

    if (body.action === "login") return json({ ok: true });

    if (body.action === "save") {
      const d = body.data;
      if (!d || typeof d.regions !== "object" || typeof d.docs !== "object")
        return json({ error: "Data tidak valid" }, 400);
      await store.setJSON("content", { regions: d.regions, docs: d.docs, updated: new Date().toISOString() });
      return json({ ok: true });
    }
    return json({ error: "Aksi tidak dikenal" }, 400);
  }

  return json({ error: "Metode tidak diizinkan" }, 405);
};
