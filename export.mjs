/**
 * 國立清華大學 (NTHU) 4 份學生文件 300 DPI 批量導出腳本
 * 使用方式：
 *   npm install playwright (或全局已安裝 playwright)
 *   node export.mjs
 *
 * 輸出目錄：./output/*.jpeg（無 AI 元數據，嚴格 300 DPI 比例）
 */
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = path.join(__dirname, "output");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".json": "application/json; charset=utf-8"
};

function startStaticServer(rootDir) {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = (req.url || "/").split("?")[0];
      const safePath = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, "");
      let filePath = path.join(rootDir, safePath === "/" ? "index.html" : safePath);

      if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end("Not Found");
        return;
      }

      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });

    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function loadLocalPhotoDataUrl() {
  for (const name of ["photo.jpg", "photo.jpeg", "photo.png"]) {
    const p = path.join(__dirname, name);
    if (fs.existsSync(p)) {
      const mime = name.endsWith(".png") ? "image/png" : "image/jpeg";
      return `data:${mime};base64,${fs.readFileSync(p).toString("base64")}`;
    }
  }
  return "";
}

async function main() {
  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch (err) {
    console.error("找不到 playwright 模組，請先執行：npm install -D playwright && npx playwright install chromium");
    process.exit(1);
  }

  fs.mkdirSync(OUTPUT_DIR, { recursive: true });

  const args = process.argv.slice(2);
  const disableScan = args.includes("--no-scan");
  const tableView = args.includes("--table");

  const { server, port } = await startStaticServer(__dirname);
  const baseUrl = `http://127.0.0.1:${port}`;

  // 300 DPI 相對於 CSS 96 DPI 的縮放倍率：300 / 96 = 3.125
  const DPI_300_SCALE = 3.125;

  const jobs = [
    {
      file: "01_enrollment_115062120.jpeg",
      url: `${baseUrl}/enrollment.html?export=1${disableScan ? "&scan=0" : ""}`,
      selector: ".a4-sheet",
      viewport: { width: 900, height: 1200 },
      scale: DPI_300_SCALE
    },
    {
      file: "02_transcript_115062120.jpeg",
      url: `${baseUrl}/transcript.html?export=1${disableScan ? "&scan=0" : ""}`,
      selector: ".a4-sheet",
      viewport: { width: 900, height: 1200 },
      scale: DPI_300_SCALE
    },
    {
      file: "03_receipt_115062120.jpeg",
      url: `${baseUrl}/receipt.html?export=1${disableScan ? "&scan=0" : ""}`,
      selector: ".a4-sheet",
      viewport: { width: 900, height: 1200 },
      scale: DPI_300_SCALE
    },
    {
      file: "04_student_id_115062120.jpeg",
      url: `${baseUrl}/student-id.html?export=1${tableView ? "&view=table" : ""}`,
      selector: tableView ? "body" : ".cr80-card",
      viewport: { width: 600, height: 420 },
      scale: DPI_300_SCALE
    }
  ];

  const browser = await chromium.launch();

  try {
    for (const job of jobs) {
      const context = await browser.newContext({
        viewport: job.viewport,
        deviceScaleFactor: job.scale
      });
      const page = await context.newPage();

      const localPhoto = loadLocalPhotoDataUrl();
      if (localPhoto) {
        await page.addInitScript((dataUrl) => {
          window.__LOCAL_PHOTO__ = dataUrl;
        }, localPhoto);
      }

      await page.goto(job.url, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts && document.fonts.ready);
      await page.waitForTimeout(250);

      const outPath = path.join(OUTPUT_DIR, job.file);
      const locator = page.locator(job.selector);
      await locator.screenshot({
        path: outPath,
        type: "jpeg",
        quality: 96
      });

      console.log(`✔ 已導出 300 DPI JPEG：${outPath}`);
      await context.close();
    }
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
