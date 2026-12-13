export default function FlowseMark({ size = 32 }: { size?: number }) {
    return (
        <svg width={size} height={size} viewBox="0 0 56 56" role="img" aria-label="Flowse">
            {[
                ['#5fd3c6', '#0e7c74', '#0a5e58'],
                ['#f6c36b', '#c98512', '#9a650c'],
                ['#9db8f7', '#2f5fd0', '#2249a6'],
                ['#f59a8f', '#c9473b', '#9c3329'],
            ].map(([top, left, right], i) => {
                const y = 30 - i * 10;
                return <g key={i}>
                    <polygon points={`16,${y + 7} 28,${y + 14} 28,${y + 27} 16,${y + 20}`} fill={left} />
                    <polygon points={`28,${y + 14} 40,${y + 7} 40,${y + 20} 28,${y + 27}`} fill={right} />
                    <polygon points={`28,${y} 40,${y + 7} 28,${y + 14} 16,${y + 7}`} fill={top} />
                </g>;
            })}
        </svg>
    );
}
