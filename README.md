# Code Snippet Saver Chrome Extension

A Chrome extension for saving and managing code snippets with syntax highlighting.

## Features

- Right-click on highlighted text to save as snippet
- Popup UI with syntax highlighting using Prism.js
- Search and filter snippets by title, language, or tags
- Copy snippets to clipboard
- Edit and delete snippets
- Options page for tag management
- Export/Import snippets as JSON
- Supports multiple programming languages

## Installation

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" in the top right
3. Click "Load unpacked" and select the `code-snippet-saver` folder
4. The extension icon should appear in your toolbar

## Usage

### Saving Snippets
1. Highlight any text on a webpage
2. Right-click and select "Save as Snippet"
3. Enter title, select language, and add tags
4. Click "Save"

### Managing Snippets
1. Click the extension icon to open the popup
2. Browse, search, and filter your snippets
3. Use Copy, Edit, or Delete buttons for each snippet
4. Click "Options" for advanced management

### Import/Export
1. Go to Options page
2. Use Export to backup your snippets
3. Use Import to restore or merge snippets

## Files Structure

- `manifest.json` - Extension configuration
- `background.js` - Context menu and initialization
- `content.js` - Handles text selection and dialog
- `popup/` - Main popup interface
- `options/` - Options page for management
- `libs/` - Prism.js for syntax highlighting
- `icons/` - Extension icons

## Supported Languages

JavaScript, Python, HTML, CSS, Java, C++, PHP, Ruby, Go, Rust, and more.