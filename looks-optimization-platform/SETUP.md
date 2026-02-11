# 🚀 Quick Start Guide

## Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js 18 or higher ([Download](https://nodejs.org/))
- ✅ npm (comes with Node.js)
- ✅ Anthropic API key ([Get one](https://console.anthropic.com/))
- ✅ Modern web browser (Chrome, Firefox, Safari, Edge)

## Installation Steps

### 1. Navigate to Project Directory
```bash
cd looks-optimization-platform
```

### 2. Install Dependencies
```bash
npm install
```

This will install:
- express (Web server)
- @anthropic-ai/sdk (AI analysis)
- multer (File uploads)
- sharp (Image processing)
- cors (Cross-origin requests)
- dotenv (Environment variables)

### 3. Set Up Environment Variables

Create a `.env` file in the project root:
```bash
cp .env.example .env
```

Edit `.env` with your favorite text editor:
```env
ANTHROPIC_API_KEY=sk-ant-api03-xxxxxxxxxxxxxxxxxxxxxxxxxxxxx
PORT=3000
```

**How to get your API key:**
1. Go to [https://console.anthropic.com/](https://console.anthropic.com/)
2. Sign up or log in
3. Navigate to API Keys section
4. Create a new key
5. Copy and paste into `.env` file

### 4. Start the Server

**Option A: Production Mode**
```bash
npm start
```

**Option B: Development Mode (Auto-reload)**
```bash
npm install -g nodemon  # Install nodemon globally (one time)
npm run dev
```

### 5. Access the Application

Open your web browser and navigate to:
```
http://localhost:3000
```

You should see the loading screen, then the main dashboard.

## First Use

### Accept Disclaimer
On first visit, you'll see a disclaimer modal. Click "I Understand" to proceed.

### Complete Your First Scan

1. Click **"Face Scan"** in the sidebar
2. Upload a front-facing photo:
   - Good lighting
   - Neutral expression
   - Face clearly visible
   - No sunglasses or hats
   - Recommended: 1-5 MB, JPG/PNG
3. Fill in profile information:
   - **Age**: Your current age
   - **Sex**: Male/Female
   - **Height**: In centimeters (e.g., 175)
   - **Weight**: In kilograms (e.g., 75)
   - **Body Fat %**: Estimate (10-40%)
   - **Sleep Hours**: Average per night (5-10)
   - **Fitness Level**: Beginner/Intermediate/Advanced
   - **Water Intake**: Liters per day (1-5)
   - **Diet Preference**: Choose your eating style
   - **Time Available**: Minutes per day for exercises (15-120)
   - **Goal**: Your primary objective
4. Click **"Analyze & Generate Plan"**
5. Wait 15-30 seconds for AI analysis
6. View your results and personalized 30-day plan

### Navigate Your Dashboard

**Sidebar Menu:**
- 📊 **Dashboard** - Overview and stats
- 📷 **Face Scan** - Upload and analyze
- 📋 **30-Day Plan** - Your personalized roadmap
- ✅ **Daily Check-In** - Track daily habits
- 📈 **Habit Tracker** - Monitor consistency
- 🖼️ **Progress Gallery** - Before/after photos
- 📊 **Analytics** - Detailed metrics

**Mobile:** Use bottom navigation bar instead

## Troubleshooting

### Server Won't Start

**Error: "Cannot find module"**
```bash
# Solution: Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

**Error: "Port 3000 already in use"**
```bash
# Solution: Change port in .env
PORT=3001
```

Or kill the process using port 3000:
```bash
# macOS/Linux
lsof -ti:3000 | xargs kill -9

# Windows
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### API Key Issues

**Error: "ANTHROPIC_API_KEY is not set"**
- Ensure `.env` file exists in project root
- Check that API key starts with `sk-ant-`
- No spaces or quotes around the key
- Restart server after changing `.env`

**Error: "Invalid API key"**
- Verify key is active in Anthropic console
- Check for copy/paste errors
- Ensure you have API credits available

### Upload Issues

**Photos won't upload**
- Check file size (max 10 MB)
- Supported formats: JPG, PNG, HEIC
- Try converting HEIC to JPG first
- Check browser console for errors (F12)

**Analysis fails**
- Check internet connection
- Verify API key is correct
- Ensure photo shows a clear face
- Try a different photo
- Check server logs for errors

### UI Issues

**Dashboard looks broken**
- Hard refresh: Ctrl+F5 (Windows) or Cmd+Shift+R (Mac)
- Clear browser cache
- Try different browser
- Disable browser extensions
- Check browser console for errors

**Mobile view not working**
- Ensure viewport meta tag is present
- Try rotating device
- Clear mobile browser cache
- Update browser to latest version

### Data Not Persisting

**Scores reset after refresh**
- Check if localStorage is enabled
- Try different browser
- Disable incognito/private mode
- Check browser storage settings
- Clear and restart browser

### Performance Issues

**Slow analysis**
- Normal: 15-30 seconds per analysis
- Check internet speed
- Try smaller image file
- Close other browser tabs
- Restart server

**UI feels sluggish**
- Close unused tabs
- Disable browser extensions
- Clear browser cache
- Check CPU usage
- Try Chrome/Firefox for best performance

## Browser Compatibility

### Fully Supported
✅ Chrome 90+ (Recommended)
✅ Firefox 88+
✅ Safari 14+
✅ Edge 90+

### Limited Support
⚠️ Chrome 80-89 (Most features work)
⚠️ Firefox 78-87 (CSS may differ)
⚠️ Safari 13 (Some animations missing)

### Not Supported
❌ Internet Explorer (Use Edge instead)
❌ Chrome <80
❌ Firefox <78
❌ Safari <13

## Security Notes

### Development (localhost)
- Safe to use HTTP
- API key in `.env` is secure
- Data stored locally in browser

### Production Deployment
⚠️ **Important Security Steps:**
1. Use HTTPS (Let's Encrypt)
2. Add rate limiting
3. Implement authentication
4. Use database instead of localStorage
5. Sanitize all inputs
6. Add CSRF protection
7. Set secure headers
8. Monitor API usage
9. Rotate API keys regularly
10. Add logging and monitoring

## Performance Optimization

### Image Uploads
- Compress images before upload
- Use JPG for photos (smaller than PNG)
- Recommended: 1920x1080 max resolution
- Keep file size under 5 MB

### Browser Performance
- Close unused tabs
- Disable unnecessary extensions
- Use hardware acceleration
- Keep browser updated
- Clear cache weekly

### Server Performance
- Use Node.js 18 LTS or higher
- Enable gzip compression
- Add Redis caching (future)
- Use CDN for static assets (future)
- Monitor memory usage

## Development Tips

### Hot Reload
```bash
npm run dev  # Server auto-restarts on code changes
```

### Debugging
```bash
# Enable Node.js debugging
node --inspect server.js

# Then open chrome://inspect in Chrome
```

### View Logs
```bash
# Server logs appear in terminal
# Check for errors or warnings
```

### Browser DevTools
- F12 or Cmd+Option+I (Mac)
- Console tab: JavaScript errors
- Network tab: API requests
- Application tab: localStorage data

## Common Questions

**Q: How much does this cost to run?**
A: Main cost is Anthropic API usage. Each face scan costs approximately $0.01-0.05 depending on image size. Monthly cost depends on usage (est. $5-50 for moderate use).

**Q: Can I use this offline?**
A: No, requires internet for AI analysis. However, UI works offline after first load. Future enhancement: offline mode with cached plans.

**Q: Is my data private?**
A: Yes. Photos processed in-memory, not saved. Data stored locally in your browser. No cloud storage or databases (in this version).

**Q: Can multiple people use this?**
A: Currently single-user design (localStorage). For multi-user, add authentication and database. See README for enhancement ideas.

**Q: How accurate is the analysis?**
A: AI provides general observations and recommendations. Not a substitute for professional medical advice. Results are guidance, not diagnosis.

**Q: Can I customize the plan?**
A: Currently auto-generated. Future enhancement: manual editing, custom goals, flexible templates.

**Q: Will this work on my phone?**
A: Yes! Fully responsive design. Best experience on iOS 14+/Android 10+. Use Chrome or Safari mobile browsers.

**Q: How do I update my profile?**
A: Re-run face scan with updated information. Future enhancement: profile editing page.

## Next Steps

After setup:
1. ✅ Complete first face scan
2. ✅ Review your 30-day plan
3. ✅ Start daily check-ins
4. ✅ Track habits consistently
5. ✅ Re-scan after 7, 14, 30 days
6. ✅ Compare progress
7. ✅ Adjust plan as needed

## Getting Help

If you encounter issues:
1. Check this guide
2. Read main README.md
3. Check browser console (F12)
4. Review server logs
5. Verify API key is valid
6. Try different browser
7. Restart server

## Enjoy Your Transformation Journey! 🎉

Remember:
- Be consistent
- Track daily habits
- Sleep 7-9 hours
- Stay hydrated
- Focus on sustainable changes
- Re-scan regularly
- Celebrate small wins

**You've got this! 💪**
