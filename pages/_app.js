import { useState } from "react";

import Navbar from '@/components/modules/Navbar/Navbar'
import Menu from '@/components/modules/Menu/Menu'
import Footer from '@/components/modules/Footer/Footer'

import "@/styles/globals.css";


export default function App({ Component, pageProps }) {
  const [showMenu, setShowMenu] = useState(false);

  return (
    <>
      <Navbar setShowMenu={setShowMenu} />
      <Component {...pageProps} />
      <Menu showMenu={showMenu} setShowMenu={setShowMenu} />
      <Footer />
    </>
  );
}
