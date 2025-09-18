import "../styles/globals.css";

import Header from "@/components/Header";
import Navbar from "@/components/Navbar";

export const Layout = ({ children }: { children: React.ReactNode }) => {
  return (
    <html lang="en">
      <body className="bg-gray-50">
        <Header />
        <Navbar />
        {children}
        </body>
    </html>
  );
};