chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: "saveSnippet",
    title: "Save as Snippet",
    contexts: ["selection"]
  });

  // Initialize snippets
  chrome.storage.local.get(['snippets'], (result) => {
    if (!result.snippets) {
      const exampleSnippets = [{
        id: Date.now(),
        title: "Array Map Example", 
        code: "const doubled = numbers.map(n => n * 2);",
        language: "javascript",
        tags: ["array", "map"],
        createdAt: new Date().toISOString()
      }];
      chrome.storage.local.set({ snippets: exampleSnippets });
    }
  });
});

chrome.contextMenus.onClicked.addListener((info, tab) => {
  chrome.tabs.sendMessage(tab.id, {
    action: "showSnippetDialog",
    selectedText: info.selectionText || "No text selected"
  });
});