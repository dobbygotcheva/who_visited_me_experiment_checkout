# Facebook Profile Visitor Checker

## ⚠️ Important Disclaimer

**Facebook does NOT officially provide a way to see who viewed your profile.** This script attempts to extract data from the page source, but:

- Facebook frequently changes their page structure, so this may not work
- Facebook has security measures that prevent unauthorized data access
- The results may be inaccurate or incomplete
- This script is for educational purposes only

## Three Methods Available

### Method 1: Enhanced Browser Console Script (Recommended) ⭐

**Features**: Visual UI panel with formatted table, profile pictures, and links

1. **Open Facebook in your browser**
   - Go to https://www.facebook.com
   - Log in to your account
   - Navigate to your profile page

2. **Open Browser Developer Console**
   - **Chrome/Edge**: Press `F12` or `Ctrl+Shift+J` (Windows/Linux) or `Cmd+Option+J` (Mac)
   - **Firefox**: Press `F12` or `Ctrl+Shift+K` (Windows/Linux) or `Cmd+Option+K` (Mac)
   - **Safari**: Enable Developer menu first (Preferences > Advanced > Show Develop menu), then press `Cmd+Option+C`

3. **Copy and Paste the Enhanced Script**
   - Open the `WhoVisitedYourFacebookPage_Enhanced.js` file
   - Copy the entire contents
   - Paste it into the browser console
   - Press `Enter` to run

4. **View Results**
   - A visual panel will appear on the page with a formatted table
   - Shows visitor numbers, profile pictures, names, and profile IDs
   - Click "Close" to hide the panel, "Refresh" to reload

### Method 2: Parse Saved HTML File

If you've saved the Facebook HTML page to a file:

1. **Save the Facebook Page HTML**
   - Open your Facebook profile page in your browser
   - Right-click on the page and select "Save Page As..." or "Save As"
   - Save it as `Facebook.html` in the same directory as the scripts
   - Make sure to save as "Web Page, Complete" or "HTML Only"

2. **Run the Enhanced Parser Script**
   ```bash
   node parseFacebookHTML_Enhanced.js
   ```

3. **View Results**
   - The script will display extracted data in the console
   - Results are saved to:
     - `extracted_data_enhanced.json` (structured data)
     - `visitors_list.txt` (readable format)

### Method 3: Basic Browser Console Script

1. **Open Facebook in your browser**
   - Go to https://www.facebook.com
   - Log in to your account
   - Navigate to your profile page

2. **Open Browser Developer Console**
   - **Chrome/Edge**: Press `F12` or `Ctrl+Shift+J` (Windows/Linux) or `Cmd+Option+J` (Mac)
   - **Firefox**: Press `F12` or `Ctrl+Shift+K` (Windows/Linux) or `Cmd+Option+K` (Mac)
   - **Safari**: Enable Developer menu first (Preferences > Advanced > Show Develop menu), then press `Cmd+Option+C`

3. **Copy and Paste the Script**
   - Open the `WhoVisitedYourFacebookPage.js` file
   - Copy the entire contents
   - Paste it into the browser console
   - Press `Enter` to run

4. **View Results**
   - The script will process profiles and display names in the console
   - Results will appear as they are found
   - A summary will be shown when complete

## Troubleshooting

### "Could not find visitor list in page source"
- Facebook may have changed their page structure
- Try refreshing the page and running the script again
- This feature may no longer be available

### "No visitors found"
- There may genuinely be no visitor data available
- Facebook may not store this information in an accessible way

### Network Errors
- Facebook may be blocking the requests
- Try again later or check your internet connection

## Notes

- The script adds delays between requests to avoid rate limiting
- Processing may take several minutes depending on the number of visitors
- Results are displayed in the browser console only
- This script does not save or export data

## Legal Notice

This script is provided for educational purposes only. Use at your own risk. Respect Facebook's Terms of Service and privacy policies.
