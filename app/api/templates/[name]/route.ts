import { promises as fs } from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await params;

    // Validate name to prevent directory traversal
    if (!name || !/^[a-zA-Z0-9_-]+$/.test(name)) {
      return NextResponse.json(
        { error: 'Invalid template name' },
        { status: 400 }
      );
    }

    const templatePath = path.join(
      process.cwd(),
      'templates',
      `${name}.txt`
    );

    const content = await fs.readFile(templatePath, 'utf-8');

    // Extract tokens from the template (supporting underscores and hyphens)
    const tokenMatches = content.match(/\{\{([a-zA-Z0-9_-]+)\}\}/g) || [];
    const tokens = [...new Set(tokenMatches)].map(token =>
      token.replace(/\{\{|\}\}/g, '')
    );

    return NextResponse.json({ 
      name: name,
      template: content,
      tokens 
    });
  } catch (error) {
    console.error('Error reading template:', error);
    return NextResponse.json(
      { error: 'Template not found' },
      { status: 404 }
    );
  }
}
