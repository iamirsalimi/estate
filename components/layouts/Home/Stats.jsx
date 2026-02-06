import React from 'react'

function Stats() {
    return (
        <div className="w-full bg-gray-100 py-5 mb-5 mt-16">
            <div className="container mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 items-center justify-evenly gap-2 select-none">
                <div className="flex flex-col items-center justify-center gap-2 text-black px-5 md:px-10">
                    <h3 className="font-bold text-2xl xs:text-3xl lg:text-7xl">100+</h3>
                    <p className="text-sm xs:text-base sm:text-lg text-gray-600 text-nowrap">satisfied clients</p>
                </div>
                <div className="flex flex-col items-center justify-center gap-2 text-black px-5 md:px-10">
                    <h3 className="font-bold text-2xl xs:text-3xl lg:text-7xl">20</h3>
                    <p className="text-sm xs:text-base sm:text-lg text-gray-600">properties</p>
                </div>
                <div className="flex flex-col items-center justify-center gap-2 text-black px-5 md:px-10">
                    <h3 className="font-bold text-2xl xs:text-3xl lg:text-7xl">5</h3>
                    <p className="text-sm xs:text-base sm:text-lg text-gray-600">cities</p>
                </div>
                <div className="flex flex-col items-center justify-center gap-2 text-black px-5 md:px-10">
                    <h3 className="font-bold text-2xl xs:text-3xl lg:text-7xl">200+</h3>
                    <p className="text-sm xs:text-base sm:text-lg text-gray-600">reviews</p>
                </div>
            </div>
        </div>
    )
}

export default Stats