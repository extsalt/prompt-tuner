# Prompt Tuner - Project Instructions

This is a Next.js single-page application for managing and generating customized prompts using template token replacement.

## Project Overview

The Prompt Tuner allows users to:
- Select from predefined prompt templates (stored as plain text files)
- Replace template tokens ({{TOKEN}}) with custom values
- Generate and copy customized prompts
- Deployed on Vercel for quick and easy access

## Architecture

- **Templates Directory**: All prompt templates stored as `.txt` files in `/templates`
- **Main UI**: Single page application in `app/page.tsx`
- **API Routes**: Backend logic in `app/api/templates/` for fetching and processing templates
- **Styling**: Tailwind CSS for responsive design

## Template Format

Prompt templates use `{{TOKEN}}` syntax for placeholders that users can customize:
```
Translate the following text to {{language}}:

{{text_to_translate}}
```

## For Development

- Add new templates to `/templates` directory as `.txt` files
- API endpoint: `GET /api/templates` returns available templates
- API endpoint: `POST /api/templates/process` processes token replacement
