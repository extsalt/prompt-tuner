import { promises as fs } from 'fs';
import path from 'path';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await params;
    const templatePath = path.join(
      process.cwd(),
      'templates',
      `${name}.txt`
    );

    const content = await fs.readFile(templatePath, 'utf-8');

    // Extract tokens from the template
    const tokenMatches = content.match(/\{\{(\w+)\}\}/g) || [];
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
