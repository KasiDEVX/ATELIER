import React, { useRef, useEffect, useState } from 'react';

interface CodeEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
  language?: 'html' | 'css' | 'javascript';
}

const patterns = {
  html: /(<!--[\s\S]*?-->|<\/?[!\w:-]+|\/?>|"[^"\n]*"|'[^'\n]*'|[\w:-]+(?==))/g,
  css: /(\/\*[\s\S]*?\*\/|[\w-]+(?=\s*:)|#[a-fA-F0-9]{3,8}|\d+(?:px|rem|em|vh|vw|%|ms|s)|"[^"\n]*"|'[^'\n]*')/g,
  javascript: /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|"[^"\n]*"|'[^'\n]*'|\b(?:const|let|var|function|return|if|else|for|while|switch|case|break|class|export|import|from|default|new|this|typeof|async|await|try|catch|finally|throw|true|false|null|undefined|\d+)\b)/g,
}

// Split once so highlighting never changes the text under the caret.
function highlightCode(code: string, language: keyof typeof patterns) {
  return code.split(patterns[language]).map((token, i) => {
    if (i % 2 === 0) return token
    const color = /^(?:<!--|\/\*|\/\/)/.test(token) ? 'var(--color-ink-3)'
      : /^["']/.test(token) ? 'var(--color-success)' : 'var(--color-accent)'
    return <span key={i} style={{ color }}>{token}</span>
  })
}
export function CodeEditor({ value, onChange, placeholder = '', language = 'html' }: CodeEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const preRef = useRef<HTMLPreElement>(null);
  const lineNumbersRef = useRef<HTMLDivElement>(null);

  const [scrollOffset,setScrollOffset] = useState(0);
  const [activeLine, setActiveLine] = useState(0);

  const lines = value.split('\n');

  // Keep scroll positions in sync
  const handleScroll = () => {
    if (textareaRef.current) {
      const { scrollTop, scrollLeft } = textareaRef.current;
      setScrollOffset(scrollTop);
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
    if (e.key === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey) {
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

    if (pairs[e.key] !== undefined && !(val[start] === e.key && pairs[e.key] === e.key)) {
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
    <div className="qd-code relative flex w-full border border-[var(--color-rule)] rounded-lg bg-[var(--color-paper)] font-mono text-sm leading-relaxed h-[clamp(250px,40dvh,480px)] overflow-hidden focus-within:border-[var(--color-accent)] transition-colors">
      {/* Line Numbers */}
      <div 
        ref={lineNumbersRef}
        aria-hidden="true"
        className="flex-none select-none text-right pr-3 pl-4 py-4 text-[var(--color-ink-3)] bg-[var(--color-paper-2)] border-r border-[var(--color-rule)] overflow-hidden text-[11px]"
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
      <div className="relative flex-1 h-full min-w-0 overflow-hidden">
        {/* Active Line Highlight Background */}
        <div 
          className="absolute left-0 right-0 pointer-events-none bg-[var(--color-accent)]/[0.03] border-y border-[var(--color-accent)]/[0.06] "
          style={{ 
            top: activeLine * 20 + 16 - scrollOffset,
            height: '20px'
          }}
        />

        {/* Highlight Backdrop */}
        <pre 
          ref={preRef}
          className="absolute inset-0 m-0 p-4 overflow-hidden pointer-events-none text-sm text-[var(--color-ink)] whitespace-pre z-10"
          style={{ lineHeight: '20px' }}
          aria-hidden="true"
          >{highlightCode(value, language)}{'\n'}</pre>

        {/* Text Area Input */}
        <textarea
          ref={textareaRef}
          aria-label={language + ' code'}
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
          className="absolute inset-0 w-full h-full m-0 p-4 bg-transparent border-0 outline-none resize-none overflow-auto font-mono text-sm leading-5 text-transparent caret-[var(--color-accent)] focus:ring-0 focus:outline-none z-20"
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
