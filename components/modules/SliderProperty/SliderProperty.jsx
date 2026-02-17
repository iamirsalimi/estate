import Image from 'next/image'
import Link from 'next/link'

function ImageStack({ images }) {
    if (!images || images.length === 0) return null;
    
    const visibleImages = images.slice(0, 2);
    const remainingCount = images.length - visibleImages.length;

    return (
        <div className="absolute bottom-2 transition-all duration-200 right-2 bg-black rounded-3xl p-1 flex items-center">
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

function SliderProperty({title , description , coverImage , images , bedrooms , bathrooms , pricePerNight , slug}) {
    return (
        <div className="w-full h-full flex flex-col lg:flex-row items-center gap-4 lg:gap-7">
            <div className="w-full lg:min-w-1/2 lg:max-w-1/2 min-h-[50vh] h-full relative rounded-3xl overflow-hidden">
                <Image
                    src={coverImage}
                    fill={true}
                    className="w-full h-full object-center object-cover"
                    alt="Slider Main Property Image"
                />
                <ImageStack images={images} />
            </div>

            <div className="w-full lg:max-w-1/2 h-full flex flex-col items-center gap-2 lg:gap-5">
                <div className="grid grid-cols-1  sm:grid-cols-2 gap-2">
                    <div className="bg-gray-100 py-16 px-10 rounded-2xl flex flex-col items-center gap-2">
                        <h4 className="text-black text-center text-lg xs:text-xl sm:text-2xl">{title}</h4>
                        <p className="text-black/50 text-center text-sm sm:text-base">{description}</p>
                        {/* <h4 className="text-black text-center text-lg xs:text-xl sm:text-2xl">Big things can happen in small spaces</h4>
                        <p className="text-black/50 text-center text-sm sm:text-base">With thoughtful design and smart organization. you can maximize every inch making room for creativity</p> */}
                        <Link href={`/Property/${slug}`} className="px-3 py-1 rounded-full border border-gray-400 text-gray-500 hover:bg-black hover:text-white hover:border-black cursor-pointer transition-colors">
                            Details
                        </Link>
                    </div>

                    <div className="bg-gray-100 min-h-[55vh] md:h-9/10 md:max-h-fit rounded-2xl flex flex-col gap-2">
                        <div className="min-h-1/2 max-h-1/2 rounded-t-2xl overflow-hidden relative">
                            <Image 
                                src={images[0].url}
                                fill={true}
                                className="w-full h-full object-center object-cover"
                                alt="Slider Property Cover Image"
                            />
                        </div>
                        <ul className="w-full h-full pb-3 flex flex-col items-center gap-1">
                            <li className="px-4 w-full flex items-center justify-between gap-2 text-lg">
                                <span className="text-black">
                                    Bedrooms :
                                </span>
                                <span>{bedrooms}</span>
                            </li>
                            <li className="px-4 w-full flex items-center justify-between gap-2 text-lg">
                                <span className="text-black">
                                    Bathrooms :
                                </span>
                                <span>{bathrooms}</span>
                            </li>
                            <li className="px-4 w-full flex items-center justify-between gap-2 text-lg">
                                <span className="text-black">
                                    Pricing :
                                </span>
                                <span><span className="text-gray-500">$</span>{pricePerNight}</span>
                            </li>
                            <Link href={`/Property/${slug}`} className="py-2 px-4 w-fit border border-black bg-black text-white hover:bg-white hover:text-black transition-colors rounded-full cursor-pointer">Explore Property</Link>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default SliderProperty