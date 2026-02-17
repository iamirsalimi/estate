import { useState } from "react";

import Navbar from '@/components/modules/Navbar/Navbar'
import Menu from '@/components/modules/Menu/Menu'
import Footer from '@/components/modules/Footer/Footer'

import { AuthProvider } from '@/Context/AuthContext';

import "@/styles/globals.css";


export default function App({ Component, pageProps }) {
  const [showMenu, setShowMenu] = useState(false);

  if (Component.noLayout) {
    return (
      <AuthProvider>
        <Component {...pageProps} />
      </AuthProvider>
    );
  }

  return (
    <AuthProvider>
      <Navbar setShowMenu={setShowMenu} nonHomePageFlag={Component.nonHomePageFlag} />
      <Component {...pageProps} />
      <Menu showMenu={showMenu} setShowMenu={setShowMenu} />
      <Footer />
    </AuthProvider>
  );
}
