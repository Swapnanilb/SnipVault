let allSnippets = [];
let currentEditId = null;

document.addEventListener('DOMContentLoaded', () => {
  loadSnippets();
  setupEventListeners();
});

function setupEventListeners() {
  document.getElementById('searchInput').addEventListener('input', filterSnippets);
  document.getElementById('languageFilter').addEventListener('change', filterSnippets);
  document.getElementById('addSnippetBtn').addEventListener('click', showAddSnippetDialog);
  document.getElementById('optionsBtn').addEventListener('click', () => {
    chrome.runtime.openOptionsPage();
  });
  
  // Edit modal events
  document.getElementById('cancelEdit').addEventListener('click', closeEditModal);
  document.getElementById('saveEdit').addEventListener('click', saveEditedSnippet);
}

function loadSnippets() {
  chrome.storage.local.get(['snippets'], (result) => {
    allSnippets = result.snippets || [];
    populateLanguageFilter();
    displaySnippets(allSnippets);
  });
}

function populateLanguageFilter() {
  const languages = [...new Set(allSnippets.map(s => s.language))];
  const select = document.getElementById('languageFilter');
  select.innerHTML = '<option value="">All Languages</option>';
  languages.forEach(lang => {
    const option = document.createElement('option');
    option.value = lang;
    option.textContent = lang.charAt(0).toUpperCase() + lang.slice(1);
    select.appendChild(option);
  });
}

function displaySnippets(snippets) {
  const container = document.getElementById('snippetsList');
  
  if (snippets.length === 0) {
    container.innerHTML = `
      <div style="text-align: center; padding: 2rem 0;">
        <div style="font-size: 2.25rem; margin-bottom: 0.75rem;">📝</div>
        <p style="color: #6b7280; font-weight: 500; margin: 0;">No snippets found</p>
        <p style="color: #9ca3af; font-size: 0.875rem; margin: 0.25rem 0 0 0;">Try adjusting your search or create a new snippet</p>
      </div>`;
    return;
  }

  const langIcons = {
    javascript: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg',
    python: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg',
    html: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg',
    css: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg',
    java: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg',
    cpp: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cplusplus/cplusplus-original.svg',
    php: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/php/php-original.svg',
    ruby: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/ruby/ruby-original.svg',
    go: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/go/go-original.svg',
    rust: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/rust/rust-plain.svg'
  };

  container.innerHTML = snippets.map((snippet, index) => `
    <div class="snippet-card" data-id="${snippet.id}" style="background: rgba(255,255,255,0.9); border: 1px solid rgba(229,231,235,0.5); border-radius: 1rem; padding: 1rem; margin-bottom: 0.75rem; box-shadow: 0 4px 6px rgba(0,0,0,0.1); transition: all 0.2s; backdrop-filter: blur(4px);">
      <div style="display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 0.75rem;">
        <h3 style="font-weight: 600; color: #1f2937; font-size: 0.875rem; display: flex; align-items: center; gap: 0.5rem; margin: 0;">
          <img src="${langIcons[snippet.language] || 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/code/code-original.svg'}" alt="${snippet.language}" style="width: 1.125rem; height: 1.125rem;">
          ${escapeHtml(snippet.title)}
        </h3>
        <div style="display: flex; gap: 0.25rem;">
          <button class="copy-btn" data-id="${snippet.id}" style="color: #2563eb; font-size: 0.75rem; padding: 0.375rem 0.75rem; border-radius: 0.5rem; border: none; background: transparent; cursor: pointer; font-weight: 500; transition: all 0.2s;">📋 Copy</button>
          <button class="edit-btn" data-id="${snippet.id}" style="color: #16a34a; font-size: 0.75rem; padding: 0.375rem 0.75rem; border-radius: 0.5rem; border: none; background: transparent; cursor: pointer; font-weight: 500; transition: all 0.2s;">✏️ Edit</button>
          <button class="delete-btn" data-id="${snippet.id}" style="color: #dc2626; font-size: 0.75rem; padding: 0.375rem 0.75rem; border-radius: 0.5rem; border: none; background: transparent; cursor: pointer; font-weight: 500; transition: all 0.2s;">🗑️</button>
        </div>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 0.375rem; margin-bottom: 0.75rem;">
        <span style="background: linear-gradient(135deg, #f3f4f6, #e5e7eb); color: #374151; padding: 0.25rem 0.625rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 500;">${snippet.language}</span>
        ${snippet.tags.map(tag => `<span style="background: linear-gradient(135deg, #dbeafe, #e0e7ff); color: #1e40af; padding: 0.25rem 0.625rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 500;">#${escapeHtml(tag)}</span>`).join('')}
      </div>
      <div style="position: relative;">
        <pre class="code-preview" data-id="${snippet.id}" style="font-size: 0.75rem; background: linear-gradient(135deg, #f9fafb, #f3f4f6); padding: 0.75rem; border-radius: 0.75rem; overflow-x: auto; overflow-y: auto; border: 1px solid rgba(229,231,235,0.5); margin: 0; font-family: 'Consolas', 'Monaco', monospace; line-height: 1.4; max-height: 315px; transition: max-height 0.3s;"><code class="language-${snippet.language}">${escapeHtml(snippet.code)}</code></pre>
        ${snippet.code.split('\n').length > 15 ? `<button class="expand-btn" data-id="${snippet.id}" style="margin-top: 0.5rem; padding: 0.375rem 0.75rem; background: #6366f1; color: white; border: none; border-radius: 0.5rem; font-size: 0.75rem; cursor: pointer; font-weight: 500;">Show More</button>` : ''}
      </div>
    </div>
  `).join('');

  // Add event listeners
  container.querySelectorAll('.copy-btn').forEach(btn => {
    btn.addEventListener('click', () => copySnippet(btn.dataset.id));
    btn.addEventListener('mouseenter', () => btn.style.background = '#dbeafe');
    btn.addEventListener('mouseleave', () => btn.style.background = 'transparent');
  });
  
  container.querySelectorAll('.edit-btn').forEach(btn => {
    btn.addEventListener('click', () => editSnippet(btn.dataset.id));
    btn.addEventListener('mouseenter', () => btn.style.background = '#dcfce7');
    btn.addEventListener('mouseleave', () => btn.style.background = 'transparent');
  });
  
  container.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', () => deleteSnippet(btn.dataset.id));
    btn.addEventListener('mouseenter', () => btn.style.background = '#fef2f2');
    btn.addEventListener('mouseleave', () => btn.style.background = 'transparent');
  });
  
  container.querySelectorAll('.snippet-card').forEach(card => {
    card.addEventListener('mouseenter', () => card.style.boxShadow = '0 8px 25px rgba(0,0,0,0.15)');
    card.addEventListener('mouseleave', () => card.style.boxShadow = '0 4px 6px rgba(0,0,0,0.1)');
  });
  
  container.querySelectorAll('.expand-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const pre = container.querySelector(`.code-preview[data-id="${id}"]`);
      if (pre.style.maxHeight === '315px' || !pre.style.maxHeight) {
        pre.style.maxHeight = 'none';
        btn.textContent = 'Show Less';
      } else {
        pre.style.maxHeight = '315px';
        btn.textContent = 'Show More';
      }
    });
  });

  // Apply syntax highlighting
  Prism.highlightAll();
}

function filterSnippets() {
  const searchTerm = document.getElementById('searchInput').value.toLowerCase();
  const selectedLanguage = document.getElementById('languageFilter').value;

  const filtered = allSnippets.filter(snippet => {
    const matchesSearch = snippet.title.toLowerCase().includes(searchTerm) ||
                         snippet.code.toLowerCase().includes(searchTerm) ||
                         snippet.tags.some(tag => tag.toLowerCase().includes(searchTerm));
    
    const matchesLanguage = !selectedLanguage || snippet.language === selectedLanguage;
    
    return matchesSearch && matchesLanguage;
  });

  displaySnippets(filtered);
}

function copySnippet(id) {
  const snippet = allSnippets.find(s => s.id == id);
  if (snippet) {
    navigator.clipboard.writeText(snippet.code).then(() => {
      showNotification('Copied to clipboard!');
    });
  }
}

function editSnippet(id) {
  const snippet = allSnippets.find(s => s.id == id);
  if (snippet) {
    currentEditId = id;
    document.getElementById('editTitle').value = snippet.title;
    document.getElementById('editLanguage').value = snippet.language;
    document.getElementById('editTags').value = snippet.tags.join(', ');
    document.getElementById('editCode').value = snippet.code;
    document.getElementById('editModal').style.display = 'block';
  }
}

function closeEditModal() {
  document.getElementById('editModal').style.display = 'none';
  currentEditId = null;
}

function saveEditedSnippet() {
  if (!currentEditId) return;

  const title = document.getElementById('editTitle').value.trim();
  const language = document.getElementById('editLanguage').value;
  const tags = document.getElementById('editTags').value.split(',').map(tag => tag.trim()).filter(tag => tag);
  const code = document.getElementById('editCode').value.trim();

  if (!title || !code) {
    alert('Title and code are required');
    return;
  }

  if (currentEditId === 'new') {
    // Add new snippet
    const newSnippet = {
      id: Date.now(),
      title,
      language,
      tags,
      code,
      createdAt: new Date().toISOString()
    };
    allSnippets.push(newSnippet);
    showNotification('Snippet added!');
  } else {
    // Edit existing snippet
    const snippetIndex = allSnippets.findIndex(s => s.id == currentEditId);
    if (snippetIndex !== -1) {
      allSnippets[snippetIndex] = {
        ...allSnippets[snippetIndex],
        title,
        language,
        tags,
        code,
        updatedAt: new Date().toISOString()
      };
      showNotification('Snippet updated!');
    }
  }

  chrome.storage.local.set({ snippets: allSnippets }, () => {
    closeEditModal();
    loadSnippets();
  });
}

function deleteSnippet(id) {
  const snippet = allSnippets.find(s => s.id == id);
  if (!snippet) return;

  const modal = document.createElement('div');
  modal.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.6);z-index:2000;display:flex;align-items:center;justify-content:center;backdrop-filter:blur(4px)';
  
  modal.innerHTML = `<div style="background:white;border-radius:16px;padding:24px;width:320px;box-shadow:0 20px 25px -5px rgba(0,0,0,0.1);transform:scale(0.9);transition:transform 0.2s"><div style="text-align:center;margin-bottom:20px"><div style="width:48px;height:48px;background:linear-gradient(135deg,#fef2f2,#fee2e2);border-radius:50%;display:flex;align-items:center;justify-content:center;margin:0 auto 16px;border:2px solid #fecaca"><span style="font-size:20px">🗑️</span></div><h3 style="margin:0 0 8px 0;font-size:18px;font-weight:600;color:#1f2937">Delete Snippet</h3><p style="margin:0;color:#6b7280;font-size:14px;line-height:1.5">Are you sure you want to delete "<strong>${escapeHtml(snippet.title)}</strong>"?<br>This action cannot be undone.</p></div><div style="display:flex;gap:12px"><button id="cancelDelete" style="flex:1;padding:12px 16px;border:1px solid #d1d5db;background:white;color:#374151;border-radius:8px;font-size:14px;font-weight:500;cursor:pointer;transition:all 0.2s">Cancel</button><button id="confirmDelete" style="flex:1;padding:12px 16px;border:none;background:linear-gradient(135deg,#dc2626,#b91c1c);color:white;border-radius:8px;font-size:14px;font-weight:500;cursor:pointer;transition:all 0.2s">Delete</button></div></div>`;
  
  document.body.appendChild(modal);
  setTimeout(() => modal.querySelector('div').style.transform = 'scale(1)', 10);
  
  modal.querySelector('#cancelDelete').onclick = () => {
    modal.querySelector('div').style.transform = 'scale(0.9)';
    setTimeout(() => document.body.removeChild(modal), 200);
  };
  
  modal.querySelector('#confirmDelete').onclick = () => {
    allSnippets = allSnippets.filter(s => s.id != id);
    chrome.storage.local.set({ snippets: allSnippets }, () => {
      loadSnippets();
      showNotification('Snippet deleted!');
    });
    modal.querySelector('div').style.transform = 'scale(0.9)';
    setTimeout(() => document.body.removeChild(modal), 200);
  };
  
  modal.onclick = (e) => {
    if (e.target === modal) {
      modal.querySelector('div').style.transform = 'scale(0.9)';
      setTimeout(() => document.body.removeChild(modal), 200);
    }
  };
}

function showNotification(message) {
  const notification = document.createElement('div');
  notification.style.cssText = 'position:fixed;top:10px;left:50%;transform:translateX(-50%);background:linear-gradient(to right,#10b981,#059669);color:white;padding:8px 12px;border-radius:8px;font-size:12px;font-weight:500;z-index:9999;opacity:0;transition:opacity 0.3s';
  notification.innerHTML = `
    <div class="flex items-center gap-2">
      <svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"/>
      </svg>
      <span class="font-medium">${message}</span>
    </div>
  `;
  document.body.appendChild(notification);

  // Animate in
  setTimeout(() => {
    notification.style.opacity = '1';
  }, 100);

  // Animate out
  setTimeout(() => {
    notification.style.opacity = '0';
    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 300);
  }, 2500);
}

function showAddSnippetDialog() {
  const modal = document.getElementById('editModal');
  document.getElementById('editTitle').value = '';
  document.getElementById('editLanguage').value = 'javascript';
  document.getElementById('editTags').value = '';
  document.getElementById('editCode').value = '';
  currentEditId = 'new';
  modal.style.display = 'block';
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}