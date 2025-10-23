// Checks whether we are on youtube tab or not
// Using function from chrome extension documentation - Get the current tab

export async function getActiveTabURL() {
    const tabs = await chrome.tabs.query({
        currentWindow: true,
        active: true
    });
  
    return tabs[0];
}

