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

  const [activeLine, setActiveLine] = useState(0);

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

  // Helper to recalculate current active line index
  const updateActiveLine = (textarea: HTMLTextAreaElement) => {
    const textBeforeCursor = textarea.value.substring(0, textarea.selectionStart);
    const lineNum = textBeforeCursor.split('\n').length - 1;
    setActiveLine(lineNum);
  };

  const handleCursorMovement = () => {
    if (textareaRef.current) {
      updateActiveLine(textareaRef.current);
    }
  };

  // Handle key events (Tab, Auto-Pairs, Smart Backspace)
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const val = textarea.value;

    // 1. Tab key spacing (2 spaces)
    if (e.key === 'Tab') {
      e.preventDefault();
      const newValue = val.substring(0, start) + '  ' + val.substring(end);
      onChange(newValue);
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 2;
        updateActiveLine(textarea);
      }, 0);
      return;
    }

    // 2. Auto-Closing Pairs
    const pairs: Record<string, string> = {
      '(': ')',
      '[': ']',
      '{': '}',
      '"': '"',
      "'": "'",
      '`': '`'
    };

    if (language === 'html') {
      pairs['<'] = '>';
    }

    if (pairs[e.key] !== undefined) {
      e.preventDefault();
      const closing = pairs[e.key];
      const selectionText = val.substring(start, end);
      const newValue = val.substring(0, start) + e.key + selectionText + closing + val.substring(end);
      onChange(newValue);
      
      setTimeout(() => {
        textarea.selectionStart = start + 1;
        textarea.selectionEnd = end + 1;
        updateActiveLine(textarea);
      }, 0);
      return;
    }

    // 3. Skip over-typing closing brackets/quotes
    const skipChars = [')', ']', '}', '"', "'", '`'];
    if (language === 'html') {
      skipChars.push('>');
    }

    if (skipChars.includes(e.key)) {
      if (val[start] === e.key) {
        e.preventDefault();
        setTimeout(() => {
          textarea.selectionStart = textarea.selectionEnd = start + 1;
          updateActiveLine(textarea);
        }, 0);
        return;
      }
    }

    // 4. Smart Backspace for pairs
    if (e.key === 'Backspace') {
      if (start === end && start > 0) {
        const prev = val[start - 1];
        const next = val[start];
        const isPair = (prev === '(' && next === ')') ||
                      (prev === '[' && next === ']') ||
                      (prev === '{' && next === '}') ||
                      (prev === '<' && next === '>' && language === 'html') ||
                      (prev === '"' && next === '"') ||
                      (prev === "'" && next === "'") ||
                      (prev === '`' && next === '`');
        if (isPair) {
          e.preventDefault();
          const newValue = val.substring(0, start - 1) + val.substring(start + 1);
          onChange(newValue);
          setTimeout(() => {
            textarea.selectionStart = textarea.selectionEnd = start - 1;
            updateActiveLine(textarea);
          }, 0);
          return;
        }
      }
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
        className="flex-none select-none text-right pr-3 pl-4 py-4 text-[var(--color-ink-4)] bg-[#030303] border-r border-[var(--color-ink-5)] overflow-hidden text-[11px]"
        style={{ width: '3.5rem', lineHeight: '20px', pointerEvents: 'none' }}
      >
        {lines.map((_, i) => (
          <div 
            key={i} 
            className={`h-5 transition-colors duration-150 ${i === activeLine ? 'text-[var(--color-accent)] font-semibold scale-105 origin-right' : ''}`}
          >
            {i + 1}
          </div>
        ))}
      </div>

      {/* Editor Container */}
      <div className="relative flex-1 h-full min-h-[400px]">
        {/* Active Line Highlight Background */}
        <div 
          className="absolute left-0 right-0 pointer-events-none bg-[var(--color-accent)]/[0.03] border-y border-[var(--color-accent)]/[0.06] transition-all duration-75"
          style={{ 
            top: activeLine * 20 + 16, 
            height: '20px'
          }}
        />

        {/* Highlight Backdrop */}
        <pre 
          ref={preRef}
          className="absolute inset-0 m-0 p-4 overflow-hidden pointer-events-none text-xs text-[var(--color-ink-2)] whitespace-pre z-10"
          style={{ lineHeight: '20px' }}
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: highlightCode(value, language) + '\n' }}
        />

        {/* Text Area Input */}
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            updateActiveLine(e.target);
          }}
          onScroll={handleScroll}
          onKeyDown={handleKeyDown}
          onKeyUp={handleCursorMovement}
          onMouseUp={handleCursorMovement}
          onFocus={handleCursorMovement}
          placeholder={placeholder}
          className="absolute inset-0 w-full h-full m-0 p-4 bg-transparent border-0 outline-none resize-none overflow-auto font-mono text-xs leading-5 text-transparent caret-[var(--color-accent)] focus:ring-0 focus:outline-none z-20"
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
