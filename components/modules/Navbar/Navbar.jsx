import { useEffect, useState } from 'react'

import { motion } from 'motion/react'
import Link from 'next/link'

import { useAuth } from '@/Context/AuthContext';

import NavbarItem from './../NavbarItem/NavbarItem'

const links = ['Home', 'About', 'FAQ', 'Properties', 'Contact']

function Navbar({ setShowMenu, nonHomePageFlag }) {
    const [position, setPosition] = useState({
        left: 0,
        width: 0,
        opacity: 0
    })

    const { user } = useAuth()

    return (
        <div className={`w-full h-fit flex items-center py-2 pt-2 absolute z-20 top-0 md:top-3 lg:top-0 left-1/2 -translate-x-1/2`}>
            <div className={`flex flex-column md:flex-row items-center justify-between container mx-auto`}>

                <Link href="/" className={`lg:inline-block hidden ${nonHomePageFlag ? 'text-black' : 'text-white'} font-bold text-2xl`}>EverGreen</Link>
                <div className={`w-1/2 hidden lg:flex justify-center items-center relative z-50`}>
                    <ul
                        // when the mouse leaves the navbar we should hide our cursor
                        onMouseLeave={() => setPosition(prev => ({
                            ...prev,
                            opacity: 0
                        }))}
                        className={`relative w-fit py-1 rounded-full ${nonHomePageFlag ? 'border-2 border-black' : ''}  bg-white hidden lg:flex items-center justify-between gap-3 p-1`}
                    >
                        {links.map(link => (
                            <NavbarItem setPosition={setPosition} linkTitle={link} />
                        ))}

                        <Cursor position={position} />
                    </ul>
                </div>

                <div className="flex flex-row-reverse items-center gap-1">
                    {user ? (
                        <Link
                            href={`/p-${user?.role == "USER" ? 'user' : 'admin'}`}
                            className={`inline-flex items-center justify-center gap-1 bg-white text-black px-2 py-1 text-center rounded-xl border font-sans text-sm xs:text-base font-bold cursor-pointer md:hover:bg-black hover:bg-transparent ${nonHomePageFlag ? 'border-black' : 'border-transparent'} group transition-all duration-200`}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="text-black w-6 h-6 md:w-7 md:h-7 group-hover:text-white transition-colors duration-200">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" />
                            </svg>
                        </Link>
                    ) : (
                        <Link href="/SignIn" className={`inline-block bg-white text-black p-1 px-3 md:p-2 md:px-4 text-center rounded-3xl border font-sans text-sm xs:text-lg font-bold cursor-pointer hover:text-white  ${nonHomePageFlag ? 'border-black hover:bg-black hover:border-transparent' : 'border-transparent hover:bg-transparent hover:border-white'} transition-all duration-200`}>
                            Sign In
                        </Link>
                    )}
                </div>

                {/* hamburger menu */}
                <button
                    className={`lg:hidden relative cursor-pointer bg-white border ${nonHomePageFlag ? 'border-black hover:bg-black' : 'border-white hover:bg-transparent'} flex flex-col items-center justify-center gap-1 p-1 w-9 h-9 rounded-xl group transition-all`}
                    onClick={e => setShowMenu(true)}
                >
                    <span className="w-full h-0.5 bg-black rounded-full group-hover:bg-white transition-all"></span>
                    <span className="w-full h-0.5 bg-black rounded-full group-hover:bg-white transition-all"></span>
                </button>
            </div>
        </div>
    )
}

const Cursor = ({ position }) => {
    return (
        <motion.li
            animate={position}
            className="absolute z-0 block h-10 w-20 bg-black rounded-full"
        ></motion.li>
    )
}

export default Navbar