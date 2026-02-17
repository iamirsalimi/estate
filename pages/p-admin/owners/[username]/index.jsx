import React, { useState, useEffect } from 'react'
import Head from 'next/head';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';

import { verifyRefreshToken } from '@/src/utils/auth';
import { autoFetch } from '@/utils/autoFetch';

import AdminPanelSideBar from '@/components/modules/AdminPanelSideBar/AdminPanelSideBar';
import Message from '@/components/modules/Message/Message'

import { MdKeyboardArrowLeft } from "react-icons/md";
import { FaUser } from "react-icons/fa";
import { FaEye } from "react-icons/fa";
import { FiCheck } from "react-icons/fi";
import { RxCross1 } from "react-icons/rx";

let toastId = null;

export async function getServerSideProps(context) {
    try {
        const { default: dbConnect } = await import("@/src/lib/dbConnect");
        const { default: Users } = await import("@/src/Models/User");
        const { default: Announcements } = await import("@/src/Models/Announcement");
        const { default: Payments } = await import("@/src/Models/Payment");
        const { default: Ownerships } = await import("@/src/Models/Ownership");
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
            path: "properties"
        }).populate({
            path: "tickets"
        })

        let announcements = await Announcements.find({ $or: [{ target: 'ALL' }, { user: user._id }] }).sort({ createdAt: -1 })
        let payments = await Payments.find({ owner: mainUser._id }).populate({
            path: 'booking',
            populate: {
                path: 'user'
            }
        }).sort({ createdAt: -1 })
        let ownership = await Ownerships.findOne({ user : mainUser._id })
        let messages = await Messages.find({ ownershipId : ownership._id }).lean()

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
                announcements: JSON.parse(JSON.stringify(announcements)),
                payments: JSON.parse(JSON.stringify(payments)),
                ownership: JSON.parse(JSON.stringify(ownership)),
                messages: JSON.parse(JSON.stringify(messages))
            }
        }
    } catch (err) {
        return {
            props: {

            }
        }
    }
}

function UserDetails({ user, mainUser, announcements, payments , ownership , messages }) {
    const [changeIsPending, setChangeIsPending] = useState(false)
    const [messageText, setMessageText] = useState('')
    const [isSending, setIsSending] = useState(false)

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

    const changePaymentsStatus = async (payment, statusFlag) => {
        try {
            toastId = toast.loading(`${statusFlag == 'PAID' ? 'approving' : 'rejecting'} Payment`)

            let newPayment = { status: statusFlag, amount: payment.amount, ownerId: payment.owner._id, ownerWallet: payment.owner.wallet, bookingId: payment.booking._id, userFullname: `${payment.booking.user.firstname} ${payment.booking.user.lastname}` }
            setChangeIsPending(true)

            // console.log(newPayment , payment.booking.user , payment.owner)

            let res = await autoFetch(`/api/payments/${payment._id}`, {
                method: "PUT",
                body: JSON.stringify(newPayment)
            })

            let resData = await res.json()
            console.log(resData)

            if (res.status == 200) {
                setChangeIsPending(false)
                toast.dismiss(toastId)
                toast.success(`payment ${statusFlag} successfully`)
                location.reload()
            }
        } catch (err) {
            setChangeIsPending(false)
            toast.dismiss(toastId)
            toast.error(err.message)
            console.log(err)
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
            receiver: mainUser._id,
            type: "OWNERSHIP",
            ticketId: null,
            bookingId: null,
            ownershipId: ownership._id,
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

                <div className="w-full min-h-[80vh] max-h-full p-5 rounded-3xl border border-gray-300 bg-gray-200 overflow-auto">
                    <div className="w-full grid grid-cols-1 gap-5 gap-y-10">
                        <div className="min-w-full !w-full min-h-[60vh] md:max-h-[75vh] grid grid-cols-1 lg:grid-cols-3 gap-5">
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
                                    <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-1 text-sm py-1">
                                        <h3 className="font-bold text-gray-600">wallet : </h3>
                                        <p className="font-bold text-black">${user?.wallet > 0 ? user.wallet.toFixed(2) : 0}</p>
                                    </div>
                                    <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-1 text-sm py-1">
                                        <h3 className="font-bold text-gray-600">phone : </h3>
                                        <p className="font-bold text-black">{mainUser?.ownerProfile.phone}</p>
                                    </div>
                                    <div className="flex flex-col sm:flex-row items-center sm:justify-between gap-1 text-sm py-1">
                                        <h3 className="font-bold text-gray-600">nationalId : </h3>
                                        <p className="font-bold text-black">{mainUser?.ownerProfile.nationalId}</p>
                                    </div>
                                    <div className="flex flex-col items-center sm:items-start gap-2 text-sm py-1">
                                        <h3 className="font-bold text-gray-600">address : </h3>
                                        <p className="font-bold text-black">{mainUser?.ownerProfile.address}</p>
                                    </div>
                                </div>
                            </div>
                            {/* user Payments */}
                            <div className="lg:col-start-2 lg:col-end-4 flex flex-col items-start gap-5 py-5 px-4 rounded-3xl border border-gray-400 bg-gray-300 overflow-y-auto">
                                <h2 className="text-black font-bold select-none">Owner Payments</h2>
                                <table className="w-full">
                                    <thead className="min-w-full">
                                        <tr className="py-1 px-2">
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">Index</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">booking user</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">amount</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">status</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">Requested At</th>
                                            <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">paid At</th>
                                            <th className="py-1 pb-3 px-2 text-sm text-gray-600">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="text-center pt-4">
                                        {payments?.length > 0 && payments.map((payment, index) => (
                                            <tr key={payment?._id} className="py-1 px-2 text-center text-gray-600 hover:text-black hover:bg-black/5 transition-colors select-none" >
                                                <td className="text-nowrap py-1 pb-3 px-2 text-sm">{index + 1}</td>
                                                <td className="text-nowrap py-1 pb-3 px-2 text-sm">
                                                    <Link href={`/p-admin/users/${payment?.booking.user.username}`} className="underline">
                                                        {payment?.booking.user.username}
                                                    </Link>
                                                </td>
                                                <td className="py-1 pb-3 px-2 text-sm">${payment.amount.toFixed(2)}</td>
                                                <td className={`text-nowrap py-1 pb-3 px-2 text-sm ${payment.status == 'PAID' ? 'text-green-500' : payment.status == 'PENDING' ? 'text-gray-600' : 'text-red-500'}`}>{payment?.status.toLowerCase()}</td>
                                                <td className="text-nowrap py-1 pb-3 px-2 text-sm">{getMonth(payment.createdAt)}</td>
                                                <td className="text-nowrap py-1 pb-3 px-2 text-sm">{payment.paidAt ? getMonth(payment.paidAt) : 'not paid yet'}</td>
                                                <td className="py-1 pb-3 px-2 text-sm flex items-center justify-center gap-4">
                                                    {payment.status == 'PENDING' && (
                                                        <>
                                                            <button
                                                                className="inline-flex items-center justify-center gap-1 p-1 lg:px-2 rounded-md cursor-pointer border border-green-500 bg-green-500/10 disabled:bg-green/5 hover:bg-green-500 hover:text-white transition-colors group"
                                                                onClick={e => changePaymentsStatus(payment, 'PAID')}
                                                                disabled={changeIsPending}
                                                            >
                                                                <FiCheck className="text-green-500 group-hover:text-white transition-all" />
                                                                <span className="text-green-500 group-hover:text-white transition-colors text-nowrap">{changeIsPending ? 'pending' : "Approve"}</span>
                                                            </button>
                                                            <button
                                                                className="inline-flex items-center justify-center gap-1 p-1 lg:px-2 rounded-md cursor-pointer border border-red-500 bg-red-500/10 disabled:bg-red-500/5 hover:bg-red-500 hover:text-white transition-colors group"
                                                                onClick={e => changePaymentsStatus(payment, 'REJECTED')}
                                                                disabled={changeIsPending}
                                                            >
                                                                <RxCross1 className="text-red-500 group-hover:text-white transition-all" />
                                                                <span className="text-red-500 group-hover:text-white transition-colors text-nowrap">{changeIsPending ? 'pending' : "Reject"}</span>
                                                            </button>
                                                        </>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                                {payments?.length == 0 && (
                                    <div className="text-center text-gray-600 my-auto mt-36">there is no Payment for this user</div>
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

                        {/* messages */}
                        <div className="w-full p-2 bg-white rounded-3xl flex flex-col items-center justify-center gap-3">
                            <ul className="py-2 w-full h-screen overflow-y-auto flex flex-col items-center gap-3">
                                {messages.length > 0 ? messages.map(message => (
                                    <Message key={message._id} {...message} senderMessageFlag={message.sender == user._id} />
                                )) : (
                                    <div className="my-auto text-gray-700 font-bold">There is no message for this ownership yet</div>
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
                    </div>
                </div>
            </div>
            <Toaster
                position="top-right"
                reverseOrder={false}
            />
        </div>
    )
}

UserDetails.noLayout = true

export default UserDetails