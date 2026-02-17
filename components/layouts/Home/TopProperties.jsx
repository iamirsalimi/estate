import React from 'react'
import Link from "next/link";

import PropertyCard from '@/components/modules/PropertyCard/PropertyCard'

import { IoIosArrowRoundForward } from "react-icons/io";


function TopProperties({properties}) {
    return (
        <div id="TopProperties" className="container mx-auto my-10 flex flex-col items-center md:items-start gap-3 md:gap-5 p-2 rounded-4xl">
            <h2 className="text-4xl md:text-7xl text-black font-bold text-center md:text-justify">Explore Our Premiere Houses</h2>
            <div className="w-full flex flex-col md:flex-row items-center justify-between gap-5">
                <p className="text-gray-600 text-center md:text-justify">Each listing offers unique features, Exceptional quality and prime locations. ensuring an exclusive living experience.</p>
                <Link href="/Properties" className="px-4 py-1 rounded-full text-white bg-black border border-black hover:bg-white hover:text-black  transition-colors flex items-center justify-center gap-2 text-nowrap cursor-pointer group">see all properties <IoIosArrowRoundForward className="text-white group-hover:text-black" /></Link>
            </div>

            <div className="mb-10 p-4 rounded-4xl w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 bg-gray-100">
                {properties.slice(0,9).map(property => (
                    <PropertyCard key={property._id} {...property} />
                ))}
            </div>
        </div>
    )
}

export default TopProperties