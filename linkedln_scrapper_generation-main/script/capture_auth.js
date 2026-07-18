require("dotenv").config();
const { chromium } = require("playwright");

(async () => {
  console.log("🔐 Starting LinkedIn authentication capture...");
  
  const browser = await chromium.launch({ 
    headless: false, // Keep visible so you can login manually
    slowMo: 1000 
  });
  
  const context = await browser.newContext({
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
  });

  const page = await context.newPage();

  // Go to LinkedIn login page
  await page.goto('https://www.linkedin.com/login');
  
  console.log("👋 Please login to LinkedIn manually in the browser window...");
  console.log("⏳ Waiting for you to complete login...");
  
  // Wait for user to login and navigate to feed
  await page.waitForURL('**/feed/**', { timeout: 300000 }); // 5 minutes timeout
  
  console.log("✅ Login successful! Saving authentication state...");
  
  // Save the authentication state
  await context.storageState({ path: 'auth/auth.json' });
  
  console.log("💾 Authentication state saved to auth/auth.json");
  console.log("🎉 You can now use the scraper without manual login!");
  
  await browser.close();
})();
