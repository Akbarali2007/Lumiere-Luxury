import './globals.css';

export const metadata = {
  title: 'Lumière - Bags & Fashion',
  description: 'Elevate your style with Lumière luxury collection.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-[#FFFDFD] text-[#1A1A1A] antialiased">
        {children}
      </body>
    </html>
  );
}