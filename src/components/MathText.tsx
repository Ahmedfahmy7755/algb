import katex from 'katex';
import { memo, useMemo } from 'react';

interface MathTextProps {
  text: string;
  className?: string;
}

interface TextSegment {
  type: 'text' | 'math';
  value: string;
}

function splitMathSegments(input: string): TextSegment[] {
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

function MathSpan({ latex }: { latex: string }) {
  const html = useMemo(() => {
    try {
      return katex.renderToString(latex, {
        throwOnError: false,
        strict: 'ignore',
        output: 'html',
      });
    } catch {
      return latex;
    }
  }, [latex]);

  return (
    <span
      className="inline-block align-baseline"
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export const MathText = memo(function MathText({ text, className = '' }: MathTextProps) {
  const segments = useMemo(() => splitMathSegments(text), [text]);

  return (
    <span className={className}>
      {segments.map((segment, i) =>
        segment.type === 'math' ? (
          <MathSpan key={i} latex={segment.value} />
        ) : (
          <span key={i}>{segment.value}</span>
        ),
      )}
    </span>
  );
});
