// app/layout.js
import './globals.css';

export const metadata = {
  title: 'Nepali Note App',
  description: 'Offline-capable Nepali note app with templates',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>

      <link rel="manifest" href="/manifest.json" />
      <meta name="theme-color" content="#2563eb" />
      <link rel="apple-touch-icon" href="/icon.png" />


      </head>
      <body
        style={{
          margin: 0,
          padding: 0,
          fontFamily: 'sans-serif',
          backgroundColor: '#f9f9f9',
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        {/* Header */}
        <header
          style={{
            backgroundColor: '#1a73e8',
            color: 'white',
            padding: '1rem 2rem',
            fontSize: '1.5rem',
            fontWeight: 'bold',
            textAlign: 'center',
          }}
        >
          HUNT TRACKER
        </header>

        {/* Main Content */}
        <main style={{ flex: 1, overflowY: 'auto', padding: '1rem 2rem' }}>
          {children}
        </main>

        {/* Footer */}
        <footer
          style={{
            backgroundColor: '#f1f1f1',
            padding: '0.5rem 2rem',
            textAlign: 'center',
            fontSize: '0.9rem',
            color: '#555',
          }}
        >
          &copy; 2025 HUNT TRACK App @MOKTAN
        </footer>
      </body>
    </html>
  );
}
