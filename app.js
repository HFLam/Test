// Global variables
let currentStream = null;
let scanningInterval = null;
let settings = {
    sheetUrl: '',
    apiKey: ''
};

// Load settings on page load
document.addEventListener('DOMContentLoaded', function() {
    loadSettings();
});

// Tab switching functionality
function switchTab(tabName) {
    // Hide all tab contents
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Remove active class from all tabs
    document.querySelectorAll('.tab').forEach(tab => {
        tab.classList.remove('active');
    });
    
    // Show selected tab content
    document.getElementById(tabName).classList.add('active');
    
    // Add active class to clicked tab
    event.target.classList.add('active');
}

// Generate unique visitor ID
function generateVisitorId() {
    return 'DGS-' + Date.now().toString(36) + Math.random().toString(36).substr(2, 5);
}

// Registration form handler
document.getElementById('registrationForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const name = document.getElementById('visitorName').value;
    const email = document.getElementById('visitorEmail').value;
    const phone = document.getElementById('visitorPhone').value;
    const type = document.getElementById('visitorType').value;
    
    if (!name || !type) {
        showStatus('error', 'Please fill in all required fields.');
        return;
    }
    
    const visitorId = generateVisitorId();
    const registrationTime = new Date().toISOString();
    
    const visitorData = {
        id: visitorId,
        name: name,
        email: email,
        phone: phone,
        type: type,
        registrationTime: registrationTime,
        checkinTime: '',
        status: 'Registered'
    };
    
    try {
        // Save to Google Sheets
        await saveToGoogleSheets(visitorData);
        
        // Generate QR code
        await generateQRCode(visitorId, visitorData);
        
        // Clear form
        document.getElementById('registrationForm').reset();
        
        showStatus('success', 'Visitor registered successfully!');
    } catch (error) {
        console.error('Registration error:', error);
        showStatus('error', 'Registration failed. Please check your settings and try again.');
    }
});

// Generate QR Code
async function generateQRCode(visitorId, visitorData) {
    const qrData = JSON.stringify({
        id: visitorId,
        name: visitorData.name,
        event: 'DGS AI Fair'
    });
    
    const qrContainer = document.getElementById('qrcode');
    qrContainer.innerHTML = '';
    
    try {
        await QRCode.toCanvas(qrContainer, qrData, {
            width: 200,
            height: 200,
            colorDark: '#000000',
            colorLight: '#ffffff'
        });
        
        // Show QR result
        document.getElementById('qrResult').style.display = 'block';
        
        // Store for download
        window.currentQRData = qrData;
        window.currentVisitorName = visitorData.name;
        
    } catch (error) {
        console.error('QR generation error:', error);
        showStatus('error', 'Failed to generate QR code.');
    }
}

// Download QR Code
function downloadQR() {
    const canvas = document.querySelector('#qrcode canvas');
    if (canvas) {
        const link = document.createElement('a');
        link.download = `DGS-AI-Fair-${window.currentVisitorName || 'visitor'}.png`;
        link.href = canvas.toDataURL();
        link.click();
    }
}

// Camera scanner functions
async function startScanner() {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'environment' } 
        });
        
        const video = document.getElementById('video');
        video.srcObject = stream;
        video.style.display = 'block';
        
        currentStream = stream;
        
        document.getElementById('startScan').style.display = 'none';
        document.getElementById('stopScan').style.display = 'inline-block';
        
        video.addEventListener('loadedmetadata', () => {
            video.play();
            scanQRCode();
        });
        
    } catch (error) {
        console.error('Camera access error:', error);
        showStatus('error', 'Camera access denied or not available.');
    }
}

function stopScanner() {
    if (currentStream) {
        currentStream.getTracks().forEach(track => track.stop());
        currentStream = null;
    }
    
    if (scanningInterval) {
        clearInterval(scanningInterval);
        scanningInterval = null;
    }
    
    document.getElementById('video').style.display = 'none';
    document.getElementById('startScan').style.display = 'inline-block';
    document.getElementById('stopScan').style.display = 'none';
}

function scanQRCode() {
    const video = document.getElementById('video');
    const canvas = document.getElementById('canvas');
    const context = canvas.getContext('2d');
    
    scanningInterval = setInterval(() => {
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            context.drawImage(video, 0, 0, canvas.width, canvas.height);
            
            const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height);
            
            if (code) {
                stopScanner();
                processQRCode(code.data);
            }
        }
    }, 100);
}

// Process scanned QR code
async function processQRCode(qrData) {
    try {
        const data = JSON.parse(qrData);
        
        if (data.id && data.event === 'DGS AI Fair') {
            await performCheckin(data.id);
        } else {
            showStatus('error', 'Invalid QR code for this event.');
        }
    } catch (error) {
        console.error('QR processing error:', error);
        showStatus('error', 'Invalid QR code format.');
    }
}

// Manual check-in
async function manualCheckin() {
    const visitorId = document.getElementById('manualId').value.trim();
    
    if (!visitorId) {
        showStatus('error', 'Please enter a visitor ID.');
        return;
    }
    
    await performCheckin(visitorId);
    document.getElementById('manualId').value = '';
}

// Perform check-in
async function performCheckin(visitorId) {
    try {
        showStatus('info', 'Processing check-in...');
        
        // Get visitor data from Google Sheets
        const visitorData = await getVisitorFromSheets(visitorId);
        
        if (!visitorData) {
            showStatus('error', 'Visitor not found. Please check the ID or register first.');
            return;
        }
        
        if (visitorData.status === 'Checked In') {
            showStatus('error', `${visitorData.name} is already checked in.`);
            return;
        }
        
        // Update check-in status
        const checkinTime = new Date().toISOString();
        await updateCheckinStatus(visitorId, checkinTime);
        
        // Show success message with visitor info
        const resultDiv = document.getElementById('checkinResult');
        resultDiv.innerHTML = `
            <div class="status success">
                <h3>✅ Check-in Successful!</h3>
            </div>
            <div class="visitor-info">
                <h4>Visitor Information:</h4>
                <p><strong>Name:</strong> ${visitorData.name}</p>
                <p><strong>Type:</strong> ${visitorData.type}</p>
                <p><strong>Email:</strong> ${visitorData.email || 'N/A'}</p>
                <p><strong>Check-in Time:</strong> ${new Date(checkinTime).toLocaleString()}</p>
            </div>
        `;
        
    } catch (error) {
        console.error('Check-in error:', error);
        showStatus('error', 'Check-in failed. Please try again.');
    }
}

// Google Sheets integration functions
async function saveToGoogleSheets(visitorData) {
    if (!settings.sheetUrl) {
        throw new Error('Google Sheets URL not configured');
    }
    
    // For this prototype, we'll use a simple approach
    // In production, you'd want to use Google Sheets API or Apps Script
    
    // Extract sheet ID from URL
    const sheetId = extractSheetId(settings.sheetUrl);
    
    if (!sheetId) {
        throw new Error('Invalid Google Sheets URL');
    }
    
    // Store in localStorage as fallback (for demo purposes)
    const visitors = getStoredVisitors();
    visitors[visitorData.id] = visitorData;
    localStorage.setItem('dgs_visitors', JSON.stringify(visitors));
    
    console.log('Visitor data saved:', visitorData);
}

async function getVisitorFromSheets(visitorId) {
    // For demo purposes, get from localStorage
    const visitors = getStoredVisitors();
    return visitors[visitorId] || null;
}

async function updateCheckinStatus(visitorId, checkinTime) {
    const visitors = getStoredVisitors();
    if (visitors[visitorId]) {
        visitors[visitorId].checkinTime = checkinTime;
        visitors[visitorId].status = 'Checked In';
        localStorage.setItem('dgs_visitors', JSON.stringify(visitors));
    }
}

function getStoredVisitors() {
    const stored = localStorage.getItem('dgs_visitors');
    return stored ? JSON.parse(stored) : {};
}

function extractSheetId(url) {
    const match = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
    return match ? match[1] : null;
}

// Settings functions
function saveSettings() {
    const sheetUrl = document.getElementById('sheetUrl').value;
    const apiKey = document.getElementById('apiKey').value;
    
    settings.sheetUrl = sheetUrl;
    settings.apiKey = apiKey;
    
    localStorage.setItem('dgs_settings', JSON.stringify(settings));
    
    showSettingsStatus('success', 'Settings saved successfully!');
}

function loadSettings() {
    const stored = localStorage.getItem('dgs_settings');
    if (stored) {
        settings = JSON.parse(stored);
        document.getElementById('sheetUrl').value = settings.sheetUrl || '';
        document.getElementById('apiKey').value = settings.apiKey || '';
    }
}

async function testConnection() {
    if (!settings.sheetUrl) {
        showSettingsStatus('error', 'Please enter a Google Sheets URL first.');
        return;
    }
    
    showSettingsStatus('info', 'Testing connection...');
    
    // Simple test - just validate URL format
    const sheetId = extractSheetId(settings.sheetUrl);
    
    if (sheetId) {
        showSettingsStatus('success', 'URL format is valid! Make sure the sheet is publicly editable.');
    } else {
        showSettingsStatus('error', 'Invalid Google Sheets URL format.');
    }
}

// Utility functions
function showStatus(type, message) {
    // Remove existing status messages
    document.querySelectorAll('.status').forEach(status => {
        if (!status.closest('#settingsStatus')) {
            status.remove();
        }
    });
    
    const statusDiv = document.createElement('div');
    statusDiv.className = `status ${type}`;
    statusDiv.textContent = message;
    
    // Insert after the active form
    const activeTab = document.querySelector('.tab-content.active');
    const form = activeTab.querySelector('form') || activeTab.querySelector('.scanner-container');
    
    if (form) {
        form.parentNode.insertBefore(statusDiv, form.nextSibling);
    } else {
        activeTab.appendChild(statusDiv);
    }
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        statusDiv.remove();
    }, 5000);
}

function showSettingsStatus(type, message) {
    const statusDiv = document.getElementById('settingsStatus');
    statusDiv.className = `status ${type}`;
    statusDiv.textContent = message;
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        statusDiv.className = '';
        statusDiv.textContent = '';
    }, 5000);
}