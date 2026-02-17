import { useState } from "react";
import * as yup from 'yup'
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import toast, { Toaster } from 'react-hot-toast';

import { useAuth } from "@/Context/AuthContext";
import Link from "next/link";
import { autoFetch } from '@/utils/autoFetch';

let toastId = null;
const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/

function PropertyBookingForm({ _id: propertyId, title, owner, pricePerNight, maxGuests, bookings }) {
    const [isSubmitting, setIsSubmitting] = useState(false);

    const registerSchema = yup.object().shape({
        phone: yup
            .string()
            .matches(phoneRegex, 'Phone Number is invalid')
            .required("Phone Number is required"),
        guests: yup
            .number()
            .min(1, 'guests at least can be 1')
            .max(maxGuests, `max guests is ${maxGuests}`)
            .required("Guests is required"),
        startDate: yup
            .date()
            .required("start Date is required"),
        endDate: yup
            .date()
            .required("end Date is required"),
        description: yup
            .string()
            .notRequired()
    });

    let {
        register,
        handleSubmit,
        formState: { errors },
        watch,
        setValue
    } = useForm({
        resolver: yupResolver(registerSchema)
    })

    let { user } = useAuth();

    const calcNights = (startDate, endDate) => {
        const startDateTime = new Date(startDate);
        const endDateTime = new Date(endDate).getTime();
        const diffMs = endDateTime - startDateTime

        const seconds = Math.floor(diffMs / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        return days
    }

    const checkDates = (startDate, endDate) => {
        let start = new Date(startDate)
        let end = new Date(endDate)

        return start.getDate() == end.getDate() && start.getMonth() == end.getMonth() && start.getFullYear() == end.getFullYear()
    }


    const submitHandler = async data => {
        setIsSubmitting(true)

        if (checkDates(data.startDate, data.endDate)) {
            toast.error("startDate and endDate can't be same");
            return false;
        }

        try {
            toastId = toast.loading('Submitting Comment');

            let availabilityRes = await autoFetch('/api/bookings/availability', {
                method: "POST",
                headers: {
                    'Content-type': 'application/json'
                },
                body: JSON.stringify({ propertyId, startDate: data.startDate, endDate: data.endDate })
            })

            if(availabilityRes.status !== 200){
                let data = await availabilityRes.json()
                toast.dismiss(toastId)
                toast.error(data.message)
                setIsSubmitting(false)
                return false;
            }

            let nights = calcNights(data.startDate, data.endDate)

            let newBookingObj = {
                user: user._id,
                owner: owner._id,
                property: propertyId,
                propertyTitle: title,
                startDate: data.startDate,
                endDate: data.endDate,
                nights,
                pricePerNight: pricePerNight,
                totalPrice: nights * pricePerNight,
                guests: data.guests,
                description: data.description,
            }

            console.log(newBookingObj)


            let res = await autoFetch('/api/bookings', {
                method: "POST",
                body: JSON.stringify(newBookingObj)
            })

            if (res.status == 201) {
                toast.dismiss(toastId)
                toast.success('Your booking added successfully you can interact with thw landlord via your booking panel')
                setValue('phone' , '')
                setValue('guests' , '')
                setValue('startDate' , null)
                setValue('endDate' , null)
                setValue('description' , '')
            }
        } catch (err) {
            toast.dismiss(toastId)
            toast.error(err?.message)
        } finally {
            setIsSubmitting(false)
        }
    }

    const getMonth = date => {
        if (!date) return ''
        let registerDate = new Date(date)

        let day = registerDate.getDate();
        let month = registerDate.getMonth() + 1;
        let year = registerDate.getFullYear();

        return `${month < 10 ? `0${month}` : month}/${day < 10 ? `0${day}` : day}/${year}`
    }

    const getMinDate = (reverseDayAndMonth) => {
        let dtToday = new Date() // booking only possible 7 days before the actual date
        dtToday.setTime(new Date().getTime() + (7 * 24 * 60 * 60 * 1000));
        let month = dtToday.getMonth() + 1;
        let day = dtToday.getDate();
        let year = dtToday.getFullYear();

        if (month < 10)
            month = '0' + month.toString();
        if (day < 10)
            day = '0' + day.toString();

        let date = reverseDayAndMonth ? `${month}-${day}-${year}` : `${year}-${month}-${day}`;

        return date;
    }

    const upcomingBookings = bookings => {
        let filteredBookings = bookings.filter(booking => {
            let bookingDate = new Date(booking.endDate).getTime();
            let now = new Date().getTime()

            return bookingDate >= now
        })

        return filteredBookings
    }

    return (
        <form onSubmit={handleSubmit(submitHandler)} className="container mx-auto w-full p-4 rounded-2xl border border-gray-300 bg-gray-100 flex flex-col gap-10 text-center">
            <h3 className="text-lg font-semibold">Booking</h3>

            <div className="flex flex-col items-center gap-9">
                <div className="w-full p-4 border border-gray-300 rounded-2xl space-y-4 bg-gray-200 text-center sm:text-left">
                    <h2 className="text-lg font-semibold text-black">
                        Good to Know
                    </h2>

                    <ul className="w-full flex flex-col items-center sm:!items-start gap-2 text-sm text-gray-700 list-disc pl-5">
                        <li className="text-gray-600 text-center md:text-justify">Bookings can be made up to 7 days in advance</li>
                        <li className="text-gray-600 text-center md:text-justify">Please arrive on time to keep your reservation (checking in at 10:00 AM and checking out at 08:00 AM)</li>
                    </ul>
                </div>

                <div className="w-full p-4 border border-gray-300 rounded-2xl flex flex-col items-center gap-4 bg-white text-center sm:text-left">
                    <h2 className="text-lg font-semibold text-black">
                        booked Dates
                    </h2>

                    <ul className="w-full flex items-center justify-center flex-wrap gap-2 text-sm">
                        {upcomingBookings(bookings).map(booking => (
                            <li className="border border-black p-1 rounded-2xl text-black">{getMonth(booking.startDate)} - {getMonth(booking.endDate)}</li>
                        ))}
                    </ul>
                </div>

                <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-x-2 gap-y-9 mt-5">
                    <div className="w-full relative select-none flex flex-col items-center md:items-start">
                        <input
                            type="phone"
                            className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                            {...register('phone')}
                            placeholder="+1234567890"
                        />
                        <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-gray-100 text-sm">Phone Number</span>
                        {errors?.phone && (
                            <span className="text-red-500 text-sm mt-2">{errors.phone?.message}</span>
                        )}
                    </div>

                    <div className="w-full relative select-none flex flex-col items-center md:items-start">
                        <input
                            type="number"
                            className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                            min={1}
                            max={maxGuests}
                            {...register('guests')}
                            placeholder={maxGuests}
                        />
                        <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-gray-100 text-sm">Guests</span>
                        {errors?.guests && (
                            <span className="text-red-500 text-sm mt-2">{errors.guests?.message}</span>
                        )}
                    </div>
                </div>

                <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-x-2 gap-y-9">
                    <div className="w-full relative select-none flex flex-col items-center md:items-start text-center md:text-left">
                        <input
                            type="date"
                            min={getMinDate()}
                            className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                            {...register('startDate')}
                            placeholder="you're phone number"
                        />

                        <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-gray-100 text-sm">Start Date</span>
                        <span className="mt-2 text-center md:ml-1 md:!text-left text-xs text-gray-600">Min Date : {getMinDate(true)}</span>
                        {errors?.startDate && (
                            <span className="text-red-500 text-sm mt-2">{errors.startDate?.message}</span>
                        )}
                    </div>

                    <div className="w-full relative select-none flex flex-col items-center md:items-start text-center md:text-left">
                        <input
                            type="date"
                            className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                            min={watch('startDate') || getMinDate()}
                            {...register('endDate')}
                        />
                        <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-gray-100 text-sm">End Date</span>
                        <span className="mt-2 text-center md:ml-1 md:!text-left text-xs text-gray-600">Min Date : {watch('startDate') || getMinDate(true)}</span>
                        {errors?.endDate && (
                            <span className="text-red-500 text-sm mt-2">{errors.endDate?.message}</span>
                        )}
                    </div>
                </div>
                <div className="w-full relative select-none flex flex-col items-center md:items-start">
                    <textarea
                        className="w-full min-h-32 rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                        {...register('description')}
                        placeholder="please prepare some clean sheets for beds , ..."
                    >
                    </textarea>
                    <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-gray-100 text-sm">Description</span>
                    {errors?.description && (
                        <span className="text-red-500 text-sm mt-2">{errors.description?.message}</span>
                    )}
                </div>

                {user ? (
                    <button
                        className="px-6 py-3 w-full bg-amber-400 disabled:bg-amber-300 text-black rounded-xl cursor-pointer font-medium hover:bg-amber-500 transition"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? 'Submitting...' : 'Submit Booking'}
                    </button>
                ) : (
                    <Link
                        href="/SignIn"
                        className="block px-6 py-2 bg-sky-500 w-full text-white rounded-xl cursor-pointer font-medium hover:bg-sky-600 transition"
                    >
                        sign in to your account
                    </Link>
                )}

            </div>

            <Toaster
                position="top-left"
                reverseOrder={false}
            />
        </form>
    );
}

export default PropertyBookingForm;