import Image from 'next/image'

function SliderProperty({ }) {
    return (
        <div className="w-full h-full flex flex-col lg:flex-row items-center gap-4 lg:gap-7">
            <div className="w-full lg:min-w-1/2 lg:max-w-1/2 min-h-[50vh] h-full relative rounded-3xl overflow-hidden">
                <Image src="/Images/35 Lovely Wooden Cottages Tucked into Nature.jpg" fill={true} className="w-full h-full object-center object-cover" />
                <div className="absolute bottom-2 right-2 bg-black rounded-3xl p-1 flex items-center gap-1 w-24">
                    <div className="min-w-10 min-h-10 border-2 border-black rounded-full relative overflow-hidden">
                        <Image src="/Images/30+ Cozy Cottage Exteriors With Timeless Appeal.jpg" fill={true} className="w-full h-full object-center object-cover" />
                    </div>
                    <div className="min-w-10 min-h-10 border-2 border-black -left-5 rounded-full relative overflow-hidden">
                        <Image src="/Images/30+ Cozy Cottage Exteriors With Timeless Appeal.jpg" fill={true} className="w-full h-full object-center object-cover" />
                    </div>
                    <div className="min-w-10 min-h-10 border-2 border-black bg-white text-black -left-10 rounded-full relative flex items-center justify-center">
                        +2
                    </div>
                </div>
            </div>

            <div className="w-full lg:max-w-1/2 h-full flex flex-col items-center gap-2 lg:gap-5">
                <div className="grid grid-cols-1  sm:grid-cols-2 gap-2">
                    <div className="bg-gray-100 py-16 px-10 rounded-2xl flex flex-col items-center gap-2">
                        <h4 className="text-black text-center text-lg xs:text-xl sm:text-2xl">Big things can happen in small spaces</h4>
                        <p className="text-black/50 text-center text-sm sm:text-base">With thoughtful design and smart organization. you can maximize every inch making room for creativity</p>
                        <button className="px-3 py-1 rounded-full border border-gray-400 text-gray-500 hover:bg-black hover:text-white hover:border-black cursor-pointer transition-colors">
                            Details
                        </button>
                    </div>

                    <div className="bg-gray-100 h-[55vh] md:h-9/10 rounded-2xl flex flex-col gap-2">
                        <div className="min-h-1/2 max-h-1/2 rounded-t-2xl overflow-hidden relative">
                            <Image src="/Images/30+ Cozy Cottage Exteriors With Timeless Appeal.jpg" fill={true} className="w-full h-full object-center object-cover" />
                        </div>
                        <ul className="w-full h-full pb-3 flex flex-col items-center gap-1">
                            <li className="px-4 w-full flex items-center justify-between gap-2 text-lg">
                                <span className="text-black">
                                    Rooms :
                                </span>
                                <span>3</span>
                            </li>
                            <li className="px-4 w-full flex items-center justify-between gap-2 text-lg">
                                <span className="text-black">
                                    meterage :
                                </span>
                                <span>90<span className="text-gray-500">m<sup>2</sup></span></span>
                            </li>
                            <li className="px-4 w-full flex items-center justify-between gap-2 text-lg">
                                <span className="text-black">
                                    Pricing :
                                </span>
                                <span><span className="text-gray-500">$</span>3500</span>
                            </li>
                            <button className="py-2 px-4 w-fit border border-black bg-black text-white hover:bg-white  hover:text-black transition-colors rounded-full cursor-pointer !mt-auto">Explore Properties</button>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default SliderProperty