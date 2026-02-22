import "./globals.css";

export const metadata = {
  title: "PhantomSMS — Virtual Number Rentals",
  description: "Rent virtual phone numbers for SMS verification. Fast, private, reliable.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-p-bg text-p-text min-h-screen">{children}</body>
    </html>
  );
}
