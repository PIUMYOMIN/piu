import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../components/user/Navbar";
import Menubar from "../components/user/Menubar";
import Footer from "../components/user/Footer";

export default function UserLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen w-full max-w-[100vw] overflow-x-hidden font-roboto">
      <Navbar
        mobileMenuOpen={mobileMenuOpen}
        onToggleMobileMenu={() => setMobileMenuOpen((open) => !open)}
      />
      <Menubar isOpen={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)} />
      <main className="w-full mx-auto box-border px-3 sm:px-4 md:px-6">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
