import React from 'react'
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from 'next/link';
import toast, { Toaster } from 'react-hot-toast';

import Accordion from "@/components/modules/Accordion/Accordion";

import { TiPlus } from "react-icons/ti";
import { FaMinus } from "react-icons/fa";
import { MdOutlineLocationOn } from "react-icons/md";
import { TbHomeDollar } from "react-icons/tb";
import { IoBedOutline } from "react-icons/io5";
import { PiBathtub } from "react-icons/pi";

let toastId = null;

function PropertyContent({title , description , coverImage , images , pricePerNight , bathrooms , bedrooms , maxGuests , location , amenities}) {
    const allAmenities = Object.entries(amenities?.predefined || {}).reduce((prev , cur) => {
        if(cur[0]){
            return [...prev , String([cur[0]])]
        }   
        return [...prev]
    } , []).concat(amenities?.custom || [])

    return (
        <div className="w-full h-full pb-10">
            <div className="container mx-auto w-full h-full flex flex-col lg:flex-row justify-start gap-5">
                <div className="w-full lg:w-1/2 flex flex-col items-center gap-2">
                    <div className="w-full h-[calc(100vh-10rem)] md:h-[calc(100vh-5rem)] md:max-h-[75vh] lg:h-full rounded-3xl overflow-hidden">
                        <Image
                            // src={image}
                            src={coverImage}
                            className="object-cover object-center w-full h-full"
                            alt="product image"
                            width={1000}
                            height={500}
                            quality={100}
                            priority={true}
                        />
                    </div>
                    <div className="w-full h-fit p-2 rounded-3xl border border-gray-300 bg-gray-100 flex items-center justify-start gap-2 overflow-x-auto">
                        {images.map(image => (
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
                    <h2 className="text-black font-sans font-bold text-3xl md:text-5xl text-center md:text-justify">{title}</h2>

                    {/* description */}
                    <Accordion title="Description" defaultOpenValue={true} propertyPageFlag={true}>
                        <p className="text-gray-500 text-center lg:text-justify">
                            {description}
                        </p>
                    </Accordion>

                    {/* ingredients */}
                    <div className="flex flex-col md:flex-row items-center md:items-start gap-1">
                        <h2 className="text-black font-bold text-nowrap">Amenities : </h2>
                        <ul className="flex items-start justify-center md:justify-start gap-2 h-full flex-wrap select-none">
                            {allAmenities.map((amenity, index) => (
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
                                <span className="text-gray-900">{location.province} , {location.city} , {location.address}</span>
                            </li>
                            <li className="w-full flex items-center justify-between">
                                <div className="flex items-center gap-1">
                                    <TbHomeDollar className="text-base" />
                                    <span>Maximum Guests : </span>
                                </div>
                                <span className="text-gray-900">{maxGuests}</span>
                            </li>
                            <li className="w-full flex items-center justify-between">
                                <div className="flex items-center gap-1">
                                    <TbHomeDollar className="text-base" />
                                    <span>Price per night : </span>
                                </div>
                                <span className="text-gray-900">${pricePerNight.toFixed(2)}</span>
                            </li>
                            <li className="w-full flex items-center justify-between">
                                <div className="flex items-center gap-1">
                                    <IoBedOutline className="text-base" />
                                    <span>Bedrooms : </span>
                                </div>
                                <span className="text-gray-900">{bedrooms}</span>
                            </li>

                            <li className="w-full flex items-center justify-between">
                                <div className="flex items-center gap-1">
                                    <PiBathtub className="text-base" />
                                    <span>Bathrooms : </span>
                                </div>
                                <span className="text-gray-900">{bathrooms}</span>
                            </li>
                        </ul>
                    </div>

                    {/* product Sizes */}
                    <div className="w-full p-4 border border-gray-200 rounded-2xl space-y-2 bg-gray-100">
                        <h2 className="text-lg font-semibold text-black text-center md:text-justify">
                            Better to know before booking
                        </h2>

                        <ul className="flex flex-col items-center md:items-start gap-2 text-sm p-2 sm:p-4 text-gray-600 list-disc">
                            <li className="text-center md:text-justify">
                                after booking you will be able to interact with the owner
                            </li>
                            <li className="text-center md:text-justify">
                                for finalizing your booking you're gonna have to pay first
                            </li>
                            <li className="text-center md:text-justify">
                                after booking you'll be able to interact with owner via your booking pnanel
                            </li>
                            <li className="text-center md:text-justify">
                                you're gonna have to leave the place and hand in the keys the final Date at 8:30 AM
                            </li>
                            <li className="text-center md:text-justify">
                                you will be handed in the keys the day you booked the place at 11:00 AM
                            </li>
                            <li className="text-center md:text-justify">
                                you should hand the place in the way they handed in to you
                            </li>
                            <li className="text-center md:text-justify">
                                if you damage anything you will be charged extra for compensation
                            </li>
                        </ul>
                    </div>


                    {/* <div className="flex flex-col items-center lg:items-start gap-5 mt-2">
                        <h2 className="text-black font-sans font-bold text-2xl">Drink Size : </h2>

                        <div className="flex items-center gap-5">
                            {sizes.map((size, index) => (
                                <div className="flex flex-col items-center gap-2 product-size">
                                    <input type="radio" id={size} name="productSize" className="hidden" checked={activeSize == size} data-size={size} onChange={e => setActiveSize(e.target.dataset.size)} />
                                    <label htmlFor={size} className="w-16 h-16 rounded-full border border-[#1f1f1f] bg-[#0f0f0f] flex items-center justify-center cursor-pointer transition-all duration-200">
                                        <CiCoffeeCup className={`text-white text-${(index + 1) > 1 ? index + 1 : ''}xl`} />
                                    </label>
                                    <p className="text-white transition-all duration-200">{size}</p>
                                </div>
                            ))}
                        </div>
                    </div> */}
                    {/* <div className="w-full p-2 lg:p-2 lg:rounded-full rounded-4xl flex flex-col lg:flex-row items-center gap-3 lg:gap-2 border border-[#1f1f1f] bg-[#0f0f0f] mt-5"> */}

                    {/* Product Count */}
                    {/* {user ? (
                        <>
                            <div className="flex flex-col xs:flex-row items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={minusCount}
                                        className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-black text-white flex items-center justify-center cursor-pointer"
                                    >
                                        <FaMinus className="text-white text-xl md:text-2xl" />
                                    </button>
                                    <p className="text-4xl text-white">1</p>
                                    <button
                                        onClick={plusCount}
                                        className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-black text-white flex items-center justify-center cursor-pointer"
                                    >
                                        <TiPlus className="text-white text-xl md:text-2xl" />
                                    </button>
                                </div>
                                <div className="flex items-center gap-2 p-2 text-nowrap">
                                    <h2 className="text-white text-xl md:text-2xl font-bold">Price :</h2>
                                    <span className="text-gray-500 text-xl md:text-2xl">$<span className="text-white">2 </span></span>
                                </div>
                            </div>
                            <button
                                onClick={addProductToBasket}
                                className="w-full h-16 rounded-3xl lg:rounded-full bg-green-500 disabled:bg-green-300 text-white font-bold flex items-center justify-center cursor-pointer hover:bg-green-600 transition-all duration-200 lg:text-sm xl:text-base"
                                disabled={!user || isAdding}
                            >
                                {isAdding ? 'ADDING...' : 'ADD TO ORDERS'}
                            </button>
                        </>
                        ) : (
                        <Link href="/SignIn" className="w-full h-16 rounded-3xl lg:rounded-full bg-green-500 disabled:bg-green-300 text-white font-bold flex items-center justify-center cursor-pointer hover:bg-green-600 transition-all duration-200 lg:text-sm xl:text-base">Sign In To Your Account</Link>
                        )} */}
                    {/* </div> */}
                </div>
            </div>
            <Toaster
                position="top-left"
                reverseOrder={false}
            />
        </div>
    )
}

export default PropertyContent

