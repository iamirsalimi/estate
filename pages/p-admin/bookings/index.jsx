import React, { useState, useEffect } from 'react'
import Head from 'next/head';
import Link from 'next/link';

import AdminPanelSideBar from '@/components/modules/AdminPanelSideBar/AdminPanelSideBar';

import { verifyRefreshToken } from '@/src/utils/auth';

import { MdKeyboardArrowLeft } from "react-icons/md";
import { FaEye } from "react-icons/fa";

let toastId = null;

export async function getServerSideProps(context) {
    try {
        const { default: dbConnect } = await import("@/src/lib/dbConnect");
        const { default: Users } = await import("@/src/Models/User");
        const { default: Announcements } = await import("@/src/Models/Announcement");
        const { default: Bookings } = await import("@/src/Models/Booking");

        let { refreshToken } = context.req.cookies

        if (!refreshToken) {
            return {
                redirect: { destination: '/' }
            }
        }

        let tokenPayload = verifyRefreshToken(refreshToken)

        if (!tokenPayload) {
            return {
                redirect: { destination: '/' }
            }
        }

        await dbConnect();

        let user = await Users.findOne({ _id: tokenPayload.userId }).populate({
            path: 'comments',
            populate: {
                path: 'propertyId',
            },
        }).populate({
            path: 'bookings',
            populate: {
                path: 'property'
            },
        }).populate({
            path: 'announcements'
        })


        if (['USER', 'OWNER'].includes(user.role)) {
            return {
                redirect: { destination: '/p-user' }
            }
        }

        let allAnnouncements = await Announcements.find({ $or: [{ target: 'ALL' }, { user: user._id }] })

        let allBookings = await Bookings.find({}).populate('user', 'firstname lastname username').populate('owner', 'firstname lastname username').populate('property', "title slug")
        
        // console.log(user , allAnnouncements , allBookings)

        return {
            props: {
                user: JSON.parse(JSON.stringify(user)),
                announcements: JSON.parse(JSON.stringify(allAnnouncements)),
                bookings: JSON.parse(JSON.stringify(allBookings)),
            }
        }
    } catch (err) {
        return {
            props: {

            }
        }
    }
}

function AllBookings({ user, bookings, announcements }) {
    const [filteredBookings, setFilteredBookings] = useState(bookings)
    const [search, setSearch] = useState('') // property title
    const [filterType, setFilterType] = useState('title') // 'propertyTitle' , 'userUsername' or 'ownerUsername'

    const getMonth = date => {
        if (!date) return ''
        let registerDate = new Date(date)

        let day = registerDate.getDate();
        let month = registerDate.getMonth() + 1;
        let year = registerDate.getFullYear();

        return `${month < 10 ? `0${month}` : month}/${day < 10 ? `0${day}` : day}/${year}`
    }

    useEffect(() => {
        if (search.trim()) {
            if (filterType == 'title') {
                setFilteredBookings(bookings.filter(booking => booking.property.title.toLowerCase().includes(search.toLowerCase())))
            } else if(filterType == 'userUsername') {
                setFilteredBookings(bookings.filter(booking => booking.user.username.toLowerCase().includes(search.toLowerCase())))
            } else {
                setFilteredBookings(bookings.filter(booking => booking.owner.username.toLowerCase().includes(search.toLowerCase())))
            }
        } else {
            setFilteredBookings(bookings)
        }
    }, [search, filterType])

    console.log(bookings)

    return (
        <div className="flex gap-5 min-h-screen pb-20 md:pb-10 xl:pb-0">
            <AdminPanelSideBar user={user} announcements={announcements} />
            <Head>
                <title>Ever Green | Bookings</title>
            </Head>
            <div className="w-full lg:w-3/4 min-h-screen h-full ml-auto p-4 flex flex-col gap-7 bg-white">

                <div className="w-full flex flex-row items-center justify-between">
                    <Link href="/" className="flex items-center p-1 xs:p-2 rounded-xl border border-gray-200 bg-white text-gray-600 cursor-pointer transition-all">
                        <MdKeyboardArrowLeft className="stroke-white text-xl xs:text-2xl" />
                        <span className="text-xs xs:text-sm">Return to Home Page</span>
                    </Link>
                    <span className="text-black font-bold text-xs xs:text-sm sm:text-base">Bookings</span>
                </div>

                <div className="flex flex-col items-center justify-center gap-2">

                    <div className="flex flex-col-reverse md:flex-row items-center md:justify-between gap-9 md:gap-2 w-full border border-gray-300 p-4 pt-10 rounded-3xl bg-gray-200">
                        <div className="w-full relative select-none">
                            <input
                                type="text"
                                className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-100 disabled:bg-black outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors text-sm md:text-base"
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder={`${filterType == 'title' ? 'property title' : `${filterType == 'userUsername' ? 'User' : 'Owner'} username`}`}
                            />
                            <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0  px-2 bg-gray-200 text-gray-500">Search</span>
                        </div>
                        <div className="relative w-full md:w-1/3">
                            <select
                                id="filterSelect"
                                className="p-4 w-full rounded-full text-gray-600 border border-gray-300 bg-gray-100"
                                value={filterType}
                                onChange={e => setFilterType(e.target.value)}
                            >
                                <option value="title">Property Title</option>
                                <option value="userUsername">User username</option>
                                <option value="ownerUsername">Owner username</option>
                            </select>
                            <label
                                htmlFor='filterSelect'
                                className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0  px-2 bg-gray-200 text-gray-700"
                            >Filter Type</label>
                        </div>
                    </div>
                    <div className="w-full min-h-[65vh] max-h-[65vh] py-3 px-2 rounded-3xl border border-gray-300 bg-gray-200 overflow-auto mb-20">

                        <table className="w-full">
                            <thead className="min-w-full">
                                <tr className="py-1 px-2">
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">index</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">property title</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">user username</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">owner username</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">guests</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">phone</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">description</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">status</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">date</th>
                                    <th className="py-1 pb-3 px-2 text-sm text-gray-600">Action</th>
                                </tr>
                            </thead>
                            <tbody className="text-center pt-4">
                                {filteredBookings?.length > 0 && filteredBookings.map((booking, index) => (
                                    <tr key={booking?._id} className="py-1 px-2 text-center text-gray-700 hover:text-black hover:bg-white/5 transition-colors select-none" >
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{index + 1}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">
                                            <Link href={`/p-admin/properties/${booking.property.slug}`} className="underline">
                                                {booking?.property.title}
                                            </Link>
                                            </td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">
                                            <Link href={`/p-admin/users/${booking.user.username}`} className="underline">
                                                {booking.user.username}
                                            </Link>
                                        </td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">
                                            <Link href={`/p-admin/owners/${booking.owner.username}`} className="underline">
                                                {booking?.owner.username}
                                            </Link>
                                        </td>
                                        <td className="py-1 pb-3 px-2 text-sm">{booking.guests}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{booking.phone}</td>
                                        <td className="py-1 pb-3 px-2 text-sm min-w-52 max-w-52">{booking.description || 'there is no description'}</td>
                                        <td className={`text-nowrap py-1 pb-3 px-2 text-sm ${booking?.status == 'CONFIRMED' ? 'text-green-500' : booking.status == 'CANCELED' ? 'text-red-500' : 'text-amber-500'}`}>{booking.status}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{getMonth(booking.startDate)} - {getMonth(booking.endDate)}</td>
                                        <td className="py-1 pb-3 px-2 text-sm flex flex-col items-center justify-center gap-4">
                                            <a
                                                href={`/p-admin/bookings/${booking?._id}`}
                                                className="inline-flex items-center justify-center gap-1 p-1 lg:px-2 rounded-md cursor-pointer bg-sky-500/10 hover:bg-sky-500 transition-colors group"
                                            >
                                                <FaEye className="text-sky-500 group-hover:text-white transition-all" />
                                                <span className="text-sky-500 group-hover:text-white transition-colors ">details</span>
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {filteredBookings?.length == 0 && (
                            <>
                                {bookings.length > 0 ? (
                                    <div className="text-center text-black my-auto mt-36">there is no booking with "{search}" {filterType == 'title' ? filterType : `${filterType} name`}</div>
                                ) : (
                                    <div className="text-center text-black my-auto mt-36">users haven't booked any property yet</div>
                                )}
                            </>
                        )}
                    </div>
                </div >
            </div >
        </div >
    )
}

AllBookings.noLayout = true

export default AllBookings