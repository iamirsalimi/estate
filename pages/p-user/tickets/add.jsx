import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link';
import Head from 'next/head';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup'
import toast, { Toaster } from 'react-hot-toast';
import { useRouter } from 'next/router';

import PanelSideBar from '@/components/modules/PanelSideBar/PanelSideBar';

import { verifyRefreshToken } from '@/src/utils/auth';
import { autoFetch } from '@/utils/autoFetch';

import { MdKeyboardArrowLeft } from "react-icons/md";

let toastId = null;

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


        if (user.role == 'ADMIN') {
            return {
                redirect: { destination: '/p-admin' }
            }
        }

        let allAnnouncements = await Announcements.find({ $or: [{ target: 'ALL' }, { user: user._id }] })

        // console.log(user , allAnnouncements , allBookings)

        return {
            props: {
                user: JSON.parse(JSON.stringify(user)),
                announcements: JSON.parse(JSON.stringify(allAnnouncements))
            }
        }
    } catch (err) {
        return {
            props: {

            }
        }
    }
}

function addTicket({ user, announcements }) {
    const [isAdding, setIsAdding] = useState(false)

    const schema = yup.object().shape({
        subject: yup.string().required('subject is mandatory'),
        category: yup
            .string()
            .oneOf(['FINANCIAL', "ACCOUNT", "BOOKING", "ADDITIONAL"], "category only can have 'FINANCIAL' , 'ACCOUNT' , 'BOOKING' and 'ADDITIONAL'")
            .required(),
        description: yup.string().required('description is required')
    })

    let {
        register,
        handleSubmit,
        setValue,
        watch,
        setError,
        formState: { errors },
    } = useForm({
        default: {
            smallPrice: 0,
            mediumPrice: 0,
            largePrice: 0,
            category: 'HOT'
        },
        resolver: yupResolver(schema),
    });

    const errorNotify = text => {
        toast.error(text)
    }

    const addTicketHandler = async (data) => {
        toastId = toast.loading('adding Ticket')
        setIsAdding(true)

        let newTicket = {
            user: user._id,
            subject: data.subject,
            category: data.category,
            description: data.description
        }

        console.log(data)
        try {
            let res = await autoFetch('/api/tickets', {
                method: "POST",
                body: JSON.stringify(newTicket)
            })

            let resData = await res.json();

            if (res.status == 400) {
                toast.dismiss(toastId)
                toast.error(resData.message)
                console.log(res , resData)
            }

            if (res.status == 201) {
                toast.dismiss(toastId)
                toast.success('ticket has added successfully')

                setValue('subject', '')
                setValue('category', '')
                setValue('description', '')
            }
        } catch (err) {
            toast.dismiss(toastId)
            toast.error(err.message)
            console.log(err)
        } finally {
            setIsAdding(false)
        }
    }

    return (
        <div className="w-full lg:w-3/4 min-h-screen pb-20 md:pb-10 lg:pb-0 flex flex-col gap-7 bg-white ml-auto p-4 pb-32">
            <PanelSideBar user={user} announcements={announcements} />
            <Head>
                <title>Ever Green | Add Ticket</title>
            </Head>

            <div className="w-full flex flex-row items-center justify-between">
                <Link href="/" className="flex items-center p-1 xs:p-2 rounded-xl border border-gray-200 bg-white text-gray-600 cursor-pointer transition-all">
                    <MdKeyboardArrowLeft className="stroke-white text-xl xs:text-2xl" />
                    <span className="text-xs xs:text-sm">Return to Home Page</span>
                </Link>
                <span className="text-black font-bold text-xs xs:text-sm sm:text-base">Add Ticket</span>
            </div>

            {/* Update Profile guideLines */}
            <ul className="flex flex-col gap-2 text-sm p-5 rounded-2xl border border-gray-300 bg-gray-200 text-gray-600 list-disc pl-5">
                <li>
                    all fields are required
                </li>
                <li>
                    your description will be your message to the admin so please explain the issue precicely
                </li>
                <li>
                    please select the right category
                </li>
            </ul>

            <form className="min-h-[50vh] h-full mb-16 grid grid-cols-1 md:grid-cols-2 gap-y-9 gap-x-3 border border-gray-300 bg-gray-200 px-5 pt-12 pb-4 rounded-3xl" onSubmit={handleSubmit(addTicketHandler)}>
                {/* subject */}
                <div className="w-full relative select-none">
                    <input
                        type="text"
                        className="w-full rounded-xl p-3 border border-gray-400 bg-gray-300 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors"
                        {...register('subject')}
                        placeholder="subject of the ticket"
                    />
                    <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0 bg-gray-200 text-gray-500">subject</span>
                    {errors?.subject && (
                        <span className="text-red-500 text-sm">{errors.subject.message}</span>
                    )}
                </div>

                {/* category */}
                <div className="w-full relative select-none">
                    <select
                        type="text"
                        className="w-full rounded-xl p-4 border border-gray-400 bg-gray-300 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors"
                        {...register('category')}

                    >
                        <option value="FINANCIAL">Financial</option>
                        <option value="ACCOUNT">Account</option>
                        <option value="BOOKING">Booking</option>
                        <option value="ADDITIONAL">Additional</option>
                    </select>
                    <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0 bg-gray-200 text-gray-500">category</span>
                    {errors?.category && (
                        <span className="text-red-500 text-sm">{errors.category.message}</span>
                    )}
                </div>

                {/* description */}
                <div className="md:col-start-1 md:col-end-3 w-full relative select-none">
                    <textarea
                        className="w-full min-h-28 resize-none rounded-xl p-3 border border-gray-400 bg-gray-300 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors"
                        {...register('description')}
                        placeholder="explaination of the issue..."
                    ></textarea>
                    <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0 bg-gray-200 text-gray-500">description</span>
                    {errors?.description && (
                        <span className="text-red-500 text-sm">{errors.description.message}</span>
                    )}
                </div>

                <button
                    className="col-start-1 col-end-3 -mt-2 py-2 rounded-2xl bg-amber-500 disabled:bg-amber-300 hover:bg-amber-600 font-semibold transition-colors text-black  cursor-pointer"
                    disabled={isAdding}
                >{isAdding ? 'Adding...' : 'Add Ticket'}</button>
            </form>
            <Toaster
                position="top-right"
                reverseOrder={false}
            />
        </div>
    )
}

addTicket.noLayout = true

export default addTicket