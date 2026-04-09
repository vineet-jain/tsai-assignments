chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'add_to_reading_list') {
    // Check if the API is available
    if (!chrome.readingList) {
      sendResponse({ 
        success: false, 
        error: "Starting in Chrome 120, the Reading List API is natively supported. Ensure you are on a compatible version." 
      });
      return true;
    }

    // Add entry to the browser's native Reading List
    chrome.readingList.addEntry({
      title: request.title || "Shared Link",
      url: request.url,
      hasBeenRead: false
    })
    .then(() => {
      sendResponse({ success: true });
    })
    .catch((error) => {
      console.error("Reading List Extension Error:", error);
      sendResponse({ success: false, error: error.message });
    });

    // Return true to indicate we will send a response asynchronously
    return true;
  }
});
