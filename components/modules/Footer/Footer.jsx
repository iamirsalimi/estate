import Link from "next/link"

function Footer() {
    return (
        <div className="bg-gray-100">
            <div className="mx-auto flex flex-col gap-2 divide-y divide-gray-500">
                <div className="flex flex-col lg:flex-row items-center justify-between gap-5 py-10 px-5 md:px-10 lg:px-20">
                    <h2 className="w-full lg:w-2/3 text-3xl sm:text-4xl md:text-6xl text-gray-500 text-center lg:text-justify"><span className="text-black">Discover Nature's</span> Wonders With Expert Guidance</h2>
                    <ul className="flex flex-col items-center justify-center">
                        <li className="text-gray-600">123 , Isfahan(Ashrafi)</li>
                        <li className="text-gray-600">(+1)1234567890</li>
                    </ul>
                </div>
                <div className="flex flex-col md:flex-row items-center justify-between gap-5 py-2 px-5 md:px-10 lg:px-20">
                    <ul className="hidden md:flex flex-col lg:flex-row items-center justify-start gap-3">
                        <li className="text-gray-600">
                            <a href="/#Home">Home</a>
                        </li>
                        <li className="text-gray-600">
                            <a href="/#About">About</a>
                        </li>
                        <li className="text-gray-600">
                            <a href="/#TopProperties">Top Properties</a>
                        </li>
                    </ul>
                    <Link href="/" className="text-xl font-bold text-black">EverGreen</Link>
                    <ul className="flex md:hidden flex-col lg:flex-row items-center justify-start gap-3">
                        <li className="text-gray-600">
                            <a href="/#Home">Home</a>
                        </li>
                        <li className="text-gray-600">
                            <a href="/#About">About</a>
                        </li>
                        <li className="text-gray-600">
                            <a href="/#TopProperties">Top Properties</a>
                        </li>
                    </ul>
                    <ul className="flex flex-col lg:flex-row items-center justify-start gap-3">
                        <li className="text-gray-600">
                            <a href="/#FAQ">FAQ</a>
                        </li>
                        <li className="text-gray-600">
                            <a href="/#TrendProperties">TrendProperties</a>
                        </li>
                        <li className="text-gray-600">
                            <a href="/#Contact">Contact</a>
                        </li>
                    </ul>
                </div>

                <div className="mt-auto py-2 text-black/90 flex flex-col-reverse md:flex-row-reverse gap-2 items-center justify-between pt-2 md:pt-10 sm:gap-7 px-0 xs:px-5 md:px-10 lg:px-20">
                    <span>built with ❤ by AmirMohammad Salimi</span>
                    <span>Terms & Conditions | Privacy Policy</span>
                </div>
            </div>
        </div>
    )
}

export default Footer