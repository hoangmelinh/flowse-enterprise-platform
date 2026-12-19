import React from 'react';

/**
 * FlowseMark — đồng bộ 1-1 với biểu tượng khối Flowse trên Mobile & Figma (Flowse 2.0 · Minimal).
 */
const BLOCKS = [
    ['#5fd3c6', '#0e7c74', '#0a5e58'],
    ['#f6c36b', '#c98512', '#9a650c'],
    ['#9db8f7', '#2f5fd0', '#2249a6'],
    ['#f59a8f', '#c9473b', '#9c3329'],
] as const;

export const FlowseLogo: React.FC<{ size?: number; className?: string }> = ({
    size = 32,
    className = '',
}) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        width={size}
        height={size}
        viewBox="0 0 56 56"
        aria-label="Flowse"
        className={`block shrink-0 ${className}`.trim()}
        style={{ width: size, height: size, minWidth: size, minHeight: size }}
    >
        {BLOCKS.map(([top, left, right], i) => {
            const y = 30 - i * 10;
            return (
                <React.Fragment key={i}>
                    <polygon points={`16,${y + 7} 28,${y + 14} 28,${y + 27} 16,${y + 20}`} fill={left} />
                    <polygon points={`28,${y + 14} 40,${y + 7} 40,${y + 20} 28,${y + 27}`} fill={right} />
                    <polygon points={`28,${y} 40,${y + 7} 28,${y + 14} 16,${y + 7}`} fill={top} />
                </React.Fragment>
            );
        })}
    </svg>
);

export default FlowseLogo;
