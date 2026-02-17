import { useState } from 'react'
import Image from 'next/image';
import * as yup from 'yup'
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import toast, { Toaster } from 'react-hot-toast';

import {autoFetch} from '@/utils/autoFetch';

import { TiLocationOutline } from "react-icons/ti";
import { IoCall } from "react-icons/io5";
import { MdEmail } from "react-icons/md";
import { FaBusinessTime } from "react-icons/fa";

let toastId = null;

function Contact() {
    const [isSubmitting, setIsSubmitting] = useState(false)

    const schema = yup.object().shape({
        name: yup
            .string()
            .min(2, "name must be at least 2 characters")
            .required("name is required"),

        email: yup
            .string()
            .email("Invalid email")
            .required("email is required"),

        message: yup
            .string()
            .min(5, "message must be at least 5 characters")
            .required("message  is required"),
    });

    let {
        register,
        handleSubmit,
        formState: { errors },
        setValue
    } = useForm({
        resolver: yupResolver(schema)
    })

    const submitForm = async data => {
        setIsSubmitting(true)
        toastId = toast.loading('Submitting Form')

        let newContact = { name: data.name, email: data.email, message: data.message }
        console.log('new contact -> ' , newContact)
     
        try {
          let res = await autoFetch('/api/contact', {
            method: "POST",
            headers : {
                'Content-type' : 'application/json'
            },
            body: JSON.stringify(newContact)
          })

        //   console.log(res)

          if (res.status == 201) {
            toast.dismiss(toastId)
            toast.success('Form Submitted Successfully')
            toast.success('Our Team will get in touch with you ASAP ,tnx for your patience')

            // reset input value
            setValue('name', '')
            setValue('email', '')
            setValue('message', '')
          }

        } catch (err) {
          toast.dismiss(toastId)
          toast.error(err)
        } finally {
          setIsSubmitting(false)
        }
    }

    return (
        <div id="Contact" className="pb-16 mt-16 container px-5 py-1 mx-auto relative w-full min-h-screen gap-4 md:gap-7">
            <div className="flex flex-col gap-5">
                <h2 className="text-4xl md:text-7xl text-black font-bold text-center md:text-justify">Contact Us</h2>
                <p className="pl-2 text-gray-500 text-lg text-center md:text-justify">We’d Love to Hear From You</p>
            </div>

            <div className="flex flex-col md:flex-col lg:flex-row items-start justify-start gap-7 mt-5">
                {/* left-side contact */}
                <div className="w-full h-full rounded-4xl overflow-hidden flex flex-col sm:flex-row items-start gap-7 p-3 border border-gray-300 bg-gray-100">

                    <div className="w-full lg:min-w-1/2 h-[calc[100vh-5rem]] md:h-[calc(75vh-1rem)] rounded-2xl overflow-hidden">
                        <Image
                            src="/Images/35 Lovely Wooden Cottages Tucked into Nature.jpg"
                            className="w-full h-full object-cover object-center"
                            alt="Contact Image"
                            width={1000}
                            height={500}
                        />
                    </div>

                    <div className="w-full flex flex-col items-start gap-5">

                        <div className="flex flex-col items-center justify-start md:items-start w-full gap-2">
                            <div className="flex items-center gap-2">
                                <TiLocationOutline className="text-black text-2xl" />
                                <h2 className="text-black font-sans text-xl">Address : </h2>
                            </div>

                            <h2 className="text-gray-500 font-sans text-center md:text-justify text-lg sm:text-xl lg:text-lg">123 , EverGreen , Isfahan(Ashrafi)</h2>
                        </div>

                        <div className="flex flex-col items-center justify-start md:items-start w-full gap-2">
                            <div className="flex items-center gap-2">
                                <IoCall className="text-black text-2xl" />
                                <h2 className="text-black font-sans text-xl">Phone : </h2>
                            </div>

                            <h2 className="text-gray-500 font-sans text-lg sm:text-xl lg:text-lg">+1234567890</h2>
                        </div>

                        <div className="flex flex-col items-center justify-start md:items-start w-full gap-2">
                            <div className="flex items-center gap-2">
                                <MdEmail className="text-black text-2xl" />
                                <h2 className="text-black font-sans text-xl">Email : </h2>
                            </div>

                            <h2 className="text-gray-500 font-sans text-lg sm:text-xl lg:text-lg">EverGreen@gmail.com</h2>
                        </div>

                        <div className="flex flex-col items-center justify-start md:items-start w-full gap-3">
                            <div className="flex items-center gap-2">
                                <FaBusinessTime className="text-black text-2xl" />
                                <h2 className="text-black font-sans text-xl">Work Time :</h2>
                            </div>
                            <div className="flex flex-col gap-">
                                <h2 className="text-gray-500 font-sans text-lg sm:text-xl lg:text-lg">Mon - Fri : 8:00 - 22:00</h2>
                                <h2 className="text-gray-500 font-sans text-lg sm:text-xl lg:text-lg">Sat - Sun : 9:00 - 23:00</h2>
                            </div>
                        </div>

                    </div>

                </div>
                {/* right-side contact */}
                <div className="w-full rounded-md flex flex-col md:items-start items-center justify-center gap-4 sm:gap-6 py-5">

                    <form className="w-full flex flex-col justify-center items-center lg:items-start gap-7" onSubmit={handleSubmit(submitForm)}>

                        <div className="w-full flex flex-col gap-5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-12 pt-5">

                                <div className="w-full relative select-none">
                                    <input
                                        type="text"
                                        className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                                        {...register('name')}
                                    />
                                    <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-white text-sm">Name</span>
                                    {errors?.name && (
                                        <span className="text-red-500 text-sm mt-2">{errors.name?.message}</span>
                                    )}
                                </div>

                                <div className="w-full relative select-none">
                                    <input
                                        type="text"
                                        className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                                        {...register('email')}
                                    />
                                    <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-white text-sm">Email</span>
                                    {errors?.email && (
                                        <span className="text-red-500 text-sm mt-2">{errors.email?.message}</span>
                                    )}
                                </div>

                                <div className="sm:col-start-1 sm:col-end-3 w-full relative select-none">
                                    <textarea
                                        {...register('message')}
                                        className="w-full min-h-32 resize-x-none p-3 rounded-2xl border border-gray-300 bg-gray-100 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                                    ></textarea>
                                    <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-white text-sm">Message</span>
                                    {errors?.message && (
                                        <span className="text-red-500 text-sm mt-2">{errors.message?.message}</span>
                                    )}
                                </div>
                            </div>

                            <button
                                className="w-full py-2 rounded-2xl cursor-pointer border border-transparent text-white bg-black diabled:bg-gray-700 disabled:hover:bg-gray-700 disabled:hover:text-white hover:bg-white hover:text-black hover:border-black transition-all font-bold"
                                disabled={isSubmitting}
                            >
                                {isSubmitting ? 'Sending...' : 'Send Message'}
                            </button>
                        </div>

                    </form>

                </div>
            </div>
            <Toaster
                position="top-left"
                reverseOrder={false}
            />
        </div>
    )
}

export default Contact