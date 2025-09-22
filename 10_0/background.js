chrome.runtime.onInstalled.addListener(function(details) {
  if (details.reason === "install") {
    chrome.storage.local.set({ installed: true }, function() {
      chrome.tabs.create({ url: "https://wallsflow.com/extension/index.html" });
    });
  }
});

if (chrome.runtime.setUninstallURL) {
  chrome.runtime.setUninstallURL('https://wallsflow.com/extension/uninstall.html');
}
