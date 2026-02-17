import React, { useState, useEffect } from 'react'
import Head from 'next/head';
import Link from 'next/link';
import * as yup from 'yup'
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import toast, { Toaster } from 'react-hot-toast';

import AdminPanelSideBar from '@/components/modules/AdminPanelSideBar/AdminPanelSideBar';
import Message from '@/components/modules/Message/Message'

import { verifyRefreshToken } from '@/src/utils/auth';
import { autoFetch } from '@/utils/autoFetch';

import { MdKeyboardArrowLeft } from "react-icons/md";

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

        await dbConnect()

        let user = await Users.findOne({ _id: tokenPayload.userId })

        if (['USER', 'OWNER'].includes(user.role)) {
            return {
                redirect: { destination: '/p-user' }
            }
        }

        let { username } = context.query

        console.log(username)

        let mainUser = await Users.findOne({ username })

        let announcements = await Announcements.find({ $or: [{ target: 'ALL' }, { user: user._id }] }).sort({ createdAt: -1 })
        let ownership = await Ownerships.findOne({ user : mainUser._id })

        if (!mainUser) {
            console.log('mainUser ', mainUser)
            return {
                redirect: { destination: '/p-admin/users' }
            }
        }

        console.log(ownership)

        return {
            props: {
                user: JSON.parse(JSON.stringify(user)),
                mainUser: JSON.parse(JSON.stringify(mainUser)),
                announcements: JSON.parse(JSON.stringify(announcements)),
                ownership: JSON.parse(JSON.stringify(ownership)),
            }
        }
    } catch (err) {
        return {
            props: {

            }
        }
    }
}

const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/

function Ownership({ user, mainUser, announcements , ownership }) {
    const [isSubmitting, setIsSubmitting] = useState(false)
    // console.log(mainUser)
    const schema = yup.object().shape({
        phone: yup
            .string()
            .matches(phoneRegex, 'Phone Number is invalid')
            .required("Phone Number is required"),

        nationalId: yup
            .string()
            .min(10, "National ID should be 10 digits")
            .max(10, "National ID should be 10 digits")
            .required("National ID is required"),

        address: yup
            .string()
            .min(5, "address must be at least 5 characters")
            .required("address  is required"),
    });

    let {
        register,
        handleSubmit,
        formState: { errors },
        setValue
    } = useForm({
        resolver: yupResolver(schema)
    })

    const updateReqHandler = async data => {
        setIsSubmitting(true)
        toastId = toast.loading('Submitting Form')

        let ownerProfile = { phone: data.phone, nationalId: data.nationalId, address: data.address }
        let ownershipObj = { user: mainUser._id, status:ownership.status , ownerProfile }
        console.log('new ownership -> ', ownershipObj , ownership)

        try {
            let res = await autoFetch(`/api/ownership/${ownership._id}`, {
                method: "PUT",
                body: JSON.stringify(ownershipObj)
            })

            //   console.log(res)

            if (res.status == 201) {
                toast.dismiss(toastId)
                toast.success('Form Submitted Successfully')
                toast.success('after approving or rejecting your request , you will be announced via notification form')

                // location.reload();
            }

        } catch (err) {
            toast.dismiss(toastId)
            toast.error(err)
        } finally {
            setIsSubmitting(false)
        }
    }

    useEffect(() => {
        setValue('phone' , mainUser.ownerProfile.phone)
        setValue('nationalId' , mainUser.ownerProfile.nationalId)
        setValue('address' , mainUser.ownerProfile.address)
    } , [])

    return (
        <div className="flex gap-5 min-h-screen pb-20 md:pb-10 xl:pb-0">
            <AdminPanelSideBar user={user} announcements={announcements} />
            <Head>
                <title>Ever Green | Ownership</title>
            </Head>
            <div className="w-full lg:w-3/4 min-h-screen h-full ml-auto p-4 flex flex-col gap-7 bg-white">

                <div className="w-full flex flex-row items-center justify-between">
                    <Link href="/" className="flex items-center p-1 xs:p-2 rounded-xl border border-gray-200 bg-white text-gray-600 cursor-pointer transition-all">
                        <MdKeyboardArrowLeft className="stroke-white text-xl xs:text-2xl" />
                        <span className="text-xs xs:text-sm">Return to Home Page</span>
                    </Link>
                    <span className="text-black font-bold text-xs xs:text-sm sm:text-base">Ownership</span>
                </div>

                <div className="flex flex-col items-center justify-center gap-7 pb-16">
                    <form onSubmit={handleSubmit(updateReqHandler)} className="w-full p-4 rounded-2xl border border-gray-300 bg-gray-100 flex flex-col gap-9 text-center">
                        <div className="w-full p-4 border border-gray-300 rounded-2xl space-y-4 bg-gray-200 text-center sm:text-left">
                            <h2 className="text-lg font-semibold text-black">
                                Good to Know
                            </h2>

                            <ul className="w-full flex flex-col items-center sm:!items-start gap-2 text-sm text-gray-700 list-disc pl-5">
                                <li className="text-gray-600 text-center md:text-justify">All fields are required</li>
                                <li className="text-gray-600 text-center md:text-justify">Please fill in the fields with your right information , you won't be able to change you're details later</li>
                            </ul>
                        </div>

                        <div className="w-full p-4 border border-gray-300 rounded-2xl flex flex-col items-center gap-9 bg-white text-center sm:text-left">
                            <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-x-2 gap-y-9 mt-5">
                                <div className="w-full relative select-none flex flex-col items-center md:items-start">
                                    <input
                                        type="phone"
                                        className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                                        {...register('phone')}
                                        placeholder="+1234567890"
                                    />
                                    <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-white text-sm">Phone Number</span>
                                    {errors?.phone && (
                                        <span className="text-red-500 text-sm mt-2">{errors.phone?.message}</span>
                                    )}
                                </div>

                                <div className="w-full relative select-none flex flex-col items-center md:items-start">
                                    <input
                                        type="text"
                                        className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                                        {...register('nationalId')}
                                        placeholder='1234567890'
                                    />
                                    <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-white text-sm">National ID</span>
                                    {errors?.nationalId && (
                                        <span className="text-red-500 text-sm mt-2">{errors.nationalId?.message}</span>
                                    )}
                                </div>
                            </div>

                            <div className="w-full relative select-none flex flex-col items-center md:items-start text-center md:text-left">
                                <input
                                    type="text"
                                    className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                                    {...register('address')}
                                    placeholder="NewYork , 123 , central park"
                                />

                                <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-white text-sm">Address</span>
                                {errors?.address && (
                                    <span className="text-red-500 text-sm mt-2">{errors.address?.message}</span>
                                )}
                            </div>
                            <button
                                type="submit"
                                className="w-full px-6 py-3 w-full bg-sky-500 disabled:bg-sky-300 text-white rounded-xl cursor-pointer font-medium hover:bg-sky-600 transition"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Submitting...' : 'Submit Request'}
                            </button>
                        </div>
                    </form>
                </div >
            </div >

            <Toaster
                position="top-left"
                reverseOrder={false}
            />
        </div >
    )
}

Ownership.noLayout = true

export default Ownership