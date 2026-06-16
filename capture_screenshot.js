const { chromium } = require('playwright');
const { spawn } = require('child_process');
const path = require('path');
const http = require('http');

const waitForServer = (url, timeoutMs = 10000) => {
  return new Promise((resolve, reject) => {
    const startTime = Date.now();

    const poll = () => {
      if (Date.now() - startTime > timeoutMs) {
        reject(new Error(`Timeout waiting for server at ${url}`));
        return;
      }

      const req = http.get(url, (res) => {
        // Any response means the server is listening
        res.resume(); // Consume response data to free up memory
        resolve();
      });

      req.on('error', () => {
        // Server not ready yet, wait and retry
        setTimeout(poll, 250);
      });
    };

    poll();
  });
};

(async () => {
  // Start the server
  const server = spawn('npx', ['serve', '-l', '8080'], {
    stdio: 'ignore'
  });

  console.log('Server starting on port 8080...');

  // Wait for the server to be ready before proceeding
  await waitForServer('http://localhost:8080');
  console.log('Server is ready');

  let browser;
  try {
    browser = await chromium.launch();
    const page = await browser.newPage();

    // Go to the local server
    await page.goto('http://localhost:8080');

    // Take screenshot
    // Sanitized input
    const arg = process.argv[2] || 'screenshot.png';
    const filename = path.basename(arg);
    const safeFilename = filename.endsWith('.png') ? filename : `${filename}.png`;
    const screenshotPath = path.join(process.cwd(), safeFilename);

    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`Screenshot saved to ${screenshotPath}`);

  } catch (error) {
    console.error('Error taking screenshot:', error);
    process.exit(1);
  } finally {
    if (browser) {
      await browser.close();
    }
    // Kill the server
    server.kill();
    process.exit(0);
  }
})();
