import React from 'react'
import Image from 'next/image'

import FilterForm from '@/components/modules/FilterForm/FilterForm'

function Header() {
    return (
        <div id="Home" className="w-full min-h-screen relative">
            <Image
                src="/Images/35 Lovely Wooden Cottages Tucked into Nature.jpg"
                fill={true}
                className="w-screen h-full object-center object-cover"
                alt="Header Image"
            />
            <div className="max-h-[70vh] w-full absolute bottom-4 flex flex-col gap-5">
                <div className="container mx-auto">
                    <ul className="flex items-center justify-center md:justify-start gap-1 select-none mb-1 md:mb-0">
                        <li className="px-3 py-1 text-black bg-white rounded-3xl">House</li>
                        <li className="px-3 py-1 text-black bg-white rounded-3xl">Apartment</li>
                        <li className="px-3 py-1 text-black bg-white rounded-3xl">Residential</li>
                    </ul>

                    <div className="flex flex-col lg:flex-row items-end justify-start gap-2 select-none">
                        <h2 className="w-full lg:w-2/3 text-4xl md:text-7xl text-center md:text-justify text-white font-light">
                            Build Your Future, One Property at a Time
                        </h2>

                        <p className="w-full lg:w-1/3 text-sm md:text-xl text-center md:text-justify text-gray-200 font-light">
                            Build Your World, One Property at a Time.Build Your World, One Property at a Time.Build Your World, One Property at a Time.
                        </p>
                    </div>

                    <FilterForm />
                </div>
            </div>
        </div>
    )
}

export default Header