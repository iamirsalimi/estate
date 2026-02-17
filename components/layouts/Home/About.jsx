import React from 'react'
import Image from 'next/image'

function About() {
    return (
        <div id="About" className="container min-h-[90vh] lg:h-[90vh] mx-auto my-10 flex flex-col gap-5 p-2 rounded-4xl">
            <div className="flex flex-col gap-2">
                <h2 className="text-4xl md:text-7xl text-black font-bold text-center md:text-justify">About us</h2>
                <p className="text-gray-600 text-center md:text-justify">Lorem ipsum dolor sit amet consectetur, adipisicing elit. Sit, veritatis?</p>
            </div>
            <div className="h-full flex flex-col lg:flex-row items-start justify-center gap-5 p-2 rounded-4xl bg-gray-100">
                <div className="w-full lg:w-1/2 h-[50vh] lg:h-full rounded-3xl overflow-hidden relative">
                    <Image
                        src="/Images/35 Lovely Wooden Cottages Tucked into Nature.jpg"
                        fill={true}
                        className="w-full h-full object-center object-cover"
                        alt="About Image"
                    />
                </div>
                <div className="w-full lg:w-1/2 h-full flex flex-col gap-5 py-5">
                    <h3 className="text-3xl md:text-5xl text-black font-bold text-center lg:text-justify">
                        Custom Real Estate Help For Everyone
                    </h3>
                    <p className="text-gray-500 text-base md:text-xl text-center lg:text-justify">
                        Lorem ipsum dolor sit amet, consectetur adipisicing elit. Quos, tempore! Repellat, dolorum. Animi aliquid suscipit harum quaerat facere eos, laudantium impedit minima illum praesentium assumenda, error in ad debitis beatae saepe, dolor sit labore voluptatem. Repudiandae fugiat magnam similique, placeat modi vel fugit ratione, eligendi quae dicta alias corporis vero ipsum laborum maiores deleniti eaque.
                    </p>
                </div>
            </div>
        </div>
    )
}

export default About