import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Beaker, CheckCircle2, XCircle, Play } from 'lucide-react';
import { validateContent } from '../services/validators/ruleBasedValidator';
import type { ObjectiveValidationResult } from '../types/validation';

const DEFAULT_HTML = `<form>
  <fieldset>
    <legend>User Information</legend>
    <label>Name</label>
    <input type="text" />
  </fieldset>
</form>`;

const AVAILABLE_RULES = [
  'contains-form-tag',
  'contains-label-tag',
  'contains-fieldset',
  'contains-legend'
];

export function ValidationSandbox() {
  const [htmlContent, setHtmlContent] = useState(DEFAULT_HTML);
  const [result, setResult] = useState<ObjectiveValidationResult | null>(null);

  const handleValidate = () => {
    const res = validateContent({
      content: htmlContent,
      rules: AVAILABLE_RULES
    });
    setResult(res);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex items-center gap-3">
        <div className="grid size-10 place-items-center rounded-lg bg-[var(--color-accent-07)] text-[var(--color-ink)]">
          <Beaker size={20} strokeWidth={1.5} />
        </div>
        <div>
          <h1 className="text-2xl font-bold display">Validation Sandbox</h1>
          <p className="text-[var(--color-ink-3)] text-sm">Developer tool for testing rule-based validation logic.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Panel */}
        <div className="surface-2 rounded-xl p-5 flex flex-col gap-4 border border-[var(--color-ink-5)]">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold display">Raw HTML Input</h2>
            <button
              onClick={handleValidate}
              className="flex items-center gap-2 rounded-md bg-[var(--color-accent)] text-black px-4 py-1.5 text-sm font-medium hover:bg-[#D4AF37] transition-colors"
            >
              <Play size={14} /> Validate
            </button>
          </div>
          
          <textarea
            value={htmlContent}
            onChange={(e) => setHtmlContent(e.target.value)}
            className="w-full flex-1 min-h-[400px] bg-[#0A0A0A] border border-[var(--color-ink-5)] rounded-md p-4 text-sm font-mono text-[var(--color-ink-2)] resize-none focus:outline-none focus:border-[var(--color-accent-60)]"
            spellCheck={false}
          />
        </div>

        {/* Results Panel */}
        <div className="surface-2 rounded-xl p-5 flex flex-col gap-4 border border-[var(--color-ink-5)]">
          <h2 className="text-sm font-semibold display">Validation Result</h2>
          
          {!result ? (
            <div className="flex-1 grid place-items-center text-[var(--color-ink-3)] text-sm border border-dashed border-[var(--color-ink-5)] rounded-md">
              Click Validate to see results
            </div>
          ) : (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex-1 flex flex-col gap-6"
            >
              {/* Score and Status Header */}
              <div className="flex items-center gap-6 p-4 bg-[#0A0A0A] rounded-lg border border-[var(--color-ink-5)]">
                <div className="text-center">
                  <div className="text-3xl font-bold display" style={{ color: result.passed ? '#10b981' : '#ef4444' }}>
                    {result.score}%
                  </div>
                  <div className="text-xs text-[var(--color-ink-3)] mt-1 uppercase tracking-wider">Score</div>
                </div>
                
                <div className="w-px h-10 bg-[var(--color-ink-5)]" />
                
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    {result.passed ? (
                      <CheckCircle2 size={18} className="text-emerald-500" />
                    ) : (
                      <XCircle size={18} className="text-red-500" />
                    )}
                    <span className="font-medium">{result.passed ? 'Passed Validation' : 'Validation Failed'}</span>
                  </div>
                  <div className="text-xs text-[var(--color-ink-3)] mt-1">
                    {result.passedRules?.length} of {result.totalRules} rules passed
                  </div>
                </div>
              </div>

              {/* Rule Breakdown */}
              <div>
                <h3 className="text-xs uppercase tracking-wider text-[var(--color-ink-3)] mb-3">Rule Breakdown</h3>
                <div className="space-y-2">
                  {AVAILABLE_RULES.map(ruleId => {
                    const isPass = result.ruleResults?.[ruleId];
                    return (
                      <div 
                        key={ruleId}
                        className="flex items-center gap-3 p-3 rounded-md bg-[#0A0A0A] border border-[var(--color-ink-5)]"
                      >
                        {isPass ? (
                          <CheckCircle2 size={16} className="text-emerald-500 shrink-0" />
                        ) : (
                          <XCircle size={16} className="text-red-500 shrink-0" />
                        )}
                        <span className="font-mono text-sm text-[var(--color-ink-2)]">{ruleId}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
              
              {/* Output JSON details */}
              <div>
                <h3 className="text-xs uppercase tracking-wider text-[var(--color-ink-3)] mb-3">Raw Output</h3>
                <pre className="bg-[#0A0A0A] p-4 rounded-md border border-[var(--color-ink-5)] overflow-x-auto text-[11px] font-mono text-[var(--color-ink-3)]">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </div>

            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
