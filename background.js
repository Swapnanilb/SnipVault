chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "saveSnippet",
    title: "Save as Snippet",
    contexts: ["selection"]
  });

  // Initialize snippets
  chrome.storage.local.get(['snippets'], (result) => {
    if (!result.snippets) {
      chrome.storage.local.set({ snippets: [] });
    }
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === "saveSnippet") {
    chrome.tabs.sendMessage(tab.id, {
      action: "showSnippetDialog",
      selectedText: info.selectionText || "No text selected"
    });
  }
});