# Prompt Tuner

A modern single-page application built with Next.js that allows you to manage prompt templates and generate customized prompts by replacing tokens with user-provided values.

## 🎯 Features

- **Template Management**: Store unlimited prompt templates as plain text files
- **Token Replacement**: Use `{{TOKEN}}` syntax to define customizable placeholders
- **User-Friendly Interface**: Intuitive UI for selecting templates and filling in values
- **Copy & Download**: Easily copy generated prompts or download them as text files
- **Vercel Ready**: Optimized for deployment on Vercel for quick access

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ or higher
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/prompt-tuner.git
cd prompt-tuner
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📁 Project Structure

```
prompt-tuner/
├── app/
│   ├── api/
│   │   └── templates/
│   │       ├── route.ts           # GET /api/templates - List all templates
│   │       ├── process/route.ts   # POST /api/templates/process - Generate prompt
│   │       └── [name]/route.ts    # GET /api/templates/[name] - Get template details
│   ├── page.tsx                   # Main application UI
│   ├── layout.tsx                 # Root layout
│   └── globals.css                # Global styles
├── templates/                     # Prompt template storage (plain text .txt files)
│   ├── code-documentation.txt
│   ├── content-translation.txt
│   ├── seo-optimization.txt
│   └── creative-writing.txt
├── public/                        # Static assets
├── package.json
├── tsconfig.json
├── next.config.js
└── vercel.json                   # Vercel deployment configuration
```

## 🔧 Adding New Templates

1. Create a new `.txt` file in the `/templates` directory
2. Use `{{TOKEN}}` syntax for placeholders:

```
Translate the following {{source_language}} text to {{target_language}}.

Context: {{context}}

Text:
{{text_to_translate}}
```

3. Save the file and reload the application
4. Your new template will automatically appear in the template selector

## 📝 Template Format

Templates use the following syntax for tokens:
- `{{token_name}}` - Replaced with user-provided value
- Tokens are case-sensitive
- Use descriptive names for clarity

### Example Template:

```
Generate a {{content_type}} about {{topic}}.

Target audience: {{audience}}
Tone: {{tone}}
Length: {{length}} words
```

## 🔌 API Endpoints

### GET /api/templates
Returns a list of all available templates.

**Response:**
```json
{
  "templates": [
    "code-documentation",
    "content-translation",
    "seo-optimization",
    "creative-writing"
  ]
}
```

### GET /api/templates/[name]
Returns template details and extracted tokens.

**Response:**
```json
{
  "name": "code-documentation",
  "template": "Generate comprehensive documentation...",
  "tokens": ["language", "purpose", "code"]
}
```

### POST /api/templates/process
Generates a prompt by replacing tokens with provided values.

**Request:**
```json
{
  "templateName": "code-documentation",
  "tokens": {
    "language": "JavaScript",
    "purpose": "Array manipulation utility",
    "code": "const arr = [1,2,3]; arr.map(x => x * 2);"
  }
}
```

**Response:**
```json
{
  "prompt": "Generate comprehensive documentation for the following code...",
  "tokenCount": 3
}
```

## 🎨 Styling

The application uses **Tailwind CSS** for styling. All components are responsive and work seamlessly on desktop and mobile devices.

### Customizing Colors

Edit the color classes in [app/page.tsx](app/page.tsx) to customize the appearance:
- Primary color: `blue-600`, `blue-700`, `blue-500`
- Secondary colors: `slate-*`, `green-*`

## 🚀 Deployment on Vercel

### Option 1: Deploy with Vercel CLI

```bash
npm install -g vercel
vercel
```

### Option 2: Deploy via GitHub

1. Push your repository to GitHub
2. Visit [https://vercel.com/new](https://vercel.com/new)
3. Select your repository
4. Click "Deploy"

Vercel automatically detects Next.js projects and configures the build settings.

## 📦 Building for Production

```bash
npm run build
npm run start
```

The optimized production build will be created in the `.next` directory.

## 🛠️ Development Commands

- `npm run dev` - Start development server (hot reload enabled)
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## 📋 Tech Stack

- **Framework**: Next.js 16+
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Runtime**: Node.js
- **Deployment**: Vercel

## 🤝 Contributing

Contributions are welcome! Here's how to help:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -am 'Add new feature'`
4. Push to the branch: `git push origin feature/your-feature`
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🐛 Troubleshooting

### Templates not loading?
- Ensure template files are in the `/templates` directory with `.txt` extension
- Check that file names don't contain spaces or special characters

### TypeScript errors during build?
- Run `npm run build` to identify specific errors
- Ensure all API route handlers have correct signatures

### Deployment issues on Vercel?
- Check that `vercel.json` is configured correctly
- Review build logs in Vercel dashboard

## 📞 Support

For issues or questions, please create an issue in the repository or contact the development team.

---

**Happy prompting! 🎉**
