import React, { useEffect, useState } from 'react'
import Link from 'next/link';
import Head from 'next/head';

import AdminPanelSideBar from '@/components/modules/AdminPanelSideBar/AdminPanelSideBar';
import Accordion from "@/components/modules/Accordion/Accordion";

import { verifyRefreshToken } from '@/src/utils/auth';
import { autoFetch } from '@/utils/autoFetch';

import { MdKeyboardArrowLeft } from "react-icons/md";

export async function getServerSideProps(context) {
    try {
        const { default: dbConnect } = await import("@/src/lib/dbConnect");
        const { default: Users } = await import("@/src/Models/User");
        const { default: Announcements } = await import("@/src/Models/Announcement");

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

        if (['USER' , 'OWNER'].includes(user.role)) {
            return {
                redirect: { destination: '/p-user' }
            }
        }

        let announcements = await Announcements.find({ $or: [{ target: 'ALL' }, { user: user._id }] }).sort({ createdAt : -1 })

        // console.log(user , announcements)

        return {
            props: {
                user: JSON.parse(JSON.stringify(user)),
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

function Notifications({ user, announcements }) {
    //   console.log('user -> ' , user , 'announcements -> ' , announcements)

    useEffect(() => {
        let updateReadAnnouncements = async () => {
            try {
                let filteredAnnouncement = announcements.map(announcement => announcement._id)
                console.log('announcements -> ', filteredAnnouncement)

                let res = await autoFetch(`/api/user/announcement/${user._id}`, {
                    method: "PATCH",
                    headers: {
                        'Content-type': 'application/json'
                    },
                    body: JSON.stringify({ announcements: filteredAnnouncement })
                })

                console.log(res)
            } catch (err) {
                console.log(err)
            }
        }

        let readAnnouncements = announcements.reduce((prev, cur) => user?.readAnnouncements.some(userAnnouncement => userAnnouncement == cur._id) ? prev + 1 : prev , 0)

        let unreadAnnouncementCount = announcements.length - readAnnouncements;

        if (unreadAnnouncementCount > 0) {
            updateReadAnnouncements()
        }
    }, [user])

    const checkReadFlag = notifId => {
        let isRedFlag = user?.readAnnouncements.some(announcement => announcement == notifId)
        return isRedFlag
    }

    const getFullLink = (content , title , id) => {
        let path = [content , title].sort(item => item.includes('booking')) ? 'bookings' : [content , title].sort(item => item.includes('ticket')) ? 'tickets' : 'ownership'
        
        if(path == 'ownership') return `/p-user/${path}`
        return `/p-user/${path}/${id}`
    }

    return (
        <div className="flex gap-5 max-h-fit lg:max-h-screen overflow-hidden pb-20 md:pb-10 lg:pb-0">
            <AdminPanelSideBar user={user} announcements={announcements} />
            <Head>
                <title>Ever Green | Notifications</title>
            </Head>
            <div className="w-full lg:w-3/4 min-h-screen h-full ml-auto p-4 flex flex-col gap-7 bg-white pb-28 md:pb-16">

                <div className="w-full flex flex-row items-center justify-between">
                    <Link href="/" className="flex items-center p-1 xs:p-2 rounded-xl border border-gray-200 bg-white text-gray-600 cursor-pointer transition-all">
                        <MdKeyboardArrowLeft className="stroke-white text-xl xs:text-2xl" />
                        <span className="text-xs xs:text-sm">Return to Home Page</span>
                    </Link>
                    <span className="text-black font-bold text-xs xs:text-sm sm:text-base">Notifications</span>
                </div>

                <div className="flex flex-col gap-3 min-h-[80vh] max-h-[80vh] place-content-start lg:pr-5 p-5 rounded-3xl overflow-y-auto">
                    {announcements?.length > 0 ? announcements.map(notif => (
                        <Accordion title={notif.title} defaultOpenValue={false} propertyPageFlag={true} panelFlag={true} readFlag={checkReadFlag(notif._id)} checkLink={notif.target == 'ALL' ? null : getFullLink(notif.content.toLowerCase() , notif.title.toLowerCase() , notif.additionalId)}>
                            <p className="p-2 bg-white border-gray-300 rounded-xl text-gray-700 text-center lg:text-justify mt-5">
                                {notif.content}
                            </p>
                        </Accordion>
                    )) : (
                        <div className="flex flex-col items-center gap-2 my-auto w-full p-5 rounded-2xl border-gray-300 border-gray-200">
                            <h2 className="text-black text-center font-bold text-sm sm:text-base md:text-xl">you have no notification</h2>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

Notifications.noLayout = true

export default Notifications