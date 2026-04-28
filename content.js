// 1. Trap Console Errors Early
let capturedErrors = [];
const script = document.createElement('script');
// Inject a script into the main page context to capture native console errors and window errors
script.textContent = `
    const origError = console.error;
    console.error = function(...args) {
        document.dispatchEvent(new CustomEvent('QA_Ext_Error', { detail: args.join(' ') }));
        origError.apply(console, args);
    };
    window.addEventListener('error', function(e) {
        document.dispatchEvent(new CustomEvent('QA_Ext_Error', { detail: e.message || 'Unknown Error' }));
    });
`;
(document.head || document.documentElement).appendChild(script);

// Listen to the custom event dispatched by our injected script
document.addEventListener('QA_Ext_Error', (e) => {
    capturedErrors.push(e.detail);
});

// 2. Listen for Scan Command from Popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'runScan') {
        runFullScan().then(results => sendResponse(results));
        return true; // Indicates asynchronous response
    }
});

// 3. Core Scan Logic
async function runFullScan() {
    clearHighlights();
    injectHighlightCSS();

    // Run all synchronous checks
    const metaStats = checkMeta();
    const imageStats = checkImages();
    const designStats = checkDesign();
    const contentStats = checkContent();
    const errorStats = { count: capturedErrors.length, logs: capturedErrors };
    
    // Run asynchronous link checks
    const linkStats = await checkLinks();

    return {
        meta: metaStats,
        images: imageStats,
        design: designStats,
        content: contentStats,
        errors: errorStats,
        links: linkStats
    };
}

// 4. Highlight CSS Injection
function injectHighlightCSS() {
    const style = document.createElement('style');
    style.id = 'qa-extension-css';
    style.textContent = `
        .qa-issue-highlight {
            outline: 3px dashed #ef4444 !important;
            outline-offset: -2px !important;
            position: relative !important;
        }
        .qa-issue-highlight::before {
            content: attr(data-qa-label);
            position: absolute !important;
            top: -24px !important;
            left: 0 !important;
            background: #ef4444 !important;
            color: white !important;
            font-size: 12px !important;
            font-weight: bold !important;
            padding: 2px 8px !important;
            z-index: 2147483647 !important;
            font-family: sans-serif !important;
            pointer-events: none !important;
            white-space: nowrap !important;
            border-radius: 4px 4px 0 0 !important;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2) !important;
        }
    `;
    document.head.appendChild(style);
}

function clearHighlights() {
    document.querySelectorAll('.qa-issue-highlight').forEach(el => {
        el.classList.remove('qa-issue-highlight');
        el.removeAttribute('data-qa-label');
    });
    const existingStyle = document.getElementById('qa-extension-css');
    if (existingStyle) existingStyle.remove();
}

function addHighlight(element, message) {
    if (!element || !element.classList) return;
    element.classList.add('qa-issue-highlight');
    element.setAttribute('data-qa-label', message);
}

// 5. Individual Check Functions
function checkMeta() {
    const title = document.title;
    const descMeta = document.querySelector('meta[name="description"]');
    return { 
        title: title.trim().length > 0, 
        description: descMeta ? descMeta.content.trim().length > 0 : false 
    };
}

function checkImages() {
    const images = document.querySelectorAll('img');
    let missingAlt = 0;

    images.forEach(img => {
        const alt = img.getAttribute('alt');
        if (alt === null || alt.trim() === '') {
            missingAlt++;
            addHighlight(img, 'Missing Alt Text');
        }
    });
    return { total: images.length, missingAlt };
}

function checkDesign() {
    let overflows = 0;
    const viewportWidth = window.innerWidth;

    // Alignment / Responsive check: Find elements wider than viewport causing horizontal scroll
    document.querySelectorAll('*').forEach(el => {
        if (['SCRIPT', 'STYLE', 'META', 'HEAD', 'LINK', 'HTML', 'BODY'].includes(el.tagName)) return;
        
        const rect = el.getBoundingClientRect();
        if (rect.width > viewportWidth && rect.width > 0) {
            overflows++;
            addHighlight(el, 'Design Error: Overflowing Width');
        }
    });
    return { overflows };
}

function checkContent() {
    let duplicates = 0;
    // Regex for finding consecutive duplicate words (e.g. "the the", "and and")
    const duplicateWordRegex = /\b([a-zA-Z]{3,})\s+\1\b/gi;

    // Walk text nodes safely
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while (node = walker.nextNode()) {
        const parent = node.parentElement;
        if (parent && ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(parent.tagName)) continue;

        if (duplicateWordRegex.test(node.nodeValue)) {
            duplicates++;
            addHighlight(parent, 'Content Error: Duplicate Words');
        }
    }
    return { duplicates };
}

async function checkLinks() {
    const links = Array.from(document.querySelectorAll('a[href]'));
    
    // Filter out javascript: / mailto: links and get unique URLs to save bandwidth
    const validLinks = links.filter(a => a.href.startsWith('http'));
    const uniqueUrls = [...new Set(validLinks.mapa// 1. Trap Console Errors Early
let capturedErrors = [];
const script = document.createElement('script');
// Inject a script into the main page context to capture native console errors and window errors
script.textContent = `
    const origError = console.error;
    console.error = function(...args) {
        document.dispatchEvent(new CustomEvent('QA_Ext_Error', { detail: args.join(' ') }));
        origError.apply(console, args);
    };
    window.addEventListener('error', function(e) {
        document.dispatchEvent(new CustomEvent('QA_Ext_Error', { detail: e.message || 'Unknown Error' }));
    });
`;
(document.head || document.documentElement).appendChild(script);

// Listen to the custom event dispatched by our injected script
document.addEventListener('QA_Ext_Error', (e) => {
    capturedErrors.push(e.detail);
});

// 2. Listen for Scan Command from Popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'runScan') {
        runFullScan().then(results => sendResponse(results));
        return true; // Indicates asynchronous response
    }
});

// 3. Core Scan Logic
async function runFullScan() {
    clearHighlights();
    injectHighlightCSS();

    // Run all synchronous checks
    const metaStats = checkMeta();
    const imageStats = checkImages();
    const designStats = checkDesign();
    const contentStats = checkContent();
    const errorStats = { count: capturedErrors.length, logs: capturedErrors };
    
    // Run asynchronous link checks
    const linkStats = await checkLinks();

    return {
        meta: metaStats,
        images: imageStats,
        design: designStats,
        content: contentStats,
        errors: errorStats,
        links: linkStats
    };
}

// 4. Highlight CSS Injection
function injectHighlightCSS() {
    const style = document.createElement('style');
    style.id = 'qa-extension-css';
    style.textContent = `
        .qa-issue-highlight {
            outline: 3px dashed #ef4444 !important;
            outline-offset: -2px !important;
            position: relative !important;
        }
        .qa-issue-highlight::before {
            content: attr(data-qa-label);
            position: absolute !important;
            top: -24px !important;
            left: 0 !important;
            background: #ef4444 !important;
            color: white !important;
            font-size: 12px !important;
            font-weight: bold !important;
            padding: 2px 8px !important;
            z-index: 2147483647 !important;
            font-family: sans-serif !important;
            pointer-events: none !important;
            white-space: nowrap !important;
            border-radius: 4px 4px 0 0 !important;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2) !important;
        }
    `;
    document.head.appendChild(style);
}

function clearHighlights() {
    document.querySelectorAll('.qa-issue-highlight').forEach(el => {
        el.classList.remove('qa-issue-highlight');
        el.removeAttribute('data-qa-label');
    });
    const existingStyle = document.getElementById('qa-extension-css');
    if (existingStyle) existingStyle.remove();
}

function addHighlight(element, message) {
    if (!element || !element.classList) return;
    element.classList.add('qa-issue-highlight');
    element.setAttribute('data-qa-label', message);
}

// 5. Individual Check Functions
function checkMeta() {
    const title = document.title;
    const descMeta = document.querySelector('meta[name="description"]');
    return { 
        title: title.trim().length > 0, 
        description: descMeta ? descMeta.content.trim().length > 0 : false 
    };
}

function checkImages() {
    const images = document.querySelectorAll('img');
    let missingAlt = 0;

    images.forEach(img => {
        const alt = img.getAttribute('alt');
        if (alt === null || alt.trim() === '') {
            missingAlt++;
            addHighlight(img, 'Missing Alt Text');
        }
    });
    return { total: images.length, missingAlt };
}

function checkDesign() {
    let overflows = 0;
    const viewportWidth = window.innerWidth;

    // Alignment / Responsive check: Find elements wider than viewport causing horizontal scroll
    document.querySelectorAll('*').forEach(el => {
        if (['SCRIPT', 'STYLE', 'META', 'HEAD', 'LINK', 'HTML', 'BODY'].includes(el.tagName)) return;
        
        const rect = el.getBoundingClientRect();
        if (rect.width > viewportWidth && rect.width > 0) {
            overflows++;
            addHighlight(el, 'Design Error: Overflowing Width');
        }
    });
    return { overflows };
}

function checkContent() {
    let duplicates = 0;
    // Regex for finding consecutive duplicate words (e.g. "the the", "and and")
    const duplicateWordRegex = /\b([a-zA-Z]{3,})\s+\1\b/gi;

    // Walk text nodes safely
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null, false);
    let node;
    while (node = walker.nextNode()) {
        const parent = node.parentElement;
        if (parent && ['SCRIPT', 'STYLE', 'NOSCRIPT'].includes(parent.tagName)) continue;

        if (duplicateWordRegex.test(node.nodeValue)) {
            duplicates++;
            addHighlight(parent, 'Content Error: Duplicate Words');
        }
    }
    return { duplicates };
}

async function checkLinks() {
    const links = Array.from(document.querySelectorAll('a[href]'));
    
    // Filter out javascript: / mailto: links and get unique URLs to save bandwidth
    const validLinks = links.filter(a => a.href.startsWith('http'));
    const uniqueUrls = [...new Set(validLinks.map(a => a.href))];
    
    // Check max 35 links per scan to prevent rate-limiting/crashing
    const urlsToCheck = uniqueUrls.slice(0, 35);
    
    // Send to background script to fetch (Bypasses strict CORS restrictions)
    const checkPromises = urlsToCheck.map(url => {
        return new Promise(resolve => {
            chrome.runtime.sendMessage({ action: 'checkLink', url: url }, response => {
                resolve({ url, ok: response ? response.ok : false });
            });
        });
    });

    const results = await Promise.all(checkPromises);
    const brokenUrls = results.filter(r => !r.ok).map(r => r.url);

    // Highlight broken links
    validLinks.forEach(a => {
        if (brokenUrls.includes(a.href)) {
            addHighlight(a, 'Broken Link (404)');
        }
    });

    return { total: urlsToCheck.length, broken: brokenUrls.length };
}(a => a.href))];
    
    // Check max 35 links per scan to prevent rate-limiting/crashing
    const urlsToCheck = uniqueUrls.slice(0, 35);
    
    // Send to background script to fetch (Bypasses strict CORS restrictions)
    const checkPromises = urlsToCheck.map(url => {
        return new Promise(resolve => {
            chrome.runtime.sendMessage({ action: 'checkLink', url: url }, response => {
                resolve({ url, ok: response ? response.ok : false });
            });
        });
    });

    const results = await Promise.all(checkPromises);
    const brokenUrls = results.filter(r => !r.ok).map(r => r.url);

    // Highlight broken links
    validLinks.forEach(a => {
        if (brokenUrls.includes(a.href)) {
            addHighlight(a, 'Broken Link (404)');
        }
    });

    return { total: urlsToCheck.length, broken: brokenUrls.length };
}