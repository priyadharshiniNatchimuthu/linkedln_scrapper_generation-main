# LinkedIn Post Scraper

A Node.js web scraper that automatically finds LinkedIn posts related to developer hiring opportunities. The scraper searches for posts containing hiring-related keywords and saves the results to an Excel file with duplicate prevention.

## Features

- 🔍 **Smart Search**: Searches for developer hiring posts using 30+ relevant keywords
- 🔐 **Persistent Authentication**: One-time LinkedIn login setup with session persistence
- 📊 **Excel Export**: Saves results to organized Excel file with auto-sized columns
- 🚫 **Duplicate Prevention**: Automatically filters out duplicate posts from previous runs
- 🎯 **Targeted Keywords**: Searches for "Web Developer" related hiring posts (customizable)
- 📱 **Post URL Extraction**: Captures direct links to LinkedIn posts
- 🔄 **Auto-scrolling**: Loads multiple posts by scrolling through the feed

## Prerequisites

Before cloning and running this project, ensure you have:

- **Node.js** (version 14 or higher) - [Download here](https://nodejs.org/)
- **npm** (comes with Node.js)
- **Git** - [Download here](https://git-scm.com/)
- **LinkedIn Account** - Required for authentication

## Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Himanshigupta1624/linkesln_scrapper.git
cd linkesln_scrapper
```

### 2. Install Dependencies

```bash
npm install
```

This will install the following packages:
- `playwright` (^1.54.1) - Browser automation
- `xlsx` (^0.18.5) - Excel file handling
- `dotenv` (^17.2.1) - Environment variable management
- `fs` (^0.0.1-security) - File system operations

### 3. Install Playwright Browsers

```bash
npx playwright install chromium
```

### 4. Set Up LinkedIn Authentication (One-time setup)

```bash
npm run setup-auth
```

This command will:
- Open a Chrome browser window
- Navigate to LinkedIn login page
- Wait for you to manually log in
- Save your session to `auth/auth.json`
- Close the browser automatically

**Important**: Complete the login process within 5 minutes, or the script will timeout.

### 5. Run the Scraper

```bash
npm run scrape
```

## Project Structure

```
linkedln_scrapper/
├── auth/
│   └── auth.json           # LinkedIn session data (auto-generated)
├── script/
│   ├── capture_auth.js     # Authentication setup script
│   └── linkedin_post_scraper.js  # Main scraping script
├── package.json            # Project dependencies and scripts
├── README.md              # This documentation
└── linkedin_posts.xlsx    # Output file (auto-generated)
```

## How It Works

### Authentication System
- **First time**: Run `npm run setup-auth` to capture your LinkedIn session
- **Subsequent runs**: The scraper automatically uses saved authentication from `auth.json`
- **Session expires**: If LinkedIn logs you out, simply run `npm run setup-auth` again
- **Session duration**: Typically lasts for several days/weeks

### Search Process
1. Opens LinkedIn search for "Web Developer" posts from the past 24 hours
2. Automatically scrolls to load more posts (up to 5 scroll attempts)
3. Scans posts for relevant hiring keywords
4. Extracts post URLs by simulating the "Send in private message" flow
5. Saves results to Excel with duplicate prevention

### Keyword Detection
The scraper looks for posts containing any of these terms:
- **Hiring terms**: "hiring", "we are hiring", "now hiring"
- **Looking for**: "looking for web developer", "looking for freelance"
- **Need/Want**: "need developer", "want developer", "require developer"
- **Contract terms**: "freelance developer", "contract developer", "remote developer"
- **Specific roles**: "flutter developer", "mobile app developer", "website developer"
- **Project terms**: "development project", "web development", "app development"

## Output

Results are saved to `linkedin_posts.xlsx` with the following columns:
- **Author**: Name of the person who posted
- **Profile URL**: Link to their LinkedIn profile
- **Post URL**: Direct link to the LinkedIn post
- **Post Content**: Text content of the post
- **Date Scraped**: Date when the data was collected

## Customization

### Change Search Keywords
Edit line 7 in `script/linkedin_post_scraper.js`:
```javascript
const keyword = "Your Custom Search Term";
```

### Modify Search Terms
Edit the `searchTerms` array in `script/linkedin_post_scraper.js` (around line 102) to add or remove keywords.

### Adjust Scroll Behavior
Modify these variables in `script/linkedin_post_scraper.js`:
```javascript
const maxScrollAttempts = 5; // Number of scroll attempts
await page.mouse.wheel(0, 3000); // Scroll distance
await page.waitForTimeout(2000); // Wait time between scrolls
```

## Available Scripts

- `npm run setup-auth` - Set up LinkedIn authentication (one-time)
- `npm run scrape` - Run the main scraper
- `npm install` - Install all dependencies

## Troubleshooting

### Common Issues

1. **Authentication Errors**
   ```
   No valid auth.json found. Please run capture_auth.js first.
   ```
   **Solution**: Run `npm run setup-auth` to set up authentication

2. **Login Session Expired**
   ```
   LinkedIn redirects to login page
   ```
   **Solution**: Re-run `npm run setup-auth` to refresh your session

3. **Browser Installation Issues**
   ```
   browserType.launch: Executable doesn't exist
   ```
   **Solution**: Run `npx playwright install chromium`

4. **Permission Errors**
   ```
   EACCES: permission denied
   ```
   **Solution**: Run terminal as administrator (Windows) or use `sudo` (Mac/Linux)

5. **No Posts Found**
   - Check if your LinkedIn account has access to the search results
   - Verify the search keyword is relevant
   - Ensure you're logged in properly

### Rate Limiting
LinkedIn may temporarily limit your requests if you run the scraper too frequently. If this happens:
- Wait 10-15 minutes before running again
- Consider reducing the `maxScrollAttempts` value
- Add longer delays between requests

## Dependencies Explanation

| Package | Version | Purpose |
|---------|---------|---------|
| `playwright` | ^1.54.1 | Browser automation and web scraping |
| `xlsx` | ^0.18.5 | Reading and writing Excel files |
| `dotenv` | ^17.2.1 | Loading environment variables from .env file |
| `fs` | ^0.0.1-security | File system operations (Node.js built-in) |

## Legal and Ethical Considerations

- ⚠️ **LinkedIn Terms of Service**: Ensure your usage complies with LinkedIn's Terms of Service
- 🤖 **Rate Limiting**: The scraper includes delays to be respectful of LinkedIn's servers
- 📊 **Personal Use**: This tool is intended for personal job searching and networking purposes
- 🔒 **Data Privacy**: Be mindful of how you use and store the scraped data

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.

## Support

If you encounter any issues:
1. Check the troubleshooting section above
2. Ensure all dependencies are properly installed
3. Verify your Node.js version (14+)
4. Open an issue on GitHub with error details

## Changelog

### v1.0.0
- Initial release
- LinkedIn authentication system
- Post scraping with keyword filtering
- Excel export with duplicate prevention
- Automatic post URL extraction
