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
        const { default: Tickets } = await import("@/src/Models/Ticket");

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

        let announcements = await Announcements.find({ $or: [{ target: 'ALL' }, { user: user._id }] }).sort({ createdAt: -1 })
        let tickets = await Tickets.find({}).populate('user').sort({ lastMessageAt: -1 })

        // console.log(user , allAnnouncements , tickets)

        return {
            props: {
                user: JSON.parse(JSON.stringify(user)),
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

function Tickets({ user, tickets, announcements }) {
    const [filteredTickets, setFilteredTickets] = useState(tickets)
    const [search, setSearch] = useState('') // ticket subject
    const [filterType, setFilterType] = useState('subject') // subject , username , OPEN , IN_PROGRESS , CLOSED 
    const [filterSelect, setFilterSelect] = useState('FINANCIAL') // FINANCIAL , ACCOUNT , BOOKING , ADDITIONAL or OPEN , IN_PROGRESS , CLOSED or LOW , MEDIUM , HIGH 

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

    useEffect(() => {
        if (['username', 'subject'].includes(filterType)) {
            if (search.trim()) {
                if ('username' == filterType) {
                    setFilteredTickets(tickets.filter(ticket => ticket.user.username.toLowerCase().includes(search.toLowerCase())))
                } else {
                    setFilteredTickets(tickets.filter(ticket => ticket.subject.toLowerCase().includes(search.toLowerCase())))
                }
            } else {
                setFilteredTickets(tickets)
            }
        } else {
            if (filterType == 'category') {
                setFilteredTickets(tickets.filter(ticket => ticket.category == filterSelect))
            } else if (filterType == 'status') {
                setFilteredTickets(tickets.filter(ticket => ticket.status == filterSelect))
            } else {
                setFilteredTickets(tickets.filter(ticket => ticket.priority == filterSelect))
            }
        }
    }, [search, filterType, filterSelect])

    // console.log(tickets)

    return (
        <div className="flex gap-5 min-h-screen pb-20 md:pb-10 xl:pb-0">
            <AdminPanelSideBar user={user} announcements={announcements} />
            <Head>
                <title>Ever Green | Tickets</title>
            </Head>
            <div className="w-full lg:w-3/4 min-h-screen h-full ml-auto p-4 flex flex-col gap-7 bg-white">

                <div className="w-full flex flex-row items-center justify-between">
                    <Link href="/" className="flex items-center p-1 xs:p-2 rounded-xl border border-gray-200 bg-white text-gray-600 cursor-pointer transition-all">
                        <MdKeyboardArrowLeft className="stroke-white text-xl xs:text-2xl" />
                        <span className="text-xs xs:text-sm">Return to Home Page</span>
                    </Link>
                    <span className="text-black font-bold text-xs xs:text-sm sm:text-base">Tickets</span>
                </div>

                <div className="flex flex-col items-center justify-center gap-2">

                    <div className="flex flex-col-reverse items-center md:justify-between gap-9 md:gap-2 w-full border border-gray-300 p-4 pt-10 rounded-3xl bg-gray-200">
                        <div className="flex flex-col md:flex-row items-center justify-center gap-4 w-full relative select-none">
                            {['username', 'subject'].includes(filterType) ? (
                                <div className="w-full relative select-none">
                                    <input
                                        type="text"
                                        className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-100 disabled:bg-gray-400 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors text-sm md:text-base"
                                        value={search}
                                        onChange={e => setSearch(e.target.value.trim())}
                                        placeholder={filterType != 'subject' ? `${filterType == 'IN_PROGRESS' ? 'In Progress' : filterType.toLowerCase()} tickets` : `ticket subject...`}
                                        disabled={!['username', 'subject'].includes(filterType)}
                                    />
                                    <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0  px-2 bg-gray-200 text-gray-700">Search</span>
                                </div>
                            ) : (
                                <div className="relative w-full">
                                    <select
                                        id="filterSelect"
                                        className="p-4 w-full rounded-full text-gray-600 border border-gray-300 bg-gray-100"
                                        value={filterSelect}
                                        onChange={e => setFilterSelect(e.target.value)}
                                    >
                                        {filterType == 'status' ? (
                                            <>
                                                <option value="OPEN">Open</option>
                                                <option value="IN_PROGRESS">In Progress</option>
                                                <option value="CLOSED">Closed</option>
                                            </>
                                        ) : filterType == 'category' ? (
                                            <>
                                                <option value="FINANCIAL">Financial</option>
                                                <option value="ACCOUNT">Account</option>
                                                <option value="BOOKING">Booking</option>
                                                <option value="ADDITIONAL">Additional</option>
                                            </>
                                        ) : (
                                            <>
                                                <option value="LOW">Low</option>
                                                <option value="MEDIUM">Medium</option>
                                                <option value="HIGH">High</option>
                                            </>
                                        )}
                                    </select>
                                    <label
                                        htmlFor='filterSelect'
                                        className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0  px-2 bg-gray-200 text-gray-700"
                                    >Filter Category</label>
                                </div>
                            )}
                            <div className="relative w-full md:w-1/3">
                                <select
                                    id="filterTypeSelect"
                                    className="p-4 w-full rounded-full text-gray-600 border border-gray-300 bg-gray-100"
                                    value={filterType}
                                    onChange={e => {
                                        if (e.target.value == 'category') {
                                            setFilterSelect('FINANCIAL')
                                        } else if (e.target.value == 'status') {
                                            setFilterSelect('IN_PROGRESS')
                                        } else if (e.target.value == 'priority') {
                                            setFilterSelect('MEDIUM')
                                        }
                                        setFilterType(e.target.value)
                                    }}
                                >
                                    <option value="subject">Subject</option>
                                    <option value="username">Username</option>
                                    <option value="category">Category</option>
                                    <option value="status">Status</option>
                                    <option value="priority">Priority</option>
                                </select>
                                <label
                                    htmlFor='filterTypeSelect'
                                    className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0  px-2 bg-gray-200 text-gray-700"
                                >Filter Type</label>
                            </div>
                        </div>
                    </div>
                    <div className="w-full min-h-[65vh] max-h-[65vh] py-3 px-2 rounded-3xl border border-gray-300 bg-gray-200 overflow-auto mb-20">

                        <table className="w-full">
                            <thead className="min-w-full">
                                <tr className="py-1 px-2">
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">index</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">username</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">subject</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">category</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">priority</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">status</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">last message at</th>
                                    <th className="py-1 pb-3 px-2 text-sm text-gray-600">Action</th>
                                </tr>
                            </thead>
                            <tbody className="text-center pt-4">
                                {filteredTickets?.length > 0 && filteredTickets.map((ticket, index) => (
                                    <tr key={ticket?._id} className="py-1 px-2 text-center text-gray-700 hover:text-black hover:bg-white/5 transition-colors select-none" >
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{index + 1}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{ticket?.user.username}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{ticket?.subject}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{ticket?.category.toLowerCase()}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{ticket?.priority.toLowerCase()}</td>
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
                        {filteredTickets?.length == 0 && (
                            <>
                                {tickets.length > 0 ? (
                                    <div className="text-center text-black my-auto mt-36">there is no ticket with {['subject', 'username'].includes(filterType) ? `"${search}" ${filterType}` : `"${filterType == 'category' ? `${filterSelect.toLowerCase()}` : filterType == 'IN_PROGRESS' ? 'In Progress' : filterType.toLowerCase()}" ${filterType}`}</div>
                                ) : (
                                    <div className="text-center text-black my-auto mt-36">you haven't added any ticket yet</div>
                                )}
                            </>
                        )}
                    </div>
                </div >
            </div >
        </div >
    )
}

Tickets.noLayout = true

export default Tickets