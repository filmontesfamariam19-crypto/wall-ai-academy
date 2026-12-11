export const metadata = {
  title: 'Wall AI Academy | Build Your AI Knowledge Brick by Brick',
  description: 'Daily AI news, step-by-step tutorials, and top-rated AI tools.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'system-ui, -apple-system, sans-serif', backgroundColor: '#0b0f19', color: '#f8fafc' }}>
        {children}
      </body>
    </html>
  );
}
