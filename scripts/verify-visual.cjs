const { chromium } = require("@playwright/test");
const { PNG } = require("pngjs");
const fs = require("fs");
const path = require("path");

const targetUrl = process.env.VERIFY_URL || "http://localhost:3001";
const outputDir = path.resolve(process.cwd(), "..", "work", "hair-oil-verification");
const scrollPhases = [0, 0.18, 0.22, 0.27, 0.32, 0.44, 0.58, 0.62, 0.66, 0.74, 0.88, 1];

const viewportChecks = [
  { name: "mobile-375", width: 375, height: 812, phases: scrollPhases },
  { name: "tablet-768", width: 768, height: 1024, phases: scrollPhases },
  { name: "desktop-1024", width: 1024, height: 768, phases: scrollPhases },
  { name: "wide-1440", width: 1440, height: 900, phases: scrollPhases },
];

function phaseName(value) {
  return String(Math.round(value * 100)).padStart(3, "0");
}

function imageVariance(buffer) {
  const png = PNG.sync.read(buffer);
  const sampleWidth = Math.min(96, png.width);
  const sampleHeight = Math.min(96, png.height);
  const startX = Math.max(0, Math.floor(png.width / 2 - sampleWidth / 2));
  const startY = Math.max(0, Math.floor(png.height / 2 - sampleHeight / 2));
  let red = 0;
  let green = 0;
  let blue = 0;
  let count = 0;

  for (let y = startY; y < startY + sampleHeight; y += 1) {
    for (let x = startX; x < startX + sampleWidth; x += 1) {
      const index = (png.width * y + x) * 4;
      red += png.data[index];
      green += png.data[index + 1];
      blue += png.data[index + 2];
      count += 1;
    }
  }

  const averageRed = red / count;
  const averageGreen = green / count;
  const averageBlue = blue / count;
  let variance = 0;

  for (let y = startY; y < startY + sampleHeight; y += 1) {
    for (let x = startX; x < startX + sampleWidth; x += 1) {
      const index = (png.width * y + x) * 4;
      variance +=
        Math.abs(png.data[index] - averageRed) +
        Math.abs(png.data[index + 1] - averageGreen) +
        Math.abs(png.data[index + 2] - averageBlue);
    }
  }

  return variance / count;
}

async function scrollStoryTo(page, phase) {
  await page.evaluate((progress) => {
    const story = document.getElementById("hair-oil-story");
    window.scrollTo(0, story.offsetTop + (story.offsetHeight - window.innerHeight) * progress);
  }, phase);
  await page.waitForTimeout(1300);
}

async function saveCanvasCheck(page, fileName) {
  const canvasPath = path.join(outputDir, `${fileName}-canvas.png`);
  const buffer = await page.locator("canvas").screenshot({ path: canvasPath });
  const variance = imageVariance(buffer);

  if (variance < 4) {
    return `canvas low screenshot variance ${variance}`;
  }

  return null;
}

async function verifyResponsiveViewport(browser, viewport) {
  const failures = [];
  const page = await browser.newPage({ viewport: { width: viewport.width, height: viewport.height } });
  const consoleErrors = [];

  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  page.on("pageerror", (error) => consoleErrors.push(error.message));

  await page.goto(targetUrl, { waitUntil: "networkidle", timeout: 60000 });
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
  await page.waitForSelector("canvas", { timeout: 30000 });
  await page.waitForTimeout(600);

  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  if (overflow > 1) failures.push(`horizontal overflow ${overflow}px`);

  const unwantedText = await page.evaluate(() => {
    const text = document.body.innerText;
    return [
      "takes the stage",
      "The label gets room",
      "Amla, aloe vera, hibiscus, and tulsi arrive",
      "See final blend",
      "Hero ingredients",
    ].filter((phrase) => text.includes(phrase));
  });
  if (unwantedText.length) failures.push(`unwanted main-scroll copy: ${unwantedText.join(", ")}`);

  for (const phase of viewport.phases) {
    await scrollStoryTo(page, phase);
    const fileName = `${viewport.name}-phase-${phaseName(phase)}`;
    await page.screenshot({ path: path.join(outputDir, `${fileName}.png`), fullPage: false });
    const canvasFailure = await saveCanvasCheck(page, fileName);
    if (canvasFailure) failures.push(`phase ${phase}: ${canvasFailure}`);
  }

  if (consoleErrors.length) failures.push(`console/page errors: ${consoleErrors.join(" | ")}`);

  await page.close();
  return failures.map((failure) => `${viewport.name}: ${failure}`);
}

async function verifyReducedMotion(browser) {
  const failures = [];
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });

  await page.goto(targetUrl, { waitUntil: "networkidle", timeout: 60000 });
  await page.addStyleTag({ content: "html { scroll-behavior: auto !important; }" });
  await page.waitForSelector("canvas", { timeout: 30000 });
  await page.waitForTimeout(600);

  const metrics = await page.evaluate(() => ({
    storyMinHeight: parseFloat(getComputedStyle(document.getElementById("hair-oil-story")).minHeight),
    innerHeight: window.innerHeight,
    overflow: document.documentElement.scrollWidth - window.innerWidth,
  }));

  if (metrics.storyMinHeight < metrics.innerHeight * 1.15) {
    failures.push(`min-height was ${metrics.storyMinHeight}px`);
  }
  if (metrics.overflow > 1) {
    failures.push(`horizontal overflow ${metrics.overflow}px`);
  }

  await page.screenshot({ path: path.join(outputDir, "reduced-motion.png"), fullPage: false });
  const canvasFailure = await saveCanvasCheck(page, "reduced-motion");
  if (canvasFailure) failures.push(canvasFailure);

  await page.close();
  return failures.map((failure) => `reduced motion: ${failure}`);
}

async function main() {
  fs.rmSync(outputDir, { recursive: true, force: true });
  fs.mkdirSync(outputDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const failures = [];

  try {
    for (const viewport of viewportChecks) {
      console.log(`Checking ${viewport.name}`);
      failures.push(...(await verifyResponsiveViewport(browser, viewport)));
    }

    console.log("Checking reduced motion");
    failures.push(...(await verifyReducedMotion(browser)));
  } finally {
    await browser.close();
  }

  if (failures.length) {
    console.error("Visual verification failed:");
    for (const failure of failures) {
      console.error(`- ${failure}`);
    }
    process.exit(1);
  }

  console.log(`Visual verification passed. Screenshots: ${outputDir}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
