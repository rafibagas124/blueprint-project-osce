"use strict";

const crypto = require("node:crypto");
const readline = require("node:readline");
const bcrypt = require("bcryptjs");

/**
 * Menghasilkan konfigurasi environment untuk deployment Vercel.
 * @param {{ username: string, password: string }} params
 */
function generateVercelEnvConfig({ username, password }) {
  if (!username || typeof username !== "string" || username.trim().length === 0) {
    throw new Error("Username asesor wajib diisi.");
  }
  const cleanUsername = username.trim().toLowerCase();

  if (!password || typeof password !== "string" || password.length < 12) {
    throw new Error("Password asesor minimal 12 karakter.");
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const jwtSecret = crypto.randomBytes(32).toString("hex");
  const devAccessSecret = crypto.randomBytes(32).toString("hex");

  return {
    BOOTSTRAP_ASSESSOR_USERNAME: cleanUsername,
    BOOTSTRAP_ASSESSOR_PASSWORD_HASH: passwordHash,
    JWT_SECRET: jwtSecret,
    DEV_ACCESS_SECRET: devAccessSecret,
    DEV_ACCESS_ALLOW_PRODUCTION: "true"
  };
}

/**
 * Meminta input tersembunyi (jika TTY) atau input biasa melalui readline.
 */
function promptInput(rl, query, isHidden = false) {
  return new Promise((resolve) => {
    if (!isHidden || !process.stdin.isTTY) {
      return rl.question(query, resolve);
    }

    process.stdin.setRawMode(true);
    process.stdout.write(query);
    let input = "";

    const onData = (chunk) => {
      const str = chunk.toString("utf8");
      for (const char of str) {
        if (char === "\r" || char === "\n" || char === "\u0004") {
          process.stdin.setRawMode(false);
          process.stdin.removeListener("data", onData);
          process.stdout.write("\n");
          return resolve(input);
        } else if (char === "\u0003") { // Ctrl+C
          process.stdin.setRawMode(false);
          process.stdin.removeListener("data", onData);
          process.stdout.write("\n");
          process.exit(1);
        } else if (char === "\b" || char === "\x7f") { // Backspace
          if (input.length > 0) input = input.slice(0, -1);
        } else {
          input += char;
        }
      }
    };

    process.stdin.on("data", onData);
  });
}

async function main() {
  const args = process.argv.slice(2);
  let username = "";
  let password = "";

  for (let i = 0; i < args.length; i++) {
    if ((args[i] === "--username" || args[i] === "-u") && args[i + 1]) {
      username = args[i + 1];
      i++;
    } else if ((args[i] === "--password" || args[i] === "-p") && args[i + 1]) {
      password = args[i + 1];
      i++;
    } else if (!username && !args[i].startsWith("-")) {
      username = args[i];
    } else if (!password && !args[i].startsWith("-")) {
      password = args[i];
    }
  }

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  try {
    if (!username) {
      username = await promptInput(rl, "Masukkan username asesor: ");
    }
    if (!password) {
      password = await promptInput(rl, "Masukkan password asesor (minimal 12 karakter): ", true);
    }
  } finally {
    rl.close();
  }

  try {
    const config = generateVercelEnvConfig({ username, password });

    console.log("\n# ============================================================================");
    console.log("# VERCEL ENVIRONMENT VARIABLES (OSCE CENTER 3D)");
    console.log("# Salin dan tempel ke Vercel Dashboard > Project Settings > Environment Variables");
    console.log("# ============================================================================\n");
    console.log(`BOOTSTRAP_ASSESSOR_USERNAME=${config.BOOTSTRAP_ASSESSOR_USERNAME}`);
    console.log(`BOOTSTRAP_ASSESSOR_PASSWORD_HASH=${config.BOOTSTRAP_ASSESSOR_PASSWORD_HASH}`);
    console.log(`JWT_SECRET=${config.JWT_SECRET}`);
    console.log(`DEV_ACCESS_SECRET=${config.DEV_ACCESS_SECRET}`);
    console.log(`DEV_ACCESS_ALLOW_PRODUCTION=${config.DEV_ACCESS_ALLOW_PRODUCTION}`);
    console.log("\n# ----------------------------------------------------------------------------");
    console.log("# [PERINGATAN KEAMANAN]");
    console.log("# 1. Hash bcrypt mengandung simbol '$'. Tempel apa adanya tanpa kutip / escape.");
    console.log("# 2. DEV_ACCESS_ALLOW_PRODUCTION=true hanya untuk proses maintenance.");
    console.log("#    Matikan kembali (set ke false atau hapus) setelah selesai maintenance!");
    console.log("# 3. WAJIB lakukan Redeploy di Vercel agar environment variables baru aktif!");
    console.log("# ============================================================================\n");
  } catch (err) {
    console.error(`\nGALAT: ${err.message}`);
    process.exit(1);
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  generateVercelEnvConfig
};
