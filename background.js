// Background worker required for handling cross-origin network requests 
// and interacting with Chrome window-level APIs.

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    
    // Check if links return a 404 (or other bad status code)
    if (request.action === 'checkLink') {
        fetch(request.url, { method: 'GET', cache: 'no-cache' })
            .then(response => {
                sendResponse({ url: request.url, status: response.status, ok: response.ok });
            })
            .catch(error => {
                // If it fails to fetch completely, we flag it as broken
                sendResponse({ url: request.url, status: 0, ok: false, error: error.message });
            });
            
        // Return true to indicate we wish to send a response asynchronously
        return true; 
    }

    // Handles the Responsive Design Checker window resizing
    if (request.action === 'resizeWindow') {
        chrome.windows.getCurrent(window => {
            chrome.windows.update(window.id, { 
                width: request.width, 
                height: request.height 
            });
        });
        sendResponse({ success: true });
    }
});