import "./globals.css";

export const metadata = {
  title: "SwiftHaul Logistics: Freight, Delivered Right",
  description: "Warehousing, ground transport and last-mile delivery.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: "try{if(localStorage.getItem('swifthaul-theme')==='dark'){document.documentElement.classList.add('dark')}}catch(e){}",
          }}
        />
      </head>
      <body className="bg-white font-sans text-[#1a2233] antialiased dark:bg-[#081527] dark:text-slate-200">{children}</body>
    </html>
  );
}
