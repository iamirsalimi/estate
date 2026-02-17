import React, { useState, useEffect } from 'react'
import Head from 'next/head';
import Link from 'next/link';
import * as yup from 'yup'
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import toast, { Toaster } from 'react-hot-toast';

import PanelSideBar from '@/components/modules/PanelSideBar/PanelSideBar';
import Message from '@/components/modules/Message/Message'

import { verifyRefreshToken } from '@/src/utils/auth';
import { autoFetch } from '@/utils/autoFetch';

import { MdKeyboardArrowLeft } from "react-icons/md";

let toastId = null;

export async function getServerSideProps(context) {
  try {
    const { default: dbConnect } = await import("@/src/lib/dbConnect");
    const { default: Users } = await import("@/src/Models/User");
    const { default: Announcements } = await import("@/src/Models/Announcement");
    const { default: Ownerships } = await import("@/src/Models/Ownership");
    const { default: Messages } = await import("@/src/Models/Message");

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

    await dbConnect();

    let user = await Users.findOne({ _id: tokenPayload.userId }).populate({
      path: 'comments',
      populate: {
        path: 'propertyId',
      },
    }).populate({
      path: 'bookings',
      populate: {
        path: 'property'
      },
    }).populate({
      path: 'announcements'
    })

    if (user.role == 'ADMIN') {
      return {
        redirect: { destination: '/p-admin' }
      }
    }

    let allAnnouncements = await Announcements.find({ $or: [{ target: 'ALL' }, { user: user._id }] })
    let ownership = await Ownerships.findOne({ user: user._id })
    let messages = await Messages.find({ ownershipId: ownership?._id })

    console.log(user , allAnnouncements , ownership , messages)

    return {
      props: {
        user: JSON.parse(JSON.stringify(user)),
        announcements: JSON.parse(JSON.stringify(allAnnouncements)),
        ownership: JSON.parse(JSON.stringify(ownership)),
        messages: JSON.parse(JSON.stringify(messages)),
      }
    }
  } catch (err) {
    console.log(err)
    return {
      props: {

      }
    }
  }
}
const phoneRegex = /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/

function Ownership({ user, ownership, announcements, messages }) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [editFlag, setEditFlag] = useState(false)
  const [messageText, setMessageText] = useState('')
  const [isSending, setIsSending] = useState(false)

  const schema = yup.object().shape({
    phone: yup
      .string()
      .matches(phoneRegex, 'Phone Number is invalid')
      .required("Phone Number is required"),

    nationalId: yup
      .string()
      .min(10, "National ID should be 10 digits")
      .max(10, "National ID should be 10 digits")
      .required("National ID is required"),

    address: yup
      .string()
      .min(5, "address must be at least 5 characters")
      .required("address  is required"),
  });

  let {
    register,
    handleSubmit,
    formState: { errors },
    setValue
  } = useForm({
    resolver: yupResolver(schema)
  })

  const submitHandler = async data => {
    setIsSubmitting(true)
    toastId = toast.loading('Submitting Form')

    console.log('submitted ', data)
    let ownershipObj = { user: user._id, phone: data.phone, nationalId: data.nationalId, address: data.address }
    console.log('new ownership -> ', ownershipObj)

    try {
      let res = await autoFetch('/api/ownership', {
        method: "POST",
        body: JSON.stringify(ownershipObj)
      })

      //   //   console.log(res)

      if (res.status == 201) {
        toast.dismiss(toastId)
        toast.success('Form Submitted Successfully')
        toast.success('after approving or rejecting your req you will be announced via notification form')

        // reset input value
        setValue('name', '')
        setValue('email', '')
        setValue('address', '')
        location.reload();
      }

    } catch (err) {
      toast.dismiss(toastId)
      toast.error(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const updateReqHandler = async data => {
    setIsSubmitting(true)
    toastId = toast.loading('Submitting Form')

    let ownerProfile = { phone: data.phone, nationalId: data.nationalId, address: data.address }
    let ownershipObj = { user: user._id, ownerProfile }
    console.log('new ownership -> ', ownershipObj)

    try {
      let res = await autoFetch(`/api/ownership/${ownership._id}`, {
        method: "PUT",
        body: JSON.stringify(ownershipObj)
      })

      //   console.log(res)

      if (res.status == 201) {
        toast.dismiss(toastId)
        toast.success('Form Submitted Successfully')
        toast.success('after approving or rejecting your request , you will be announced via notification form')

        // reset input value
        setValue('name', '')
        setValue('email', '')
        setValue('address', '')
        location.reload();
      }

    } catch (err) {
      toast.dismiss(toastId)
      toast.error(err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const sendMessage = async () => {
    if (!messageText.trim()) {
      toast.error('please fill the input before sending anything')
      return false;
    }

    setIsSending(true)
    toastId = toast.loading('Sending Your Message')

    let newMessageObject = {
      sender: user._id,
      receiver: -1,
      type: "OWNERSHIP",
      ticketId: null,
      bookingId: null,
      ownershipId: ownership._id,
      content: messageText.trim(),
    }

    try {
      let res = await autoFetch(`/api/messages`, {
        method: "POST",
        body: JSON.stringify(newMessageObject)
      })

      if (res.status == 201) {
        toast.dismiss(toastId)
        toast.success('your message sent successfully')
        setMessageText('')
        location.reload()
      }
    } catch (err) {
      toast.dismiss(toastId)
      toast.error('Unknown Err')
      console.log(err)
    } finally {
      toast.dismiss(toastId)
      setIsSending(false)
    }
  }

  return (
    <div className="flex gap-5 min-h-screen pb-20 md:pb-10 xl:pb-0">
      <PanelSideBar user={user} announcements={announcements} />
      <Head>
        <title>Ever Green | Ownership</title>
      </Head>
      <div className="w-full lg:w-3/4 min-h-screen h-full ml-auto p-4 flex flex-col gap-7 bg-white">

        <div className="w-full flex flex-row items-center justify-between">
          <Link href="/" className="flex items-center p-1 xs:p-2 rounded-xl border border-gray-200 bg-white text-gray-600 cursor-pointer transition-all">
            <MdKeyboardArrowLeft className="stroke-white text-xl xs:text-2xl" />
            <span className="text-xs xs:text-sm">Return to Home Page</span>
          </Link>
          <span className="text-black font-bold text-xs xs:text-sm sm:text-base">Ownership</span>
        </div>

        <div className="flex flex-col items-center justify-center gap-7 pb-16">
          {user?.role == 'OWNER' ? (
            <div className="w-full p-2 bg-gray-100 rounded-3xl flex flex-col items-center justify-center gap-3">
              <ul className="py-2 w-full h-screen overflow-y-auto flex flex-col items-center gap-3">
                {messages.length > 0 ? messages.map(message => (
                  <Message key={message._id} {...message} senderMessageFlag={message.sender == user._id} />
                )) : (
                  <div className="my-auto text-gray-700 font-bold">There is no message for ownership yet</div>
                )}
              </ul>
              <div className="w-full flex flex-col items-center justify-center gap-1">
                <div className="w-full relative select-none">
                  <textarea
                    className="w-full rounded-2xl p-3 h-40 resize-none border border-gray-400 bg-gray-100 disabled:bg-black outline-none peer focus:border-sky-500 focus:text-sky-500 transition-colors text-sm md:text-base"
                    value={messageText}
                    onChange={e => setMessageText(e.target.value)}
                    placeholder="Your message to owner"
                  ></textarea>
                  <span className="absolute peer-focus:text-sky-500 transition-all -top-3 left-2 px-2 bg-gray-100 text-gray-500">Message</span>
                </div>
                <button
                  onClick={sendMessage}
                  className="py-2 w-full text-lg text-white bg-sky-500 disabled:bg-sky-300 disabled:hover:bg-sky-300 hover:bg-sky-600 rounded-2xl cursor-pointer transition-colors"
                  disabled={isSending}
                >{isSending ? 'Sending...' : 'Send'}</button>
              </div>
            </div>
          ) : (
            <>
              {!ownership || editFlag ? (
                <form onSubmit={editFlag ? handleSubmit(updateReqHandler) : handleSubmit(submitHandler)} className="w-full p-4 rounded-2xl border border-gray-300 bg-gray-100 flex flex-col gap-9 text-center">
                  <div className="w-full p-4 border border-gray-300 rounded-2xl space-y-4 bg-gray-200 text-center sm:text-left">
                    <h2 className="text-lg font-semibold text-black">
                      Good to Know
                    </h2>

                    <ul className="w-full flex flex-col items-center sm:!items-start gap-2 text-sm text-gray-700 list-disc pl-5">
                      <li className="text-gray-600 text-center md:text-justify">All fields are required</li>
                      <li className="text-gray-600 text-center md:text-justify">Please fill in the fields with your right information , you won't be able to change you're details later</li>
                      <li className="text-gray-600 text-center md:text-justify">After approving your request you will be able to interact with admin via this panel</li>
                      <li className="text-gray-600 text-center md:text-justify">for each booking you will charge 5% for commission</li>
                      <li className="text-gray-600 text-center md:text-justify">after each booking your wallet will be charged and you can pass you credit card through this panel to admin for paying off</li>
                      <li className="text-gray-600 text-center md:text-justify">you will get paid when user booking finishes</li>
                    </ul>
                  </div>

                  <div className="w-full p-4 border border-gray-300 rounded-2xl flex flex-col items-center gap-9 bg-white text-center sm:text-left">
                    <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-x-2 gap-y-9 mt-5">
                      <div className="w-full relative select-none flex flex-col items-center md:items-start">
                        <input
                          type="phone"
                          className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                          {...register('phone')}
                          placeholder="+1234567890"
                        />
                        <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-white text-sm">Phone Number</span>
                        {errors?.phone && (
                          <span className="text-red-500 text-sm mt-2">{errors.phone?.message}</span>
                        )}
                      </div>

                      <div className="w-full relative select-none flex flex-col items-center md:items-start">
                        <input
                          type="text"
                          className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                          {...register('nationalId')}
                          placeholder='1234567890'
                        />
                        <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-white text-sm">National ID</span>
                        {errors?.nationalId && (
                          <span className="text-red-500 text-sm mt-2">{errors.nationalId?.message}</span>
                        )}
                      </div>
                    </div>

                    <div className="w-full relative select-none flex flex-col items-center md:items-start text-center md:text-left">
                      <input
                        type="text"
                        className="w-full rounded-2xl p-3 border border-gray-300 bg-gray-200 outline-none peer focus:border-sky-500 text-gray-600 focus:text-sky-500 transition-colors text-sm md:text-base"
                        {...register('address')}
                        placeholder="NewYork , 123 , central park"
                      />

                      <span className="absolute peer-focus:text-sky-500 transition-all -top-6 left-0 text-black bg-white text-sm">Address</span>
                      {errors?.address && (
                        <span className="text-red-500 text-sm mt-2">{errors.address?.message}</span>
                      )}
                    </div>
                    <div className="w-full flex items-center justify-center gap-2">
                      <button
                        type="submit"
                        className="w-full px-6 py-3 w-full bg-sky-500 disabled:bg-sky-300 text-white rounded-xl cursor-pointer font-medium hover:bg-sky-600 transition"
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? 'Submitting...' : 'Submit Request'}
                      </button>
                      {editFlag && (
                        <button
                          onClick={e => setEditFlag(false)}
                          className="w-full px-6 py-3 w-full bg-red-500 disabled:bg-red-300 text-white rounded-xl cursor-pointer font-medium hover:bg-red-600 transition"
                        >
                          Cancel
                        </button>
                      )}

                    </div>
                  </div>
                </form>
              ) : (
                <div className="bg-gray-200 h-full flex flex-col items-center justify-center gap-5 p-5 pt-10 rounded-3xl">
                  <p className="text-black text-center">
                    You have added you're request , please wait until admin confirms your ownership , you'll be able to interact with admin afterwards
                  </p>

                  <ul className="w-full bg-white rounded-3xl p-4 flex flex-col items-center gap-2 divide-y divide-gray-200">
                    <li className="flex items-center justify-between w-full py-2">
                      <span className="text-black">Phone : </span>
                      <span className="text-black">{ownership.phone}</span>
                    </li>
                    <li className="flex items-center justify-between w-full py-2">
                      <span className="text-black">National ID : </span>
                      <span className="text-black">{ownership.nationalId}</span>
                    </li>
                    <li className="flex flex-col md:flex-row md:items-center md:justify-between gap-2 w-full py-2">
                      <span className="text-black">Address</span>
                      <span className="text-black">{ownership.address}</span>
                    </li>
                  </ul>

                  <button
                    className="bg-sky-500 hover:bg-sky-600 cursor-pointer text-white w-full py-2 rounded-2xl"
                    onClick={e => {
                      setEditFlag(true)
                      setValue('phone', ownership.phone)
                      setValue('nationalId', ownership.nationalId)
                      setValue('address', ownership.address)
                    }}
                  >Edit Request</button>
                </div>
              )}
            </>
          )}
        </div >
      </div >

      <Toaster
        position="top-left"
        reverseOrder={false}
      />
    </div >
  )
}

Ownership.noLayout = true

export default Ownership