'use client';

import { useState, useEffect } from 'react';
import { Copy, Download, RefreshCw } from 'lucide-react';

interface Template {
  name: string;
  template: string;
  tokens: string[];
}

export default function Home() {
  const [templates, setTemplates] = useState<string[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [template, setTemplate] = useState<Template | null>(null);
  const [tokens, setTokens] = useState<Record<string, string>>({});
  const [generatedPrompt, setGeneratedPrompt] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load available templates
  useEffect(() => {
    const loadTemplates = async () => {
      try {
        const res = await fetch('/api/templates');
        const data = await res.json();
        setTemplates(data.templates);
      } catch (error) {
        console.error('Failed to load templates:', error);
      }
    };

    loadTemplates();
  }, []);

  // Load selected template
  useEffect(() => {
    if (!selectedTemplate) {
      setTemplate(null);
      setTokens({});
      setGeneratedPrompt('');
      return;
    }

    const loadTemplate = async () => {
      try {
        setLoading(true);
        const res = await fetch(`/api/templates/${selectedTemplate}`);
        const data: Template = await res.json();
        setTemplate(data);
        
        // Initialize token values
        const initialTokens: Record<string, string> = {};
        data.tokens.forEach(token => {
          initialTokens[token] = '';
        });
        setTokens(initialTokens);
      } catch (error) {
        console.error('Failed to load template:', error);
      } finally {
        setLoading(false);
      }
    };

    loadTemplate();
  }, [selectedTemplate]);

  // Generate prompt
  const handleGeneratePrompt = async () => {
    if (!selectedTemplate) return;

    try {
      setLoading(true);
      const res = await fetch('/api/templates/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateName: selectedTemplate,
          tokens,
        }),
      });

      const data = await res.json();
      setGeneratedPrompt(data.prompt);
    } catch (error) {
      console.error('Failed to generate prompt:', error);
    } finally {
      setLoading(false);
    }
  };

  // Copy to clipboard
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy:', error);
    }
  };

  // Download as text file
  const handleDownload = () => {
    const element = document.createElement('a');
    element.setAttribute(
      'href',
      'data:text/plain;charset=utf-8,' + encodeURIComponent(generatedPrompt)
    );
    element.setAttribute('download', `${selectedTemplate}-prompt.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100">
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-4xl font-bold text-slate-900 mb-2">
            Prompt Tuner
          </h1>
          <p className="text-lg text-slate-600">
            Select a template, customize tokens, and generate your perfect prompt
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Template Selection & Token Input */}
          <div className="space-y-6">
            {/* Template Selection */}
            <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                1. Select Template
              </h2>
              <select
                value={selectedTemplate}
                onChange={(e) => setSelectedTemplate(e.target.value)}
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-slate-900"
              >
                <option value="">Choose a template...</option>
                {templates.map((t) => (
                  <option key={t} value={t}>
                    {t.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                  </option>
                ))}
              </select>
            </div>

            {/* Template Preview */}
            {template && (
              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-3">
                  Template Preview
                </h3>
                <p className="text-sm text-slate-600 whitespace-pre-wrap bg-slate-50 p-4 rounded border border-slate-200 max-h-48 overflow-y-auto">
                  {template.template}
                </p>
              </div>
            )}

            {/* Token Input */}
            {template && template.tokens.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <h2 className="text-xl font-semibold text-slate-900 mb-4">
                  2. Fill in Tokens
                </h2>
                <div className="space-y-4">
                  {template.tokens.map((token) => (
                    <div key={token}>
                      <label className="block text-sm font-medium text-slate-700 mb-1">
                        {token}
                      </label>
                      <input
                        type="text"
                        placeholder={`Enter ${token}...`}
                        value={tokens[token] || ''}
                        onChange={(e) =>
                          setTokens({ ...tokens, [token]: e.target.value })
                        }
                        className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-900"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Generate Button */}
            {template && (
              <button
                onClick={handleGeneratePrompt}
                disabled={loading || Object.values(tokens).some(v => !v)}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                {loading ? 'Generating...' : 'Generate Prompt'}
              </button>
            )}
          </div>

          {/* Right Column - Generated Prompt */}
          <div className="space-y-6">
            {generatedPrompt && (
              <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-6">
                <h2 className="text-xl font-semibold text-slate-900 mb-4">
                  3. Your Generated Prompt
                </h2>
                <div className="bg-slate-50 p-4 rounded border border-slate-200 min-h-64 max-h-96 overflow-y-auto text-slate-900 whitespace-pre-wrap">
                  {generatedPrompt}
                </div>

                {/* Action Buttons */}
                <div className="mt-4 flex gap-3">
                  <button
                    onClick={handleCopy}
                    className="flex items-center gap-2 flex-1 bg-blue-500 hover:bg-blue-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                  >
                    <Copy size={18} />
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-2 flex-1 bg-green-500 hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                  >
                    <Download size={18} />
                    Download
                  </button>
                  <button
                    onClick={() => setGeneratedPrompt('')}
                    className="flex items-center gap-2 px-4 bg-slate-500 hover:bg-slate-600 text-white font-semibold py-2 rounded-lg transition-colors"
                  >
                    <RefreshCw size={18} />
                  </button>
                </div>
              </div>
            )}

            {!generatedPrompt && selectedTemplate && (
              <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg p-12 text-center">
                <p className="text-slate-500">
                  Fill in all token values and click "Generate Prompt" to see your customized prompt here
                </p>
              </div>
            )}

            {!selectedTemplate && (
              <div className="bg-slate-50 border-2 border-dashed border-slate-300 rounded-lg p-12 text-center">
                <p className="text-slate-500">
                  Select a template to get started
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
