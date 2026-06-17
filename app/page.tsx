'use client';

import { useState, useEffect } from 'react';
import { Copy, Check, Sparkles, AlertCircle, RefreshCw, Layers, Terminal, ArrowRight, RotateCcw } from 'lucide-react';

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
  const [templatesLoading, setTemplatesLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Load available templates
  const loadTemplates = async () => {
    try {
      setError(null);
      setTemplatesLoading(true);
      const res = await fetch('/api/templates');
      if (!res.ok) {
        throw new Error(`Failed to load templates (Status ${res.status})`);
      }
      const data = await res.json();
      setTemplates(data.templates || []);
    } catch (err: any) {
      console.error('Failed to load templates:', err);
      setError(err.message || 'Failed to load templates. Please try again.');
    } finally {
      setTemplatesLoading(false);
    }
  };

  useEffect(() => {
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
        setError(null);
        setLoading(true);
        const res = await fetch(`/api/templates/${selectedTemplate}`);
        if (!res.ok) {
          throw new Error(`Failed to load template "${selectedTemplate}" (Status ${res.status})`);
        }
        const data: Template = await res.json();
        if (!data || !data.tokens) {
          throw new Error('Malformed template details received from server.');
        }
        setTemplate(data);
        
        // Initialize token values
        const initialTokens: Record<string, string> = {};
        data.tokens.forEach(token => {
          initialTokens[token] = '';
        });
        setTokens(initialTokens);
      } catch (err: any) {
        console.error('Failed to load template:', err);
        setError(err.message || 'Failed to load template details.');
        setTemplate(null);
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
      setError(null);
      setLoading(true);
      const res = await fetch('/api/templates/process', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          templateName: selectedTemplate,
          tokens,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Failed to generate prompt (Status ${res.status})`);
      }

      const data = await res.json();
      setGeneratedPrompt(data.prompt || '');
    } catch (err: any) {
      console.error('Failed to generate prompt:', err);
      setError(err.message || 'Failed to generate prompt. Please check your inputs.');
    } finally {
      setLoading(false);
    }
  };

  // Copy to clipboard
  const handleCopy = async () => {
    if (!generatedPrompt) return;
    try {
      await navigator.clipboard.writeText(generatedPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  // Clear inputs
  const handleClearInputs = () => {
    if (!template) return;
    const clearedTokens: Record<string, string> = {};
    template.tokens.forEach(token => {
      clearedTokens[token] = '';
    });
    setTokens(clearedTokens);
    setGeneratedPrompt('');
  };

  // Format template option names nicely
  const formatDisplayName = (name: string) => {
    return name
      .split('-')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
  };

  return (
    <main className="min-h-screen relative text-slate-100 flex flex-col justify-between">
      <div className="container mx-auto px-4 py-12 max-w-6xl z-10 flex-grow">
        
        {/* Header */}
        <div className="mb-12 text-center relative">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-3 tracking-wider uppercase">
            <Sparkles size={14} className="animate-pulse" /> AI Prompt Engineer
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 mb-3">
            Prompt Tuner
          </h1>
          <p className="text-slate-400 max-w-xl mx-auto text-base">
            Customize templates, adjust tokens dynamically, and copy optimized prompts instantly.
          </p>
        </div>

        {/* Global Error Banner */}
        {error && (
          <div className="mb-8 p-4 rounded-lg bg-red-950/45 border border-red-500/30 text-red-200 flex items-start gap-3 shadow-lg max-w-4xl mx-auto animate-in fade-in slide-in-from-top-4 duration-300">
            <AlertCircle className="shrink-0 mt-0.5 text-red-400" size={18} />
            <div className="flex-grow">
              <p className="text-sm font-semibold">An error occurred</p>
              <p className="text-xs text-red-300/95 mt-0.5">{error}</p>
            </div>
            <button 
              onClick={() => {
                if (templates.length === 0) loadTemplates();
                else setError(null);
              }}
              className="px-2.5 py-1 rounded bg-red-500/20 hover:bg-red-500/30 text-xs font-medium transition"
            >
              Retry
            </button>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          
          {/* Left Column - Configurations & Parameters */}
          <div className="space-y-6">
            
            {/* Template Selection Box */}
            <div className="glass-panel rounded-xl p-6 shadow-xl transition hover:border-indigo-500/20">
              <div className="flex items-center gap-2.5 mb-4">
                <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-semibold">
                  1
                </div>
                <h2 className="text-lg font-bold text-slate-200">Select Template</h2>
              </div>
              
              <div className="relative">
                <select
                  value={selectedTemplate}
                  onChange={(e) => setSelectedTemplate(e.target.value)}
                  disabled={templatesLoading}
                  className="w-full px-4 py-3 bg-zinc-900 border border-zinc-850 rounded-lg text-slate-200 focus:ring-indigo-500 focus:border-indigo-500 transition disabled:opacity-50 appearance-none cursor-pointer"
                >
                  <option value="" className="bg-zinc-950 text-slate-400">Choose a prompt structure...</option>
                  {templates.map((t) => (
                    <option key={t} value={t} className="bg-zinc-950 text-slate-200">
                      {formatDisplayName(t)}
                    </option>
                  ))}
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                  {templatesLoading ? (
                    <RefreshCw size={16} className="animate-spin text-indigo-400" />
                  ) : (
                    <ArrowRight size={16} className="rotate-90 text-slate-400" />
                  )}
                </div>
              </div>
            </div>

            {/* Template Preview Panel */}
            {template && (
              <div className="glass-panel rounded-xl p-6 shadow-xl border border-white/5 animate-in fade-in duration-300">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Layers size={16} className="text-indigo-400" />
                    <h3 className="text-sm font-semibold text-slate-300">Template Structure</h3>
                  </div>
                  <span className="text-xs px-2 py-0.5 rounded bg-zinc-800 text-slate-400 border border-zinc-700">
                    {template.tokens.length} token{template.tokens.length !== 1 ? 's' : ''}
                  </span>
                </div>
                <div className="text-xs font-mono text-slate-400 whitespace-pre-wrap bg-zinc-950/60 p-4 rounded-lg border border-zinc-850/80 max-h-48 overflow-y-auto leading-relaxed">
                  {template.template}
                </div>
              </div>
            )}

            {/* Token Fields Panel */}
            {template && (
              <div className="glass-panel rounded-xl p-6 shadow-xl animate-in fade-in duration-300">
                <div className="flex items-center justify-between mb-5 border-b border-zinc-800/80 pb-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-semibold">
                      2
                    </div>
                    <h2 className="text-lg font-bold text-slate-200">Configure Variables</h2>
                  </div>
                  
                  <button
                    onClick={handleClearInputs}
                    title="Reset fields"
                    className="p-1.5 rounded hover:bg-zinc-850 text-slate-400 hover:text-slate-200 transition"
                  >
                    <RotateCcw size={16} />
                  </button>
                </div>

                {template.tokens.length === 0 ? (
                  <p className="text-sm text-slate-400 italic">No variables required for this template.</p>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto pr-1">
                    {template.tokens.map((token) => (
                      <div key={token} className="group">
                        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5 group-focus-within:text-indigo-400 transition">
                          {token.replace(/_/g, ' ')}
                        </label>
                        <input
                          type="text"
                          placeholder={`Value for ${token}...`}
                          value={tokens[token] || ''}
                          onChange={(e) =>
                            setTokens({ ...tokens, [token]: e.target.value })
                          }
                          className="w-full px-4 py-2.5 bg-zinc-950/60 border border-zinc-800 rounded-lg text-slate-200 placeholder-slate-600 transition"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Action Button */}
            {template && (
              <button
                onClick={handleGeneratePrompt}
                disabled={loading || (template.tokens.length > 0 && Object.values(tokens).some(v => !v))}
                className="w-full bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 disabled:from-zinc-800 disabled:to-zinc-800 text-white font-semibold py-3.5 px-6 rounded-xl transition-all duration-200 shadow-lg shadow-indigo-500/15 disabled:shadow-none hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <RefreshCw size={18} className="animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Generate customized prompt
                  </>
                )}
              </button>
            )}
          </div>

          {/* Right Column - Prompt Output & Action */}
          <div className="space-y-6">
            
            {/* Output Display Card */}
            {generatedPrompt && (
              <div className="glass-panel rounded-xl p-6 shadow-xl border border-white/5 animate-in fade-in duration-300">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800/80">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 font-semibold">
                      3
                    </div>
                    <h2 className="text-lg font-bold text-slate-200">Customized Output</h2>
                  </div>
                </div>

                <div className="relative group bg-zinc-950/80 rounded-lg border border-zinc-850 p-4 min-h-[300px] max-h-[500px] overflow-y-auto">
                  <pre className="text-sm font-mono text-slate-300 whitespace-pre-wrap leading-relaxed select-all">
                    {generatedPrompt}
                  </pre>
                </div>

                {/* Copy Button */}
                <div className="mt-4">
                  <button
                    onClick={handleCopy}
                    className="w-full flex items-center justify-center gap-2 bg-zinc-800 hover:bg-zinc-750 border border-zinc-700 text-slate-200 hover:text-slate-100 font-semibold py-3 px-4 rounded-xl transition cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check size={18} className="text-emerald-400" />
                        Copied to clipboard
                      </>
                    ) : (
                      <>
                        <Copy size={18} />
                        Copy text
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Placeholder state when no prompt generated */}
            {!generatedPrompt && selectedTemplate && (
              <div className="bg-zinc-950/40 border border-dashed border-zinc-800 rounded-xl p-12 text-center flex flex-col items-center justify-center min-h-[300px] shadow-inner">
                <Terminal className="text-zinc-700 mb-3 animate-pulse" size={32} />
                <p className="text-slate-500 text-sm max-w-xs">
                  Provide configuration variables and click "Generate customized prompt" to populate the template.
                </p>
              </div>
            )}

            {/* Initial empty state */}
            {!selectedTemplate && (
              <div className="bg-zinc-950/40 border border-dashed border-zinc-800 rounded-xl p-12 text-center flex flex-col items-center justify-center min-h-[300px] shadow-inner">
                <Layers className="text-zinc-700 mb-3" size={32} />
                <p className="text-slate-500 text-sm max-w-xs">
                  Choose a prompt template from the selection menu to begin configuring variables.
                </p>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Footer */}
      <footer className="w-full py-6 mt-12 border-t border-zinc-900 bg-zinc-950/40 z-10">
        <div className="container mx-auto px-4 text-center text-xs text-slate-600">
          Prompt Tuner &copy; {new Date().getFullYear()} &bull; Professional AI Utility Tools
        </div>
      </footer>
    </main>
  );
}
