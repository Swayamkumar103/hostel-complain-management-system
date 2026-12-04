import './globals.css';

export const metadata = {
  title: 'HostelFix - Hostel Maintenance System',
  description: 'Hostel Maintenance Complaint Management System for Students, Wardens and Technicians',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased font-sans">
      <body className="min-h-full bg-[#F4F6F9] text-[#111827]">{children}</body>
    </html>
  );
}
