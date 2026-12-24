import React, { useRef } from 'react';

// Leans towards the cursor and springs back when it leaves
const MagneticButton = ({ children, style, ...props }) => {
    const ref = useRef(null);

    const handleMove = (e) => {
        const { left, top, width, height } = ref.current.parentElement.getBoundingClientRect();
        const x = (e.clientX - (left + width / 2)) * 0.3;
        const y = (e.clientY - (top + height / 2)) * 0.3;
        ref.current.style.transform = `translate(${x}px, ${y}px)`;
    };

    const reset = () => {
        ref.current.style.transform = '';
    };

    return (
        <span className="inline-block" onMouseMove={handleMove} onMouseLeave={reset}>
            <button
                ref={ref}
                style={{
                    ...style,
                    transition: 'transform 0.4s cubic-bezier(0.3, 1.8, 0.5, 1), background-color 0.2s, color 0.2s',
                }}
                {...props}
            >
                {children}
            </button>
        </span>
    );
};

export default MagneticButton;
