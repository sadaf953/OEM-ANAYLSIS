/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                amber: {
                    50: '#F1F4FC',
                    100: '#E2E8F8',
                    200: '#C6D1F0',
                    300: '#9FB0E3',
                    400: '#7489D3',
                    500: '#5268C2',
                    600: '#4255A8',
                    700: '#374689',
                    800: '#2F3B6F',
                    900: '#29335A',
                },
                primary: {
                    50: '#EFF6FF',
                    100: '#DBEAFE',
                    200: '#BFDBFE',
                    300: '#93C5FD',
                    400: '#60A5FA',
                    500: '#3B82F6',
                    600: '#2563EB',
                },
                cyan: {
                    50: '#ECFEFF',
                    100: '#CFFAFE',
                    200: '#A5F3FC',
                    300: '#67E8F9',
                    400: '#22D3EE',
                    500: '#06B6D4',
                },
                accent: {
                    50: '#FFFBEB',
                    100: '#FEF3C7',
                    200: '#FDE68A',
                    300: '#FCD34D',
                    400: '#FBBF24',
                },
            },
            fontFamily: {
                heading: ['Google Sans Flex', 'system-ui', 'sans-serif'],
                sans: ['Nunito Sans', 'system-ui', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
