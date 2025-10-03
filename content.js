let floatingButton = null;

document.addEventListener('mouseup', () => {
  setTimeout(() => {
    const selection = window.getSelection();
    const selectedText = selection.toString().trim();
    
    if (selectedText.length > 0) {
      showFloatingButton(selection);
    } else {
      hideFloatingButton();
    }
  }, 100);
});

document.addEventListener('click', (e) => {
  if (floatingButton && !floatingButton.contains(e.target)) {
    hideFloatingButton();
  }
});

function showFloatingButton(selection) {
  try {
    hideFloatingButton();
    
    // Check if selection is in textarea, input, or contenteditable
    const activeEl = document.activeElement;
    const isEditable = activeEl && (
      activeEl.tagName === 'TEXTAREA' || 
      activeEl.tagName === 'INPUT' ||
      activeEl.isContentEditable ||
      activeEl.closest('[contenteditable="true"]')
    );
    
    if (isEditable) {
      // For editable elements, use the element's bounding box
      const rect = activeEl.getBoundingClientRect();
      const top = rect.top + window.scrollY - 40;
      const left = rect.left + window.scrollX;
      
      createButton(top, left, selection.toString());
      return;
    }
    
    if (!selection || !selection.rangeCount) return;
    
    const range = selection.getRangeAt(0);
    let rect = range.getBoundingClientRect();
  
  // Use client rects for better positioning in editable fields
  const clientRects = range.getClientRects();
  if (clientRects.length > 0) {
    // Take the last rect so it positions near the end of the selection
    const lastRect = clientRects[clientRects.length - 1];
    // Only use if it has valid dimensions
    if (lastRect.width > 0 && lastRect.height > 0) {
      rect = lastRect;
    }
  }
  
  // Skip if rect is still invalid
  if (!rect || rect.width === 0 || rect.height === 0) {
    return;
  }
  
  // Position menu near the selected text (like ChatGPT)
  let top = rect.top + window.scrollY - 40;
  let left = rect.left + window.scrollX;
  
  createButton(top, left, selection.toString());
  } catch (error) {
    console.error('Error showing floating button:', error);
  }
}

function createButton(top, left, selectedText) {
  // Keep within viewport
  if (top < window.scrollY + 10) top = window.scrollY + 60;
  if (left < 10) left = 10;
  if (left > window.innerWidth - 50) left = window.innerWidth - 50;
  
  floatingButton = document.createElement('div');
  floatingButton.innerHTML = '💾';
  floatingButton.style.cssText = `
    position: absolute !important;
    top: ${top}px !important;
    left: ${left}px !important;
    width: 40px !important;
    height: 40px !important;
    background: #6366f1 !important;
    color: white !important;
    border: 2px solid white !important;
    border-radius: 50% !important;
    display: flex !important;
    align-items: center !important;
    justify-content: center !important;
    cursor: pointer !important;
    z-index: 2147483647 !important;
    box-shadow: 0 4px 15px rgba(0,0,0,0.3) !important;
    font-size: 16px !important;
    user-select: none !important;
    pointer-events: auto !important;
    transform: scale(0.8) !important;
    opacity: 0 !important;
    transition: all 0.2s ease !important;
    visibility: visible !important;
  `;
  
  floatingButton.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    hideFloatingButton();
    showSnippetDialog(selectedText);
  });
  
  document.body.appendChild(floatingButton);
  
  // Animate in
  requestAnimationFrame(() => {
    floatingButton.style.transform = 'scale(1)';
    floatingButton.style.opacity = '1';
  });
}

function hideFloatingButton() {
  if (floatingButton) {
    floatingButton.style.transform = 'scale(0.8)';
    floatingButton.style.opacity = '0';
    setTimeout(() => {
      if (floatingButton && floatingButton.parentNode) {
        floatingButton.remove();
      }
      floatingButton = null;
    }, 200);
  }
}

function showSnippetDialog(selectedText) {
  const existing = document.getElementById('snippet-dialog');
  if (existing) existing.remove();

  const dialog = document.createElement('div');
  dialog.id = 'snippet-dialog';
  dialog.innerHTML = `
    <div style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.6); z-index: 999999; display: flex; align-items: center; justify-content: center; font-family: -apple-system, BlinkMacSystemFont, sans-serif;">
      <div style="background: white; padding: 20px; border-radius: 12px; width: 400px; max-width: 90vw; box-shadow: 0 20px 40px rgba(0,0,0,0.3);">
        <h3 style="margin: 0 0 15px 0; font-size: 18px; font-weight: bold; color: #333;">💾 Save Code Snippet</h3>
        <div style="margin-bottom: 12px;">
          <input type="text" id="snippet-title" placeholder="Enter snippet title" style="width: 100% !important; padding: 10px !important; border: 1px solid #ddd !important; border-radius: 6px !important; font-size: 14px !important; box-sizing: border-box !important; background: white !important; color: black !important; font-family: -apple-system, BlinkMacSystemFont, sans-serif !important;">
        </div>
        <div style="margin-bottom: 12px;">
          <select id="snippet-language" style="width: 100% !important; padding: 10px !important; border: 1px solid #ddd !important; border-radius: 6px !important; font-size: 14px !important; box-sizing: border-box !important; background: white !important; color: black !important; font-family: -apple-system, BlinkMacSystemFont, sans-serif !important;">
            <option value="javascript">JavaScript</option>
            <option value="python">Python</option>
            <option value="html">HTML</option>
            <option value="css">CSS</option>
            <option value="java">Java</option>
            <option value="cpp">C++</option>
            <option value="php">PHP</option>
            <option value="ruby">Ruby</option>
            <option value="go">Go</option>
            <option value="rust">Rust</option>
          </select>
        </div>
        <div style="margin-bottom: 12px;">
          <input type="text" id="snippet-tags" placeholder="Tags (comma-separated)" style="width: 100% !important; padding: 10px !important; border: 1px solid #ddd !important; border-radius: 6px !important; font-size: 14px !important; box-sizing: border-box !important; background: white !important; color: black !important; font-family: -apple-system, BlinkMacSystemFont, sans-serif !important;">
        </div>
        <div style="margin-bottom: 15px;">
          <label style="display: block; margin-bottom: 5px; font-weight: 500; color: #555;">Code Preview:</label>
          <pre id="code-preview" style="background: #f8f9fa !important; border: 1px solid #ddd !important; border-radius: 6px !important; padding: 10px !important; font-size: 12px !important; font-family: 'Consolas', 'Monaco', monospace !important; max-height: 150px !important; overflow-y: auto !important; white-space: pre-wrap !important; word-wrap: break-word !important; color: #333 !important; margin: 0 !important;"></pre>
        </div>
        <div style="display: flex; gap: 10px; justify-content: flex-end;">
          <button id="cancel-snippet" style="padding: 10px 20px !important; border: 1px solid #ddd !important; background: white !important; border-radius: 6px !important; cursor: pointer !important; font-size: 14px !important; color: #333 !important; font-family: -apple-system, BlinkMacSystemFont, sans-serif !important;">Cancel</button>
          <button id="save-snippet" style="padding: 10px 20px !important; border: none !important; background: #6366f1 !important; color: white !important; border-radius: 6px !important; cursor: pointer !important; font-size: 14px !important; font-family: -apple-system, BlinkMacSystemFont, sans-serif !important;">Save</button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(dialog);
  
  // Set code preview content safely
  const codePreview = document.getElementById('code-preview');
  if (codePreview) {
    codePreview.textContent = selectedText;
  }

  setTimeout(() => {
    const cancelBtn = document.getElementById('cancel-snippet');
    const saveBtn = document.getElementById('save-snippet');
    
    if (cancelBtn) {
      cancelBtn.onclick = () => {
        document.body.removeChild(dialog);
      };
    }
    
    if (saveBtn) {
      saveBtn.onclick = () => {
        const title = document.getElementById('snippet-title').value.trim();
        const language = document.getElementById('snippet-language').value;
        const tags = document.getElementById('snippet-tags').value.split(',').map(tag => tag.trim()).filter(tag => tag);

        if (!title) {
          alert('Please enter a title for the snippet');
          return;
        }

        const snippet = {
          id: Date.now(),
          title,
          code: selectedText,
          language,
          tags,
          createdAt: new Date().toISOString()
        };

        chrome.storage.local.get(['snippets'], (result) => {
          const snippets = result.snippets || [];
          snippets.push(snippet);
          chrome.storage.local.set({ snippets }, () => {
            document.body.removeChild(dialog);
            showNotification('Snippet saved successfully!');
          });
        });
      };
    }
  }, 10);
}

function showNotification(message) {
  const notification = document.createElement('div');
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: #10b981;
    color: white;
    padding: 12px 20px;
    border-radius: 8px;
    z-index: 1000000;
    font-family: -apple-system, BlinkMacSystemFont, sans-serif;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    font-size: 14px;
    font-weight: 500;
  `;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    if (document.body.contains(notification)) {
      document.body.removeChild(notification);
    }
  }, 3000);
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "showSnippetDialog") {
    const selection = window.getSelection();
    const selectedText = selection.toString() || request.selectedText || 'No text selected';
    showSnippetDialog(selectedText);
    sendResponse({success: true});
  }
  return true;
});