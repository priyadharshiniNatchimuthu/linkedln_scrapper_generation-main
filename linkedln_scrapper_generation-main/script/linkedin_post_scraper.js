require("dotenv").config();
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const XLSX = require("xlsx");

const keyword = "Web Developer"; 
const searchUrl = `https://www.linkedin.com/search/results/content/?keywords=${encodeURIComponent(keyword)}&origin=SWITCH_SEARCH_VERTICAL&datePosted=%22past-24h%22&sid=*`;

(async () => {
  console.log(" Starting LinkedIn scraper...");
  
  // Check if auth.json exists and is not empty
  const authPath = path.join(__dirname, "../auth/auth.json");
  let hasAuth = false;
  
  try {
    const authData = JSON.parse(fs.readFileSync(authPath, 'utf8'));
    hasAuth = authData && Object.keys(authData).length > 0;
  } catch (error) {
    console.log("No valid auth.json found. Please run capture_auth.js first.");
  }

  const browser = await chromium.launch({ headless: false });
  
  const context = await browser.newContext({
    ...(hasAuth && { storageState: authPath }),
    userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  });

  const page = await context.newPage();

  if (!hasAuth) {
    console.log("No authentication found. Please run capture_auth.js first to save your login session.");
    await browser.close();
    return;
  }

  console.log("Using saved authentication from auth.json");

  await page.goto(searchUrl, { waitUntil: 'networkidle' });

  await page.waitForTimeout(3000);

  //scrolling to load more posts
  console.log("Scrolling to load more posts...");
  let previousPostCount = 0;
  let currentPostCount = 0;
  let scrollAttempts = 0;
  const maxScrollAttempts = 5; // Maximum number of scroll attempts
  
  do {
    previousPostCount = currentPostCount;
    
    // Scroll down
    await page.mouse.wheel(0, 3000);
    await page.waitForTimeout(2000);
    
    // Check current post count
    currentPostCount = await page.locator(".feed-shared-update-v2").count();
    // console.log(`Loaded ${currentPostCount} posts so far...`);
    
    scrollAttempts++;
    
    // Break if no new posts loaded after scroll or max attempts reached
    if (currentPostCount === previousPostCount || scrollAttempts >= maxScrollAttempts) {
      // console.log(`Stopping scroll: ${currentPostCount === previousPostCount ? 'No new posts loaded' : 'Max scroll attempts reached'}`);
      break;
    }
    
  } while (scrollAttempts < maxScrollAttempts);
  
  console.log(`Finished loading. Total containers found: ${currentPostCount}`);

  const posts = await page.locator(".feed-shared-update-v2").evaluateAll((containers) => {
    return containers.map((container) => {
      // Try multiple author selectors
      const author = container.querySelector(
        ".update-components-actor__name a"
      )?.innerText?.trim() || 
      container.querySelector(
        ".feed-shared-actor__name a"
      )?.innerText?.trim() ||
      container.querySelector(
        "span[dir='ltr']"
      )?.innerText?.trim() || "";

      // Try multiple profile URL selectors
      const profileUrl = container.querySelector(
        ".update-components-actor__name a"
      )?.href || 
      container.querySelector(
        ".feed-shared-actor__name a"
      )?.href ||
      container.querySelector(
        ".update-components-actor__container a"
      )?.href ||
      container.querySelector(
        "a[data-control-name='actor']"
      )?.href || "";

      // Get the actual post content
      const postText = container.querySelector("div.update-components-text span.break-words")?.innerText?.trim() || "";
      const text = container.innerText;

      // Enhanced search terms for developer hiring posts
      const searchTerms = [
        // Original hiring term
        "hiring",
        
        // Looking for terms
        "looking for web developer",
        "looking for app developer", 
        "looking for wordpress developer",
        "looking for freelance",
        "looking for developer",
        "looking for flutter developer",
        "looking for mobile app developer",
        "looking for website developer",
        
        // Need/Want terms
        "need web developer",
        "need app developer",
        "need wordpress developer", 
        "need developer",
        "want developer",
        "require developer",
        
        // Contract/Freelance terms
        "freelance developer",
        "contract developer",
        "remote developer",
        "flutter developer",
        "mobile app developer",
        "website developer",
        
        // Hiring variations
        "we are hiring",
        "now hiring",
        "hiring developer",
        "developer position",
        "developer vacancy",
        "developer job",
        
        // Project-based terms
        "development project",
        "app development",
        "web development",
        "website development",
        "mobile development"
      ];

      // Check if post contains any of the search terms (case-insensitive)
      const hasRelevantTerm = searchTerms.some(term => 
        text.toLowerCase().includes(term.toLowerCase())
      );

      if (hasRelevantTerm) {
        return {
          author,
          profileUrl,
          postText,
        };
      }
      return null;
    }).filter(Boolean);
  });

  console.log(`Found ${posts.length} posts`);

  // Extract post URLs using SEND button method
  // console.log("🔗 Extracting post URLs...");
  const postContainers = await page.$$(".feed-shared-update-v2");
  
  for (let i = 0; i < Math.min(posts.length, postContainers.length); i++) {
    const container = postContainers[i];
    
    // Click the SEND button (private message icon)
    let postUrl = "";
    const sendButton = await container.$("button[aria-label='Send in a private message']");
    if (sendButton) {
        await sendButton.click();
        await page.waitForTimeout(800); // wait for modal to open

        // Click "Copy link to post" inside modal
        const copyLinkButton = await page.$("button:has-text('Copy link to post')");
        if (copyLinkButton) {
            await copyLinkButton.click();

            // Wait for toast notification and get link
            const toastLinkSelector = "div.artdeco-toast-item--visible a[href*='/posts/']";
            try {
                await page.waitForSelector(toastLinkSelector, { timeout: 5000 });
                postUrl = await page.$eval(toastLinkSelector, el => el.href);
                // console.log(`Extracted URL for post ${i + 1}: ${posts[i].author}`);
            } catch {
                console.log(`No toast link found for post by ${posts[i].author}`);
            }
        }

        // Close the modal (optional)
        const closeButton = await page.$("button[aria-label='Dismiss']");
        if (closeButton) {
            await closeButton.click();
            await page.waitForTimeout(500);
        }
    }

    // Add postUrl to the existing post object
    posts[i].postUrl = postUrl;
  }

  // Save to Excel with duplicate prevention
  const excelFilePath = path.join(__dirname, "../linkedin_posts.xlsx");
  let existingData = [];
  
  // Read existing Excel file if it exists
  if (fs.existsSync(excelFilePath)) {
    try {
      const workbook = XLSX.readFile(excelFilePath);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      existingData = XLSX.utils.sheet_to_json(worksheet);
      console.log(`Found ${existingData.length} existing records in Excel file`);
    } catch (error) {
      console.log(" Could not read existing Excel file, creating new one");
    }
  }

  // Filter out duplicates based on author + profile URL combination
  const newPosts = posts.filter(post => {
    const isDuplicate = existingData.some(existing => 
      existing.Author === post.author && existing['Profile URL'] === post.profileUrl
    );
    return !isDuplicate;
  });

  console.log(`Adding ${newPosts.length} new posts to Excel (${posts.length - newPosts.length} duplicates filtered out)`);

  // Prepare data for Excel
  const excelData = newPosts.map(post => ({
    'Author': post.author,
    'Profile URL': post.profileUrl,
    'Post URL': post.postUrl || 'Not extracted',
    'Post Content': post.postText,
    'Date Scraped': new Date().toISOString().split('T')[0] // YYYY-MM-DD format
  }));

  // Combine existing data with new data
  const allData = [...existingData, ...excelData];

  // Create workbook and worksheet
  const workbook = XLSX.utils.book_new();
  const worksheet = XLSX.utils.json_to_sheet(allData);

  // Auto-size columns
  const colWidths = [
    { wch: 25 }, // Author
    { wch: 50 }, // Profile URL
    { wch: 50 }, // Post URL
    { wch: 80 }, // Post Content
    { wch: 12 }  // Date Scraped
  ];
  worksheet['!cols'] = colWidths;

  // Add worksheet to workbook
  XLSX.utils.book_append_sheet(workbook, worksheet, "LinkedIn Posts");

  // Write the Excel file
  XLSX.writeFile(workbook, excelFilePath);
  console.log(`Saved ${allData.length} total records to ${excelFilePath}`);


  // console.log("Posts found:");
  // posts.forEach((post, index) => {
  //   console.log(`${index + 1}. Author: ${post.author}`);
  //   console.log(`   Profile: ${post.profileUrl}`);
  //   console.log(`   Post URL: ${post.postUrl || 'Not extracted'}`);
  //   console.log(`   Post Content: ${post.postText}`);
  //   console.log('---');
  // });

  await browser.close();
})();
