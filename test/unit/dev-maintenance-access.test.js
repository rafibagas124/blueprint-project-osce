"use strict";

const { describe, it, before, after, beforeEach, afterEach } = require("node:test");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { app, server, store, verifyJwt, bootstrapAssessorIfConfigured } = require("../../server");

describe("Fitur Akses Pemeliharaan Pengembang & Serverless Bootstrap (Vercel)", () => {
  let baseUrl;
  let startedLocalServer = false;

  // Simpan environment asli untuk restorasi
  const origEnv = { ...process.env };
  const validDevSecret = "super-secret-dev-access-key-minimum-32-chars-long";
  const bootstrapUser = "boot_assessor_" + crypto.randomBytes(4).toString("hex");
  const bootstrapPassword = "BootSecretPassword123!#";
  const bootstrapHash = bcrypt.hashSync(bootstrapPassword, 10);

  before(async () => {
    await new Promise((resolve) => {
      if (server.listening) {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        return resolve();
      }
      server.listen(0, "127.0.0.1", () => {
        startedLocalServer = true;
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    // Restorasi env
    for (const k of Object.keys(process.env)) {
      if (!(k in origEnv)) delete process.env[k];
      else process.env[k] = origEnv[k];
    }

    // Bersihkan user pengujian dari store
    if (store && store.assessors) {
      store.assessors.delete(bootstrapUser);
    }
    if (store && store.students) {
      store.students.delete("DEV-001");
    }

    if (startedLocalServer && server.listening) {
      await new Promise((resolve) => server.close(resolve));
      server.unref?.();
    }
  });

  beforeEach(() => {
    process.env.DEV_ACCESS_SECRET = validDevSecret;
    process.env.DEV_ACCESS_ALLOW_PRODUCTION = "false";
    process.env.NODE_ENV = "development";
    delete process.env.VERCEL_ENV;
  });

  it("1. Menolak dengan status 404 (Not Found) jika DEV_ACCESS_SECRET tidak diset atau kosong", async () => {
    delete process.env.DEV_ACCESS_SECRET;

    const res = await fetch(`${baseUrl}/api/auth/dev-access`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: validDevSecret, as: "assessor" })
    });

    assert.strictEqual(res.status, 404);
    const text = await res.text();
    assert.match(text, /Not Found/i);
  });

  it("2. Menolak dengan status 404 di lingkungan production jika DEV_ACCESS_ALLOW_PRODUCTION bukan true", async () => {
    process.env.NODE_ENV = "production";
    process.env.DEV_ACCESS_ALLOW_PRODUCTION = "false";

    const res = await fetch(`${baseUrl}/api/auth/dev-access`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: validDevSecret, as: "assessor" })
    });

    assert.strictEqual(res.status, 404);
  });

  it("3. Menolak secret yang salah dengan status 401 dan mencatat kegagalan", async () => {
    const wrongSecret = "wrong-secret-key-attempt-with-more-than-32-chars";

    const res = await fetch(`${baseUrl}/api/auth/dev-access`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: wrongSecret, as: "assessor" })
    });

    assert.strictEqual(res.status, 401);
    const data = await res.json();
    assert.match(data.error, /tidak valid/i);
  });

  it("4. Login developer assessor sukses menghasilkan JWT dengan flag dev: true dan TTL <= 2 jam", async () => {
    const res = await fetch(`${baseUrl}/api/auth/dev-access`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: validDevSecret, as: "assessor" })
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.ok, true);
    assert.ok(data.token, "Token JWT harus ada");
    assert.strictEqual(data.user.role, "coordinator");
    assert.strictEqual(data.user.isDev, true);

    // Verifikasi token JWT
    const decoded = verifyJwt(data.token);
    assert.ok(decoded, "JWT harus valid saat diverifikasi");
    assert.strictEqual(decoded.role, "coordinator");
    assert.strictEqual(decoded.dev, true);

    // Cek batas kedaluwarsa maksimal 2 jam (7200 detik)
    const nowSec = Math.floor(Date.now() / 1000);
    const ttl = decoded.exp - nowSec;
    assert.ok(ttl > 0 && ttl <= 7200, `TTL JWT harus <= 7200s (2 jam), aktual: ${ttl}s`);
  });

  it("5. Login developer student sukses dan dapat mengakses endpoint /api/station", async () => {
    const res = await fetch(`${baseUrl}/api/auth/dev-access`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: validDevSecret, as: "student" })
    });

    assert.strictEqual(res.status, 200);
    const data = await res.json();
    assert.strictEqual(data.ok, true);
    assert.ok(data.token, "Token JWT harus ada");
    assert.strictEqual(data.student.nim, "DEV-001");
    assert.strictEqual(data.student.isDev, true);

    const decoded = verifyJwt(data.token);
    assert.ok(decoded, "JWT harus valid saat diverifikasi");
    assert.strictEqual(decoded.sub, "DEV-001");
    assert.strictEqual(decoded.dev, true);

    // Coba akses endpoint terproteksi /api/station/1
    const stationRes = await fetch(`${baseUrl}/api/station/1`, {
      headers: { Authorization: `Bearer ${data.token}` }
    });
    assert.strictEqual(stationRes.status, 200);
    const stationData = await stationRes.json();
    assert.strictEqual(stationData.stationNo, 1);
    assert.ok(stationData.title, "Data station harus tersedia");
  });

  it("6. Sesi pengerjaan dev ditandai isDev: true dan dikecualikan dari rekap GET /api/scores.csv", async () => {
    // 1) Login student dev
    const devRes = await fetch(`${baseUrl}/api/auth/dev-access`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: validDevSecret, as: "student" })
    });
    const { token: studentToken } = await devRes.json();

    // 2) Ambil optionId yang valid dari station 1
    const stRes = await fetch(`${baseUrl}/api/station/1`, {
      headers: { Authorization: `Bearer ${studentToken}` }
    });
    assert.strictEqual(stRes.status, 200);
    const stData = await stRes.json();
    const testOptionId = stData.options[0].id;

    // Submit jawaban station 1
    const submitRes = await fetch(`${baseUrl}/api/submit`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${studentToken}`
      },
      body: JSON.stringify({
        stationNo: 1,
        optionId: testOptionId
      })
    });
    assert.strictEqual(submitRes.status, 200);
    const submitData = await submitRes.json();
    assert.strictEqual(submitData.accepted, true);

    // 3) Ambil JWT koordinator untuk mengakses scores.csv
    const assessorRes = await fetch(`${baseUrl}/api/auth/dev-access`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret: validDevSecret, as: "assessor" })
    });
    const { token: assessorToken } = await assessorRes.json();

    // 4) Verifikasi /api/scores.csv tidak memuat DEV-001 / GRP-DEV
    const csvRes = await fetch(`${baseUrl}/api/scores.csv`, {
      headers: { Authorization: `Bearer ${assessorToken}` }
    });
    assert.strictEqual(csvRes.status, 200);
    const csvText = await csvRes.text();
    assert.doesNotMatch(csvText, /DEV-001/);
    assert.doesNotMatch(csvText, /GRP-DEV/);
  });

  it("7. Bootstrap assessor cold-start mendaftarkan akun ke store dan dapat login normal", async () => {
    process.env.BOOTSTRAP_ASSESSOR_USERNAME = bootstrapUser;
    process.env.BOOTSTRAP_ASSESSOR_PASSWORD_HASH = bootstrapHash;

    // Jalankan fungsi cold-start
    await bootstrapAssessorIfConfigured();

    // Coba login via endpoint normal /api/auth/login-assessor
    const loginRes = await fetch(`${baseUrl}/api/auth/login-assessor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: bootstrapUser,
        password: bootstrapPassword
      })
    });

    assert.strictEqual(loginRes.status, 200);
    const loginData = await loginRes.json();
    assert.strictEqual(loginData.ok, true);
    assert.ok(loginData.token, "Login asesor via bootstrap harus berhasil menerbitkan token");
    assert.strictEqual(loginData.user.username, bootstrapUser);
  });
});
