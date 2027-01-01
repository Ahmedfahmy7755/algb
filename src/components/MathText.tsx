import katex from 'katex';
import { Fragment, memo, useMemo } from 'react';

interface MathTextProps {
  text: string;
  className?: string;
}

interface TextSegment {
  type: 'text' | 'math' | 'display-math';
  value: string;
}

function normalizeDelimiters(input: string): string {
  return input
    .replace(/\\\[([\s\S]*?)\\\]/g, (_, expr: string) => `$$${expr}$$`)
    .replace(/\\\(([\s\S]*?)\\\)/g, (_, expr: string) => `$${expr}$`);
}

function splitMathSegments(rawInput: string): TextSegment[] {
  const input = normalizeDelimiters(rawInput);
  const segments: TextSegment[] = [];
  let cursor = 0;

  while (cursor < input.length) {
    const start = input.indexOf('$', cursor);
    if (start === -1) {
      if (cursor < input.length) {
        segments.push({ type: 'text', value: input.slice(cursor) });
      }
      break;
    }

    if (start > cursor) {
      segments.push({ type: 'text', value: input.slice(cursor, start) });
    }

    // Handle $$...$$ display math
    if (input[start + 1] === '$') {
      const end = input.indexOf('$$', start + 2);
      if (end === -1) {
        segments.push({ type: 'text', value: input.slice(start) });
        break;
      }
      segments.push({ type: 'display-math', value: input.slice(start + 2, end).trim() });
      cursor = end + 2;
      continue;
    }

    const end = input.indexOf('$', start + 1);
    if (end === -1) {
      segments.push({ type: 'text', value: input.slice(start) });
      break;
    }

    segments.push({ type: 'math', value: input.slice(start + 1, end) });
    cursor = end + 1;
  }

  return segments;
}

function MathSpan({ latex, displayMode = false }: { latex: string; displayMode?: boolean }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: 'ignore',
        output: 'html',
      });
    } catch {
      return latex;
    }
  }, [latex, displayMode]);

  if (displayMode) {
    return (
      <span
        className="block my-2 overflow-x-auto text-center"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className="inline-block align-baseline"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function renderBoldAndLines(text: string, keyPrefix: string) {
  const lines = text.split('\n');
  return lines.map((line, lineIdx) => {
    const parts = line.split(/(\*\*[^*]+\*\*)/g);
    return (
      <Fragment key={`${keyPrefix}-l-${lineIdx}`}>
        {parts.map((part, partIdx) => {
          if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
            return (
              <strong key={`${keyPrefix}-b-${lineIdx}-${partIdx}`} className="font-semibold text-black">
                {part.slice(2, -2)}
              </strong>
            );
          }
          return <span key={`${keyPrefix}-t-${lineIdx}-${partIdx}`}>{part}</span>;
        })}
        {lineIdx < lines.length - 1 && <br />}
      </Fragment>
    );
  });
}

export const MathText = memo(function MathText({ text, className = '' }: MathTextProps) {
  const segments = useMemo(() => splitMathSegments(text), [text]);

  return (
    <span className={className}>
      {segments.map((segment, i) =>
        segment.type === 'display-math' ? (
          <MathSpan key={i} latex={segment.value} displayMode={true} />
        ) : segment.type === 'math' ? (
          <MathSpan key={i} latex={segment.value} />
        ) : (
          <Fragment key={i}>{renderBoldAndLines(segment.value, String(i))}</Fragment>
        ),
      )}
    </span>
  );
});
