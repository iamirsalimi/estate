import React, { useState, useEffect } from 'react'
import Head from 'next/head';
import Link from 'next/link';
import Image from 'next/image';
import toast, { Toaster } from 'react-hot-toast';

import AdminPanelSideBar from '@/components/modules/AdminPanelSideBar/AdminPanelSideBar';
import Accordion from "@/components/modules/Accordion/Accordion";
import Comment from "@/components/modules/Comment/Comment"

import { verifyRefreshToken } from '@/src/utils/auth';

import { MdKeyboardArrowLeft } from "react-icons/md";
import { MdOutlineLocationOn } from "react-icons/md";
import { TbHomeDollar } from "react-icons/tb";
import { IoBedOutline } from "react-icons/io5";
import { PiBathtub } from "react-icons/pi";

export async function getServerSideProps(context) {
    try {
        const { default: dbConnect } = await import("@/src/lib/dbConnect");
        const { default: Users } = await import("@/src/Models/User");
        const { default: Properties } = await import("@/src/Models/Property");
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

        await dbConnect()

        let user = await Users.findOne({ _id: tokenPayload.userId })

        if (['USER', 'OWNER'].includes(user.role)) {
            return {
                redirect: { destination: '/p-user' }
            }
        }

        let { slug } = context.query

        let property = await Properties.findOne({ slug }).populate('comments').lean();
        let announcements = await Announcements.find({ $or: [{ target: 'ALL' }, { user: user._id }] }).sort({ createdAt: -1 })

        if (!property) {
            return {
                redirect: { destination: '/p-admin/properties' }
            }
        }


        return {
            props: {
                user: JSON.parse(JSON.stringify(user)),
                announcements: JSON.parse(JSON.stringify(announcements)),
                property: JSON.parse(JSON.stringify(property)),
            }
        }
    } catch (err) {
        return {
            props: {

            }
        }
    }
}

function PropertyDetails({ user, property, announcements }) {
    let ratingAvg = property.comments.length > 0 ? (property.comments?.reduce((prev, cur) => prev + cur.rating, 0) / property.comments.length).toFixed(1) : 0 // avg rating to show the product avg
    let ratingObj = property.comments.reduce((prev, cur) => ({ ...prev, [cur.rating]: prev[cur.rating] ? prev[cur.rating] + 1 : 1 }), {})

    const [showMoreFlag, setShowMoreFlag] = useState(false)

    function timeAgo(date) {
        const now = Date.now();
        const currentTime = new Date(date).getTime();
        const diffMs = now - currentTime

        const seconds = Math.floor(diffMs / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        const weeks = Math.floor(days / 7);
        const months = Math.floor(days / 30);

        if (seconds < 60) return "just now";
        if (minutes < 60) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
        if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
        if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;
        if (weeks < 4) return `${weeks} week${weeks > 1 ? "s" : ""} ago`;

        return `${months} month${months > 1 ? "s" : ""} ago`;
    }

    const getAmenities = () => {
        const allAmenities = Object.entries(property.amenities?.predefined || {}).reduce((prev, cur) => {
            if (cur[0]) {
                return [...prev, String([cur[0]])]
            }
            return [...prev]
        }, []).concat(property.amenities?.custom || [])

        return allAmenities
    }

    console.log(property)

    return (
        <div className="flex gap-5 min-h-screen pb-20 md:pb-10 lg:pb-0">
            <AdminPanelSideBar user={user} announcements={announcements} />
            <Head>
                <title>Ever Green | {property.title}</title>
            </Head>
            <div className="w-full lg:w-3/4 min-h-screen h-full ml-auto p-4 flex flex-col gap-7 bg-white">

                <div className="w-full flex flex-row items-center justify-between">
                    <Link href="/" className="flex items-center p-1 xs:p-2 rounded-xl border border-gray-300 bg-white text-gray-600 cursor-pointer transition-all">
                        <MdKeyboardArrowLeft className="stroke-white text-xl xs:text-2xl" />
                        <span className="text-xs xs:text-sm">Return to Home Page</span>
                    </Link>
                    <span className="text-black font-bold text-xs xs:text-sm sm:text-base">Property Details</span>
                </div>

                <div className="flex flex-col items-center justify-center gap-5">
                    <div className="w-full h-full flex flex-col lg:flex-row justify-start gap-5">
                        <div className="w-full lg:w-1/2 flex flex-col items-center gap-2">
                            <div className="w-full h-[calc(100vh-10rem)] md:h-[calc(100vh-5rem)] md:max-h-[75vh] lg:h-full rounded-3xl overflow-hidden">
                                <Image
                                    // src={image}
                                    src={property.coverImage}
                                    className="object-cover object-center w-full h-full"
                                    alt="product image"
                                    width={1000}
                                    height={500}
                                    quality={100}
                                    priority={true}
                                />
                            </div>
                            <div className="w-full h-fit p-2 rounded-3xl border border-gray-300 bg-gray-100 flex items-center justify-start gap-2 overflow-x-auto">
                                {property.images.map(image => (
                                    <div className="min-w-32 min-h-32 max-w-32 max-h-32 first:ml-auto last:mr-auto rounded-3xl relative overflow-hidden">
                                        <Image
                                            // src={image}
                                            src={image.url}
                                            className="object-cover object-bottom w-full h-full"
                                            alt="product image"
                                            width={1000}
                                            height={500}
                                            quality={100}
                                            priority={true}
                                        />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="w-full lg:w-1/2 flex flex-col items-center lg:items-start gap-5 lg:gap-2 md:px-5 lg:px-0 mt-5 lg:mt-0">
                            <h2 className="text-black font-sans font-bold text-3xl md:text-5xl text-center md:text-justify">{property.title}</h2>

                            {/* description */}
                            <Accordion title="Description" defaultOpenValue={true} propertyPageFlag={true}>
                                <p className="text-gray-500 text-center lg:text-justify">
                                    {property.description}
                                </p>
                            </Accordion>

                            {/* ingredients */}
                            <div className="flex flex-col md:flex-row items-center md:items-start gap-1">
                                <h2 className="text-black font-bold text-nowrap">Amenities : </h2>
                                <ul className="flex items-start justify-center md:justify-start gap-2 h-full flex-wrap select-none">
                                    {getAmenities().map((amenity, index) => (
                                        <li key={index} className="px-2 py-1 text-xs rounded-full text-black font-semibold bg-gray-100 border border-black">{amenity}</li>
                                    ))}
                                </ul>
                            </div>

                            {/* product Sizes */}
                            <div className="w-full p-4 border border-gray-200 rounded-2xl space-y-2 bg-gray-100">
                                <h2 className="text-lg font-semibold text-black text-center md:text-justify">
                                    Details
                                </h2>

                                <ul className="flex flex-col gap-2 text-sm text-gray-600 list-disc">
                                    <li className="w-full flex flex-col gap-2 sm:flex-row sm:items-center justify-between">
                                        <div className="flex items-center gap-1">
                                            <MdOutlineLocationOn className="text-base" />
                                            <span>location : </span>
                                        </div>
                                        <span className="text-gray-900">{property.location.province} , {property.location.city} , {property.location.address}</span>
                                    </li>
                                    <li className="w-full flex items-center justify-between">
                                        <div className="flex items-center gap-1">
                                            <TbHomeDollar className="text-base" />
                                            <span>Maximum Guests : </span>
                                        </div>
                                        <span className="text-gray-900">{property.maxGuests}</span>
                                    </li>
                                    <li className="w-full flex items-center justify-between">
                                        <div className="flex items-center gap-1">
                                            <TbHomeDollar className="text-base" />
                                            <span>Price per night : </span>
                                        </div>
                                        <span className="text-gray-900">${property.pricePerNight.toFixed(2)}</span>
                                    </li>
                                    <li className="w-full flex items-center justify-between">
                                        <div className="flex items-center gap-1">
                                            <IoBedOutline className="text-base" />
                                            <span>Bedrooms : </span>
                                        </div>
                                        <span className="text-gray-900">{property.bedrooms}</span>
                                    </li>

                                    <li className="w-full flex items-center justify-between">
                                        <div className="flex items-center gap-1">
                                            <PiBathtub className="text-base" />
                                            <span>Bathrooms : </span>
                                        </div>
                                        <span className="text-gray-900">{property.bathrooms}</span>
                                    </li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <div className="w-full flex flex-col gap-5">
                        <div className="flex flex-col md:flex-row items-center gap-5">
                            <div className="w-full md:w-1/2 flex items-center gap-5">
                                <div className="flex flex-col items-center gap-1">
                                    <h3 className="text-5xl md:text-7xl lg:text-9xl text-nowrap">{ratingAvg}<span className="text-lg text-gray-500">/5</span></h3>
                                    <p className="text-gray-500 font-bold text-xs xs:text-sm sm:text-base text-nowrap">({property.comments.length} Reviews)</p>
                                </div>
                                <div className="w-full flex flex-col gap-2">
                                    {[5, 4, 3, 2, 1].map(number => {
                                        let ratingPercent = ratingObj[number] ? (ratingObj[number] / property.comments.length) * 100 : 0;
                                        return (
                                            <div className="w-full flex items-center gap-1">
                                                <div className="inline-flex items-center justify-center gap-0.5 text-sm">
                                                    <div className="text-gray-500 text-sm xs:text-base font-semibold">{number}</div>
                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="stroke-yellow-500 fill-yellow-500 w-4 h-4 ">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z" />
                                                    </svg>
                                                </div>
                                                <div className="w-full relative">
                                                    <div className="w-full h-2 py-1 rounded-full bg-gray-200"></div>
                                                    <div
                                                        style={{ width: `${ratingPercent}%` }}
                                                        className={`w-[${ratingPercent}%] h-2 py-1 absolute top-1/2 left-0 -translate-y-1/2 rounded-full bg-black`}
                                                    ></div>
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            </div>
                            <div className="w-full md:w-1/2 p-4 border border-gray-300 rounded-2xl space-y-4 bg-gray-100">
                                <h2 className="text-lg font-semibold text-gray-800">
                                    Comment Guidelines
                                </h2>

                                <ul className="flex flex-col gap-2 text-sm text-gray-600 list-disc pl-5">
                                    <li>
                                        All comments are reviewed before being published. Please avoid offensive or inappropriate language.
                                    </li>
                                    <li>
                                        Share honest feedback based on your real experience with this product or our service.
                                    </li>
                                    <li>
                                        Constructive criticism is always welcome and helps us improve.
                                    </li>
                                    <li>
                                        For detailed issues or direct communication, please use the Contact page.
                                    </li>
                                </ul>
                            </div>
                        </div>

                        <div className="flex flex-col items-center md:items-start gap-5 mt-10">
                            <h2 className="w-full text-black text-4xl text-center md:text-left lg:text-5xl font-bold">Reviews</h2>
                            <div className="w-full flex flex-col-reverse gap-2">
                                {property.comments.map(comment => (
                                    <Comment key={comment._id} {...comment} />
                                ))}
                            </div>

                            {property.comments.length == 0 && (
                                <div className="w-full text-center border border-gray-300 rounded-2xl bg-gray-200 text-gray-500 p-4">
                                    There is no comment for this property
                                </div>
                            )}
                        </div>
                    </div>
                </div >
            </div >
        </div >
    )
}

PropertyDetails.noLayout = true

export default PropertyDetails