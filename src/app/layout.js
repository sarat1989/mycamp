import '../styles/globals.css';

export const metadata = {
  title: 'SmartCamp — Summer Camp 2026',
  description: 'A 20-day summer programme packed with stories, science, art, games & life skills — designed for ages 5 to 12.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fredoka+One&family=Baloo+2:wght@400;500;600;700;800&family=Nunito:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
