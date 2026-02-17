import React, { useState } from 'react'

import { IoFilter } from "react-icons/io5";

function FilterForm({ bgFlag }) {
    const [activeFilterType, setActiveFilterType] = useState('City') // City or House or Residential or Apartment
    const [showModal, setShowModal] = useState(false)

    const hideModal = () => setShowModal(false)

    return (
        <>
            <div className={`${bgFlag ? 'bg-gray-100 w-full' : 'bg-white'} rounded-2xl p-5 flex flex-col gap-2 mt-5`}>
                <div
                    className="flex lg:hidden items-center justify-center gap-2 select-none cursor-pointer"
                    onClick={e => setShowModal(true)}
                >
                    <h2 className="text-lg text-black">Open Properties Filter Box</h2>
                    <span className="rounded-full bg-gray-200 p-2">
                        <IoFilter className="text-black" />
                    </span>
                </div>
                <div className="hidden lg:grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 gap-y-7 mt-5">
                    <div className="w-full relative select-none">
                        <input
                            type="text"
                            className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                            placeholder="Enter Type"
                        />
                        <span className={`absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black ${bgFlag ? 'bg-gray-100' : 'bg-white'} text-sm`}>Looking for</span>
                    </div>
                    <div className="w-full relative select-none">
                        <input
                            type="number"
                            className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                            placeholder="Enter Type"
                        />
                        <span className={`absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black ${bgFlag ? 'bg-gray-100' : 'bg-white'} text-sm`}>Price</span>
                    </div>
                    <div className="w-full relative select-none">
                        <input
                            type="text"
                            className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                            placeholder="Enter Type"
                        />
                        <span className={`absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black ${bgFlag ? 'bg-gray-100' : 'bg-white'} text-sm`}>Location</span>
                    </div>
                    <div className="w-full relative select-none">
                        <input
                            type="number"
                            className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                            placeholder="Enter Type"
                        />
                        <span className={`absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black ${bgFlag ? 'bg-gray-100' : 'bg-white'} text-sm`}>Number of rooms</span>
                    </div>
                </div>
                <div className="hidden lg:flex flex-col md:flex-row gap-5 items-center justify-between">

                    <div className="flex items-center justify-start gap-1">
                        <div className="text-black font-bold text-sm md:text-base text-nowrap">
                            Filter :
                        </div>

                        <div className="flex items-center gap-1">
                            <div className="">
                                <input
                                    type="radio"
                                    name="filterType"
                                    id="filterCity"
                                    className="hidden peer"
                                    data-filter="City"
                                    checked={activeFilterType == "City"}
                                    onChange={e => setActiveFilterType(e.target.dataset.filter)}
                                />
                                <label
                                    htmlFor="filterCity"
                                    className="text-gray-500 px-2 py-1 md:px-5 md:py-2 text-sm md:text-base border border-gray-400 rounded-3xl cursor-pointer peer-checked:bg-black peer-checked:text-white peer-checked:border-none transition-all select-none"
                                >City</label>
                            </div>
                            <div className="">
                                <input
                                    type="radio"
                                    name="filterType"
                                    id="filterHouse"
                                    className="hidden peer"
                                    data-filter="House"
                                    checked={activeFilterType == "House"}
                                    onChange={e => setActiveFilterType(e.target.dataset.filter)}
                                />
                                <label
                                    htmlFor="filterHouse"
                                    className="text-gray-500 px-2 py-1 md:px-5 md:py-2 text-sm md:text-base border border-gray-400 rounded-3xl cursor-pointer peer-checked:bg-black peer-checked:text-white peer-checked:border-none transition-all select-none"
                                >House</label>
                            </div>
                            <div className="">
                                <input
                                    type="radio"
                                    name="filterType"
                                    id="filterResidential"
                                    className="hidden peer"
                                    data-filter="Residential"
                                    checked={activeFilterType == "Residential"}
                                    onChange={e => setActiveFilterType(e.target.dataset.filter)}
                                />
                                <label
                                    htmlFor="filterResidential"
                                    className="text-gray-500 px-2 py-1 md:px-5 md:py-2 text-sm md:text-base border border-gray-400 rounded-3xl cursor-pointer peer-checked:bg-black peer-checked:text-white peer-checked:border-none transition-all select-none"
                                >Residential</label>
                            </div>
                            <div className="">
                                <input
                                    type="radio"
                                    name="filterType"
                                    id="filterApartment"
                                    className="hidden peer"
                                    data-filter="Apartment"
                                    checked={activeFilterType == "Apartment"}
                                    onChange={e => setActiveFilterType(e.target.dataset.filter)}
                                />
                                <label
                                    htmlFor="filterApartment"
                                    className="text-gray-500 px-2 py-1 md:px-5 md:py-2 text-sm md:text-base border border-gray-400 rounded-3xl cursor-pointer peer-checked:bg-black peer-checked:text-white peer-checked:border-none transition-all select-none"
                                >Apartment</label>
                            </div>
                        </div>
                    </div>

                    <button className="bg-black w-full md:w-fit px-5 py-2 text-sm xs:text-base rounded-3xl border border-black text-white hover:bg-white hover:text-black cursor-pointer transition-colors">Search Properties</button>
                </div>
            </div>

            <div className={`fixed w-full top-0 left-0 h-full z-50 flex lg:hidden items-center justify-center transition-all ${showModal ? 'visible' : 'invisible'} overflow-auto`}>
                <div className={`fixed w-full top-0 left-0 bg-black/65 backdrop-blur-lg min-h-screen transition-all duration-200 ${showModal ? 'opacity-100 visible' : 'opacity-0 invisible'}`} onClick={hideModal}></div>

                <div className={`w-[90%] sm:w-4/5 lg:w-1/3 fixed my-auto h-fit bg-white rounded-3xl flex flex-col gap-2 p-3  transition-all duration-200 ${showModal ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0'}`}>
                    <h2 className="text-2xl font-bold text-black">Find Your Dream Home</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 gap-y-7 mt-5">
                        <div className="w-full relative select-none">
                            <input
                                type="text"
                                className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                                placeholder="Enter Type"
                            />
                            <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-white text-sm">Looking for</span>
                        </div>
                        <div className="w-full relative select-none">
                            <input
                                type="number"
                                className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                                placeholder="Enter Type"
                            />
                            <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-white text-sm">Price</span>
                        </div>
                        <div className="w-full relative select-none">
                            <input
                                type="text"
                                className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                                placeholder="Enter Type"
                            />
                            <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-white text-sm">Location</span>
                        </div>
                        <div className="w-full relative select-none">
                            <input
                                type="number"
                                className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                                placeholder="Enter Type"
                            />
                            <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-white text-sm">Number of rooms</span>
                        </div>
                    </div>
                    <div className="flex flex-col lg:flex-row gap-5 items-center justify-between">
                        <div className="flex items-center justify-start gap-1 mt-2">
                            <div className="text-black font-bold text-sm md:text-base text-nowrap">
                                Filter :
                            </div>

                            <div className="flex items-center gap-1">
                                <div className="">
                                    <input
                                        type="radio"
                                        name="filterTypeModal"
                                        id="filterCityModal"
                                        className="hidden peer"
                                        data-filter="City"
                                        checked={activeFilterType == "City"}
                                        onChange={e => setActiveFilterType(e.target.dataset.filter)}
                                    />
                                    <label
                                        htmlFor="filterCityModal"
                                        className="text-gray-500 px-2 py-1 md:px-5 md:py-2 text-sm md:text-base border border-gray-400 rounded-3xl cursor-pointer peer-checked:bg-black peer-checked:text-white peer-checked:border-none transition-all select-none"
                                    >City</label>
                                </div>
                                <div className="">
                                    <input
                                        type="radio"
                                        name="filterTypeModal"
                                        id="filterHouse"
                                        className="hidden peer"
                                        data-filter="House"
                                        checked={activeFilterType == "House"}
                                        onChange={e => setActiveFilterType(e.target.dataset.filter)}
                                    />
                                    <label
                                        htmlFor="filterHouse"
                                        className="text-gray-500 px-2 py-1 md:px-5 md:py-2 text-sm md:text-base border border-gray-400 rounded-3xl cursor-pointer peer-checked:bg-black peer-checked:text-white peer-checked:border-none transition-all select-none"
                                    >House</label>
                                </div>
                                <div className="">
                                    <input
                                        type="radio"
                                        name="filterTypeModal"
                                        id="filterResidentialModal"
                                        className="hidden peer"
                                        data-filter="Residential"
                                        checked={activeFilterType == "Residential"}
                                        onChange={e => setActiveFilterType(e.target.dataset.filter)}
                                    />
                                    <label
                                        htmlFor="filterResidentialModal"
                                        className="text-gray-500 px-2 py-1 md:px-5 md:py-2 text-sm md:text-base border border-gray-400 rounded-3xl cursor-pointer peer-checked:bg-black peer-checked:text-white peer-checked:border-none transition-all select-none"
                                    >Residential</label>
                                </div>
                                <div className="">
                                    <input
                                        type="radio"
                                        name="filterTypeModal"
                                        id="filterApartmentModal"
                                        className="hidden peer"
                                        data-filter="Apartment"
                                        checked={activeFilterType == "Apartment"}
                                        onChange={e => setActiveFilterType(e.target.dataset.filter)}
                                    />
                                    <label
                                        htmlFor="filterApartmentModal"
                                        className="text-gray-500 px-2 py-1 md:px-5 md:py-2 text-sm md:text-base border border-gray-400 rounded-3xl cursor-pointer peer-checked:bg-black peer-checked:text-white peer-checked:border-none transition-all select-none"
                                    >Apartment</label>
                                </div>
                            </div>
                        </div>

                        <button className={`bg-black w-full lg:w-fit px-5 py-2 text-sm xs:text-base rounded-3xl ${bgFlag ? 'hover:bg-gray-100' : 'hover:bg-white'} border border-black text-white hover:text-black cursor-pointer transition-colors`}>Search Properties</button>
                    </div>
                </div>
            </div>
        </>
    )
}

export default FilterForm