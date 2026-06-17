import { promises as fs } from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { templateName, tokens } = await request.json();

    if (!templateName || !tokens) {
      return NextResponse.json(
        { error: 'Missing templateName or tokens' },
        { status: 400 }
      );
    }

    // Validate templateName to prevent directory traversal
    if (!/^[a-zA-Z0-9_-]+$/.test(templateName)) {
      return NextResponse.json(
        { error: 'Invalid template name' },
        { status: 400 }
      );
    }

    const templatePath = path.join(
      process.cwd(),
      'templates',
      `${templateName}.txt`
    );

    let content = await fs.readFile(templatePath, 'utf-8');

    // Replace all tokens in the template literally
    Object.entries(tokens).forEach(([key, value]) => {
      const placeholder = `{{${key}}}`;
      content = content.replaceAll(placeholder, () => String(value));
    });

    return NextResponse.json({ 
      prompt: content,
      tokenCount: Object.keys(tokens).length
    });
  } catch (error) {
    console.error('Error processing template:', error);
    return NextResponse.json(
      { error: 'Failed to process template' },
      { status: 500 }
    );
  }
}
