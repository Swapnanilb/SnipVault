let allSnippets = [];
let allTags = [];

document.addEventListener('DOMContentLoaded', () => {
  loadData();
  setupEventListeners();
});

function setupEventListeners() {
  document.getElementById('addTagBtn').addEventListener('click', addNewTag);
  document.getElementById('newTagInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') addNewTag();
  });
  document.getElementById('exportBtn').addEventListener('click', exportSnippets);
  document.getElementById('importBtn').addEventListener('click', () => {
    document.getElementById('importFile').click();
  });
  document.getElementById('importFile').addEventListener('change', importSnippets);
  document.getElementById('clearAllBtn').addEventListener('click', clearAllData);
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
    container.innerHTML = '<p class="text-gray-500">No tags found</p>';
    return;
  }

  container.innerHTML = allTags.map(tag => `
    <span class="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800">
      ${escapeHtml(tag)}
      <button onclick="removeTag('${escapeHtml(tag)}')" class="ml-2 text-blue-600 hover:text-blue-800">
        ×
      </button>
    </span>
  `).join('');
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
  if (!confirm(`Remove tag "${tagToRemove}" from all snippets?`)) return;

  // Remove tag from all snippets
  allSnippets.forEach(snippet => {
    snippet.tags = snippet.tags.filter(tag => tag !== tagToRemove);
  });

  // Update storage
  chrome.storage.local.set({ snippets: allSnippets }, () => {
    loadData();
    showNotification('Tag removed successfully');
  });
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
  const confirmation = prompt('Type "DELETE ALL" to confirm deletion of all snippets:');
  
  if (confirmation === 'DELETE ALL') {
    chrome.storage.local.clear(() => {
      allSnippets = [];
      allTags = [];
      loadData();
      showNotification('All data cleared successfully');
    });
  } else {
    showNotification('Deletion cancelled', 'error');
  }
}

function showNotification(message, type = 'success') {
  const notification = document.createElement('div');
  const bgColor = type === 'error' ? 'bg-red-500' : 'bg-green-500';
  
  notification.className = `fixed top-4 right-4 ${bgColor} text-white px-6 py-3 rounded-md shadow-lg z-50 transition-all duration-300`;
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

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}