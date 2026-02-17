import React, { useState, useEffect } from 'react'
import Head from 'next/head';
import toast, { Toaster } from 'react-hot-toast';
import Link from 'next/link';

import AdminPanelSideBar from '@/components/modules/AdminPanelSideBar/AdminPanelSideBar';

import { verifyRefreshToken } from '@/src/utils/auth';
import { autoFetch } from '@/utils/autoFetch';

import { PiEyeBold } from "react-icons/pi";
import { MdKeyboardArrowLeft } from "react-icons/md";
import { MdEdit } from "react-icons/md";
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
        let announcements = await Announcements.find({ $or: [{ target: 'ALL' }, { user: user._id }] }).sort({ createdAt: -1 })
        let payments = await Payments.find({}).populate({
            path: 'booking',
            populate: {
                path: 'user'
            }
        }).populate('owner').lean()

        // console.log(user, announcements, payments)

        if (['USER', 'OWNER'].includes(user.role)) {
            return {
                redirect: { destination: '/p-user' }
            }
        }

        return {
            props: {
                user: JSON.parse(JSON.stringify(user)),
                payments: JSON.parse(JSON.stringify(payments)),
                announcements: JSON.parse(JSON.stringify(announcements)),
            }
        }
    } catch (err) {
        return {
            props: {

            }
        }
    }
}

function Payments({ user, payments, announcements }) {
    const [filteredPayments, setFilteredPayments] = useState(payments)
    const [search, setSearch] = useState('') // ownerUsername or userUsername
    const [filterType, setFilterType] = useState('ownerUsername') // ownerUsername or userUsername or PAID or PENDING or REJECTED 
    const [changeIsPending, setChangeIsPending] = useState(false)

    const getMonth = date => {
        if (!date) return ''
        let registerDate = new Date(date)

        let day = registerDate.getDate();
        let month = registerDate.getMonth() + 1;
        let year = registerDate.getFullYear();

        let hours = registerDate.getHours() < 10 ? `0${registerDate.getHours()}` : registerDate.getHours();
        let minute = registerDate.getMinutes() < 10 ? `0${registerDate.getMinutes()}` : registerDate.getMinutes();

        return `${day < 10 ? `0${day}` : day}/${month < 10 ? `0${month}` : month}/${year} ${hours}:${minute}`
    }

    const changePaymentsStatus = async (payment, statusFlag) => {
        try {
            toastId = toast.loading(`${statusFlag == 'PAID' ? 'approving' : 'rejecting'} Payment`)

            let newPayment = { status : statusFlag , amount: payment.amount , ownerId :payment.owner._id , ownerWallet : payment.owner.wallet, bookingId : payment.booking._id, userFullname : `${payment.booking.user.firstname} ${payment.booking.user.lastname}` }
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

    useEffect(() => {
        switch (filterType) {
            case "ownerUsername": {
                if (search.trim()) {
                    setFilteredPayments(payments.filter(payment => payment.owner.username.toLowerCase().includes(search.toLowerCase())))
                } else {
                    setFilteredPayments(payments)
                }
                break;
            }
            case "userUsername": {
                if (search.trim()) {
                    setFilteredPayments(payments.filter(payment => payment.booking.user.username.toLowerCase().includes(search.toLowerCase())))
                } else {
                    setFilteredPayments(payments)
                }
                break;
            }

            case 'PAID': {
                setFilteredPayments(payments.filter(payment => payment.status == 'PAID'));
                break;
            }

            case 'PENDING': {
                setFilteredPayments(payments.filter(payment => payment.status == "PENDING"));
                break;
            }

            case "REJECTED": {
                setFilteredPayments(payments.filter(payment => payment.status == "REJECTED"));
                break;
            }

            default: {
                setFilteredPayments(payments);
                break;
            }
        }
    }, [search, filterType])

    return (
        <div className="flex gap-5 min-h-screen pb-20 md:pb-10 xl:pb-0">
            <AdminPanelSideBar user={user} announcements={announcements} />
            <Head>
                <title>Ever Green | Payments</title>
            </Head>
            <div className="w-full lg:w-3/4 min-h-screen h-full ml-auto p-4 flex flex-col gap-7 bg-white">

                <div className="w-full flex flex-row items-center justify-between">
                    <Link href="/" className="flex items-center p-1 xs:p-2 rounded-xl border border-gray-300 bg-white text-gray-600 cursor-pointer transition-all">
                        <MdKeyboardArrowLeft className="stroke-white text-xl xs:text-2xl" />
                        <span className="text-xs xs:text-sm">Return to Home Page</span>
                    </Link>
                    <span className="text-white font-bold text-xs xs:text-sm sm:text-base">Payments</span>
                </div>

                <span className="text-red-500 select-none text-xs lg:text-sm text-center p-3 border border-red-500 bg-red-900/5 rounded-3xl">Warning : before changing payment's status please make sure you won't change your mind later , because once you change a payment's status you won't be able to change it later.</span>

                <div className="flex flex-col items-center justify-center gap-2">

                    <div className="flex flex-col-reverse md:flex-row items-center md:justify-between gap-9 md:gap-2 w-full border border-gray-300 p-4 pt-10 rounded-3xl bg-gray-200 -mt-5">
                        <div className="w-full relative select-none">
                            <input
                                type="text"
                                className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-100 disabled:bg-gray-200 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors text-sm md:text-base"
                                value={search}
                                onChange={e => setSearch(e.target.value.trim())}
                                placeholder={!['PAID', 'PENDING', 'REJECTED'].includes(filterType) ? `Payment's ${filterType}...` : `${filterType.toLowerCase()} Payments`}
                                disabled={['PAID', 'PENDING', 'REJECTED'].includes(filterType)}
                            />
                            <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0 px-2 bg-gray-200 text-gray-500">Search</span>
                        </div>
                        <div className="relative w-full md:w-1/3">
                            <select
                                id="filterSelect"
                                className="p-4 w-full rounded-full text-gray-600 border border-gray-300 bg-gray-100"
                                value={filterType}
                                onChange={e => setFilterType(e.target.value)}
                            >
                                <option value="ownerUsername">Owner Username</option>
                                <option value="userUsername">User Username</option>
                                <option value="PAID">Paid</option>
                                <option value="PENDING">Pending</option>
                                <option value="REJECTED">Rejected</option>
                            </select>
                            <label
                                htmlFor='filterSelect'
                                className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0  px-2 bg-gray-200 text-gray-500"
                            >Filter Type</label>
                        </div>
                    </div>
                    <div className="w-full min-h-[65vh] max-h-[65vh] py-3 px-2 rounded-3xl border border-gray-300 bg-gray-200 overflow-auto md:mb-20 lg:mb-10 xl:mb-0">

                        <table className="w-full">
                            <thead className="min-w-full">
                                <tr className="py-1 px-2">
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">Index</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">owner name</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">booking user</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">amount</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">status</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">Requested At</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">paid At</th>
                                    <th className="py-1 pb-3 px-2 text-sm text-gray-600">Action</th>
                                </tr>
                            </thead>
                            <tbody className="text-center pt-4">
                                {filteredPayments?.length > 0 && filteredPayments.map((payment, index) => (
                                    <tr key={payment?._id} className="py-1 px-2 text-center text-gray-600 hover:text-black hover:bg-black/5 transition-colors select-none" >
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{index + 1}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{payment?.owner?.username}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{payment?.booking.user.username}</td>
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
                        {filteredPayments?.length == 0 && (
                            <div className="text-center text-gray-600 my-auto mt-36">there is no Payment {['ownerUsername'].includes(filterType) ? `with "${search}" status` : `which is "${filterType.toLowerCase()}"`} </div>
                        )}
                    </div>
                </div>
            </div>

            <Toaster
                position="top-right"
                reverseOrder={false}
            />
        </div >
    )
}

Payments.noLayout = true

export default Payments