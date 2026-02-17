import { useRouter } from 'next/router'
import React, { useState, useEffect } from 'react'

export default function usePagination(paginationArray, rows) {
    let router = useRouter()

    const [filteredPagination, setFilteredPagination] = useState([])
    // const [buttonsArray, setButtonsArray] = useState([])
    const [currentPage, setCurrentPage] = useState(1)


    let paginationRowsCount = rows
    let pagesCount = Math.ceil(paginationArray?.length / paginationRowsCount)
    let buttonsArray = Array.from(Array(pagesCount).keys())
    // console.log(buttonsArray)

    let startIndex = (currentPage - 1) * rows
    let endIndex = startIndex + rows
    // console.log('currentPage ', currentPage, 'start', startIndex, 'end', endIndex, 'rows', rows, 'pagesCount', pagesCount)

    if (+router.query?.page > endIndex) {
        console.log(currentPage, router.query.page, endIndex, router.query.page > endIndex)
        router.replace({
            pathname: '/Properties',
            query: {
                ...router.query,
                page: 1
            }
        })
        // location.reload()
    }

    const updatePagination = (start, end) => {
        console.log('updated')
        setFilteredPagination(paginationArray?.slice(start, end))
    }


    useEffect(() => {
        startIndex = (currentPage - 1) * rows
        endIndex = startIndex + rows
        updatePagination(startIndex, endIndex)
    }, [currentPage, paginationArray])

    // we should show only 2 more and 2 less of currentPage Btns 
    let bindingObj = {
        buttonsArray: buttonsArray,
        midBtns: () => {
            let startIndex = currentPage - 2 <= 1 ? 1 : currentPage - 2
            let endIndex = currentPage + 2 >= buttonsArray.length ? buttonsArray.length : currentPage + 2

            // console.log(currentPage ,currentPage + 2 >= buttonsArray.length , buttonsArray.length , startIndex , endIndex ,buttonsArray , buttonsArray.slice(startIndex - 1 , endIndex))

            return buttonsArray.slice(startIndex - 1, endIndex)
        }
    }

    return [filteredPagination, bindingObj, currentPage, setCurrentPage, pagesCount]
}
