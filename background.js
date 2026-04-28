// Tab ke errors store karne ke liye object
let tabErrors = {};

// Har qism ke network errors (jaise failed images, blocked requests, DNS issues) ko track karna
chrome.webRequest.onErrorOccurred.addListener((details) => {
    if (!tabErrors[details.tabId]) tabErrors[details.tabId] = [];
    tabErrors[details.tabId].push({
        type: 'Network Error',
        url: details.url,
        error: details.error,
        resourceType: details.type // image, script, stylesheet, waghaira
    });
}, { urls: ["<all_urls>"] });

// Completed requests jin mein error code aaye (jaise 404 images ya 500 server error)
chrome.webRequest.onCompleted.addListener((details) => {
    // Agar status code 400 ya usse zyada hai (matlab error hai)
    if (details.statusCode >= 400) {
        if (!tabErrors[details.tabId]) tabErrors[details.tabId] = [];
        tabErrors[details.tabId].push({
            type: 'Bad Status',
            url: details.url,
            status: details.statusCode,
            resourceType: details.type
        });
    }
}, { urls: ["<all_urls>"] });

// Messages aur commands handle karne ke liye listener
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    
    // Kisi bhi resource (link, image, file) ko detail mein check karne ke liye
    if (request.action === 'checkResource') {
        const startTime = Date.now();
        
        // 'HEAD' request fast hoti hai, yeh poori file download kiye bina status check karti hai
        fetch(request.url, { method: 'HEAD', cache: 'no-cache' })
            .then(response => {
                sendResponse({ 
                    url: request.url, 
                    status: response.status, 
                    ok: response.ok,
                    contentType: response.headers.get('content-type'),
                    latency: Date.now() - startTime // Response aane mein kitna time laga
                });
            })
            .catch(error => {
                // Agar fetch fail ho jaye (jaise CORS ya network issue)
                sendResponse({ url: request.url, status: 0, ok: false, error: error.message });
            });
            
        return true; // Asynchronous response ke liye true return karna zaroori hai
    }

    // Content script ya popup ko errors bhejne ke liye
    if (request.action === 'getTabErrors') {
        const queryTabId = request.tabId || sender.tab.id;
        sendResponse({ errors: tabErrors[queryTabId] || [] });
        return true;
    }

    // Responsive window resizing handle karna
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

// Memory leak se bachne ke liye, jab tab close ho toh uske errors delete kar dein
chrome.tabs.onRemoved.addListener((tabId) => {
    delete tabErrors[tabId];
});