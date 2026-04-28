// Handle Responsive Window Resizing
document.getElementById('btn-mobile').addEventListener('click', () => resizeWindow(375, 812));
document.getElementById('btn-tablet').addEventListener('click', () => resizeWindow(768, 1024));
document.getElementById('btn-desktop').addEventListener('click', () => resizeWindow(1440, 900));

function resizeWindow(width, height) {
    chrome.runtime.sendMessage({ action: 'resizeWindow', width, height });
}

// Handle QA Scan Execution
document.getElementById('btn-scan').addEventListener('click', async () => {
    const resultsDiv = document.getElementById('results');
    const loader = document.getElementById('loader');
    const scanBtn = document.getElementById('btn-scan');

    // Update UI state
    resultsDiv.style.display = 'none';
    loader.style.display = 'block';
    scanBtn.disabled = true;

    // Get the active tab
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    // Send message to the content script to run the analysis
    chrome.tabs.sendMessage(tab.id, { action: 'runScan' }, (response) => {
        loader.style.display = 'none';
        scanBtn.disabled = false;

        if (chrome.runtime.lastError || !response) {
            resultsDiv.style.display = 'block';
            resultsDiv.innerHTML = `
                <div class="card">
                    <div class="stat error">Error: Could not scan page. Ensure it's a standard website and refresh the page.</div>
                </div>`;
            return;
        }

        renderResults(response);
        resultsDiv.style.display = 'block';
    });
});

// Build the UI with the returned data
function renderResults(data) {
    const res = document.getElementById('results');
    res.innerHTML = '';

    const createCard = (title, items) => {
        let html = `<div class="card"><h2>${title}</h2>`;
        let hasErrors = false;
        
        items.forEach(item => {
            if (item.isError) hasErrors = true;
            html += `<div class="stat ${item.isError ? 'error' : ''}">
                <span>${item.label}</span> 
                <span>${item.value}</span>
            </div>`;
        });

        if (items.length === 0 || (!hasErrors && items.every(i => !i.isError))) {
             html += `<div class="stat success">✅ Looks good!</div>`;
        }
        
        html += `</div>`;
        return html;
    };

    // 1. Meta & SEO Checks
    res.innerHTML += createCard('📝 Meta & SEO', [
        { label: 'Title Tag', value: data.meta.title ? 'Present' : 'Missing', isError: !data.meta.title },
        { label: 'Meta Description', value: data.meta.description ? 'Present' : 'Missing', isError: !data.meta.description }
    ]);

    // 2. Images & Accessibility
    res.innerHTML += createCard('🖼️ Images & Accessibility', [
        { label: 'Total Images Scanned', value: data.images.total },
        { label: 'Missing Alt Text', value: data.images.missingAlt, isError: data.images.missingAlt > 0 }
    ]);

    // 3. Broken Links (404s)
    res.innerHTML += createCard('🔗 Links (Broken / 404s)', [
        { label: 'Links Checked', value: data.links.total },
        { label: 'Broken Links', value: data.links.broken, isError: data.links.broken > 0 }
    ]);

    // 4. Console Errors
    res.innerHTML += createCard('⚠️ Console Errors', [
        { label: 'JS/Resource Errors', value: data.errors.count, isError: data.errors.count > 0 }
    ]);

    // 5. Design & Alignment Issues
    res.innerHTML += createCard('🎨 Design & Alignment', [
        { label: 'Overflowing Elements (Wider than screen)', value: data.design.overflows, isError: data.design.overflows > 0 }
    ]);

    // 6. Content & Grammar (Duplicate Text)
    res.innerHTML += createCard('✍️ Content & Duplicate Text', [
        { label: 'Repeated Adjoining Words found', value: data.content.duplicates, isError: data.content.duplicates > 0 }
    ]);

    res.innerHTML += `<div class="notice">✨ Elements with issues have been highlighted with red borders directly on the webpage!</div>`;
}