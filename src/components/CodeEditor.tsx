import React, { useRef, useEffect, useState } from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  language?: 'html' | 'css' | 'javascript';
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function highlightCode(code: string, language: 'html' | 'css' | 'javascript' = 'html'): string {
  let escaped = escapeHtml(code);

  if (language === 'html') {
    // Comments: <!-- ... -->
    escaped = escaped.replace(/(&lt;!--[\s\S]*?--&gt;)/g, '<span class="text-neutral-500 font-normal">$1</span>');
    
    // Doctype: <!DOCTYPE html>
    escaped = escaped.replace(/(&lt;!DOCTYPE[\s\S]*?&gt;)/gi, '<span class="text-[var(--color-accent)] font-semibold">$1</span>');

    // HTML Tags
    escaped = escaped.replace(/(&lt;\/?[a-zA-Z0-9:-]+[\s\S]*?&gt;)/g, (tagMatch) => {
      // Highlight attributes first to avoid matching newly added span classes
      let processed = tagMatch.replace(/(\s)([a-zA-Z0-9:-]+)(=)(["'])(.*?)\4/g, (attrMatch, space, name, eq, quote, val) => {
        return `${space}<span class="text-[#A2C8EC]">${name}</span>${eq}<span class="text-[#A8C7A1]">${quote}${val}${quote}</span>`;
      });
      
      // Highlight tag name
      processed = processed.replace(/^(&lt;\/?[a-zA-Z0-9:-]+)/, '<span class="text-[#E2C08D] font-medium">$1</span>');
      
      // Highlight closing bracket
      processed = processed.replace(/(\/?&gt;)$/, '<span class="text-[#E2C08D]">$1</span>');
      
      return processed;
    });

    return escaped;
  }
  
  if (language === 'css') {
    // Comments: /* ... */
    escaped = escaped.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="text-neutral-500 font-normal">$1</span>');
    // Properties: color:
    escaped = escaped.replace(/([a-zA-Z0-9-]+)(\s*:)/g, '<span class="text-[#A2C8EC]">$1</span>$2');
    // Values
    escaped = escaped.replace(/(:\s*)([^;}]+)/g, (match, colon, val) => {
      let formattedVal = val
        .replace(/(#[a-fA-F0-9]{3,8})/g, '<span class="text-[var(--color-accent)]">$1</span>')
        .replace(/(\d+px|\d+rem|\d+em|\d+vh|\d+vw|\d+%|\d+s|\d+ms)/gi, '<span class="text-[#A8C7A1]">$1</span>');
      return `${colon}<span class="text-[var(--color-ink-2)]">${formattedVal}</span>`;
    });
    return escaped;
  }
  
  if (language === 'javascript') {
    // Comments
    escaped = escaped.replace(/(\/\/.*)/g, '<span class="text-neutral-500 font-normal">$1</span>');
    escaped = escaped.replace(/(\/\*[\s\S]*?\*\/)/g, '<span class="text-neutral-500 font-normal">$1</span>');
    // Keywords
    const keywords = /\b(const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|class|export|import|from|default|extends|new|this|typeof|instanceof|async|await|try|catch|finally|throw|true|false|null|undefined)\b/g;
    escaped = escaped.replace(keywords, '<span class="text-[#E2C08D] font-medium">$1</span>');
    // Strings
    escaped = escaped.replace(/(["'`])(.*?)\1/g, '<span class="text-[#A8C7A1]">$1$2$1</span>');
    // Numbers
    escaped = escaped.replace(/\b(\d+)\b/g, '<span class="text-[var(--color-accent)]">$1</span>');
    // Functions
    escaped = escaped.replace(/(\w+)(\s*\()/g, '<span class="text-[#A2C8EC]">$1</span>$2');
    return escaped;
  }

  return escaped;
}

export function CodeEditor({ value, onChange, placeholder = '', language = 'html' }: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  const lines = value.split('\n');

  // Keep scroll positions in sync
  const handleScroll = () => {
    if (textareaRef.current) {
      const { scrollTop, scrollLeft } = textareaRef.current;
      if (preRef.current) {
        preRef.current.scrollTop = scrollTop;
        preRef.current.scrollLeft = scrollLeft;
      }
      if (lineNumbersRef.current) {
        lineNumbersRef.current.scrollTop = scrollTop;
      }
    }
  };

  // Handle Tab key injection
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const originalValue = textarea.value;

      // Insert two spaces at current cursor position
      const newValue = originalValue.substring(0, start) + '  ' + originalValue.substring(end);
      onChange(newValue);

      // Restore cursor position after state update
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 2;
      }, 0);
    }
  };

  // Ensure scroll is synced on mount/update
  useEffect(() => {
    handleScroll();
  }, [value]);

  return (
    <div className="relative flex w-full border border-[var(--color-ink-5)] rounded-lg bg-[#070707] font-mono text-sm leading-relaxed min-h-[400px] overflow-hidden focus-within:border-[var(--color-accent-60)] transition-colors">
      {/* Line Numbers */}
      <div 
        ref={lineNumbersRef}
        className="flex-none select-none text-right pr-3 pl-4 py-4 text-[var(--color-ink-4)] bg-[#030303] border-r border-[var(--color-ink-5)] overflow-hidden text-xs"
        style={{ width: '3.5rem', lineHeight: '20px', pointerEvents: 'none' }}
      >
        {lines.map((_, i) => (
          <div key={i} className="h-5">{i + 1}</div>
        ))}
      </div>

      {/* Editor Container */}
      <div className="relative flex-1 h-full min-h-[400px]">
        {/* Highlight Backdrop */}
        <pre 
          ref={preRef}
          className="absolute inset-0 m-0 p-4 overflow-hidden pointer-events-none text-xs text-[var(--color-ink-2)] whitespace-pre"
          style={{ lineHeight: '20px' }}
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: highlightCode(value, language) + '\n' }}
        />

        {/* Text Area Input */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="absolute inset-0 w-full h-full m-0 p-4 bg-transparent border-0 outline-none resize-none overflow-auto font-mono text-xs leading-5 text-transparent caret-[var(--color-accent)] focus:ring-0 focus:outline-none"
          style={{ 
            lineHeight: '20px', 
            whiteSpace: 'pre',
            fontFamily: 'inherit',
            WebkitTextFillColor: 'transparent'
          }}
          spellCheck={false}
        />
      </div>
    </div>
  );
}
