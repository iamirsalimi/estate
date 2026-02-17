import React, { useEffect, useState } from 'react'
import Head from 'next/head';

import FilterForm from '@/components/modules/FilterForm/FilterForm'
import PropertyCard from '@/components/modules/PropertyCard/PropertyCard'
import PaginateBtns from '@/components/modules/paginateBtns/PaginateBtns';

import usePagination from '@/Hooks/usePagination';
import { useRouter } from 'next/router';

export const getStaticProps = async () => {
  try {
        const { default: dbConnect } = await import("@/src/lib/dbConnect");
    const { default: Property } = await import("@/src/Models/Property");

    dbConnect()

    let property = await Property.find({}).populate({
      path: "owner",
      // match: { isAvailable: true },
      options: { sort: { createdAt: -1 } },
    });

    // let comments = await commentsModel.find({}).populate('productId')

    // console.log(property)

    return {
      props: {
        properties: JSON.parse(JSON.stringify(property)),
        // comments: JSON.parse(JSON.stringify(comments))

      },
      revalidate: 60 * 60 * 12 // 12H 
    }


  } catch (err) {
    return {
      props: { err: "there is an unknown err" }
    }
  }
}

function Properties({properties}) {
    const router = useRouter()
    const { page } = router.query || 1
    
    let [filteredPagination, bindingObj, currentPage , setCurrentPage] = usePagination(properties, 6)
    
    // console.log(page , currentPage , filteredPagination)
    
    useEffect(() => {
        if(page) setCurrentPage(+page)
    } , [page])

    return (
        <div className="container mx-auto my-20 flex flex-col items-center gap-10">
            <Head>
                <title>EverGreen | Properties</title>
            </Head>
            <FilterForm bgFlag />

            <div className="w-full bg-gray-100 p-5 rounded-3xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
                {filteredPagination.map(property => (
                    <PropertyCard key={property._id} {...property} />
                ))}
            </div>
            <div className="flex items-center flex-wrap justify-between gap-3">
                <PaginateBtns currentPage={currentPage} setCurrentPage={setCurrentPage} buttonsArray={bindingObj.buttonsArray} midBtns={bindingObj.midBtns} route="/Properties" />
            </div>
        </div>
    )
}

Properties.nonHomePageFlag = true

export default Properties