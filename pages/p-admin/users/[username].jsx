import React, { useState, useEffect } from 'react'
import Head from 'next/head';
import Link from 'next/link';

import { verifyRefreshToken } from '@/src/utils/auth';

import AdminPanelSideBar from '@/components/modules/AdminPanelSideBar/AdminPanelSideBar';

import { MdKeyboardArrowLeft } from "react-icons/md";
import { FaUser } from "react-icons/fa";
import { FaEye } from "react-icons/fa";

export async function getServerSideProps(context) {
    try {
        const { default: dbConnect } = await import("@/src/lib/dbConnect");
        const { default: Users } = await import("@/src/Models/User");
        const { default: Announcements } = await import("@/src/Models/Announcement");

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

        await dbConnect()

        let user = await Users.findOne({ _id: tokenPayload.userId })

        if (['USER', 'OWNER'].includes(user.role)) {
            return {
                redirect: { destination: '/p-user' }
            }
        }

        let { username } = context.query

        console.log(username)

        let mainUser = await Users.findOne({ username }).populate({
            path: "comments",
            populate: {
                path: 'propertyId'
            }
        }).populate({
            path: "bookings",
            populate: {
                path: 'property owner'
            }
        }).populate({
            path: "tickets",
        })

        let announcements = await Announcements.find({ $or: [{ target: 'ALL' }, { user: user._id }] }).sort({ createdAt: -1 })

        if (!mainUser) {
            console.log('mainUser ', mainUser)
            return {
                redirect: { destination: '/p-admin/users' }
            }
        }

        return {
            props: {
                user: JSON.parse(JSON.stringify(user)),
                mainUser: JSON.parse(JSON.stringify(mainUser)),
                announcements: JSON.parse(JSON.stringify(announcements))
            }
        }
    } catch (err) {
        return {
            props: {

            }
        }
    }
}

function UserDetails({ user, mainUser, announcements }) {
    const getMonth = (date, withoutTimeFlag) => {
        if (!date) return ''
        let registerDate = new Date(date)

        let day = registerDate.getDate();
        let month = registerDate.getMonth() + 1;
        let year = registerDate.getFullYear();

        let hours = registerDate.getHours() < 10 ? `0${registerDate.getHours()}` : registerDate.getHours();
        let minute = registerDate.getMinutes() < 10 ? `0${registerDate.getMinutes()}` : registerDate.getMinutes();

        return `${day < 10 ? `0${day}` : day}/${month < 10 ? `0${month}` : month}/${year}${!withoutTimeFlag ? ` ${hours}:${minute}` : ''}`
    }

    return (
        <div className="flex gap-5 min-h-screen pb-20 md:pb-10 lg:pb-0">
            <AdminPanelSideBar user={user} announcements={announcements} />
            <Head>
                <title>Ever Green | {String(mainUser?.username)}</title>
            </Head>
            <div className="w-full lg:w-3/4 min-h-screen h-full ml-auto p-4 flex flex-col gap-7 bg-white">
                <div className="w-full flex flex-row items-center justify-between">
                    <Link href="/" className="flex items-center p-1 xs:p-2 rounded-xl border border-gray-300 bg-white text-gray-600 cursor-pointer transition-all">
                        <MdKeyboardArrowLeft className="stroke-white text-xl xs:text-2xl" />
                        <span className="text-xs xs:text-sm">Return to Home Page</span>
                    </Link>
                    <span className="text-black font-bold text-xs xs:text-sm sm:text-base">User Details</span>
                </div>

                <div className="w-full min-h-[80vh] max-h-[80vh] p-5 rounded-3xl border border-gray-300 bg-gray-200 overflow-auto">
                    <div className="w-full grid grid-cols-1 gap-5">
                        <div className="min-w-max !w-full min-h-[60vh] max-h-[60vh] grid grid-cols-1 lg:grid-cols-3 gap-5">
                            {/* user account details */}
                            <div className="w-full flex flex-col items-center gap-5 py-5 px-2 rounded-3xl border border-gray-400 bg-gray-300">
                                <div className="flex flex-col items-center gap-5">
                                    <div className="relative w-20 h-20 rounded-full bg-gray-500 overflow-hidden ring-4 ring-gray-700/25">
                                        <FaUser className="text-black absolute -bottom-10 left-1/2 -translate-1/2 w-16 h-16" />
                                    </div>
                                    <h2 className="text-black font-bold select-none">{mainUser?.firstname || ''} {mainUser?.lastname || ''}</h2>
                                </div>
                                <div className="flex flex-col gap-2 select-none">
                                    <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-1 text-sm py-1">
                                        <h3 className="font-bold text-gray-600">FullName : </h3>
                                        <p className="font-bold text-black">{mainUser?.firstname} {mainUser?.lastname}</p>
                                    </div>

                                    <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-1 text-sm py-1">
                                        <h3 className="font-bold text-gray-600">userName : </h3>
                                        <p className="font-bold text-black">{mainUser?.username}</p>
                                    </div>

                                    <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-1 text-sm py-1">
                                        <h3 className="font-bold text-gray-600">email : </h3>
                                        <p className="font-bold text-black">{mainUser?.email}</p>
                                    </div>
                                </div>
                            </div>
                            {/* user comments */}
                            <div className="lg:col-start-2 lg:col-end-4 flex flex-col items-start gap-5 py-5 px-4 rounded-3xl border border-gray-400 bg-gray-300 overflow-y-auto">
                                <h2 className="text-black font-bold select-none">User Comments</h2>
                                <table className="w-full">
                                    <thead className="min-w-full">
                                        <tr className="py-1 px-2">
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">index</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">rating</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600 max-w-36">commentText</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">status</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">createdAt</th>
                                            <th className="py-1 pb-3 px-2 text-sm text-gray-600">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-center pt-4">
                                        {mainUser?.comments.length > 0 && mainUser?.comments.map((comment, index) => (
                                            <tr key={user?.id} className="py-1 px-2 text-center text-gray-600  hover:text-black hover:bg-white/5 transition-colors select-none" >
                                                <td className="text-nowrap py-1 pb-3 px-2 text-sm">{index + 1}</td>
                                                <td className="text-nowrap py-1 pb-3 px-2 text-sm">{comment?.rating}</td>
                                                <td className="py-1 pb-3 px-2 text-sm max-w-36">{comment?.commentText}</td>
                                                <td className={`text-nowrap py-1 pb-3 px-2 text-sm ${comment.status == 'APPROVED' ? 'text-green-500' : comment.status == 'PENDING' ? 'text-gray-600' : 'text-red-500'}`}>{comment?.status.toLowerCase()}</td>
                                                <td className="text-nowrap py-1 pb-3 px-2 text-sm">{getMonth(comment?.createdAt)}</td>
                                                <td className="py-1 pb-3 px-2 text-sm flex flex-col items-center justify-center gap-4">
                                                    <a
                                                        href={`/p-admin/comments/${comment?._id}`}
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
                                {mainUser?.comments.length == 0 && (
                                    <div className="text-center text-black my-auto">user haven't left a comment yet</div>
                                )}
                            </div>
                        </div>
                        {/* user tickets */}
                        <div className="min-h-[65vh] max-h-[65vh] flex flex-col items-start gap-5 py-5 px-4 rounded-3xl border border-gray-400 bg-gray-300 overflow-y-auto">
                            <h2 className="text-black font-bold select-none">User Tickets</h2>
                            <div className="w-full h-full flex flex-col items-center justify-between gap-2 select-none overflow-auto">
                                <table className="w-full">
                                    <thead className="min-w-full">
                                        <tr className="py-1 px-2">
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">index</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">subject</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">category</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">status</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">last message at</th>
                                            <th className="py-1 pb-3 px-2 text-sm text-gray-600">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-center pt-4">
                                        {mainUser?.tickets.map((ticket, index) => (
                                            <tr key={ticket?._id} className="py-1 px-2 text-center text-gray-700 hover:text-black hover:bg-white/5 transition-colors select-none" >
                                                <td className="text-nowrap py-1 pb-3 px-2 text-sm">{index + 1}</td>
                                                <td className="text-nowrap py-1 pb-3 px-2 text-sm">{ticket?.subject}</td>
                                                <td className="text-nowrap py-1 pb-3 px-2 text-sm">{ticket?.category.toLowerCase()}</td>
                                                <td className={`text-nowrap py-1 pb-3 px-2 text-sm ${ticket?.status == 'OPEN' ? 'text-gray-500' : ticket.status == 'IN_PROGRESS' ? 'text-green-500' : 'text-gray-500'}`}>{ticket.status == 'IN_PROGRESS' ? 'in progress' : ticket.status.toLowerCase()}</td>
                                                <td className="text-nowrap py-1 pb-3 px-2 text-sm">{getMonth(ticket.lastMessageAt)}</td>
                                                <td className="py-1 pb-3 px-2 text-sm flex flex-col items-center justify-center gap-4">
                                                    <a
                                                        href={`/p-admin/tickets/${ticket?._id}`}
                                                        className="inline-flex items-center justify-center gap-1 p-1 lg:px-2 rounded-md cursor-pointer bg-sky-500/10 hover:bg-sky-500 transition-colors group"
                                                    >
                                                        <FaEye className="text-sky-500 group-hover:text-white transition-all" />
                                                        <span className="text-sky-500 group-hover:text-white transition-colors">details</span>
                                                    </a>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {mainUser?.tickets.length == 0 && (
                                    <div className="text-center text-black my-auto">user hasn't added any ticket yet</div>
                                )}
                            </div>
                        </div>
                        {/* user bookings */}
                        <div className="min-h-[65vh] max-h-[65vh] flex flex-col items-start gap-5 py-5 px-4 rounded-3xl border border-gray-400 bg-gray-300 overflow-y-auto">
                            <h2 className="text-black font-bold select-none">User bookings</h2>
                            <div className="w-full h-full flex flex-col items-center justify-between gap-2 select-none overflow-auto">
                                <table className="w-full">
                                    <thead className="min-w-full">
                                        <tr className="py-1 px-2">
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">index</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">property title</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">owner</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">guests</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">phone</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">description</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">status</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">date</th>
                                            <th className="py-1 pb-3 px-2 text-sm text-gray-600">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-center pt-4">
                                        {mainUser?.bookings.map((booking, index) => (
                                            <tr key={booking?._id} className="py-1 px-2 text-center text-gray-700 hover:text-black hover:bg-white/5 transition-colors select-none" >
                                                <td className="text-nowrap py-1 pb-3 px-2 text-sm">{index + 1}</td>
                                                <td className="text-nowrap py-1 pb-3 px-2 text-sm">{booking?.property.title}</td>
                                                <td className="text-nowrap py-1 pb-3 px-2 text-sm">{booking?.owner.firstname} {booking?.owner.lastname}</td>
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
                                {mainUser?.bookings.length == 0 && (
                                    <div className="text-center text-black my-auto">user haven't booked anything yet</div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

UserDetails.noLayout = true

export default UserDetails