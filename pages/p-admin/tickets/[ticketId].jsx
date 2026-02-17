import React, { useState, useEffect } from 'react'
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';

import { verifyRefreshToken } from '@/src/utils/auth';
import { autoFetch } from '@/utils/autoFetch';

import AdminPanelSideBar from '@/components/modules/AdminPanelSideBar/AdminPanelSideBar';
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

        if (['USER', 'OWNER'].includes(user.role)) {
            return {
                redirect: { destination: '/p-user' }
            }
        }

        let announcements = await Announcements.find({ $or: [{ target: 'ALL' }, { user: user._id }] }).sort({ createdAt: -1 })
        let ticket = await Tickets.findOne({ _id: ticketId }).populate('user')
        let messages = await Messages.find({ ticketId })

        if (!ticket) {
            return {
                redirect: { destination: '/p-admin/tickets' }
            }
        }

        // console.log(user, announcements, ticket, messages)

        return {
            props: {
                user: JSON.parse(JSON.stringify(user)),
                announcements: JSON.parse(JSON.stringify(announcements)),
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

function Ticket({ user, ticket, announcements, messages }) {
    const [messageText, setMessageText] = useState('')
    const [isSending, setIsSending] = useState(false)
    const [status, setStatus] = useState(ticket?.status)
    const [priority, setPriority] = useState(ticket?.priority)
    const [category, setCategory] = useState(ticket?.category)
    const [isChangingTicket, setIsChangingTicket] = useState(false)

    const getMonth = (date, withoutTimeFlag = false) => {
        if (!date) return ''
        let registerDate = new Date(date)

        let day = registerDate.getDate();
        let month = registerDate.getMonth() + 1;
        let year = registerDate.getFullYear();

        let hours = registerDate.getHours() < 10 ? `0${registerDate.getHours()}` : registerDate.getHours();
        let minute = registerDate.getMinutes() < 10 ? `0${registerDate.getMinutes()}` : registerDate.getMinutes();

        return `${day < 10 ? `0${day}` : day}/${month < 10 ? `0${month}` : month}/${year}${!withoutTimeFlag ? ` ${hours}:${minute}` : ''}`
    }

    const updateTicketHandler = async () => {
        try {
            let newTicket = { status, category, priority }

            if (status == ticket.status && category == ticket.category && priority == ticket.priority) {
                toast.error("ticket's details are same as before")
                return false;
            }

            toastId = toast.loading('updating ticket')
            setIsChangingTicket(true)

            let res = await autoFetch(`/api/tickets/${ticket._id}`, {
                method: "PUT",
                body: JSON.stringify(newTicket)
            })

            if (res.status == 200) {
                toast.dismiss(toastId)
                toast.success("ticket details updated successfully")
                location.reload()
            }

        } catch (err) {
            toast.dismiss(toastId)
            toast.error(err.message)
            console.log(err)
        } finally {
            setIsChangingTicket(false)
        }
    }

    const sendMessage = async () => {
        if (!messageText.trim()) {
            toast.error('please fill the input before sending anything')
            return false;
        }

        setIsSending(true)
        toastId = toast.loading('Sending Your Message')

        let newMessageObject = {
            sender: user._id,
            receiver: ticket.user._id,
            type: "TICKET",
            ticketId: ticket._id,
            bookingId: null,
            ownershipId: null,
            content: messageText.trim(),
        }

        try {
            let res = await autoFetch(`/api/messages`, {
                method: "POST",
                body: JSON.stringify(newMessageObject)
            })

            if (res.status == 201) {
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
            <AdminPanelSideBar user={user} announcements={announcements} />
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
                                <span className="text-black">username : </span>
                                <Link href={`/p-admin/users/${ticket.user.username}`} className="text-black underline">{ticket.user.username}</Link>
                            </li>
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">Subject : </span>
                                <span className="text-black">{ticket.subject}</span>
                            </li>
                            <li className="w-full py-2 flex items-center justify-between">
                                <span className="text-black">last update at : </span>
                                <span className="text-black">{getMonth(ticket.lastMessageAt)}</span>
                            </li>
                            <li className="w-full py-2 flex flex-col md:flex-row gap-5 items-center justify-between">
                                <span className="text-black">Status : </span>
                                <div className="relative w-full md:w-1/2 lg:w-1/3">
                                    <select
                                        id="statusSelect"
                                        className="p-4 w-full rounded-full text-black border border-gray-300 bg-gray-100 text-sm"
                                        value={status}
                                        onChange={e => setStatus(e.target.value)}
                                    >
                                        <option value="OPEN">Open</option>
                                        <option value="IN_PROGRESS">In Progress</option>
                                        <option value="CLOSED">Closed</option>
                                    </select>
                                </div>
                            </li>
                            <li className="w-full py-2 flex flex-col md:flex-row gap-5 items-center justify-between">
                                <span className="text-black">Category : </span>
                                <div className="relative w-full md:w-1/2 lg:w-1/3">
                                    <select
                                        id="categorySelect"
                                        className="p-4 w-full rounded-full text-black border border-gray-300 bg-gray-100 text-sm"
                                        value={category}
                                        onChange={e => setCategory(e.target.value)}
                                    >
                                        <option value="FINANCIAL">Financial</option>
                                        <option value="ACCOUNT">Account</option>
                                        <option value="BOOKING">Booking</option>
                                        <option value="ADDITIONAL">Additional</option>
                                    </select>
                                </div>
                            </li>
                            <li className="w-full py-2 flex flex-col md:flex-row gap-5 items-center justify-between">
                                <span className="text-black">Priority : </span>
                                <div className="relative w-full md:w-1/2 lg:w-1/3">
                                    <select
                                        id="prioritySelect"
                                        className="p-4 w-full rounded-full text-black border border-gray-300 bg-gray-100 text-sm"
                                        value={priority}
                                        onChange={e => setPriority(e.target.value)}
                                    >
                                        <option value="LOW">Low</option>
                                        <option value="MEDIUM">Medium</option>
                                        <option value="HIGH">High</option>
                                    </select>
                                </div>
                            </li>
                        </ul>
                        <button
                            className="p-3.5 h-full w-full rounded-3xl cursor-pointer bg-amber-500 disabled:bg-amber-300 hover:bg-amber-600 transition-colors text-white font-bold self-start text-nowrap text-sm md:mt-0 block"
                            onClick={updateTicketHandler}
                            disabled={isChangingTicket}
                        >{isChangingTicket ? 'updating...' : 'update'}</button>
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