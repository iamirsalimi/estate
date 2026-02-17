import React, { useState } from 'react'
import Head from 'next/head';
import { useRouter } from 'next/router';
import * as yup from 'yup'
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import toast, { Toaster } from 'react-hot-toast';
import Link from 'next/link';

import Users from '@/src/Models/User'
import { useAuth } from '@/Context/AuthContext';
import { verifyRefreshToken } from '@/src/utils/auth';

import { PiEyeBold } from "react-icons/pi";
import { PiEyeClosedBold } from "react-icons/pi";
import { GrFormPrevious } from "react-icons/gr";

export async function getServerSideProps(context) {
    // console.log(context ,context.req , context.req?.cookies)
    let { refreshToken } = context.req?.cookies

    if (refreshToken) {

        let tokenPayload = verifyRefreshToken(refreshToken)

        if (!tokenPayload) {
            return {
                redirect: { destination: '/' }
            }
        }

        let user = await Users.findOne({ _id: tokenPayload.userId })
        // console.log(user, user.role)

        if (user) {
            return {
                redirect: { destination: '/' }
            }
        }
    }

    return {
        props: {

        }
    }
}

let toastId = null;

function SignIn() {
    const [showPass, setShowPass] = useState(false)
    const [isPending, setIsPending] = useState(false)

    let { setGetData } = useAuth()

    const loginSchema = yup.object().shape({
        identifier: yup
            .string()
            .min(5, "UserName must be at least 5 characters")
            .required("this field is required"),

        password: yup
            .string()
            .min(8, "Password must be at least 8 characters")
            .required("Password is required"),

    });

    let {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        resolver: yupResolver(loginSchema)
    })

    const router = useRouter();

    const loginUser = async data => {
        toastId = toast.loading('signing in')
        setIsPending(true)

        let userObj = { ...data }

        let res = await fetch('/api/auth/signin', {
            method: 'POST',
            headers: {
                'Content-type': 'application/json'
            },
            body: JSON.stringify(userObj)
        })


        let resData = await res.json()
        console.log(res, resData)

        if ([422, 500].includes(res.status)) {
            setIsPending(false)
            toast.dismiss(toastId)
            errorNotify(resData.message)
            console.log(resData)
        } else {
            setIsPending(false)
            toast.dismiss(toastId)
            toast.success('You Logged in Successfully')
            setGetData(prev => !prev)
            localStorage.setItem('accessToken', resData.accessToken)
            router.replace('/')
        }
    }

    const errorNotify = text => {
        toast.error(text)
    }

    const toggleShowingPassHandler = () => {
        setShowPass(prev => !prev)
    }

    return (
        <div className="w-9/10 sm:w-4/5 md:w-1/2 lg:w-1/3 mx-auto flex flex-col items-start justify-center gap-5 py-5 pt-5">
            <Head>
                <title>EverGreen | Sign In</title>
            </Head>

            <Link href="/" className="inline-flex items-center justify-center gap-2 w-fit px-2 py-1.5 rounded-md cursor-pointer bg-gray-100" >
                <GrFormPrevious className="text-sm text-black" />
                <span className="text-sm text-black">Return to home</span>
            </Link>
            <div className="w-full bg-gray-100 px-4 rounded-2xl mx-auto flex flex-col gap-5 p-5">

                <h2 className="text-2xl text-black">Log in to EverGreen</h2>

                <form className="w-full flex flex-col justify-center items-center lg:items-start gap-7 pt-5" onSubmit={(handleSubmit(loginUser))}>
                    <div className="w-full relative select-none">
                        <input
                            type="text"
                            className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                            {...register('identifier')}
                        />
                        <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-gray-100 text-sm">userName</span>
                        {errors?.identifier && (
                            <span className="text-sm text-red-500 -mt-5">{errors.identifier.message}</span>
                        )}
                    </div>

                    <div className="w-full relative select-none">
                        <div className="w-full relative">
                            <input
                                type={`${showPass ? 'text' : 'password'}`}
                                className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                                {...register('password')}
                            />
                            <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-gray-100 text-sm">password</span>
                            <div onClick={toggleShowingPassHandler} className="absolute right-5 bottom-1/2 translate-1/2 cursor-pointer select-none dark:text-gray-600 transition-all peer-focus:text-sky-500">
                                {showPass ? (
                                    <PiEyeClosedBold className="text-2xl" />
                                ) : (
                                    <PiEyeBold className="text-2xl" />
                                )}
                            </div>
                        </div>
                        {errors?.password && (
                            <span className="text-sm text-red-500 -mt-5">{errors.password.message}</span>
                        )}

                    </div>

                    <button
                        className="w-full py-4 rounded-xl cursor-pointer border border-black text-white bg-black hover:bg-white hover:text-black hover:border-black transition-all font-bold disabled:!bg-black/70"
                        disabled={isPending}
                    >
                        {isPending ? 'Signing In' : 'Sign In'}
                    </button>
                    <div className="w-full flex items-center justify-between -mt-4">
                        <Link href="/SignUp" className="w-fit text-sm px-2 py-1 rounded-md cursor-pointer font-light bg-gray-200  text-black">Register</Link>
                        <Link href="#" className="w-fit text-sm px-2 py-1 rounded-md cursor-pointer font-light bg-gray-200  text-black">Forgot Your Password ?</Link>
                    </div>
                </form>
            </div>

            <Toaster
                position="top-left"
                reverseOrder={false}
            />
        </div>
    )
}

SignIn.noLayout = true

export default SignIn
