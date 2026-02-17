import React, { useState } from 'react'

import Link from 'next/link';

import { useAuth } from '@/Context/AuthContext';

import LogoutModal from '../LogoutModal/LogoutModal';

import { FaUser } from "react-icons/fa";
import { TbLogout2 } from "react-icons/tb";
import { LuLayoutDashboard } from "react-icons/lu";
import { IoSettingsOutline } from "react-icons/io5";
import { FaUsers } from "react-icons/fa";
import { RxCross2 } from "react-icons/rx";
import { HiMenu } from "react-icons/hi";
import { AiOutlineComment } from "react-icons/ai";
import { BsCalendarDate } from "react-icons/bs";
import { MdOutlineNotificationsNone } from "react-icons/md";
import { BsFillHousesFill } from "react-icons/bs";
import { BsHouseAddFill } from "react-icons/bs";
import { LiaAmazonPay } from "react-icons/lia";
import { FaHouseMedicalCircleCheck } from "react-icons/fa6";
import { LuTickets } from "react-icons/lu";

let links = [
    { title: 'Dashboard', href: '/p-admin/', icon: <LuLayoutDashboard className="text-black text-xl" /> },
    { title: 'Profile Edit', href: '/p-admin/profile-edit', icon: <IoSettingsOutline className="text-black text-xl" /> },
    { title: 'Users', href: '/p-admin/users', icon: <FaUsers className="text-black text-xl" /> },
    { title: 'Owners', href: '/p-admin/owners', icon: <FaHouseMedicalCircleCheck className="text-black text-xl" /> },
    { title: 'properties', href: '/p-admin/properties', icon: <BsFillHousesFill className="text-black text-xl" /> },
    { title: 'Bookings', href: '/p-admin/bookings', icon: <BsCalendarDate className="text-black text-xl" /> },
    { title: 'Comments', href: '/p-admin/comments', icon: <AiOutlineComment className="text-black text-xl" /> },
    { title: 'ownerships', href: '/p-admin/ownerships', icon: <BsHouseAddFill className="text-black text-xl" /> },
    { title: 'tickets', href: '/p-admin/tickets', icon: <LuTickets className="text-black text-xl" /> },
    { title: 'announcements', href: '/p-admin/announcements', icon: <MdOutlineNotificationsNone className="text-black text-xl" /> },
]

function PanelSideBar({ user, announcements }) {
    const [showMenu, setShowMenu] = useState(false)
    const [showLogoutModal, setShowLogoutModal] = useState(false)
    const [isLoggingOut, setIsLoggingOut] = useState(false)

    let { logout } = useAuth();

    const logoutUser = async () => {
        setIsLoggingOut(true)
        await logout()
        setIsLoggingOut(false)
        setShowLogoutModal(false)
    }

    const hideMenu = () => {
        setShowMenu(false)
    }

    const calcUnreadAnnouncements = () => {
        let readAnnouncements = announcements.reduce((prev, cur) => {
            let count = user?.readAnnouncements.some(userAnnouncement => userAnnouncement == cur._id) ? prev + 1 : prev
            return count
        }, 0)

        return announcements.length - readAnnouncements
    }

    return (
        <>
            <div className={`w-full z-50 fixed left-0 top-0 ${showMenu ? 'translate-x-0' : 'translate-x-full'} lg:translate-x-0 transition-all duration-300 bg-gray-200 shadow shadow-black/5 lg:w-1/4 h-screen `}>
                <div className="px-5 py-5 flex flex-col justify-start items-center gap-3 overflow-y-scroll lg:overflow-hidden">
                    <button className="block lg:hidden w-fit absolute top-1 right-1 p-1 rounded-sm  border border-gray-300 bg-gray-300 text-black cursor-pointer" onClick={hideMenu}>
                        <RxCross2 className="text-xl" />
                    </button>

                    <div className="flex flex-col items-center gap-5">
                        <div className="relative w-24 h-24 rounded-full bg-gray-800 overflow-hidden ring-8 ring-gray-700/25">
                            <FaUser className="text-white absolute -bottom-10 left-1/2 -translate-1/2 w-20 h-20" />
                        </div>
                        <h2 className="text-light-gray dark:text-black">{user?.firstname || ''} {user?.lastname || ''}</h2>
                    </div>
                    <div className="w-full flex items-center justify-center gap-4">
                        <Link href='/p-admin/payments' className="relative flex items-center p-2 xl:p-3 rounded-xl border border-gray-300 bg-gray-300 cursor-pointer transition-all group">
                            <LiaAmazonPay className="text-black text-2xl" />
                            <span className="inline-block opacity-0 h-5 absolute left-1/2 -top-5 -translate-1/2  border border-gray-300 bg-gray-300 px-2 py-0.5 rounded-md text-xs text-nowrap z-20 group-hover:opacity-100 transition-all">Payments</span>
                        </Link>

                        <Link href='/p-admin/contacts' className="relative flex items-center p-2 xl:p-3 rounded-xl border border-gray-300 bg-gray-300 cursor-pointer transition-all group">
                            <AiOutlineComment className="text-black text-2xl" />
                            <span className="inline-block opacity-0 h-5 absolute left-1/2 -top-5 -translate-1/2  border border-gray-300 bg-gray-300 px-2 py-0.5 rounded-md text-xs text-nowrap z-20 group-hover:opacity-100 transition-all">Contacts</span>
                        </Link>
                        
                        <Link href='/p-admin/notifications' className="relative flex items-center p-2 xl:p-3 rounded-xl border border-gray-300 bg-gray-300 cursor-pointer transition-all group">
                            <MdOutlineNotificationsNone className="text-black text-2xl" />
                            <span className="inline-block opacity-0 h-5 absolute left-1/2 -top-5 -translate-1/2  border border-gray-300 bg-gray-300 px-2 py-0.5 rounded-md text-xs text-nowrap z-20 group-hover:opacity-100 transition-all">Notifications</span>
                            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-sky-500 flex items-center justify-center text-sm text-white">{calcUnreadAnnouncements()}</span>
                        </Link>

                        <button
                            className="relative flex items-center p-2 xl:p-3 rounded-xl  border border-gray-300 bg-gray-300 cursor-pointer transition-all group"
                            onClick={e => setShowLogoutModal(true)}
                        >
                            <TbLogout2 className='text-red-500 text-2xl' />
                            <span className="inline-block opacity-0 h-5 absolute left-1/2 -top-5 -translate-1/2  border border-gray-300 bg-gray-300 px-2 py-0.5 rounded-md text-xs dark:text-black text-nowrap z-20 group-hover:opacity-100 transition-all">Log out</span>
                        </button>
                    </div>

                    {/* panel links */}
                    <div className="grid grid-cols-2 gap-2 w-full">
                        {links.map(link => {
                            return (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={` border border-gray-300 bg-gray-300 transition-colors duration-250 py-3 px-2 rounded-lg cursor-pointer flex flex-col items-center gap-1 `}
                                >
                                    {link.icon}
                                    <span className="text-black text-xs text-center">{link.title}</span>
                                </Link>
                            )
                        })}
                    </div>
                </div>
            </div>

            <div className="w-full h-fit flex items-center justify-between z-10 fixed bottom-0 left-0 border border-gray-300 bg-gray-300 shadow shadow-black/25 dark:bg-secondary px-3 xs:px-5 py-4 lg:hidden">

                <Link href="/p-admin/" className="flex flex-col items-center justify-center gap-1">
                    <LuLayoutDashboard className={`text-light-gray dark:text-black text-xl xs:text-2xl text-black`} />
                    <span className={`text-xs xs:text-sm text-black`}>Dashboard</span>
                </Link>

                <Link href="/p-admin/profile-edit" className="flex flex-col items-center justify-center gap-1">
                    <IoSettingsOutline className={`text-light-gray dark:text-black text-xl xs:text-2xl text-black`} />
                    <span className={`text-xs xs:text-sm text-black`}>Profile Edit</span>
                </Link>

                <Link href="/p-admin/bookings" className="relative flex flex-col items-center justify-center gap-1">
                    <BsCalendarDate className={`text-light-gray dark:text-black text-xl xs:text-2xl text-black`} />
                    <span className={`text-xs xs:text-sm text-black`}>Bookings</span>
                </Link>

                <div
                    className="my-account/userPanel/flex flex-col items-center justify-center gap-1 cursor-pointer"
                    onClick={e => setShowLogoutModal(true)}
                >
                    <TbLogout2 className='text-red-500 text-xl xs:text-2xl' />
                    <span className="text-light-gray dark:text-black text-xs xs:text-sm">Logout</span>
                </div>

                <button
                    href="#"
                    className="absolute top-2 left-1/2 -translate-1/2 p-3 py-2 rounded-full border-t border-b-transparent border-gray-300 bg-gray-300  dark:bg-secondary flex flex-col items-center justify-center cursor-pointer"
                    onClick={() => setShowMenu(true)}
                >
                    <HiMenu className='text-light-gray dark:text-black text-3xl' />
                </button>
            </div>

            <LogoutModal showModal={showLogoutModal} setShowModal={setShowLogoutModal} isLoggingOut={isLoggingOut} logoutHandler={logoutUser} />
        </>
    )
}

export default PanelSideBar