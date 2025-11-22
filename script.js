// ===== ROAM Campus Navigation JavaScript =====

// PWA Installation
let deferredPrompt;
const installBtn = document.getElementById('installBtn');

window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    if (installBtn) {
        installBtn.classList.add('show');
    }
});

if (installBtn) {
    installBtn.addEventListener('click', async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt();
            const { outcome } = await deferredPrompt.userChoice;
            console.log(`User response: ${outcome}`);
            deferredPrompt = null;
            installBtn.classList.remove('show');
        }
    });
}

// Navigation
function navigateTo(page, destination) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    
    // Page mapping
    const pageMap = {
        'home': 'homePage',
        'staff': 'staffPage',
        'visitor': 'visitorPage',
        'search': 'searchPage',
        'staffSearch': 'staffSearchPage',
        'quickAccess': 'quickAccessPage',
        'map': 'mapPage',
        'events': 'eventsPage',
        'accessibility': 'accessibilityPage',
        'accessibilitySettings': 'accessibilitySettingsPage',
        'settings': 'settingsPage',
        'arrival': 'arrivalPage'
    };
    
    const pageId = pageMap[page];
    if (pageId) {
        const pageElement = document.getElementById(pageId);
        if (pageElement) {
            pageElement.classList.add('active');
            
            // Update destination if provided
            if (destination && page === 'map') {
                const mapDestElement = document.getElementById('mapDestination');
                const arrivalDestElement = document.getElementById('arrivalDestination');
                if (mapDestElement) mapDestElement.textContent = destination;
                if (arrivalDestElement) arrivalDestElement.textContent = destination;
            }
            
            // Scroll to top
            window.scrollTo(0, 0);
        }
    }
}

// Theme Switching
function switchTheme(theme) {
    // Remove all theme classes
    document.body.classList.remove('theme-purple', 'theme-orange', 'theme-accessible');
    
    // Hide all pages
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    
    // Apply theme and show appropriate page
    switch(theme) {
        case 'student':
            document.getElementById('homePage').classList.add('active');
            break;
        case 'staff':
            document.body.classList.add('theme-purple');
            document.getElementById('staffPage').classList.add('active');
            break;
        case 'visitor':
            document.body.classList.add('theme-orange');
            document.getElementById('visitorPage').classList.add('active');
            break;
        case 'accessible':
            document.body.classList.add('theme-accessible');
            document.getElementById('accessibilityPage').classList.add('active');
            break;
    }
    
    window.scrollTo(0, 0);
}

// Voice Search Handler
function handleVoiceSearch() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new SpeechRecognition();
        
        recognition.lang = 'en-US';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;
        
        recognition.onresult = (event) => {
            const transcript = event.results[0][0].transcript;
            const searchInput = document.querySelector('.page.active .search-bar');
            if (searchInput) {
                searchInput.value = transcript;
            }
            alert(`Voice input: "${transcript}"`);
        };
        
        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            alert('Voice search not available. Please type your search.');
        };
        
        recognition.start();
    } else {
        alert('Voice search is not supported in this browser. Please type your search.');
    }
}

// Accessibility Settings
function toggleHighContrast(element) {
    element.classList.toggle('active');
    document.body.classList.toggle('high-contrast');
}

function toggleSetting(element) {
    element.classList.toggle('active');
}

function adjustFontSize(value) {
    const percentage = ((value - 16) / 8 * 100) + 100;
    document.getElementById('fontSizeValue').textContent = Math.round(percentage);
    document.body.style.fontSize = value + 'px';
    
    if (value > 18) {
        document.body.classList.add('large-text');
    } else {
        document.body.classList.remove('large-text');
    }
}

// Feedback Functions
function submitFeedback(rating) {
    const emojis = ['😢', '😕', '😐', '🙂', '😄'];
    alert(`Thank you for your feedback! You rated: ${emojis[rating - 1]}`);
    console.log(`User feedback: ${rating}/5`);
}

function saveFavorite() {
    const destination = document.getElementById('arrivalDestination')?.textContent || 'this location';
    alert(`✅ ${destination} has been saved to your favorites!`);
}

// Offline Detection
function updateOnlineStatus() {
    const offlineBanner = document.getElementById('offlineBanner');
    if (!navigator.onLine && offlineBanner) {
        offlineBanner.classList.add('show');
    } else if (offlineBanner) {
        offlineBanner.classList.remove('show');
    }
}

window.addEventListener('online', updateOnlineStatus);
window.addEventListener('offline', updateOnlineStatus);
window.addEventListener('load', updateOnlineStatus);

// Service Worker Registration
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/service-worker.js')
            .then(registration => {
                console.log('Service Worker registered successfully:', registration.scope);
            })
            .catch(error => {
                console.log('Service Worker registration failed:', error);
            });
    });
}

// Search functionality
const searchInputs = document.querySelectorAll('.search-bar');
searchInputs.forEach(input => {
    input.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const value = e.target.value;
            if (value.trim()) {
                navigateTo('map', value);
            }
        }
    });
});

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    console.log('ROAM Campus Navigation loaded successfully');
    
    // Check if returning user
    const hasVisited = localStorage.getItem('roamVisited');
    if (!hasVisited) {
        localStorage.setItem('roamVisited', 'true');
        console.log('Welcome to ROAM!');
    }
    
    // Update online status
    updateOnlineStatus();
});