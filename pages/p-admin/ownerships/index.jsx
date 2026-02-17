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
        const { default: Ownerships } = await import("@/src/Models/Ownership");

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
        let ownerships = await Ownerships.find({}).populate('user').lean()

        // console.log(user, announcements, ownerships)

        if (['USER', 'OWNER'].includes(user.role)) {
            return {
                redirect: { destination: '/p-user' }
            }
        }

        return {
            props: {
                user: JSON.parse(JSON.stringify(user)),
                ownerships: JSON.parse(JSON.stringify(ownerships)),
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

function Ownership({ user, ownerships, announcements }) {
    const [filteredOwnerships, setFilteredOwnerships] = useState(ownerships)
    const [search, setSearch] = useState('') // username
    const [filterType, setFilterType] = useState('username') // product slug username or approved or notApproved 
    const [changeIsPending, setChangeIsPending] = useState(false)
    const [getOwnerships, setGetOwnerships] = useState(false)
    const [isPending, setIsPending] = useState(null) // at first when it's just loaded the value is "null" but after that id it requires updating table it will be changed into "true" or "false"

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

    const changeOwnershipStatus = async (ownership, statusFlag) => {
        try {
            toastId = toast.loading(`${statusFlag == 'APPROVED' ? 'approving' : 'rejecting'} comment`)
            let newOwnership = { status: statusFlag, user: ownership.user._id, ownerProfile: { phone: ownership.phone, nationalId: ownership.nationalId, address: ownership.address, verified: true } }
            setChangeIsPending(true)

            let res = await autoFetch(`/api/ownership/${ownership._id}`, {
                method: "PUT",
                body: JSON.stringify(newOwnership)
            })

            let resData = await res.json()
            console.log(resData)

            if (res.status == 201) {
                setChangeIsPending(false)
                setIsPending(true)
                setGetOwnerships(prev => !prev)
                toast.dismiss(toastId)
                toast.success(`ownership ${statusFlag} successfully`)
            }
        } catch (err) {
            setChangeIsPending(false)
            toast.dismiss(toastId)
            toast.error(err.message)
            console.log(err)
        }
    }

    const getOwnershipsHandler = async () => {
        try {
            let res = await autoFetch('/api/ownership')

            let ownershipsData = await res.json()

            if (res.status == 200) {
                setFilteredOwnerships(ownershipsData)
            }
        } catch (err) {
            console.log(err)
        } finally {
            setIsPending(false)
        }
    }

    useEffect(() => {
        switch (filterType) {
            case "username": {
                if (search.trim()) {
                    setFilteredOwnerships(ownerships.filter(comment => comment.user.username.toLowerCase().includes(search.toLowerCase())))
                } else {
                    setFilteredOwnerships(ownerships)
                }
                break;
            }
            case "phone": {
                if (search.trim()) {
                    setFilteredOwnerships(ownerships.filter(comment => comment.phone.startsWith(search.toLowerCase())))
                } else {
                    setFilteredOwnerships(ownerships)
                }
                break;
            }

            case "nationalId": {
                if (search.trim()) {
                    setFilteredOwnerships(ownerships.filter(comment => comment.nationalId.startsWith(search.toLowerCase())))
                } else {
                    setFilteredOwnerships(ownerships)
                }
                break;
            }

            case 'APPROVED': {
                setFilteredOwnerships(ownerships.filter(comment => comment.status == 'APPROVED'));
                break;
            }

            case 'REJECTED': {
                setFilteredOwnerships(ownerships.filter(comment => comment.status == "REJECTED"));
                break;
            }

            case "PENDING": {
                setFilteredOwnerships(ownerships.filter(comment => comment.status == "IN_PROGRESS"));
                break;
            }

            default: {
                setFilteredOwnerships(ownerships);
                break;
            }
        }
    }, [search, filterType])

    useEffect(() => {
        if (isPending != null) {
            setIsPending(true)
            getOwnershipsHandler()
        }
    }, [getOwnerships])

    // console.log(ownerships)

    return (
        <div className="flex gap-5 min-h-screen pb-20 md:pb-10 xl:pb-0">
            <AdminPanelSideBar user={user} announcements={announcements} />
            <Head>
                <title>Ever Green | Ownerships</title>
            </Head>
            <div className="w-full lg:w-3/4 min-h-screen h-full ml-auto p-4 flex flex-col gap-7 bg-white">

                <div className="w-full flex flex-row items-center justify-between">
                    <Link href="/" className="flex items-center p-1 xs:p-2 rounded-xl border border-gray-300 bg-white text-gray-600 cursor-pointer transition-all">
                        <MdKeyboardArrowLeft className="stroke-white text-xl xs:text-2xl" />
                        <span className="text-xs xs:text-sm">Return to Home Page</span>
                    </Link>
                    <span className="text-white font-bold text-xs xs:text-sm sm:text-base">Ownerships</span>
                </div>

                <div className="flex flex-col items-center justify-center gap-2">

                    <div className="flex flex-col-reverse md:flex-row items-center md:justify-between gap-9 md:gap-2 w-full border border-gray-300 p-4 pt-10 rounded-3xl bg-gray-200">
                        <div className="w-full relative select-none">
                            <input
                                type="text"
                                className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-100 disabled:bg-gray-200 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors text-sm md:text-base"
                                value={search}
                                onChange={e => setSearch(e.target.value.trim())}
                                placeholder={!['APPROVED', 'REJECTED', 'IN_PROGRESS'].includes(filterType) ? `Ownership's ${filterType}...` : `${filterType == 'IN_PROGRESS' ? 'In Progress' : filterType.toLowerCase()} Ownerships`}
                                disabled={['APPROVED', 'REJECTED', 'IN_PROGRESS'].includes(filterType)}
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
                                <option value="username">Username</option>
                                <option value="phone">Phone</option>
                                <option value="nationalId">NationalId</option>
                                <option value="APPROVED">Approved</option>
                                <option value="IN_PROGRESS">In Progress</option>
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
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">Username</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">Phone</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">National ID</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">Address</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">Status</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">Created At</th>
                                    <th className="py-1 pb-3 px-2 text-sm text-gray-600">Action</th>
                                </tr>
                            </thead>
                            <tbody className="text-center pt-4">
                                {!isPending && filteredOwnerships?.length > 0 && filteredOwnerships.map((ownership, index) => (
                                    <tr key={ownership?._id} className="py-1 px-2 text-center text-gray-600 hover:text-black hover:bg-black/5 transition-colors select-none" >
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{index + 1}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{ownership?.user.username}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{ownership?.phone}</td>
                                        <td className="py-1 pb-3 px-2 text-sm min-w-52 max-w-52">{ownership.nationalId}</td>
                                        <td className="py-1 pb-3 px-2 text-sm min-w-52 max-w-52">{ownership.address}</td>
                                        <td className={`text-nowrap py-1 pb-3 px-2 text-sm ${ownership.status == 'APPROVED' ? 'text-green-500' : ownership.status == 'IN_PROGRESS' ? 'text-gray-600' : 'text-red-500'}`}>{ownership.status == "IN_PROGRESS" ? 'in progress' : ownership?.status.toLowerCase()}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{getMonth(ownership.createdAt)}</td>
                                        <td className="py-1 pb-3 px-2 text-sm flex items-center justify-center gap-4">
                                            {ownership.status == 'IN_PROGRESS' ? (
                                                <>
                                                    <button
                                                        className="inline-flex items-center justify-center gap-1 p-1 lg:px-2 rounded-md cursor-pointer border border-green-500 bg-green-500/10 disabled:bg-green/5 hover:bg-green-500 hover:text-white transition-colors group"
                                                        onClick={e => changeOwnershipStatus(ownership, 'APPROVED')}
                                                        disabled={changeIsPending}
                                                    >
                                                        <FiCheck className="text-green-500 group-hover:text-white transition-all" />
                                                        <span className="text-green-500 group-hover:text-white transition-colors text-nowrap">{changeIsPending ? 'pending' : "Approve"}</span>
                                                    </button>
                                                    <button
                                                        className="inline-flex items-center justify-center gap-1 p-1 lg:px-2 rounded-md cursor-pointer border border-red-500 bg-red-500/10 disabled:bg-red-500/5 hover:bg-red-500 hover:text-white transition-colors group"
                                                        onClick={e => changeOwnershipStatus(ownership, 'REJECTED')}
                                                        disabled={changeIsPending}
                                                    >
                                                        <RxCross1 className="text-red-500 group-hover:text-white transition-all" />
                                                        <span className="text-red-500 group-hover:text-white transition-colors text-nowrap">{changeIsPending ? 'pending' : "Reject"}</span>
                                                    </button>
                                                </>
                                            ) : ownership.status == 'REJECTED' ? (
                                                <button
                                                    className="inline-flex items-center justify-center gap-1 p-1 lg:px-2 rounded-md cursor-pointer border border-green-500 bg-green-500/10 disabled:bg-green/5 hover:bg-green-500 hover:text-white transition-colors group"
                                                    onClick={e => changeOwnershipStatus(ownership, 'APPROVED')}
                                                    disabled={changeIsPending}
                                                >
                                                    <FiCheck className="text-green-500 group-hover:text-white transition-all" />
                                                    <span className="text-green-500 group-hover:text-white transition-colors text-nowrap">{changeIsPending ? 'pending' : "Approve"}</span>
                                                </button>
                                            ) : (
                                                <button
                                                    className="inline-flex items-center justify-center gap-1 p-1 lg:px-2 rounded-md cursor-pointer border border-red-500 bg-red-500/10 disabled:bg-red-500/5 hover:bg-red-500 hover:text-white transition-colors group"
                                                    onClick={e => changeOwnershipStatus(ownership, 'REJECTED')}
                                                    disabled={changeIsPending}
                                                >
                                                    <RxCross1 className="text-red-500 group-hover:text-white transition-all" />
                                                    <span className="text-red-500 group-hover:text-white transition-colors text-nowrap">{changeIsPending ? 'pending' : "Reject"}</span>
                                                </button>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {!isPending && filteredOwnerships?.length == 0 && (
                            <div className="text-center text-gray-600 my-auto mt-36">there is no Ownership {['username', 'phone', 'nationalId'].includes(filterType) ? `with "${search}" ${filterType}` : `which is "${filterType.toLowerCase()}"`} </div>
                        )}

                        {isPending && (
                            <div className="text-gray-600 text-center my-auto mt-36">loading new Ownerships data ...</div>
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

Ownership.noLayout = true

export default Ownership