import React, { useState, useEffect } from 'react'
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';

import { verifyRefreshToken } from '@/src/utils/auth';
import { autoFetch } from '@/utils/autoFetch';

import PanelSideBar from '@/components/modules/PanelSideBar/PanelSideBar';
import CancelBookingModal from '@/components/modules/CancelBookingModal/CancelBookingModal';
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

        if (user.role == 'ADMIN') {
            return {
                redirect: { destination: '/p-admin' }
            }
        }
        
        let allAnnouncements = await Announcements.find({ $or: [{ target: 'ALL' }, { user: user._id }] })
        let booking;
        if(user.role == 'OWNER'){
            booking = await Bookings.findOne({ _id: bookingId }).populate('user', 'firstname lastname _id').populate('property', "-_id title coverImage slug")
        } else {
            booking = await Bookings.findOne({ _id: bookingId }).populate('owner', 'firstname lastname _id').populate('property', "-_id title coverImage slug")
        }

        let messages = await Messages.find({ bookingId })
        
        if (!booking) {
            return {
                redirect: { destination: '/p-user/bookings' }
            }
        }

        console.log(user, allAnnouncements, booking , messages)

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

function Booking({ user, booking, announcements , messages }) {
    const [messageText, setMessageText] = useState('')
    const [showModal, setShowModal] = useState(false)
    const [isCanceling, setIsCanceling] = useState(false)
    const [isSending, setIsSending] = useState(false)

    const getMonth = date => {
        if (!date) return ''
        let registerDate = new Date(date)
        let day = registerDate.getDate();
        let month = registerDate.getMonth() + 1;
        let year = registerDate.getFullYear();

        return `${month < 10 ? `0${month}` : month}/${day < 10 ? `0${day}` : day}/${year}`
    }

    const cancelBookingHandler = async () => {
        setIsCanceling(true)
        toastId = toast.loading('canceling booking')

        try {
            let res = await autoFetch(`/api/bookings/${booking._id}`, {
                method: "PUT",
                headers: {
                    'Content-type': 'application/json'
                },
                body: JSON.stringify({ status: 'CANCELED' })
            })

            if(res.status == 201){
                toast.dismiss(toastId)
                toast.success('booking Canceled Successfully')
                location.reload()
            }
        } catch (err) {
            toast.dismiss(toastId)
            toast.error('Unknown Err')
            console.log(err)
        } finally {
            setIsCanceling(false)
            setShowModal(false)
        }
    }

    const sendMessage = async () => {
        if(!messageText.trim()){
            toast.error('please fill the input before sending anything')
            return false;
        }

        setIsSending(true)
        toastId = toast.loading('Sending Your Message')

        let newMessageObject = {
            sender : user._id,
            receiver : user.role == 'OWNER' ? booking.user._id : booking.owner._id,
            type : "USER_OWNER",
            ticketId : null,
            bookingId : booking._id,
            ownershipId : null,
            content : messageText.trim(),
        }

        try {
            let res = await autoFetch(`/api/messages`, {
                method: "POST",
                body: JSON.stringify(newMessageObject)
            })

            if(res.status == 201){
                toast.dismiss(toastId)
                toast.success('your message sent successfully')
                setMessageText('')
                location.reload()
            }
        } catch (err) {
            toast.dismiss(toastId)
            toast.error('Unknown Err')
            console.log(err)
        } finally {
            toast.dismiss(toastId)
            setIsSending(false)
        }
    }

    // console.log(booking)

    return (
        <div className="flex gap-5 min-h-screen pb-20 md:pb-10 xl:pb-0">
            <PanelSideBar user={user} announcements={announcements} />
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

                        <span className="text-red-500 select-none text-xs lg:text-sm text-center p-3 border border-red-500 bg-red-900/5 rounded-3xl">Warning : before canceling your booking please make sure you won't change your mind later , because once you cancel a booking you won't be able to change it later. if you had done this and you're reading this know and you want to change your booking status , you can always use tickets and contact us via <Link href="/p-user/tickets/add" className="underline">Tickets</Link> page or through our number , email or form via <Link href="/#Contact" className="underline">Contact</Link>.</span>

                        <ul className="w-full flex flex-col items-center divide-y divide-gray-300 p-2">
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">property</span>
                                <Link href={`/property/${booking?.property?.slug}`} className="text-black">{booking?.property?.title}</Link>
                            </li>
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">{user.role == 'OWNER' ? 'Owner' : 'User'} : </span>
                                <span className="text-black">{user.role == 'OWNER' ? booking.user.firstname : booking?.owner?.firstname} {user.role == 'OWNER' ? booking.user.lastname : booking?.owner?.lastname}</span>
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
                                    {booking?.status == 'CONFIRMED' && (
                                        <button
                                            onClick={(e => setShowModal(true))}
                                            className="bg-red-500 hover:bg-red-600 transition-colors py-1 px-2 text-white rounded-2xl cursor-pointer"
                                        >Cancel</button>
                                    )}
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
                                <Message key={message._id} {...message} senderMessageFlag={message.sender == user._id} />
                            )) : (
                                <div className="my-auto text-gray-700 font-bold">There is no message for this booking yet</div>
                            )}
                        </ul>
                        <div className="w-full flex flex-col items-center justify-center gap-1">
                            <div className="w-full relative select-none">
                                <textarea
                                    className="w-full rounded-2xl p-3 h-40 resize-none border border-gray-400 bg-white disabled:bg-black outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors text-sm md:text-base"
                                    value={messageText}
                                    onChange={e => setMessageText(e.target.value)}
                                    placeholder="Your message to owner"
                                ></textarea>
                                <span className="absolute peer-focus:text-sky-500 transition-all -top-3 left-2 px-2 bg-white text-gray-500">Message</span>
                            </div>
                            <button
                                onClick={sendMessage}
                                className="py-2 w-full text-lg text-white bg-sky-500 disabled:bg-sky-300 disabled:hover:bg-sky-300 hover:bg-sky-600 rounded-2xl cursor-pointer transition-colors"
                                disabled={isSending}
                            >{isSending ? 'Sending...' : 'Send'}</button>
                        </div>
                    </div>
                </div >
            </div >

            <Toaster
                position="top-left"
                reverseOrder={false}
            />

            <CancelBookingModal showModal={showModal} setShowModal={setShowModal} title={booking.property.title} cancelBookingHandler={cancelBookingHandler} isCanceling={isCanceling} date={`${booking.startDate} - ${booking.endDate}`} />
        </div >
    )
}

Booking.noLayout = true

export default Booking