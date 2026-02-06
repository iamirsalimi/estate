import { useRef, useState } from "react";
import Image from "next/image";

import { Swiper, SwiperSlide, useSwiper } from "swiper/react";
import { motion, AnimatePresence } from 'motion/react'

import { Autoplay } from 'swiper/modules';

import SliderProperty from "@/components/modules/SliderProperty/SliderProperty";

import { IoIosArrowRoundBack } from "react-icons/io";
import { IoIosArrowRoundForward } from "react-icons/io";

import 'swiper/css';
import 'swiper/css/free-mode';
import 'swiper/css/pagination';


function TrendHouses() {
    const [activeIndex, setActiveIndex] = useState(1)
    let swiperRef = useRef(null)

    console.log(activeIndex)

    return (
        <div id="TrendProperties">
            <div className="container min-h-screen h-fit mt-20 pb-20 mx-auto flex flex-col items-start gap-10">
                <h3 className="text-3xl md:text-5xl text-center md:text-justify text-black font-bold">Your primary home might begin to feel left out.</h3>
                <div className="flex min-h-fit lg:h-[70vh] items-center justify-center gap-1 w-full h-full relative">
                    <Swiper
                        ref={swiperRef}
                        onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}
                        spaceBetween={20}
                        autoplay={{
                            delay: 5000,
                            disableOnInteraction: false,
                        }}
                        loop={true}
                        breakpoints={{
                            640: { slidesPerView: 1 }
                        }}
                        className="relative h-full w-full"
                    >

                        {[1, 2, 3, 4].map(index => (
                            <SwiperSlide>
                                <AnimatePresence key={activeIndex} mode="wait">
                                    <motion.div
                                        key={index}
                                        initial={{ opacity: 0, y: -40 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -40 }}
                                        transition={{
                                            duration: 0.6,
                                            delay: 0.4,
                                            ease: "easeOut",
                                        }}
                                        className="h-full"
                                    >
                                        <SliderProperty index={activeIndex} />
                                    </motion.div>
                                </AnimatePresence>
                            </SwiperSlide>
                        ))}


                    </Swiper>
                    {/* swiper btns */}
                    <div className="pl-7 absolute z-50 w-full -bottom-32 lg:w-1/2 lg:bottom-0 right-0 p-2 bg-white rounded-l-3xl">
                        <div className="flex flex-col md:flex-row items-center justify-center gap-2">
                            <p className="w-full md:w-3/4 text-gray-500 text-sm text-center md:text-justify">Whether it's creating a cozy corner for relaxation or transforming a small area into a workspace</p>
                            <div className="w-full md:w-1/4 flex items-center justify-center md:justify-end gap-2">
                                <button
                                    onClick={() => {
                                        swiperRef?.current.swiper.slidePrev()
                                        setActiveIndex(activeIndex == 1 ? 4 : activeIndex - 1)
                                    }}
                                    className="block p-2 rounded-full cursor-pointer border border-black bg-white hover:bg-black group transition-colors duration-200"
                                >
                                    <IoIosArrowRoundBack className="text-black group-hover:text-white transition-colors text-2xl" />
                                </button>
                                <button
                                    onClick={() => {
                                        swiperRef?.current.swiper.slideNext()
                                        setActiveIndex(activeIndex == 4 ? 1 : activeIndex + 1)
                                    }}
                                    className="block p-2 rounded-full cursor-pointer border border-black bg-white hover:bg-black group transition-colors duration-200"
                                >
                                    <IoIosArrowRoundForward className="text-black group-hover:text-white transition-colors text-2xl" />
                                </button>
                            </div>
                        </div>
                    </div>

                </div>

            </div>
        </div>
    )
}

export default TrendHouses