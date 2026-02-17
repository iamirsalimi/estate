import React, { useState, useEffect } from 'react'
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';

import { verifyRefreshToken } from '@/src/utils/auth';

import AdminPanelSideBar from '@/components/modules/AdminPanelSideBar/AdminPanelSideBar';
import Message from '@/components/modules/Message/Message'

import { MdKeyboardArrowLeft } from "react-icons/md";
import { FaEye } from "react-icons/fa";

let toastId = null;

export async function getServerSideProps(context) {
    try {
        const { default: dbConnect } = await import("@/src/lib/dbConnect");
        const { default: Users } = await import("@/src/Models/User");
        const { default: Announcements } = await import("@/src/Models/Announcement");
        const { default: Bookings } = await import("@/src/Models/Booking");
        const { default: Messages } = await import("@/src/Models/Message");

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

        let { bookingId } = context.query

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
        let booking = await Bookings.findOne({ _id: bookingId }).populate('user', 'firstname lastname _id username').populate('owner', 'firstname lastname _id username').populate('property', "-_id title coverImage slug maxGuests");
        let messages = await Messages.find({ bookingId }).populate('sender').populate('receiver').lean()

        if (!booking) {
            return {
                redirect: { destination: '/p-user/bookings' }
            }
        }

        // console.log(user, allAnnouncements, booking, messages)

        return {
            props: {
                user: JSON.parse(JSON.stringify(user)),
                announcements: JSON.parse(JSON.stringify(allAnnouncements)),
                booking: JSON.parse(JSON.stringify(booking)),
                messages: JSON.parse(JSON.stringify(messages)),
            }
        }
    } catch (err) {
        return {
            props: {

            }
        }
    }
}

function Booking({ user, booking, announcements, messages }) {
    const getMonth = date => {
        if (!date) return ''
        let registerDate = new Date(date)
        let day = registerDate.getDate();
        let month = registerDate.getMonth() + 1;
        let year = registerDate.getFullYear();

        return `${month < 10 ? `0${month}` : month}/${day < 10 ? `0${day}` : day}/${year}`
    }

    return (
        <div className="flex gap-5 min-h-screen pb-20 md:pb-10 xl:pb-0">
            <AdminPanelSideBar user={user} announcements={announcements} />
            <Head>
                <title>Ever Green | Booking</title>
            </Head>
            <div className="w-full lg:w-3/4 min-h-screen h-full ml-auto p-4 flex flex-col gap-7 bg-white">

                <div className="w-full flex flex-row items-center justify-between">
                    <Link href="/" className="flex items-center p-1 xs:p-2 rounded-xl border border-gray-200 bg-white text-gray-600 cursor-pointer transition-all">
                        <MdKeyboardArrowLeft className="stroke-white text-xl xs:text-2xl" />
                        <span className="text-xs xs:text-sm">Return to Home Page</span>
                    </Link>
                    <span className="text-black font-bold text-xs xs:text-sm sm:text-base">Booking</span>
                </div>

                <div className="flex flex-col items-center justify-center gap-2 bg-gray-200 rounded-4xl p-3">
                    {/* details box */}
                    <div className="w-full flex flex-col items-center justify-center gap-2">
                        <div className="w-full h-[calc(100vh-10rem)] md:h-[calc(100vh-5rem)] md:max-h-[150vh] lg:h-full rounded-3xl overflow-hidden">
                            <Image
                                src={booking?.property?.coverImage}
                                className="object-cover object-center w-full h-full"
                                alt="product image"
                                width={1000}
                                height={500}
                                quality={100}
                                priority={true}
                            />
                        </div>

                        <ul className="w-full flex flex-col items-center divide-y divide-gray-300 p-2">
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">property</span>
                                <Link href={`/property/${booking?.property?.slug}`} className="underline">
                                    <span className="text-black">
                                        {booking?.property?.title}
                                    </span>
                                </Link>
                            </li>
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">User : </span>
                                <Link href={`/p-admin/users/${booking.user.username}`} className="underline">
                                    <span className="text-black">{booking?.user?.username}</span>
                                </Link>
                            </li>
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">Owner : </span>
                                <Link href={`/p-admin/owners/${booking.owner.username}`} className="underline">
                                    <span className="text-black">{booking.owner.username}</span>
                                </Link>
                            </li>
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">Property Guests : </span>
                                <span className="text-black">{booking?.property.maxGuests}</span>
                            </li>
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">Guests : </span>
                                <span className="text-black">{booking?.guests}</span>
                            </li>
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">Phone : </span>
                                <span className="text-black">{booking?.phone}</span>
                            </li>
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">Status : </span>
                                <span className="text-black flex items-center justify-end gap-1">
                                    <span className={`${booking?.status == 'CONFIRMED' ? 'text-green-500' : 'text-red-500'}`}>{booking?.status}</span>
                                </span>
                            </li>
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">Nights : </span>
                                <span className="text-black">{booking?.nights}</span>
                            </li>
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">StartDate : </span>
                                <span className="text-black">{getMonth(booking?.startDate)}</span>
                            </li>
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">EndDate : </span>
                                <span className="text-black">{getMonth(booking?.endDate)}</span>
                            </li>
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">Price Per Night : </span>
                                <span className="text-black">${booking?.pricePerNight.toFixed(2)}</span>
                            </li>
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">Total Price : </span>
                                <span className="text-black">${booking?.totalPrice.toFixed(2)}</span>
                            </li>
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">Description : </span>
                                <span className="text-black">{booking?.description || 'there is no description'}</span>
                            </li>
                        </ul>
                    </div>

                    {/* messages */}
                    <div className="w-full p-2 bg-white rounded-3xl flex flex-col items-center justify-center gap-3">
                        <ul className="py-2 w-full h-screen overflow-y-auto flex flex-col items-center gap-3">
                            {messages.length > 0 ? messages.map(message => (
                                <Message key={message._id} {...message} senderMessageFlag={message.sender._id == booking.owner._id} spectateFlag={true} />
                            )) : (
                                <div className="my-auto text-gray-700 font-bold">There is no message for this booking yet</div>
                            )}
                        </ul>
                    </div>
                </div >
            </div >

            <Toaster
                position="top-left"
                reverseOrder={false}
            />
        </div >
    )
}

Booking.noLayout = true

export default Booking