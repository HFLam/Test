# DGS AI Fair - Visitor Check-in System

A simple, web-based QR code check-in system for the DGS AI Fair event.

## Features

- 👤 **Visitor Registration**: Register visitors and generate unique QR codes
- 📱 **QR Code Scanning**: Camera-based QR code scanning for check-in
- 📊 **Google Sheets Integration**: Store visitor data in Google Sheets
- 🌐 **No Installation Required**: Runs entirely in the browser
- 📱 **Mobile Friendly**: Works on phones and tablets

## Quick Setup (5 minutes)

### 1. Google Sheets Setup
1. Create a new Google Sheet
2. Add these headers in row 1:
   ```
   ID | Name | Email | Phone | Type | Registration Time | Check-in Time | Status
   ```
3. Share the sheet: "Anyone with the link can edit"
4. Copy the sheet URL

### 2. Deploy the System
Choose one of these options:

#### Option A: Local File (Simplest)
1. Download all files to a folder
2. Open `index.html` in any web browser
3. Go to Settings tab and paste your Google Sheets URL
4. Start registering visitors!

#### Option B: GitHub Pages (Recommended)
1. Create a new GitHub repository
2. Upload the files
3. Enable GitHub Pages in repository settings
4. Access via the GitHub Pages URL

#### Option C: Any Web Server
1. Upload files to any web hosting service
2. Access via the web URL

## Usage

### For Registration Staff:
1. Open the **Register** tab
2. Fill in visitor details
3. Click "Generate QR Code"
4. Visitor can save/screenshot the QR code

### For Check-in Staff:
1. Open the **Check-in** tab
2. Click "Start Camera Scanner"
3. Point camera at visitor's QR code
4. System automatically checks them in

### Manual Check-in:
- If camera doesn't work, use the manual ID entry
- Visitor IDs start with "DGS-"

## Technical Notes

- Uses localStorage as backup storage
- QR codes contain visitor ID and event verification
- Works offline after initial load
- Camera requires HTTPS in production

## Troubleshooting

**Camera not working?**
- Ensure HTTPS (required for camera access)
- Check browser permissions
- Use manual ID entry as backup

**Google Sheets not updating?**
- Verify sheet is publicly editable
- Check the URL format
- Data is stored locally as backup

**QR codes not scanning?**
- Ensure good lighting
- Hold steady for 2-3 seconds
- Try manual ID entry

## Files Structure

```
├── index.html          # Main application
├── app.js             # JavaScript functionality
└── README.md          # This file
```

## Browser Support

- Chrome/Edge: Full support
- Safari: Full support
- Firefox: Full support
- Mobile browsers: Full support

---

Built for DGS AI Fair 2024 🎓✨