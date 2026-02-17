import React, { useEffect, useState } from 'react'
import Link from 'next/link';
import Head from 'next/head';

import PanelSideBar from '@/components/modules/PanelSideBar/PanelSideBar';
import Comment from '@/components/modules/Comment/Comment'

import { verifyRefreshToken } from '@/src/utils/auth';

import { MdKeyboardArrowLeft } from "react-icons/md";

export async function getServerSideProps(context) {
    try {
        const { default: dbConnect } = await import("@/src/lib/dbConnect");
        const { default: Users } = await import("@/src/Models/User");
        const { default: Announcements } = await import("@/src/Models/Announcement");
        const { default: Comments } = await import("@/src/Models/Comment");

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


        if (user.role == 'ADMIN') {
            return {
                redirect: { destination: '/p-admin' }
            }
        }

        let allAnnouncements = await Announcements.find({ $or: [{ target: 'ALL' }, { user: user._id }] })
        let allComments = await Comments.find({ user: user._id }).populate('user').populate('propertyId')

        // console.log(user , allAnnouncements)

        return {
            props: {
                user : JSON.parse(JSON.stringify(user)),
                announcements : JSON.parse(JSON.stringify(allAnnouncements)),
                comments : JSON.parse(JSON.stringify(allComments))
            }
        }
    } catch (err) {
        return {
            props: {

            }
        }
    }
}

function Comments({ user , announcements , comments }) {
    return (
        <div className="flex gap-5 max-h-fit lg:max-h-screen overflow-hidden pb-20 md:pb-10 lg:pb-0">
            <PanelSideBar user={user} announcements={announcements} />
            <Head>
                <title>Ever Green | Comments</title>
            </Head>
            <div className="w-full lg:w-3/4 min-h-screen h-full ml-auto p-4 flex flex-col gap-7 bg-white">
                <div className="w-full flex flex-row items-center justify-between">
                    <Link href="/" className="flex items-center p-1 xs:p-2 rounded-xl border border-gray-200 bg-gray-200 text-gray-600 cursor-pointer transition-all">
                        <MdKeyboardArrowLeft className="stroke-white text-xl xs:text-2xl" />
                        <span className="text-xs xs:text-sm">Return to Home Page</span>
                    </Link>
                    <span className="text-white font-bold text-xs xs:text-sm sm:text-base">Comments History</span>
                </div>

                <div className="flex flex-col gap-5 min-h-[80vh] max-h-[80vh] place-content-start lg:pr-5 p-5 rounded-3xl bg-gray-200 overflow-y-auto">
                    {comments?.length > 0 ? comments.map(comment => (
                        <Comment key={comment.id} panelFlag {...comment} />
                    )) : (
                        <div className="flex flex-col items-center gap-2 my-auto">
                            <h2 className=" text-black text-center font-bold text-sm sm:text-base md:text-xl">you haven't left a comment yet</h2>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

Comments.noLayout = true

export default Comments