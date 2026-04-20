document.addEventListener('DOMContentLoaded', () => {
    const urlInput = document.getElementById('instagram-url');
    const downloadBtn = document.getElementById('download-btn');
    const resultsArea = document.getElementById('results-area');
    const statusMessage = document.getElementById('status-message');

    // *** IMPORTANT: REPLACE THIS WITH YOUR ACTUAL BACKEND URL ***
    const BACKEND_RESOLVER_URL = 'https://your-backend-url.com/resolve'; 

    // 1. PWA Service Worker Registration
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/service-worker.js')
            .then(registration => console.log('Service Worker registered:', registration))
            .catch(error => console.error('Service Worker registration failed:', error));
    }

    // 2. Event Listener for Download Button
    downloadBtn.addEventListener('click', () => {
        const instagramUrl = urlInput.value.trim();
        if (!instagramUrl) {
            alert('Please enter an Instagram URL.');
            return;
        }

        statusMessage.textContent = 'Resolving URL... Please wait.';
        resultsArea.innerHTML = ''; // Clear previous results

        fetchMediaLinks(instagramUrl);
    });

    // 3. Function to Fetch Media Links from Backend
    async function fetchMediaLinks(url) {
        try {
            // Construct the GET request to your backend
            const response = await fetch(`${BACKEND_RESOLVER_URL}?url=${encodeURIComponent(url)}`);
            
            if (!response.ok) {
                throw new Error(`Server responded with status: ${response.status}`);
            }

            const data = await response.json();

            if (data.success && data.media && data.media.length > 0) {
                statusMessage.textContent = `Found ${data.media.length} media item(s). Click links to download.`;
                displayResults(data.media);
            } else {
                statusMessage.textContent = 'Error: Could not find media or backend returned no results.';
            }

        } catch (error) {
            console.error('API Fetch Error:', error);
            statusMessage.textContent = `Error fetching data: ${error.message}. Ensure your backend URL is correct.`;
        }
    }

    // 4. Function to Display Results
    function displayResults(mediaItems) {
        mediaItems.forEach((item, index) => {
            const link = document.createElement('a');
            link.href = item.url;
            // This attribute prompts the browser to download instead of navigating
            link.setAttribute('download', `instagram_media_${index + 1}.${item.type === 'video' ? 'mp4' : 'jpg'}`);
            link.textContent = `Download ${item.type.toUpperCase()} ${index + 1}`;
            resultsArea.appendChild(link);
        });
    }
});