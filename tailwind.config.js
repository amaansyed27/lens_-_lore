/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                paper: '#FDFBF7',
                ink: '#1A1A1A',
                'accent-yellow': '#FFD700',
                'accent-orange': '#FF9B71',
                'accent-mint': '#98D8AA',
            },
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            boxShadow: {
                'brutal': '4px 4px 0px #1A1A1A',
                'brutal-sm': '2px 2px 0px #1A1A1A',
                'brutal-lg': '6px 6px 0px #1A1A1A',
            },
            keyframes: {
                bob: {
                    '0%, 100%': { transform: 'translateY(0) rotate(-5deg)' },
                    '50%': { transform: 'translateY(-8px) rotate(5deg)' },
                },
                'slide-up': {
                    '0%': { transform: 'translateY(10px)', opacity: '0' },
                    '100%': { transform: 'translateY(0)', opacity: '1' },
                },
                'fade-in': {
                    '0%': { opacity: '0' },
                    '100%': { opacity: '1' },
                },
            },
            animation: {
                bob: 'bob 2s ease-in-out infinite',
                'slide-up': 'slide-up 0.3s ease-out',
                'fade-in': 'fade-in 0.3s ease-out',
            },
        },
    },
    plugins: [],
}
