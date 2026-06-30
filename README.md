# AksorDiff

A web-based document comparison tool for comparing and visualizing differences between documents.

## Features

- **Document Comparison**: Compare text, Markdown, and other document formats
- **Diff Visualization**: Side-by-side and inline diff views with syntax highlighting
- **Markdown Support**: Full Markdown rendering with syntax highlighting
- **Internationalization (i18n)**: Multi-language support
- **Annotations**: Add comments and annotations to diffs
- **Text Extraction**: Extract text from various document formats

## Project Structure

```
aksordiff/
├── index.html          # Main HTML entry point
├── vercel.json         # Vercel deployment configuration
├── css/
│   ├── styles.css      # Main styles
│   └── i18n.css        # Internationalization styles
├── js/
│   ├── app.js          # Main application entry point
│   ├── diff-engine.js  # Core diff algorithm
│   ├── annotations.js  # Annotation system
        ├── i18n.js         # Internationalization
        ├── markdown.js     # Markdown rendering
        └── text-extractor.js # Text extraction utilities
```

## Features

### Diff Engine
- Line-by-line and word-level diff algorithms
- Side-by-side and unified diff views
- Syntax highlighting for code diffs

### Markdown Support
- GitHub-flavored Markdown rendering
- Code syntax highlighting
- Table rendering
- Task lists

### Internationalization
- Multi-language support
- RTL language support
- Dynamic language switching

### Annotations
- Inline comments on diffs
- Threaded discussions
- User attribution

## Deployment

Configured for deployment on Vercel:

```bash
vercel deploy
```

Or connect your repository to Vercel for automatic deployments.

## License

MIT