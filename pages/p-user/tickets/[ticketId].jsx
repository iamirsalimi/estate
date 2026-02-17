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
        const { default: Tickets } = await import("@/src/Models/Ticket");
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

        let { ticketId } = context.query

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
        let ticket = await Tickets.findOne({ _id: ticketId })
        let messages = await Messages.find({ ticketId })
        
        if (!ticket) {
            return {
                redirect: { destination: '/p-user/tickets'}
            }
        }

        console.log(user, allAnnouncements, ticket , messages)

        return {
            props: {
                user: JSON.parse(JSON.stringify(user)),
                announcements: JSON.parse(JSON.stringify(allAnnouncements)),
                ticket: JSON.parse(JSON.stringify(ticket)),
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

function Ticket({ user, ticket, announcements , messages }) {
    const [messageText, setMessageText] = useState('')
    const [isSending, setIsSending] = useState(false)

    const getMonth = date => {
        if (!date) return ''
        let registerDate = new Date(date)
        let day = registerDate.getDate();
        let month = registerDate.getMonth() + 1;
        let year = registerDate.getFullYear();

        return `${month < 10 ? `0${month}` : month}/${day < 10 ? `0${day}` : day}/${year}`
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
            receiver : -1,
            type : "TICKET",
            ticketId : ticket._id,
            bookingId : null,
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

    // console.log(ticket)

    return (
        <div className="flex gap-5 min-h-screen pb-20 md:pb-10 xl:pb-0">
            <PanelSideBar user={user} announcements={announcements} />
            <Head>
                <title>Ever Green | Ticket</title>
            </Head>
            <div className="w-full lg:w-3/4 min-h-screen h-full ml-auto p-4 flex flex-col gap-7 bg-white">

                <div className="w-full flex flex-row items-center justify-between">
                    <Link href="/" className="flex items-center p-1 xs:p-2 rounded-xl border border-gray-200 bg-white text-gray-600 cursor-pointer transition-all">
                        <MdKeyboardArrowLeft className="stroke-white text-xl xs:text-2xl" />
                        <span className="text-xs xs:text-sm">Return to Home Page</span>
                    </Link>
                    <span className="text-white font-bold text-xs xs:text-sm sm:text-base">Ticket</span>
                </div>

                <div className="flex flex-col items-center justify-center gap-2 bg-gray-200 rounded-4xl p-3">
                    {/* details box */}
                    <div className="w-full flex flex-col items-center justify-center gap-2">
                        <ul className="w-full flex flex-col items-center divide-y divide-gray-300 p-2">
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">Subject : </span>
                                <span className="text-black">{ticket.subject}</span>
                            </li>
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">Category : </span>
                                <span className="text-black">{ticket.category.toLowerCase()}</span>
                            </li>
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">Status : </span>
                                <span className={`${ticket?.status == 'OPEN' ? 'text-gray-500' : ticket.status == 'IN_PROGRESS' ? 'text-green-500' : 'text-gray-500'}`}>{ticket.status == 'IN_PROGRESS' ?  'in progress' : ticket.status.toLowerCase()}</span>
                            </li>
                        </ul>
                    </div>

                    {/* messages */}
                    <div className="w-full p-2 bg-white rounded-3xl flex flex-col items-center justify-center gap-3">
                        <ul className="py-2 w-full h-screen overflow-y-auto flex flex-col items-center gap-3">
                            {messages.length > 0 ? messages.map(message => (
                                <Message key={message._id} {...message} senderMessageFlag={message.sender == user._id} />
                            )) : (
                                <div className="my-auto text-gray-700 font-bold">There is no message for this ticket yet</div>
                            )}
                        </ul>
                        <div className="w-full flex flex-col items-center justify-center gap-1">
                            {ticket.status == 'CLOSED' ? (
                                <div className="w-full text-center text-white font-bold bg-red-500 rounded-2xl py-2">This Ticket is Closed By Admin</div>
                            ) : (
                                <>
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
                                </>
                            )}
                        </div>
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

Ticket.noLayout = true

export default Ticket