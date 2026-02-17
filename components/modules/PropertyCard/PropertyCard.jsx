import Image from 'next/image'
import Link from 'next/link';

import { IoBedOutline } from "react-icons/io5";
import { PiBathtub } from "react-icons/pi";

function ImageStack({ images }) {
    if (!images || images.length === 0) return null;
    
    const visibleImages = images.slice(0, 2);
    const remainingCount = images.length - visibleImages.length;

    return (
        <div className="absolute -bottom-full group-hover:bottom-2 transition-all duration-200 right-2 bg-black rounded-3xl p-1 flex items-center">
            {visibleImages.map((img, index) => (
                <div
                    key={img._id}
                    className={`
                        w-10 h-10 rounded-full border-2 border-black
                        relative overflow-hidden z-10
                        ${index !== 0 ? "-ml-4" : ""}
                    `}
                >
                    <Image
                        src={img.url}
                        fill
                        className="object-cover"
                        alt="Property image"
                        priority={true}
                    />
                </div>
            ))}

            {remainingCount > 0 && (
                <div
                    className="
                        w-10 h-10 rounded-full border-2 border-black
                        bg-white text-black
                        flex items-center justify-center text-sm font-bold
                        -ml-4 z-20
                    "
                >
                    +{remainingCount}
                </div>
            )}
        </div>
    );
}

export default function PropertyCard({title , coverImage , images , bathrooms , bedrooms , location , pricePerNight , slug}) {
    return (
        <Link href={`/Property/${slug}`}>
            <div className="w-full h-full flex flex-col items-center border border-none gap-1 translate-y-0 hover:-translate-y-3 transition-all cursor-pointer group">
                <div className="relative rounded-3xl w-full h-72 overflow-hidden">
                    <Image
                        src={coverImage}
                        fill={true}
                        className="w-full h-full object-center object-cover"
                        alt="Property Image"
                    />
                    <span className="bg-white text-black px-3 py-1 text-sm rounded-full absolute top-2 left-2">For Rent</span>
                    {/* <div className="absolute -bottom-full group-hover:bottom-2 transition-all duration-200 right-2 bg-black rounded-3xl p-1 flex items-center gap-1 w-24">
                        <div className="min-w-10 min-h-10 border-2 border-black rounded-full relative overflow-hidden">
                            <Image 
                                src="/Images/30+ Cozy Cottage Exteriors With Timeless Appeal.jpg" 
                                fill={true} 
                                className="w-full h-full object-center object-cover"
                                alt="Shortcut Image"
                            />
                        </div>
                        <div className="min-w-10 min-h-10 border-2 border-black -left-5 rounded-full relative overflow-hidden">
                            <Image 
                                src="/Images/30+ Cozy Cottage Exteriors With Timeless Appeal.jpg" 
                                fill={true} 
                                className="w-full h-full object-center object-cover"
                                alt="Shortcut Image"
                            />
                        </div>
                        <div className="min-w-10 min-h-10 border-2 border-black bg-white text-black -left-10 rounded-full relative flex items-center justify-center">
                            +2
                        </div>
                    </div> */}

                    <ImageStack images={images} />
                </div>
                <div className="mt-1 flex items-center justify-start gap-2 text-gray-600">
                    <div className="flex items-center justify-center gap-1">
                        <IoBedOutline className="" />
                        <span className="text-sm">{bedrooms} Bedrooms</span>
                    </div>
                    .
                    <div className="flex items-center justify-center gap-1">
                        <PiBathtub className="" />
                        <span className="text-sm">{bathrooms} Bathrooms</span>
                    </div>
                </div>
                <h2 className="text-black text-xl">{title}</h2>
                <div className="w-full flex items-center justify-center gap-2 text-gray-500 text-sm">
                    <span className="text-black">${pricePerNight}</span>
                    <span>{location.address}, {location.city}</span>
                </div>
            </div>
        </Link>
    )
}