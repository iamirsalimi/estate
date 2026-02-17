import React, { useState, useEffect } from 'react'
import Head from 'next/head';
import toast, { Toaster } from 'react-hot-toast';
import Link from 'next/link';

import AdminPanelSideBar from '@/components/modules/AdminPanelSideBar/AdminPanelSideBar';
import DeleteModal from '@/components/modules/deleteModal/DeleteModal'

import { verifyRefreshToken } from '@/src/utils/auth';
import { autoFetch } from '@/utils/autoFetch';

import { MdKeyboardArrowLeft } from "react-icons/md";
import { MdEdit } from "react-icons/md";
import { FaEye } from "react-icons/fa";
import { LuTrash2 } from "react-icons/lu";

let toastId = null;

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
        let properties = await Properties.find({}).populate('owner').populate('comments').lean();
        let announcements = await Announcements.find({ $or: [{ target: 'ALL' }, { user: user._id }] }).sort({ createdAt: -1 })

        if (['USER', 'OWNER'].includes(user.role)) {
            return {
                redirect: { destination: '/p-user' }
            }
        }

        return {
            props: {
                user: JSON.parse(JSON.stringify(user)),
                properties: JSON.parse(JSON.stringify(properties)),
                announcements: JSON.parse(JSON.stringify(announcements)),
            }
        }
    } catch (err) {
        return {
            props: {

            }
        }
    }
}

function AllProducts({ user, properties: allProperties, announcements }) {
    const [properties, setProperties] = useState(allProperties)
    const [filteredProperties, setFilteredProperties] = useState(properties)
    const [search, setSearch] = useState('') // username or email
    const [filterType, setFilterType] = useState('title') // title or isAvailable or is not available or category
    const [filterProductsCategory, setFilterProductsCategory] = useState('COLD') // COLD or HOT or SPECIAL
    const [showModal, setShowModal] = useState(false)
    const [propertyObj, setPropertyObj] = useState(null)
    const [isDeleting, setIsDeleting] = useState(false)
    const [getProperties, setGetProperties] = useState(false)
    const [isPending, setIsPending] = useState(null) // at first when it's just loaded the value is "null" but after that id it requires updating table it will be changed into "true" or "false"

    const getMonth = date => {
        // console.log(date)
        if (!date) return ''
        let registerDate = new Date(date)

        let day = registerDate.getDate();
        let month = registerDate.getMonth() + 1;
        let year = registerDate.getFullYear();

        let hours = registerDate.getHours() < 10 ? `0${registerDate.getHours()}` : registerDate.getHours();
        let minute = registerDate.getMinutes() < 10 ? `0${registerDate.getMinutes()}` : registerDate.getMinutes();

        return `${day < 10 ? `0${day}` : day}/${month < 10 ? `0${month}` : month}/${year} ${hours}:${minute}`
    }

    const deleteHandler = async () => {
        try {
            setIsDeleting(true)
            setShowModal(true)
            toastId = toast.loading('deleting product')

            let res = await autoFetch(`/api/property/${propertyObj._id}`, {
                method: "DELETE"
            })

            if (res.status == 204) {
                setIsPending(true)
                setGetProperties(prev => !prev)
                toast.dismiss(toastId)
                toast.success('property deleted successfully')
            }
        } catch (err) {
            toast.dismiss(toastId)
            toast.error(err.message)
            console.log(err)
        } finally {
            setIsDeleting(false)
            setShowModal(false)
            setIsPending(false)
        }
    }

    const getPropertiesHandler = async () => {
        try {
            let res = await autoFetch('/api/property')

            let propertiesData = await res.json()

            if (res.status == 200) {
                setProperties(propertiesData)
                setFilteredProperties(propertiesData)
            }

        } catch (err) {
            console.log(err)
        } finally {
            setIsPending(false)
        }
    }

    const getAmenities = (amenities) => {
        const allAmenities = Object.entries(amenities?.predefined || {}).reduce((prev , cur) => {
            if(cur[0]){
                return [...prev , String([cur[0]])]
            }   
            return [...prev]
        } , []).concat(amenities?.custom || [])
    
        return allAmenities.join(',')
    }

    useEffect(() => {
        switch (filterType) {
            case "title": {
                if (search.trim()) {
                    setFilteredProperties(properties.filter(product => product.title.toLowerCase().includes(search.toLowerCase())))
                } else {
                    setFilteredProperties(properties)
                }
                break;
            }

            case "owner": {
                if (search.trim()) {
                    setFilteredProperties(properties.filter(product => product.owner.username.toLowerCase().includes(search.toLowerCase())))
                } else {
                    setFilteredProperties(properties)
                }
                break;
            }

            case "available": {
                setFilteredProperties(properties.filter(product => product.isAvailable))
                break;
            }

            case "notAvailable": {
                setFilteredProperties(properties.filter(product => !product.isAvailable))
                break;
            }

            case "inSlider": {
                setFilteredProperties(properties.filter(product => product.sliderFlag))
                break;
            }

            default: {
                setFilteredProperties(properties)
            }
        }
    }, [search, filterType])

    useEffect(() => {
        if (isPending != null) {
            setIsPending(true)
            getPropertiesHandler()
        }
    }, [getProperties])

    return (
        <div className="flex gap-5 min-h-screen pb-20 md:pb-10 lg:pb-0">
            <AdminPanelSideBar user={user} announcements={announcements} />
            <Head>
                <title>Ever Green | Properties</title>
            </Head>
            <div className="w-full lg:w-3/4 min-h-screen h-full ml-auto p-4 flex flex-col gap-7 bg-white">

                <div className="w-full flex flex-row items-center justify-between">
                    <Link href="/" className="flex items-center p-1 xs:p-2 rounded-xl border border-gray-300 bg-white text-gray-600 cursor-pointer transition-all">
                        <MdKeyboardArrowLeft className="stroke-white text-xl xs:text-2xl" />
                        <span className="text-xs xs:text-sm">Return to Home Page</span>
                    </Link>
                    <span className="text-black font-bold text-xs xs:text-sm sm:text-base">Properties</span>
                </div>

                <div className="flex flex-col items-center justify-center gap-2">

                    <div className="flex flex-col-reverse md:flex-row items-center md:justify-between gap-9 md:gap-2 w-full border border-gray-300 p-4 pt-10 rounded-3xl bg-gray-200">
                        <Link href='/p-admin/properties/addProperty' className="p-3 w-full md:w-fit rounded-2xl cursor-pointer bg-amber-500 hover:bg-amber-600 transition-colors text-black font-bold self-start text-nowrap -mt-5 md:mt-0">Add New Property</Link>
                        <div className="w-full relative select-none">
                            <input
                                type="text"
                                className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-100 disabled:bg-gray-200 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors text-sm md:text-base"
                                value={search}
                                onChange={e => setSearch(e.target.value.trim())}
                                placeholder={['available', 'notAvailable' , 'inSlider'].includes(filterType) ? `${filterType} Property ...` : ` product's ${filterType == 'owner' ? `User Username` : 'title'}...`}
                                disabled={['available', 'notAvailable' , 'inSlider'].includes(filterType)}
                            />
                            <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0  px-2 bg-gray-200 text-gray-500">Search</span>
                        </div>

                        <div className="relative w-full md:w-fit">
                            <select
                                id="filterSelect"
                                className="p-4 w-full rounded-full text-gray-600 border border-gray-300 bg-gray-100"
                                value={filterType}
                                onChange={e => setFilterType(e.target.value)}
                            >
                                <option value="title">title</option>
                                <option value="owner">Owner Username</option>
                                <option value="available">Is Available</option>
                                <option value="notAvailable">Is not Available</option>
                                <option value="inSlider">In Slider</option>
                            </select>
                            <label
                                htmlFor='filterSelect'
                                className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0  px-2 bg-gray-200 text-gray-500"
                            >Filter Type</label>
                        </div>
                    </div>
                    <div className="w-full min-h-[65vh] max-h-[65vh] py-3 px-2 rounded-3xl border border-gray-300 bg-gray-200 overflow-auto">

                        <table className="w-full">
                            <thead className="min-w-full">
                                <tr className="py-1 px-2">
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">index</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">Title</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">Owner</th>
                                    <th className="py-1 pb-3 px-2 text-sm text-gray-600 min-w-32">Amenities</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">Price Per Night</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">IsAvailable</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">Slider Flag</th>
                                    <th className="text-nowrap py-1 pb-3 px-2 text-sm text-gray-600">Comments</th>
                                    <th className="py-1 pb-3 px-2 text-sm text-gray-600">Action</th>
                                </tr>
                            </thead>
                            <tbody className="text-center pt-4">
                                {!isPending && filteredProperties?.length > 0 && filteredProperties.map((property, index) => (
                                    <tr key={property?._id} className="py-1 px-2 text-center text-gray-600  hover:text-black hover:bg-black/5 transition-colors select-none" >
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{index + 1}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{property?.title}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">
                                            <Link href={`/p-admin/owners/${property.owner.username}`} className="underline">
                                                {property?.owner.username}
                                            </Link>
                                        </td>
                                        <td className="py-1 pb-3 px-2 text-sm">{getAmenities(property.amenities)}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">${property?.pricePerNight.toFixed(2)}</td>
                                        <td className={`text-nowrap py-1 pb-3 px-2 text-sm ${property?.isAvailable ? 'text-green-500' : 'text-red-500'}`}>{property?.isAvailable ? 'true' : 'false'}</td>
                                        <td className={`text-nowrap py-1 pb-3 px-2 text-sm ${property?.sliderFlag ? 'text-green-500' : 'text-red-500'}`}>{property?.sliderFlag ? 'true' : 'false'}</td>
                                        <td className="text-nowrap py-1 pb-3 px-2 text-sm">{property.comments.length}</td>
                                        <td className="py-1 pb-3 px-2 text-sm flex items-center justify-center gap-1">
                                            <a
                                                href={`/p-admin/properties/editProperty/${property?.slug}`}
                                                className="inline-flex items-center gap-1 p-1 rounded-md cursor-pointer bg-sky-500/10 hover:bg-sky-500 transition-colors group"
                                            >
                                                <MdEdit className="text-sky-500 group-hover:text-white transition-all" />
                                                <span className="text-sky-500 group-hover:text-white transition-colors ">edit</span>
                                            </a>
                                            <a
                                                href={`/p-admin/properties/${property?.slug}`}
                                                className="inline-flex items-center gap-1 p-1 lg:px-2 rounded-md cursor-pointer bg-green-500/10 hover:bg-green-500 transition-colors group"
                                            >
                                                <FaEye className="text-green-500 group-hover:text-white transition-all" />
                                                <span className="text-green-500 group-hover:text-white transition-colors ">details</span>
                                            </a>

                                            <button
                                                className="inline-flex items-center gap-1 p-1 lg:px-2 rounded-md cursor-pointer bg-red-500/10 hover:bg-red-500 transition-colors group"
                                                onClick={e => {
                                                    setPropertyObj(property);
                                                    setShowModal(true);
                                                }}
                                            >
                                                <LuTrash2 className="text-red-500 group-hover:text-white transition-all" />
                                                <span className="text-red-500 group-hover:text-white transition-colors">Delete</span>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {!isPending && filteredProperties?.length == 0 && (
                            <div className="text-center text-black my-auto mt-36">there is no property with {['title' , 'owner'].includes(filterType)  ? `"${search}" ${filterType}` : `${filterType} property`}</div>
                        )}

                        {isPending && (
                            <div className="text-center text-black my-auto mt-36">loading new Properties data ...</div>
                        )}
                    </div>
                </div >
            </div >
            <DeleteModal showModal={showModal} setShowModal={setShowModal} title={propertyObj?.title} deleteHandler={deleteHandler} isDeleting={isDeleting} />
            <Toaster
                position="top-right"
                reverseOrder={false}
            />
        </div >
    )
}

AllProducts.noLayout = true

export default AllProducts