import React from 'react'
import { useRouter } from 'next/router';

import { FaAngleLeft } from "react-icons/fa6";
import { FaAngleRight } from "react-icons/fa";

export default function PaginateBtns({ currentPage, setCurrentPage, buttonsArray, midBtns, route = "/" }) {
    let router = useRouter()

    const goToPage = (pageNumber) => {
        // console.log(currentPage, ' -> ', pageNumber)

        router.replace({
            pathname: route,
            query: {
                ...router.query,
                page: pageNumber
            }
        })
    }

    return (
        <>
            {currentPage !== 1 && (
                <button
                    onClick={() => goToPage(currentPage - 1)}
                    className="p-2 md:p-4 rounded-xl bg-gray-200 hover:bg-gray-300 transition-colors duration-200 cursor-pointer font-semibold"
                >
                    <FaAngleLeft className="text-black text-xl" />
                </button>
            )}

            {currentPage > 3 && (
                <>
                    <button
                        onClick={() => goToPage(1)}
                        className={`p-2 px-4 md:p-4 rounded-xl bg-gray-200 hover:bg-gray-300 text-black transition-colors duration-200 cursor-pointer font-semibold ${currentPage == 1 && 'active-paginate'}`}
                    >1</button>

                    <button className="p-2 px-4 md:p-4 rounded-xl bg-gray-200 hover:bg-gray-300 text-black transition-colors duration-200 cursor-pointer font-semibold">...</button>
                </>
            )}

            {midBtns().map((button, index) => (
                <button
                    key={button}
                    onClick={() => goToPage(button + 1)}
                    className={`p-2 px-4 md:p-4 rounded-xl bg-gray-200 hover:bg-gray-300 text-black transition-colors duration-200 cursor-pointer font-semibold ${currentPage == (button + 1) && 'active-paginate'}`}
                >{button + 1}</button>
            ))}

            {currentPage < (buttonsArray.length - 2) && (
                <>
                    <button className="p-2 px-4 md:p-4 rounded-xl bg-gray-200 hover:bg-gray-300 text-black transition-colors duration-200 cursor-pointer font-semibold">...</button>

                    <button
                        onClick={() => goToPage(buttonsArray.length)}
                        className={`p-2 px-4 md:p-4 rounded-xl bg-gray-200 hover:bg-gray-300 text-black transition-colors duration-200 cursor-pointer font-semibold ${currentPage == buttonsArray.length && 'active-paginate'}`}
                    >{buttonsArray.length}</button>
                </>
            )}

            {currentPage !== buttonsArray.length && (
                <button
                    onClick={() => goToPage(currentPage + 1)}
                    className="p-2 md:p-4 rounded-xl bg-gray-200 hover:bg-gray-300 transition-colors duration-200 cursor-pointer font-semibold"
                >
                    <FaAngleRight className="text-black text-xl" />
                </button>
            )}
        </>
    )
}
