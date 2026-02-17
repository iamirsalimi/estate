import React, { useEffect, useState } from 'react'
import Link from 'next/link';
import Head from 'next/head';

import AdminPanelSideBar from '@/components/modules/AdminPanelSideBar/AdminPanelSideBar';
import DashboardInfoBox from '@/components/modules/DashboardInfoBox/DashboardInfoBox';

import { MdKeyboardArrowLeft } from "react-icons/md";
import { AiOutlineComment } from "react-icons/ai";
import { BsCalendarDate } from "react-icons/bs";
import { FaUsers } from "react-icons/fa";
import { LuTickets } from "react-icons/lu";

import { verifyRefreshToken } from '@/src/utils/auth';

export async function getServerSideProps(context) {
    try {
        const { default: dbConnect } = await import("@/src/lib/dbConnect");
        const { default: Users } = await import("@/src/Models/User");
        const { default: Announcements } = await import("@/src/Models/Announcement");
        const { default: Bookings } = await import("@/src/Models/Booking");
        const { default: Tickets } = await import("@/src/Models/Ticket");
        const { default: Comments } = await import("@/src/Models/Comment");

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

        let user = await Users.findOne({ _id: tokenPayload.userId })
        // console.log(user, user.role)

        let users = await Users.find({})
        let comments = await Comments.find({}).populate('propertyId').lean();
        let bookings = await Bookings.find({}).populate('user').populate('property').lean();
        let tickets = await Tickets.find({}).populate('user').lean();
        let announcements = await Announcements.find({ $or: [{ target: 'ALL' }, { user: user._id }] }).sort({ createdAt: -1 })

        if (['USER', 'OWNER'].includes(user.role)) {
            return {
                redirect: { destination: '/p-user' }
            }
        }

        return {
            props: {
                user: JSON.parse(JSON.stringify(user)),
                users: JSON.parse(JSON.stringify(users)),
                comments: JSON.parse(JSON.stringify(comments)),
                bookings: JSON.parse(JSON.stringify(bookings)),
                announcements: JSON.parse(JSON.stringify(announcements)),
                tickets: JSON.parse(JSON.stringify(tickets)),
            }
        }
    } catch (err) {
        return {
            props: {

            }
        }
    }
}

function Dashboard({ user, users, comments, bookings, announcements, tickets }) {

    const getMonth = date => {
        if (!date) return ''
        let registerDate = new Date(date)

        let day = registerDate.getDate();
        let month = registerDate.getMonth() + 1;
        let year = registerDate.getFullYear();
        return `${day < 10 ? `0${day}` : day}/${month < 10 ? `0${month}` : month}/${year}`
    }

    return (
        <div className="flex gap-5 max-h-fit lg:max-h-screen overflow-hidden pb-20 md:pb-10 lg:pb-0">
            <AdminPanelSideBar user={user} announcements={announcements} />

            <Head>
                <title>Ever Green | Dashboard</title>
            </Head>
            <div className="w-full lg:w-3/4 min-h-screen h-full ml-auto p-4 flex flex-col gap-7 bg-white">

                <div className="w-full flex flex-row items-center justify-between">
                    <Link href="/" className="flex items-center p-2 rounded-xl border border-gray-300 bg-white text-gray-600 cursor-pointer transition-all">
                        <MdKeyboardArrowLeft className="stroke-white text-2xl" />
                        <span className="text-sm">Return to Home Page</span>
                    </Link>
                    <span className="text-white font-bold">Dashboard</span>
                </div>

                <div className="flex flex-col gap-10 min-h-[80vh] lg:max-h-[80vh] place-content-start lg:pr-5 p-5 rounded-3xl bg-gray-200 overflow-y-auto">
                    <div className="w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                        <DashboardInfoBox title="All Comments" value={comments?.length || 0} color="from-purple-400 to-purple-500 "  >
                            <AiOutlineComment className="text-white text-xl lg:text-2xl xl:text-3xl" />
                        </DashboardInfoBox>

                        <DashboardInfoBox title="All Users" value={users?.length || 0} color="from-green-400 to-green-500 "  >
                            <FaUsers className="text-white text-xl lg:text-2xl xl:text-3xl" />
                        </DashboardInfoBox>

                        <DashboardInfoBox title="All Tickets" value={tickets?.length || 0} color="from-orange-400 to-orange-500 "  >
                            <LuTickets className="text-white text-xl lg:text-2xl xl:text-3xl" />
                        </DashboardInfoBox>

                        <DashboardInfoBox title="All Bookings" value={bookings?.length || 0} color="from-red-400 to-red-500 "  >
                            <BsCalendarDate className="text-white text-xl lg:text-2xl xl:text-3xl" />
                        </DashboardInfoBox>
                    </div>

                    <div className="w-full min-h-full grid grid-cols-1 lg:grid-cols-3 grid-rows-3 lg:grid-rows-2 gap-5">
                        <div className="lg:col-start-1 lg:col-end-3 lg:row-start-1 lg:row-end-3 flex flex-col gap-5 border border-gray-300 bg-gray-100 p-4 rounded-2xl">
                            <h2 className="text-black text-xl font-bold text-center md:text-left">Bookings</h2>
                            <table className="">
                                <thead className="border-b border-gray-300">
                                    <tr className="pb-12">
                                        <th className="text-gray-600 font-bold">FullName</th>
                                        <th className="text-gray-600 font-bold">Guests</th>
                                        <th className="text-gray-600 font-bold">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="">
                                    {bookings?.map(booking => (
                                        <tr className="pt-5">
                                            <td className="text-gray-700 font-bold text-center">{booking.user.firstname} {booking.user.lastname}</td>
                                            <td className="text-gray-700 font-bold text-center">{booking.guests}</td>
                                            <td className="text-gray-700 font-bold text-center">{getMonth(booking.startDate)} - {getMonth(booking.endDate)}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {bookings?.length == 0 && (
                                <div className="text-gray-600 text-center my-auto">there is no booking</div>
                            )}
                        </div>
                        <div className="border border-gray-300 bg-gray-100 rounded-2xl p-4 flex flex-col gap-2">
                            <h2 className="text-black font-bold">Your Account Details</h2>
                            <div className="flex flex-col gap-1 divide-y divide-gray-300">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm py-1">
                                    <h3 className="font-bold text-gray-500">FullName : </h3>
                                    <p className="font-bold text-gray-600">{user?.firstname} {user?.lastname}</p>
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm py-1">
                                    <h3 className="font-bold text-gray-500">userName : </h3>
                                    <p className="font-bold text-gray-600">{user?.username}</p>
                                </div>

                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-sm py-1">
                                    <h3 className="font-bold text-gray-500">email : </h3>
                                    <p className="font-bold text-gray-600">{user?.email}</p>
                                </div>
                            </div>
                        </div>
                        <div className="border border-gray-300 bg-gray-100 rounded-2xl p-4 flex flex-col gap-2">
                            <h2 className="text-black font-bold">Tickets</h2>
                            <div className="flex flex-col gap-1 divide-y divide-gray-300">
                                {tickets?.length > 0 ? tickets.slice(-3).map(ticket => (
                                    <div className="flex items-center justify-between text-sm line-clamp-1">
                                        <p className="font-bold text-gray-600 text-xs">{ticket.user.username}</p>
                                        <h3 className="font-bold text-gray-600 text-xs max-w-28">{ticket?.subject}</h3>
                                        <p className="font-bold text-gray-600 text-xs">{ticket.status = "IN_PROGRESS" ? 'in progress' : ticket.status.toLowerCase()}</p>
                                    </div>
                                )) : (
                                    <div className="text-gray-600 text-center my-auto">there is no ticket so far</div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

Dashboard.noLayout = true

export default Dashboard