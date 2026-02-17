import React, { useState, useEffect } from 'react'
import Head from 'next/head';
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';

import AdminPanelSideBar from '@/components/modules/AdminPanelSideBar/AdminPanelSideBar';
import DeleteModal from '@/components/modules/DeleteModal/DeleteModal'
import { autoFetch } from '@/utils/autoFetch';

import { verifyRefreshToken } from '@/src/utils/auth';

import { MdKeyboardArrowLeft } from "react-icons/md";
import { LuTrash2 } from "react-icons/lu";

let toastId = null;

export async function getServerSideProps(context) {
    try {
        const { default: dbConnect } = await import("@/src/lib/dbConnect");
        const { default: Users } = await import("@/src/Models/User");
        const { default: Announcements } = await import("@/src/Models/Announcement")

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

        let notifications = await Announcements.find({ $or: [{ target: 'ALL' }, { user: user._id }] }).sort({ createdAt: -1 })
        let announcements = await Announcements.find({ target: 'ALL' })

        // console.log(user , announcements , notifications)

        return {
            props: {
                user: JSON.parse(JSON.stringify(user)),
                notifications: JSON.parse(JSON.stringify(notifications)),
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

function Announcements({ user, notifications, announcements }) {
    const [filteredAnnouncements, setFilteredAnnouncements] = useState(announcements)
    const [search, setSearch] = useState('') // announcement title
    const [isPending, setIsPending] = useState(null)
    const [announcementObj, setAnnouncementObj] = useState(null)
    const [showModal, setShowModal] = useState(false)
    const [isDeleting, setIsDeleting] = useState(false)
    const [getAnnouncements, setGetAnnouncements] = useState(false)

    const getMonth = date => {
        if (!date) return ''
        let registerDate = new Date(date)

        let day = registerDate.getDate();
        let month = registerDate.getMonth() + 1;
        let year = registerDate.getFullYear();

        return `${month < 10 ? `0${month}` : month}/${day < 10 ? `0${day}` : day}/${year}`
    }

    const deleteHandler = async () => {
        try {
            setIsDeleting(true)
            setShowModal(true)
            toastId = toast.loading('deleting announcement')

            let res = await autoFetch(`/api/announcements/${announcementObj._id}`, {
                method: "DELETE"
            })

            if (res.status == 200) {
                setIsPending(true)
                setGetAnnouncements(prev => !prev)
                toast.dismiss(toastId)
                toast.success('announcement deleted successfully')
            }
        } catch (err) {
            toast.dismiss(toastId)
            toast.error(err.message)
            console.log(err)
        } finally {
            setIsDeleting(false)
            setShowModal(false)
            setIsPending(false)
        }
    }

    const getAnnouncementsHandler = async () => {
        try {
            let res = await autoFetch('/api/announcements')

            let announcements = await res.json()

            if (res.status == 200) {
                setFilteredAnnouncements(announcements)
            }

        } catch (err) {
            console.log(err)
        } finally {
            setIsPending(false)
        }
    }

    useEffect(() => {
        if (search.trim()) {
            setFilteredAnnouncements(announcements.filter(announcement => announcement.title.toLowerCase().includes(search.toLowerCase())))
        } else {
            setFilteredAnnouncements(announcements)
        }
    }, [search])

    useEffect(() => {
        if (isPending != null) {
            setIsPending(true)
            getAnnouncementsHandler()
        }
    }, [getAnnouncements])

    // console.log(announcements)

    return (
        <div className="flex gap-5 min-h-screen pb-20 md:pb-10 xl:pb-0">
            <AdminPanelSideBar user={user} announcements={notifications} />
            <Head>
                <title>Ever Green | Announcements</title>
            </Head>
            <div className="w-full lg:w-3/4 min-h-screen h-full ml-auto p-4 flex flex-col gap-7 bg-white">

                <div className="w-full flex flex-row items-center justify-between">
                    <Link href="/" className="flex items-center p-1 xs:p-2 rounded-xl border border-gray-200 bg-white text-gray-600 cursor-pointer transition-all">
                        <MdKeyboardArrowLeft className="stroke-white text-xl xs:text-2xl" />
                        <span className="text-xs xs:text-sm">Return to Home Page</span>
                    </Link>
                    <span className="text-black font-bold text-xs xs:text-sm sm:text-base">Announcements</span>
                </div>

                <div className="flex flex-col items-center justify-center gap-2">

                    <div className="flex flex-col-reverse items-center md:justify-between gap-9 md:gap-2 w-full border border-gray-300 p-4 pt-10 rounded-3xl bg-gray-200">
                        <Link href="/p-admin/announcements/add" className="w-full block text-center font-bold py-2 bg-sky-500 hover:bg-sky-600 transition-colors cursor-pointer text-white rounded-2xl">Add New Announcement</Link>
                        <div className="flex flex-col md:flex-row items-center justify-center gap-4 w-full relative select-none">
                            <div className="w-full relative select-none">
                                <input
                                    type="text"
                                    className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-100 disabled:bg-gray-400 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors text-sm md:text-base"
                                    value={search}
                                    onChange={e => setSearch(e.target.value.trim())}
                                    placeholder='announcement title'
                                />

                                <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0  px-2 bg-gray-200 text-gray-700">Search</span>
                            </div>
                        </div>
                    </div>
                    <div className="w-full min-h-[65vh] max-h-[65vh] py-3 px-2 rounded-3xl border border-gray-300 bg-gray-100 overflow-auto mb-20">

                        <table className="w-full">
                            <thead className="min-w-full">
                                <tr className="py-1 px-2">
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">index</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">Title</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600 max-w-52">Content</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">Created At</th>
                                </tr>
                            </thead>
                            <tbody className="text-center pt-4">
                                {!isPending && filteredAnnouncements?.length > 0 && filteredAnnouncements.map((announcement, index) => (
                                    <tr key={announcement?._id} className="py-1 px-2 text-center text-gray-700 hover:text-black hover:bg-black/5 transition-colors select-none" >
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{index + 1}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{announcement?.title}</td>
                                        <td className="py-1 pb-3 px-2 text-sm max-w-52">{announcement?.content}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{getMonth(announcement.createdAt)}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">
                                            <button
                                                className="inline-flex items-center gap-1 p-1 lg:px-2 rounded-md cursor-pointer bg-red-500/10 disabled:bg-red-300 hover:bg-red-500 transition-colors group"
                                                onClick={e => {
                                                    setAnnouncementObj(announcement);
                                                    setShowModal(true);
                                                }}
                                                disabled={isDeleting}
                                            >
                                                <LuTrash2 className="text-red-500 group-hover:text-white transition-all" />
                                                <span className="text-red-500 group-hover:text-white transition-colors">{isDeleting ? 'Pending' : 'Delete'}</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>

                        {!isPending && filteredAnnouncements?.length == 0 && (
                            <>
                                {announcements.length > 0 ? (
                                    <div className="text-center text-black my-auto mt-36">there is no announcement with "{search}" title</div>
                                ) : (
                                    <div className="text-center text-black my-auto mt-36">you haven't added any announcement yet</div>
                                )}
                            </>
                        )}

                        {isPending && (
                            <div className="text-center text-black my-auto mt-36">Loading Announcements</div>
                        )}
                    </div>
                </div >
            </div >

            <DeleteModal showModal={showModal} setShowModal={setShowModal} title={announcementObj?.title} deleteHandler={deleteHandler} isDeleting={isDeleting} />
            <Toaster
                position="top-right"
                reverseOrder={false}
            />
        </div >
    )
}

Announcements.noLayout = true

export default Announcements