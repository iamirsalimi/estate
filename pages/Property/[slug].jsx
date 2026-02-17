import React from 'react'
import Head from 'next/head';
import Link from 'next/link'

import PropertyContent from '@/components/layouts/Property/PropertyContent'
import PropertyBookingForm from '@/components/layouts/Property/PropertyBookingForm'
import PropertyReviews from '@/components/layouts/Property/PropertyReviews'

import { FaAngleRight } from "react-icons/fa6";

export const getStaticPaths = async () => {
    const { default: dbConnect } = await import("@/src/lib/dbConnect");
    const { default: PropertiesModel } = await import("@/src/Models/Property");

    await dbConnect();

    // const property = await PropertiesModel.find({});
    const properties = await PropertiesModel.find(
        { isAvailable: true },
        { slug: 1 }
    ).lean();

    // console.log("STATIC PATHS:", properties.length);


    const paths = properties.map((property) => ({
        params: { slug: property.slug }
    }))

    // console.log(products.paths)

    return {
        paths,
        fallback: "blocking",
    }
}

export const getStaticProps = async (context) => {

    try {
        const { default: dbConnect } = await import("@/src/lib/dbConnect");
        const { default: PropertiesModel } = await import("@/src/Models/Property");

        await dbConnect();

        let { slug } = context.params

        let property = await PropertiesModel.findOne({ slug }).populate({
            path: 'comments',
            populate: {
                path: 'user',
                select: '_id firstname lastname username',
            },
        }).populate({
            path: 'bookings',
            populate: {
                path: 'user',
                select: '_id firstname lastname username',
            },
        })
        .populate('owner', 'firstname lastname').lean()

        if (!property || !property?.isAvailable) {
            return { notFound: true }
        }

        // console.log(property)

        return {
            props: {
                property: JSON.parse(JSON.stringify(property)),
                head: {
                    title: `Ever Green | ${property.title}`,
                    description: property.description
                }
            },
            revalidate: 60 * 60 * 6 // 6H 
        }


    } catch (err) {
        return {
            props: { err: "there is an unknown err" }
        }
    }
}


function Property({ property, head }) {
    console.log(property)

    return (
        <div className="w-full h-full mt-20 lg:mt-20 px-5 xs:px-0 ">
            <Head>
                <title>{head.title}</title>
                <meta name="description" content={head.description} />
            </Head>
            <ul className="container mx-auto flex items-center justify-start gap-0.5 text-sm mb-5">
                <li className="text-black">
                    <Link href="/">Home</Link>
                </li>
                <FaAngleRight className="text-gray-500 text-sm" />
                <li className="text-gray-500">Property</li>
            </ul>
            <PropertyContent {...property} />
            <PropertyBookingForm {...property} />
            <PropertyReviews {...property} />
        </div>
    )
}

Property.nonHomePageFlag = true


export default Property

