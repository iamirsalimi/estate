import React, { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'

function Accordion({ title, defaultOpenValue = false, children , index , propertyPageFlag , panelFlag = false , readFlag , checkLink}) {
    const [isOpen, setIsOpen] = useState(defaultOpenValue)

    return (
        <motion.div
            key="Ingredients"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className={`w-full h-fit p-2 ${panelFlag ? 'pb-2' : 'pb-5'} select-none relative !z-${index} ${propertyPageFlag ? 'border border-gray-200 rounded-2xl bg-gray-100' : 'md:pb-0'}`}
        >
            <div 
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setIsOpen(prev => !prev)}
            >
                <div className="flex items-center justify-start gap-1">
                    <h2 className="text-black font-sans font-bold text-base xs:text-lg sm:text-xl">{title}</h2>
                    {panelFlag && checkLink && (
                        <Link href={checkLink} className="bg-black text-white rounded-lg px-2 py-1 text-sm font-semibold">visit</Link>
                    )}
                    {panelFlag && !readFlag && (
                        <span className="bg-yellow-500 rounded-lg px-2 py-1 text-black text-sm font-semibold">New Notification</span>
                    )}
                </div>
                <motion.svg
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                    strokeWidth={1.5}
                    stroke="currentColor"
                    initial={{ rotate: 0 }}
                    animate={{
                        rotate: !isOpen ? 180 : 0,
                    }}
                    transition={{ duration: 0.3 }}
                    className="text-black w-7 h-7"
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 15.75 7.5-7.5 7.5 7.5" />
                </motion.svg>
            </div>

            <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{
                    height: isOpen ? "fit-content" : '0px',
                    opacity: isOpen ? 1 : 0
                }}
                transition={{ duration: 0.3 }}
                className="w-full h-full mt-2 sm:mt-0"
            >
                {children}
            </motion.div>
        </motion.div>
    )
}


export default Accordion