import React, { useState, useEffect, useRef } from 'react'
import Head from 'next/head';
import Image from 'next/image';
import Link from 'next/link';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup'
import toast, { Toaster } from 'react-hot-toast';

import AdminPanelSideBar from '@/components/modules/AdminPanelSideBar/AdminPanelSideBar';

import { MdKeyboardArrowLeft } from "react-icons/md";
import { BiMoviePlay } from "react-icons/bi";

import { verifyRefreshToken } from '@/src/utils/auth';
import { autoFetch } from '@/utils/autoFetch';
import { useRouter } from 'next/router';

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

        if (['USER', 'OWNER'].includes(user.role)) {
            return {
                redirect: { destination: '/p-user' }
            }
        }

        let { slug } = context.query

        let property = await Properties.findOne({ slug }).populate('owner');
        let properties = await Properties.find({});
        let users = await Users.find({});
        let announcements = await Announcements.find({ $or: [{ target: 'ALL' }, { user: user._id }] }).sort({ createdAt: -1 })

        if (!property) {
            return {
                redirect: { destination: '/p-admin/properties' }
            }
        }

        return {
            props: {
                user: JSON.parse(JSON.stringify(user)),
                users: JSON.parse(JSON.stringify(users)),
                announcements: JSON.parse(JSON.stringify(announcements)),
                property: JSON.parse(JSON.stringify(property)),
                properties: JSON.parse(JSON.stringify(properties))
            }
        }
    } catch (err) {
        return {
            props: {

            }
        }
    }
}


function AddProperty({ user, users, property, properties, announcements }) {
    const [amenityText, setAmenityText] = useState('')
    const [amenities, setAmenities] = useState([])
    const [wifi, setWifi] = useState(false)
    const [parking, setParking] = useState(false)
    const [kitchen, setKitchen] = useState(false)
    const [isAvailable, setIsAvailable] = useState(true)
    const [sliderFlag, setSliderFlag] = useState(false)
    const [airConditioning, setAirConditioning] = useState(false)
    const [isUpdating, setIsUpdating] = useState(false)
    const [images, setImages] = useState([])
    const [deletedImages, setDeletedImages] = useState([])
    const [file, setFile] = useState(null)
    const [files, setFiles] = useState(null)

    // let file = useRef(null)
    // let files = useRef(null)

let router = useRouter()

    const schema = yup.object().shape({
        title: yup.string().required('title is mandatory'),
        slug: yup.string().required('slug is mandatory'),
        owner: yup.string().required('owner is mandatory'),
        description: yup.string().required('description is mandatory'),
        pricePerNight: yup
            .number()
            .min(0, 'Price Per Night should be more than 0')
            .required('Price Per Night is mandatory')
        ,
        maxGuests: yup
            .number()
            .min(1, 'Max Guests should be more than 1')
            .required('Max Guests is mandatory')
        ,
        bathrooms: yup
            .number()
            .min(0, 'bathrooms should be more than 0')
            .required('bathrooms is mandatory')
        ,
        bedrooms: yup
            .number()
            .min(0, 'bedrooms should be more than 0')
            .required('bedrooms is mandatory')
        ,
        province: yup
            .string()
            .required('province is mandatory')
        ,
        city: yup
            .string()
            .required('city is mandatory')
        ,
        address: yup
            .string()
            .required('address is mandatory')
        ,
        amenities: yup.array().notRequired(),
    })

    let {
        register,
        handleSubmit,
        setValue,
        watch,
        setError,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(schema),
    });

    const errorNotify = text => {
        toast.error(text)
    }

    const addAmenity = e => {
        e.preventDefault();
        let allAmenities = new Set(amenities)
        allAmenities.add(amenityText)
        setAmenityText('')
        setAmenities([...allAmenities])
        setValue('amenities', [...amenities, amenityText], { shouldValidate: true })
    }

    const removeAmenity = (e, amenity) => {
        e.preventDefault();
        let allAmenities = new Set(amenities)
        allAmenities.delete(amenity)

        setAmenities(allAmenities)

        setAmenities([...allAmenities])
        setValue('amenities', [...allAmenities], { shouldValidate: true })
    }

    const updatePropertyHandler = async (data) => {
        let isSlugExist = properties.find(property => property.slug == data.slug)
        let ownerObj = users.find(user => user.username == data.owner)

        if (isSlugExist && isSlugExist._id != property._id) {
            toast.error('this slug is already in use please choose another one')
            return false;
        }

        if (!ownerObj) {
            toast.error('this username is not exist , please enter the right username')
            return false;
        }

        let newProperty = new FormData();

        toastId = toast.loading('updating property')
        setIsUpdating(true)

        if (images.length == 0 && !files) {
            toast.error('property images file is mandatory')
            return false;
        }

        if(file){
            newProperty.append('coverImage', file)
        }
        if(files){
            files.forEach(file => {
                newProperty.append('images', file)
            })
        }
        newProperty.append('deletedImages', JSON.stringify(deletedImages))
        newProperty.append('title', data.title)
        newProperty.append('slug', data.slug.trim().split(' ').join('-'))
        newProperty.append('owner', ownerObj._id)
        newProperty.append('description', data.description)
        newProperty.append('pricePerNight', data.pricePerNight)
        newProperty.append('maxGuests', data.maxGuests)
        newProperty.append('bathrooms', data.bathrooms)
        newProperty.append('bedrooms', data.bedrooms)
        newProperty.append('sliderFlag', sliderFlag)
        newProperty.append('isAvailable', isAvailable)
        newProperty.append('location', JSON.stringify({
            province: data.province,
            city: data.city,
            address: data.address,
        }))
        newProperty.append('amenities', JSON.stringify({
            predefined: {
                wifi,
                parking,
                kitchen,
                airConditioning
            },
            custom: [...amenities]
        }))

        console.log(newProperty)
        try {
            let res = await autoFetch(`/api/property/${property._id}`, {
                method: "PUT",
                body: newProperty
            }, true)

            let resData = await res.json();

            if (res.status == 400) {
                toast.dismiss(toastId)
                toast.error(resData.message)
            }

            if (res.status == 200) {
                toast.dismiss(toastId)

                toast.success('property has updated successfully')
                router.push('/p-admin/properties')
            }
        } catch (err) {
            toast.dismiss(toastId)
            toast.error(err.message)
            console.log(err)
        } finally {
            setIsUpdating(false)
        }
    }

    useEffect(() => {
        setValue('title', property.title)
        setValue('slug', property.slug)
        setValue('owner', property.owner.username)
        setValue('description', property.description)
        setValue('pricePerNight', property.pricePerNight)
        setValue('maxGuests', property.maxGuests)
        setValue('bathrooms', property.bathrooms)
        setValue('bedrooms', property.bedrooms)
        setValue('sliderFlag', sliderFlag)
        setValue('bathrooms', property.bathrooms)
        setValue('province', property.location.province)
        setValue('city', property.location.city)
        setValue('address', property.location.address)
        setWifi(property.amenities.predefined.wifi)
        setKitchen(property.amenities.predefined.Kitchen)
        setParking(property.amenities.predefined.Parking)
        setAirConditioning(property.amenities.predefined.AirConditioning)
        setAmenities(property.amenities.custom)
        setImages(property.images)
        setIsAvailable(property.isAvailable)
        setSliderFlag(property.sliderFlag)
    }, [])


    return (
        <div className="w-full lg:w-3/4 min-h-screen pb-20 md:pb-10 lg:pb-0 flex flex-col gap-7 bg-white ml-auto p-4 pb-32">
            <AdminPanelSideBar user={user} announcements={announcements} />
            <Head>
                <title>Ever Green | Update Property</title>
            </Head>

            <div className="w-full flex flex-row items-center justify-between">
                <Link href="/" className="flex items-center p-1 xs:p-2 rounded-xl border border-gray-300 bg-white text-gray-600 cursor-pointer transition-all">
                    <MdKeyboardArrowLeft className="stroke-white text-xl xs:text-2xl" />
                    <span className="text-xs xs:text-sm">Return to Home Page</span>
                </Link>
                <span className="text-black font-bold text-xs xs:text-sm sm:text-base">Update Property</span>
            </div>

            {/* Update Profile guideLines */}
            <ul className="flex flex-col gap-2 text-sm p-5 rounded-2xl border border-gray-300 bg-gray-200 text-gray-600 list-disc pl-5">
                <li>
                    all fields are required
                </li>
                <li>
                    slug must be unique
                </li>
                <li>
                    please enter the right owner username so you won't face any problem later
                </li>
            </ul>

            <form className="min-h-screen h-full mb-16 grid grid-cols-1 md:grid-cols-2 gap-y-9 gap-x-3 border border-gray-300 bg-gray-200 px-5 pt-12 pb-4 rounded-3xl" onSubmit={handleSubmit(updatePropertyHandler)}>
                {/* title */}
                <div className="w-full relative select-none">
                    <input
                        type="text"
                        className="w-full rounded-xl p-3 border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors"
                        {...register('title')}
                    />
                    <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0 bg-gray-200 text-gray-600">title</span>
                    {errors?.title && (
                        <span className="text-red-500 text-sm">{errors.title.message}</span>
                    )}
                </div>

                {/* slug */}
                <div className="w-full relative select-none">
                    <input
                        type="text"
                        className="w-full rounded-xl p-3 border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors"
                        {...register('slug')}
                    />
                    <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0 bg-gray-200 text-gray-600">slug</span>
                    {errors?.slug && (
                        <span className="text-red-500 text-sm">{errors.slug.message}</span>
                    )}
                </div>


                {/* owner */}
                <div className="w-full relative select-none">
                    <input
                        type="text"
                        className="w-full resize-none rounded-xl p-3 border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors"
                        {...register('owner')}
                    />
                    <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0 bg-gray-200 text-gray-600">owner</span>
                    {errors?.owner && (
                        <span className="text-red-500 text-sm">{errors.owner.message}</span>
                    )}
                </div>

                {/* amenities */}
                <div className="w-full relative select-none">
                    <div className="flex items-center gap-1">
                        <input
                            type="text"
                            className="w-full rounded-xl p-3 border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors"
                            value={amenityText}
                            onChange={e => setAmenityText(e.target.value)}
                        />
                        <button
                            className="text-black bg-amber-500 hover:bg-amber-600 transition-colors font-bold rounded-xl py-3 px-4 cursor-pointer"
                            onClick={addAmenity}
                        >Add</button>
                    </div>
                    <div className=" w-full flex items-center gap-1 flex-wrap">
                        {amenities.map((amenity, index) => (
                            <div key={index} className="pl-1 py-1 mt-2 w-fit flex items-center justify-center gap-2 rounded-xl text-black border border-black text-sm">
                                <span>{amenity}</span>
                                <button
                                    onClick={e => removeAmenity(e, amenity)}
                                    className="cursor-pointer p-1 rounded-xl hover:bg-black/5 transition-colors duration-200"
                                >
                                    <svg
                                        xmlns="http://www.w3.org/2000/svg"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        strokeWidth={1.5}
                                        stroke="currentColor"
                                        className="size-6 text-black text-sm"
                                        initial={{ opacity: 0, y: 30 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: 0.55, duration: 0.4 }}
                                    >
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M6 18 18 6M6 6l12 12"
                                        />
                                    </svg>
                                </button>
                            </div>
                        ))}
                    </div>
                    <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0 bg-gray-200 text-gray-600">amenities</span>
                    {errors?.amenities && (
                        <span className="text-red-500 text-sm">{errors.amenities.message}</span>
                    )}
                </div>
                {/* maxGuests */}
                <div className="md:col-start-1 md:col-end-3 w-full relative select-none">
                    <input
                        type="number"
                        className="w-full rounded-xl p-3 border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors"
                        min={1}
                        {...register('maxGuests')}
                    />
                    <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0 bg-gray-200 text-gray-600">Max Guests</span>
                    {errors?.maxGuests && (
                        <span className="text-red-500 text-sm">{errors.maxGuests.message}</span>
                    )}
                </div>

                {/* house details */}
                <div className="col-start-1 col-end-3 md:col-start-1 md:col-end-3 grid grid-cols-1 md:grid-cols-3 gap-y-9 gap-4">
                    {/* pricePerNight */}
                    <div className="w-full relative select-none">
                        <input
                            type="number"
                            className="w-full rounded-xl p-3 border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors"
                            step={0.1}
                            {...register('pricePerNight')}
                        />
                        <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0 bg-gray-200 text-gray-600">pricePerNight</span>
                        {errors?.pricePerNight && (
                            <span className="text-red-500 text-sm">{errors.pricePerNight.message}</span>
                        )}
                    </div>
                    {/* bathrooms */}
                    <div className="w-full relative select-none">
                        <input
                            type="number"
                            className="w-full rounded-xl p-3 border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors"
                            {...register('bathrooms')}
                        />
                        <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0 bg-gray-200 text-gray-600">bathrooms</span>
                        {errors?.bathrooms && (
                            <span className="text-red-500 text-sm">{errors.bathrooms.message}</span>
                        )}
                    </div>
                    {/* bedrooms */}
                    <div className="w-full relative select-none">
                        <input
                            type="number"
                            className="w-full rounded-xl p-3 border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors"
                            {...register('bedrooms')}
                        />
                        <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0 bg-gray-200 text-gray-600">bedrooms</span>
                        {errors?.bedrooms && (
                            <span className="text-red-500 text-sm">{errors.bedrooms.message}</span>
                        )}
                    </div>
                </div>
                {/* house location */}
                <div className="col-start-1 col-end-3 md:col-start-1 md:col-end-3 grid grid-cols-1 md:grid-cols-3 gap-y-9 gap-4">
                    {/* province */}
                    <div className="w-full relative select-none">
                        <input
                            type="text"
                            className="w-full rounded-xl p-3 border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors"
                            {...register('province')}
                        />
                        <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0 bg-gray-200 text-gray-600">province</span>
                        {errors?.province && (
                            <span className="text-red-500 text-sm">{errors.province.message}</span>
                        )}
                    </div>
                    {/* city */}
                    <div className="w-full relative select-none">
                        <input
                            type="text"
                            className="w-full rounded-xl p-3 border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors"
                            {...register('city')}
                        />
                        <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0 bg-gray-200 text-gray-600">city</span>
                        {errors?.city && (
                            <span className="text-red-500 text-sm">{errors.city.message}</span>
                        )}
                    </div>
                    {/* address */}
                    <div className="w-full relative select-none">
                        <input
                            type="text"
                            className="w-full rounded-xl p-3 border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors"
                            {...register('address')}
                        />
                        <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0 bg-gray-200 text-gray-600">address</span>
                        {errors?.address && (
                            <span className="text-red-500 text-sm">{errors.address.message}</span>
                        )}
                    </div>
                </div>

                {/* description */}
                <div className="md:col-start-1 md:col-end-3 w-full relative select-none">
                    <textarea
                        className="w-full min-h-28 resize-none rounded-xl p-3 border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors"
                        {...register('description')}
                    ></textarea>
                    <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-0 bg-gray-200 text-gray-600">description</span>
                    {errors?.description && (
                        <span className="text-red-500 text-sm">{errors.description.message}</span>
                    )}
                </div>

                {/* predefined amenities */}
                <div className="md:col-start-1 md:col-end-3 flex items-center justify-center gap-2">
                    <div className="w-full relative select-none flex items-center justify-center gap-2">
                        <input
                            type="checkbox"
                            id="wifiAmenity"
                            name="predefinedAmenities"
                            className=""
                            checked={wifi}
                            onChange={e => setWifi(e.target.checked)}
                        />
                        <label htmlFor="wifiAmenity" className="text-gray-600 peer-checked:text-sky-500 transition-all">Wifi</label>
                    </div>
                    <div className="w-full relative select-none flex items-center justify-center gap-2">
                        <input
                            type="checkbox"
                            id="parkingAmenity"
                            name="predefinedAmenities"
                            className=""
                            checked={parking}
                            onChange={e => setParking(e.target.checked)}
                        />
                        <label htmlFor="parkingAmenity" className="text-gray-600 peer-checked:text-sky-500 transition-all">Parking</label>
                    </div>
                    <div className="w-full relative select-none flex items-center justify-center gap-2">
                        <input
                            type="checkbox"
                            id="kitchen"
                            name="predefinedAmenities"
                            className=""
                            checked={kitchen}
                            onChange={e => setKitchen(e.target.checked)}
                        />
                        <label htmlFor="kitchen" className="text-gray-600 peer-checked:text-sky-500 transition-all">Kitchen</label>
                    </div>
                    <div className="w-full relative select-none flex items-center justify-center gap-2">
                        <input
                            type="checkbox"
                            id="airConditioningPredefined"
                            name="predefinedAmenities"
                            className=""
                            checked={airConditioning}
                            onChange={e => setAirConditioning(e.target.checked)}
                        />
                        <label htmlFor="airConditioningPredefined" className="text-gray-600 peer-checked:text-sky-500 transition-all">Air Conditioning</label>
                    </div>
                </div>

                {/* file */}
                <div className="md:col-start-1 md:col-end-3 w-full relative select-none mt-5">
                    <input
                        type="file"
                        // ref={file}
                        id="propertyCoverImageFile"
                        className="hidden"
                        // value={file}
                        onChange={e => setFile(e.target.files[0])}
                        accept="image/*"
                    />

                    <label htmlFor="propertyCoverImageFile" className="w-full min-h-52 flex flex-col items-center justify-center gap-2 cursor-pointer rounded-3xl border-2 border-dashed border-gray-300 bg-gray-100">
                        <div className="flex flex-col items-center justify-center gap-1">
                            <BiMoviePlay className="text-black text-xl" />
                            <h2 className="text-black font-bold">Import Image</h2>
                            <span className="text-gray-500 text-sm text-center">this property already has an image , for checking it you can visit <Link href={`/p-admin/properties/${property?.slug}`} className="underline">property details</Link> page , if you want to change that , just add your image and update product , it will remove the other picture automatically</span>
                        </div>
                        {file && (
                            <div className="text-gray-600">{file.name}</div>
                        )}
                    </label>
                    <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-1/2 -translate-x-1/2 bg-gray-200 text-gray-600">Cover Image</span>
                </div>

                {/* files */}
                <div className="md:col-start-1 md:col-end-3 w-full relative select-none">
                    <input
                        type="file"
                        // ref={files}
                        id="propertyImagesFile"
                        className="hidden"
                        // value={file}
                        onChange={e => setFiles(Array.from(e.target.files))}
                        accept="image/*"
                        multiple={true}
                    />

                    <label htmlFor="propertyImagesFile" className="w-full min-h-52 flex flex-col items-center justify-center gap-2 cursor-pointer rounded-3xl border-2 border-dashed border-gray-300 bg-gray-100">
                        <div className="flex items-center justify-center gap-1">
                            <BiMoviePlay className="text-black text-xl" />
                            <h2 className="text-black font-bold">Import Image</h2>
                        </div>
                        {files && (
                            <div className="text-gray-600 flex flex-col items-center text-xs gap-2">{files?.map(file => <span>{file.name}</span>)}</div>
                        )}
                    </label>
                    <span className="absolute peer-focus:text-sky-500 transition-all -top-7 left-1/2 -translate-x-1/2 bg-gray-200 text-gray-600">Images</span>
                </div>
                {images.length > 0 && (
                    <div className="md:col-start-1 md:col-end-3 w-full bg-gray-100 p-2 rounded-2xl flex items-center justify-center gap-5">
                        {images.map((image, index) => (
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
                                <div
                                    className="absolute bottom-1 right-1/2 translate-x-1/2 text-black bg-white hover:bg-red-500 hover:text-white font-bold transition-colors p-1 rounded-3xl text-center cursor-pointer w-[calc(100%-10px)]"
                                    onClick={e => {
                                        setImages(prev => prev.filter(imageItem => imageItem._id != image._id))
                                        setDeletedImages(prev => [...prev, index])
                                    }}
                                >Remove</div>
                            </div>
                        ))}
                    </div>
                )}

                <div className="md:col-start-1 md:col-end-3 flex items-center justify-center gap-2">
                    <div className="w-full relative select-none flex items-center justify-center gap-2">
                        <input
                            type="checkbox"
                            id="sliderFlag"
                            className=""
                            checked={sliderFlag}
                            onChange={e => setSliderFlag(e.target.checked)}
                        />
                        <label htmlFor="sliderFlag" className="text-gray-600 peer-checked:text-sky-500 transition-all">Is In Slider</label>
                    </div>
                    <div className="w-full relative select-none flex items-center justify-center gap-2">
                        <input
                            type="checkbox"
                            id="isAvailable"
                            className=""
                            checked={isAvailable}
                            onChange={e => setIsAvailable(e.target.checked)}
                        />
                        <label htmlFor="isAvailable" className="text-gray-600 peer-checked:text-sky-500 transition-all">Is Available</label>
                    </div>
                </div>
                <button
                    className="col-start-1 col-end-3 py-2 rounded-2xl bg-amber-500 disabled:bg-amber-300 hover:bg-amber-600 font-semibold transition-colors text-black cursor-pointer"
                    disabled={isUpdating}
                >{isUpdating ? 'Updating...' : 'Update Property'}</button>
            </form>
            <Toaster
                position="top-right"
                reverseOrder={false}
            />
        </div>
    )
}

AddProperty.noLayout = true

export default AddProperty