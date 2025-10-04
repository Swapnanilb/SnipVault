let allSnippets = [];
let allTags = [];

document.addEventListener('DOMContentLoaded', () => {
  loadData();
  setupEventListeners();
});

function setupEventListeners() {
  const addTagBtn = document.getElementById('addTagBtn');
  const exportBtn = document.getElementById('exportBtn');
  const importBtn = document.getElementById('importBtn');
  const clearAllBtn = document.getElementById('clearAllBtn');

  addTagBtn.addEventListener('click', addNewTag);
  addTagBtn.addEventListener('mouseover', () => addTagBtn.style.background = '#4f46e5');
  addTagBtn.addEventListener('mouseout', () => addTagBtn.style.background = '#6366f1');

  document.getElementById('newTagInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addNewTag();
  });

  exportBtn.addEventListener('click', exportSnippets);
  exportBtn.addEventListener('mouseover', () => exportBtn.style.background = '#059669');
  exportBtn.addEventListener('mouseout', () => exportBtn.style.background = '#10b981');

  importBtn.addEventListener('click', () => {
    document.getElementById('importFile').click();
  });
  importBtn.addEventListener('mouseover', () => importBtn.style.background = '#2563eb');
  importBtn.addEventListener('mouseout', () => importBtn.style.background = '#3b82f6');

  document.getElementById('importFile').addEventListener('change', importSnippets);

  clearAllBtn.addEventListener('click', clearAllData);
  clearAllBtn.addEventListener('mouseover', () => clearAllBtn.style.background = '#dc2626');
  clearAllBtn.addEventListener('mouseout', () => clearAllBtn.style.background = '#ef4444');
}

function loadData() {
  chrome.storage.local.get(['snippets'], (result) => {
    allSnippets = result.snippets || [];
    updateStatistics();
    loadTags();
  });
}

function updateStatistics() {
  const languages = [...new Set(allSnippets.map(s => s.language))];
  const tags = [...new Set(allSnippets.flatMap(s => s.tags))];

  document.getElementById('totalSnippets').textContent = allSnippets.length;
  document.getElementById('totalLanguages').textContent = languages.length;
  document.getElementById('totalTags').textContent = tags.length;
}

function loadTags() {
  allTags = [...new Set(allSnippets.flatMap(s => s.tags))].sort();
  displayTags();
}

function displayTags() {
  const container = document.getElementById('tagsList');
  
  if (allTags.length === 0) {
    container.innerHTML = '<p style="color: #6b7280; margin: 0;">No tags found</p>';
    return;
  }

  container.innerHTML = allTags.map(tag => `
    <span style="display: inline-flex; align-items: center; padding: 0.5rem 0.75rem; border-radius: 9999px; font-size: 0.875rem; background: #dbeafe; color: #1e40af; font-weight: 500;">
      ${escapeHtml(tag)}
      <button data-tag="${escapeHtml(tag)}" class="remove-tag-btn" style="margin-left: 0.5rem; color: #1e40af; background: none; border: none; cursor: pointer; font-size: 1.25rem; line-height: 1; padding: 0; font-weight: bold;">
        ×
      </button>
    </span>
  `).join('');
  
  // Add event listeners to remove buttons
  container.querySelectorAll('.remove-tag-btn').forEach(btn => {
    btn.addEventListener('click', () => removeTag(btn.dataset.tag));
    btn.addEventListener('mouseover', () => btn.style.color = '#1e3a8a');
    btn.addEventListener('mouseout', () => btn.style.color = '#1e40af');
  });
}

function addNewTag() {
  const input = document.getElementById('newTagInput');
  const newTag = input.value.trim();

  if (!newTag) {
    showNotification('Please enter a tag name', 'error');
    return;
  }

  if (allTags.includes(newTag)) {
    showNotification('Tag already exists', 'error');
    return;
  }

  allTags.push(newTag);
  allTags.sort();
  displayTags();
  input.value = '';
  showNotification('Tag added successfully');
}

function removeTag(tagToRemove) {
  const modal = document.createElement('div');
  modal.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; align-items: center; justify-content: center;';
  
  modal.innerHTML = `
    <div style="background: white; border-radius: 1rem; padding: 1.5rem; width: 400px; max-width: 90%; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1);">
      <div style="text-align: center; margin-bottom: 1.5rem;">
        <div style="width: 3rem; height: 3rem; background: #fef2f2; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; border: 2px solid #fecaca;">
          <svg style="width: 1.5rem; height: 1.5rem; color: #ef4444;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
          </svg>
        </div>
        <h3 style="margin: 0 0 0.5rem 0; font-size: 1.125rem; font-weight: 600; color: #1f2937;">Remove Tag</h3>
        <p style="margin: 0; color: #6b7280; font-size: 0.875rem;">Remove "<strong>${escapeHtml(tagToRemove)}</strong>" from all snippets?</p>
      </div>
      <div style="display: flex; gap: 0.75rem;">
        <button id="cancelRemove" style="flex: 1; padding: 0.75rem 1rem; border: 1px solid #d1d5db; background: white; color: #374151; border-radius: 0.5rem; font-size: 0.875rem; font-weight: 500; cursor: pointer;">Cancel</button>
        <button id="confirmRemove" style="flex: 1; padding: 0.75rem 1rem; border: none; background: #ef4444; color: white; border-radius: 0.5rem; font-size: 0.875rem; font-weight: 500; cursor: pointer;">Remove</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  modal.querySelector('#cancelRemove').onclick = () => document.body.removeChild(modal);
  
  modal.querySelector('#confirmRemove').onclick = () => {
    allSnippets.forEach(snippet => {
      snippet.tags = snippet.tags.filter(tag => tag !== tagToRemove);
    });
    
    chrome.storage.local.set({ snippets: allSnippets }, () => {
      loadData();
      showNotification('Tag removed successfully');
    });
    
    document.body.removeChild(modal);
  };
  
  modal.onclick = (e) => {
    if (e.target === modal) document.body.removeChild(modal);
  };
}

function exportSnippets() {
  if (allSnippets.length === 0) {
    showNotification('No snippets to export', 'error');
    return;
  }

  const exportData = {
    version: '1.0',
    exportDate: new Date().toISOString(),
    snippets: allSnippets
  };

  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `snipvault-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  showNotification('Snippets exported successfully');
}

function importSnippets(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const importData = JSON.parse(e.target.result);
      
      if (!importData.snippets || !Array.isArray(importData.snippets)) {
        throw new Error('Invalid file format');
      }

      const importedSnippets = importData.snippets.map(snippet => ({
        ...snippet,
        id: Date.now() + Math.random(), // Ensure unique IDs
        language: normalizeLanguage(snippet.language), // Normalize language name
        importedAt: new Date().toISOString()
      }));

      // Merge with existing snippets
      const mergedSnippets = [...allSnippets, ...importedSnippets];

      chrome.storage.local.set({ snippets: mergedSnippets }, () => {
        loadData();
        showNotification(`Successfully imported ${importedSnippets.length} snippets`);
        document.getElementById('importStatus').textContent = `Last import: ${importedSnippets.length} snippets`;
      });

    } catch (error) {
      showNotification('Error importing file: Invalid format', 'error');
      console.error('Import error:', error);
    }
  };

  reader.readAsText(file);
  event.target.value = ''; // Reset file input
}

function clearAllData() {
  const modal = document.createElement('div');
  modal.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); z-index: 10000; display: flex; align-items: center; justify-content: center;';
  
  modal.innerHTML = `
    <div style="background: white; border-radius: 1rem; padding: 1.5rem; width: 420px; max-width: 90%; box-shadow: 0 20px 25px -5px rgba(0,0,0,0.1);">
      <div style="text-align: center; margin-bottom: 1.5rem;">
        <div style="width: 3rem; height: 3rem; background: #fef2f2; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin: 0 auto 1rem; border: 2px solid #fecaca;">
          <svg style="width: 1.5rem; height: 1.5rem; color: #ef4444;" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
          </svg>
        </div>
        <h3 style="margin: 0 0 0.5rem 0; font-size: 1.125rem; font-weight: 600; color: #dc2626;">Delete All Snippets</h3>
        <p style="margin: 0 0 1rem 0; color: #6b7280; font-size: 0.875rem;">This will permanently delete all your saved snippets. This action cannot be undone.</p>
        <p style="margin: 0; color: #374151; font-size: 0.875rem; font-weight: 500;">Type <strong>DELETE ALL</strong> to confirm:</p>
      </div>
      <input type="text" id="deleteConfirmInput" placeholder="Type DELETE ALL" style="width: 100%; padding: 0.75rem; border: 1px solid #d1d5db; border-radius: 0.5rem; font-size: 0.875rem; margin-bottom: 1rem; box-sizing: border-box;">
      <div style="display: flex; gap: 0.75rem;">
        <button id="cancelDelete" style="flex: 1; padding: 0.75rem 1rem; border: 1px solid #d1d5db; background: white; color: #374151; border-radius: 0.5rem; font-size: 0.875rem; font-weight: 500; cursor: pointer;">Cancel</button>
        <button id="confirmDelete" style="flex: 1; padding: 0.75rem 1rem; border: none; background: #ef4444; color: white; border-radius: 0.5rem; font-size: 0.875rem; font-weight: 500; cursor: pointer; opacity: 0.5;" disabled>Delete All</button>
      </div>
    </div>
  `;
  
  document.body.appendChild(modal);
  
  const input = modal.querySelector('#deleteConfirmInput');
  const confirmBtn = modal.querySelector('#confirmDelete');
  
  input.oninput = () => {
    if (input.value === 'DELETE ALL') {
      confirmBtn.disabled = false;
      confirmBtn.style.opacity = '1';
    } else {
      confirmBtn.disabled = true;
      confirmBtn.style.opacity = '0.5';
    }
  };
  
  modal.querySelector('#cancelDelete').onclick = () => document.body.removeChild(modal);
  
  confirmBtn.onclick = () => {
    if (input.value === 'DELETE ALL') {
      chrome.storage.local.clear(() => {
        allSnippets = [];
        allTags = [];
        loadData();
        showNotification('All data cleared successfully');
      });
      document.body.removeChild(modal);
    }
  };
  
  modal.onclick = (e) => {
    if (e.target === modal) document.body.removeChild(modal);
  };
}

function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  const bgColor = type === 'error' ? '#ef4444' : '#10b981';
  
  notification.style.cssText = `position: fixed; top: 1rem; right: 1rem; background: ${bgColor}; color: white; padding: 0.75rem 1.5rem; border-radius: 0.5rem; box-shadow: 0 10px 15px -3px rgba(0,0,0,0.1); z-index: 9999; font-weight: 500; transition: opacity 0.3s;`;
  notification.textContent = message;
  document.body.appendChild(notification);

  setTimeout(() => {
    notification.style.opacity = '0';
    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

function normalizeLanguage(language) {
  if (!language) return 'javascript';
  
  const normalized = language.toLowerCase().trim();
  const languageMap = {
    'js': 'javascript',
    'py': 'python',
    'c++': 'cpp',
    'c#': 'csharp',
    'typescript': 'javascript',
    'ts': 'javascript',
    'html/css': 'html',
    'htmlcss': 'html'
  };
  
  return languageMap[normalized] || normalized;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}