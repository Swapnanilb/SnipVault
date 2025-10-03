# Changelog

## [1.0.0] - 2024-12-19

### Added
- Chrome extension with Manifest V3 support
- Floating button that appears on text selection (Grammarly-style)
- Context menu "Save as Snippet" option
- Snippet dialog with title, language, and tags input
- Code preview in snippet dialog
- Popup interface for viewing and managing saved snippets
- Options page for tag management and import/export
- Local storage for snippet persistence
- Syntax highlighting support via Prism.js
- Search and filter functionality in popup
- Export snippets as JSON
- Import snippets from JSON files

### Fixed
- CSP compliance by using local resources instead of CDNs
- GitHub compatibility with proper CSS overrides
- Button positioning and visibility issues
- Text selection preservation
- Dialog styling conflicts on various websites

### Technical Details
- Manifest V3 service worker implementation
- Content script injection for floating button
- Chrome storage API integration
- Local Tailwind CSS utilities
- Cross-site compatibility with !important CSS declarations