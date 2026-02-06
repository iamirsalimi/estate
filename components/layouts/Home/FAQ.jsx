import React from 'react'
import Accordion from '@/components/modules/Accordion/Accordion'

function FAQ() {
    return (
        <div id="FAQ" className="container h-fit mx-auto my-10 flex flex-col gap-5 p-2 rounded-4xl">
            <div className="flex flex-col gap-2">
                <h2 className="text-3xl md:text-5xl text-center md:text-justify text-black font-bold">Frequently Asked Questions</h2>
                <p className="text-gray-600 text-sm md:text-base text-center md:text-justify">got questions about renting , booking or becoming an owner with EverGreen? we're here to help you out </p>
            </div>
            <div className="h-full flex flex-col items-start justify-center gap-5 p-4 pb-7 rounded-4xl bg-gray-100 divide-y divide-gray-300">
                <Accordion index={1} title="How do I start searching for a property with evergreen?" >
                    <p className="text-gray-500">
                        Lorem ipsum dolor sit amet consectetur adipisicing elit. Nobis porro facere commodi cumque quaerat voluptatibus perspiciatis recusandae suscipit ratione explicabo. Iure consectetur delectus cumque quibusdam ipsam voluptatem, hic accusamus fugit.
                    </p>
                </Accordion>
                <Accordion index={2} title="How can I determine my budget for renting a house?" >
                    <p className="text-gray-500">
                        Lorem ipsum dolor sit amet consectetur adipisicing elit. Eum repellat, voluptates illum natus culpa velit cumque rem beatae tenetur voluptate minima. Eveniet reprehenderit ab porro aliquid magnam inventore necessitatibus perferendis.
                    </p>
                </Accordion>
                <Accordion index={3} title="What are the common mistakes to avoid when renting a house?" >
                    <p className="text-gray-500">
                        Lorem ipsum dolor sit amet consectetur adipisicing elit. Perspiciatis delectus odit in nesciunt. Reiciendis aliquam necessitatibus accusantium aut ipsum voluptas.
                    </p>
                </Accordion>
                <Accordion index={4} title="What information should I gather before attending an open house?" >
                    <p className="text-gray-500">
                        Lorem ipsum dolor, sit amet consectetur adipisicing elit. Debitis eaque molestias, quaerat labore in ex earum ratione itaque consequuntur consectetur unde provident ullam, laboriosam quo. Unde alias itaque fugiat officiis. Repellendus maiores esse quo laboriosam?
                    </p>
                </Accordion>
            </div>
        </div>
    )
}

export default FAQ