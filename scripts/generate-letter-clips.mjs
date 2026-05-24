/**
 * Generates video clips for each FSL alphabet letter.
 *
 * Mode 1 (default): Downloads images from Roboflow ssv2 dataset and converts
 *   each to a 3-second .MOV clip.  Requires ROBOFLOW_DATASET_API_KEY in .env.local
 *   OR as an environment variable.
 *
 * Mode 2 (--placeholder): Generates styled placeholder clips using ffmpeg's
 *   built-in text/color filters — no API key or image source needed.
 *   Useful for demoing the UI before real sign recordings are available.
 *
 * Prerequisites:
 *   ffmpeg installed: `winget install ffmpeg`  (restart terminal after)
 *
 * Usage:
 *   node scripts/generate-letter-clips.mjs              # Roboflow mode
 *   node scripts/generate-letter-clips.mjs --placeholder # Placeholder mode
 */

import { execSync, spawnSync } from "child_process";
import fs from "fs";
import path from "path";
import https from "https";
import http from "http";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const PLACEHOLDER_MODE = process.argv.includes("--placeholder");

// ---------------------------------------------------------------------------
// Config
// ---------------------------------------------------------------------------

const WORKSPACE = "ssv2";
const PROJECT = "in-the-wild-fsl-alphabet-dataset-ryyrx-owaib";
const OUTPUT_BASE = path.join(ROOT, "public", "clips", "letters");

// Letter → short hand-shape hint shown in placeholder video
const LETTERS = {
  A:  "Closed fist, thumb alongside index",
  B:  "Four fingers straight up, thumb tucked",
  C:  "Hand curved into a C shape",
  D:  "Index up, others circle thumb",
  E:  "Fingertips curl into palm",
  F:  "Index touches thumb (OK); 3 fingers up",
  G:  "Index + thumb point sideways",
  H:  "Index + middle extend horizontally",
  I:  "Pinky up, others fist",
  J:  "Pinky up, trace J downward",
  K:  "Index + middle up, thumb between",
  L:  "Index up, thumb out (L shape)",
  M:  "3 fingers fold over thumb",
  N:  "2 fingers fold over thumb",
  NG: "Filipino digraph — study carefully",
  O:  "All fingers round to form O",
  P:  "Like K but wrist points down",
  Q:  "Like G but points downward",
  R:  "Index crossed over middle, both up",
  S:  "Fist, thumb over bent fingers",
  T:  "Fist, thumb between index + middle",
  U:  "Index + middle together, pointing up",
  V:  "Index + middle spread (peace sign)",
  W:  "Index, middle, ring spread upward",
  X:  "Index hooked, others curled",
  Y:  "Thumb + pinky out, others curled",
  Z:  "Index traces Z in the air",
};

// ---------------------------------------------------------------------------
// Load API key from .env.local (for Roboflow mode)
// ---------------------------------------------------------------------------

function loadEnv() {
  const envPath = path.join(ROOT, ".env.local");
  if (!fs.existsSync(envPath)) return {};
  const vars = {};
  const content = fs.readFileSync(envPath, "utf8").replace(/\r/g, "");
  for (const line of content.split("\n")) {
    const m = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/);
    if (m) vars[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
  }
  return vars;
}

const env = loadEnv();
const API_KEY =
  process.env.ROBOFLOW_DATASET_API_KEY ||
  env.ROBOFLOW_DATASET_API_KEY ||
  process.env.ROBOFLOW_API_KEY ||
  env.ROBOFLOW_API_KEY;

// ---------------------------------------------------------------------------
// Prerequisite checks
// ---------------------------------------------------------------------------

function checkFfmpeg() {
  const result = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" });
  if (result.error || result.status !== 0) {
    console.error("\n❌  ffmpeg not found.");
    console.error("    Install: winget install ffmpeg  (restart terminal after)\n");
    process.exit(1);
  }
  console.log("✅  ffmpeg found");
}

// ---------------------------------------------------------------------------
// Mode 2: Placeholder clips via ffmpeg lavfi
// ---------------------------------------------------------------------------

function generatePlaceholder(letter, hint, outputPath) {
  // Step 1: Render a PNG via PowerShell + .NET System.Drawing.
  //   This avoids the unsolvable C: drive-letter escaping problem in ffmpeg drawtext
  //   on Windows (the colon in "C:" cannot survive all levels of ffmpeg filter escaping).
  // Step 2: Convert the PNG to a 3-second MOV via ffmpeg (image→video, no text filters).

  const tempPng = path.join(path.dirname(outputPath), "_frame.png");

  // Escape for use inside PowerShell single-quoted strings (‘ → ‘’)
  const letterPs = letter.replace(/’/g, "’’");
  const hintPs   = hint.replace(/’/g, "’’");
  // Backslash-escape the PNG path for the PowerShell Save() call (double each \)
  const tempPngPs = tempPng.replace(/\\/g, "\\\\");

  const psScript = `
Add-Type -AssemblyName System.Drawing
$w = 640; $h = 480
$bmp = New-Object System.Drawing.Bitmap($w, $h)
$g   = [System.Drawing.Graphics]::FromImage($bmp)
$g.SmoothingMode      = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
$g.TextRenderingHint  = [System.Drawing.Text.TextRenderingHint]::AntiAlias
$g.Clear([System.Drawing.Color]::FromArgb(255, 15, 39, 68))
$fBig   = New-Object System.Drawing.Font(‘Impact’, 110)
$fSmall = New-Object System.Drawing.Font(‘Arial’, 18)
$bYellow = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 251, 191, 36))
$bLight  = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 226, 232, 240))
$ltr  = ‘${letterPs}’
$hint = ‘${hintPs}’
$ls = $g.MeasureString($ltr, $fBig)
$g.DrawString($ltr, $fBig, $bYellow, [int](($w - $ls.Width) / 2), 80)
$hs = $g.MeasureString($hint, $fSmall)
$g.DrawString($hint, $fSmall, $bLight, [int](($w - $hs.Width) / 2), 310)
$bmp.Save(‘${tempPngPs}’)
$g.Dispose(); $bmp.Dispose()
`;

  const psResult = spawnSync(
    "powershell.exe",
    ["-NoProfile", "-NonInteractive", "-Command", psScript],
    { encoding: "utf8" }
  );
  if (psResult.status !== 0) {
    throw new Error(
      (psResult.stderr || psResult.stdout || "PowerShell PNG generation failed").trim()
    );
  }

  // Step 2: PNG → 3-second MOV (simple image loop, no text filters)
  const ffResult = spawnSync(
    "ffmpeg",
    [
      "-loglevel", "warning",
      "-loop", "1",
      "-i", tempPng,
      "-c:v", "libx264",
      "-t", "3",
      "-pix_fmt", "yuv420p",
      "-movflags", "+faststart",
      outputPath,
      "-y",
    ],
    { encoding: "utf8" }
  );

  if (fs.existsSync(tempPng)) fs.unlinkSync(tempPng);

  if (ffResult.status !== 0) {
    throw new Error(
      (ffResult.stderr || "ffmpeg image-to-video conversion failed").trim()
    );
  }
}

// ---------------------------------------------------------------------------
// Mode 1: Roboflow download helpers
// ---------------------------------------------------------------------------

async function apiFetch(url) {
  const res = await fetch(url);
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Roboflow API ${res.status}: ${body}`);
  }
  return res.json();
}

async function getLatestVersion() {
  const data = await apiFetch(
    `https://api.roboflow.com/${WORKSPACE}/${PROJECT}?api_key=${API_KEY}`
  );
  const count =
    typeof data.project?.versions === "number" ? data.project.versions : 1;
  return count;
}

async function searchByClass(version, className) {
  try {
    const data = await apiFetch(
      `https://api.roboflow.com/${WORKSPACE}/${PROJECT}/${version}/images` +
      `?api_key=${API_KEY}&class_name=${encodeURIComponent(className)}&limit=3`
    );
    return data.images ?? [];
  } catch {
    const data = await apiFetch(
      `https://api.roboflow.com/${WORKSPACE}/${PROJECT}/${version}/search` +
      `?api_key=${API_KEY}&like=${encodeURIComponent(className)}&limit=3`
    );
    return data.images ?? data.results ?? [];
  }
}

function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(destPath);
    function get(targetUrl) {
      const proto = targetUrl.startsWith("https") ? https : http;
      proto.get(targetUrl, (res) => {
        if (res.statusCode === 301 || res.statusCode === 302) {
          file.close();
          if (fs.existsSync(destPath)) fs.unlinkSync(destPath);
          const newFile = fs.createWriteStream(destPath);
          const redir = res.headers.location;
          const np = redir.startsWith("https") ? https : http;
          np.get(redir, (r2) => {
            r2.pipe(newFile);
            newFile.on("finish", () => { newFile.close(); resolve(); });
          }).on("error", reject);
        } else if (res.statusCode !== 200) {
          reject(new Error(`HTTP ${res.statusCode}`));
        } else {
          res.pipe(file);
          file.on("finish", () => { file.close(); resolve(); });
        }
      }).on("error", reject);
    }
    get(url);
  });
}

function imageToClip(imagePath, outputPath) {
  const filter =
    "scale=640:480:force_original_aspect_ratio=decrease," +
    "pad=640:480:(ow-iw)/2:(oh-ih)/2:color=black";
  execSync(
    `ffmpeg -loglevel error -loop 1 -i "${imagePath}" ` +
    `-c:v libx264 -t 3 -pix_fmt yuv420p -vf "${filter}" ` +
    `-movflags +faststart "${outputPath}" -y`,
    { stdio: "pipe" }
  );
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

async function main() {
  console.log("\n🔤  SignSay — Alphabet Letter Clip Generator");
  console.log(`    Mode: ${PLACEHOLDER_MODE ? "placeholder (ffmpeg text)" : "Roboflow dataset"}`);
  console.log("─".repeat(52));

  checkFfmpeg();

  let version;
  if (!PLACEHOLDER_MODE) {
    if (!API_KEY) {
      console.error("\n❌  No Roboflow API key. Run with --placeholder to generate");
      console.error("    styled demo clips, or set ROBOFLOW_DATASET_API_KEY in .env.local\n");
      process.exit(1);
    }
    console.log("✅  Roboflow API key found");
    console.log("\n🔍  Fetching dataset version...");
    version = await getLatestVersion();
    console.log(`📦  Dataset version: ${version}`);
  }

  let generated = 0;
  let skipped = 0;
  const failed = [];

  for (const [letter, hint] of Object.entries(LETTERS)) {
    const letterDir = path.join(OUTPUT_BASE, letter);
    const outputPath = path.join(letterDir, "0.MOV");

    if (fs.existsSync(outputPath)) {
      console.log(`⏭️   ${letter.padEnd(3)}: already exists — skipping`);
      skipped++;
      continue;
    }

    fs.mkdirSync(letterDir, { recursive: true });

    if (PLACEHOLDER_MODE) {
      process.stdout.write(`🎬  ${letter.padEnd(3)}: generating placeholder...`);
      try {
        generatePlaceholder(letter, hint, outputPath);
        console.log(" ✅");
        generated++;
      } catch (err) {
        console.error(` ❌  ${err.message}`);
        failed.push(letter);
      }
      continue;
    }

    // Roboflow mode
    process.stdout.write(`📥  ${letter.padEnd(3)}: searching images...`);
    let images;
    try {
      images = await searchByClass(version, letter);
    } catch (err) {
      console.error(` ❌  search failed: ${err.message}`);
      failed.push(letter);
      continue;
    }

    if (!images.length) {
      console.warn(` ⚠️   no images found`);
      failed.push(letter);
      continue;
    }

    const imgObj = images.find((img) => img.image?.url || img.url || img.image);
    if (!imgObj) {
      console.warn(` ⚠️   image URL missing in response`);
      failed.push(letter);
      continue;
    }

    const imageUrl = imgObj.image?.url ?? imgObj.url ?? imgObj.image;
    const tempPath = path.join(letterDir, "frame.jpg");

    process.stdout.write(` downloading...`);
    try {
      await downloadFile(imageUrl, tempPath);
    } catch (err) {
      console.error(` ❌  ${err.message}`);
      if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
      failed.push(letter);
      continue;
    }

    process.stdout.write(` converting...`);
    try {
      imageToClip(tempPath, outputPath);
      if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
      console.log(" ✅");
      generated++;
    } catch (err) {
      console.error(` ❌  ffmpeg: ${err.message}`);
      if (fs.existsSync(tempPath)) fs.unlinkSync(tempPath);
      failed.push(letter);
    }
  }

  console.log("\n" + "─".repeat(52));
  console.log(`✅  Generated : ${generated} clips`);
  if (skipped) console.log(`⏭️   Skipped   : ${skipped} (already exist)`);
  if (failed.length) console.log(`❌  Failed    : ${failed.join(", ")}`);
  else console.log(`\n🎉  All clips ready → public/clips/letters/`);
}

main().catch((err) => {
  console.error("\n❌  Unexpected error:", err.message);
  process.exit(1);
});
