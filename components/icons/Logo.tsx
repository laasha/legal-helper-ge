import React from 'react';

export const Logo: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" {...props}>
        <path d="M12 2.25C12 2.25 5.25 4.5 5.25 9V15.75C5.25 16.5783 5.57946 17.3734 6.16117 17.9551C6.74288 18.5368 7.53796 18.8663 8.36625 18.8663H15.6337C16.462 18.8663 17.2571 18.5368 17.8388 17.9551C18.4205 17.3734 18.75 16.5783 18.75 15.75V9C18.75 4.5 12 2.25 12 2.25Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M9 10.5H15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M9 13.5H13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
);