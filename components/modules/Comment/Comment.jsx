import Link from 'next/link';
import React from 'react'

function Comment({ propertyId, _id: id , user, commentText, rating , createdAt, panelFlag = false, status }) {
    function timeAgo(date) {
        const now = Date.now();
        const currentTime = new Date(date).getTime();
        const diffMs = now - currentTime

        const seconds = Math.floor(diffMs / 1000);
        const minutes = Math.floor(seconds / 60);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);
        const weeks = Math.ceil(days / 7);
        const months = Math.ceil(weeks / 4);

        if (seconds < 60) return "just now";
        if (minutes < 60) return `${minutes} minute${minutes > 1 ? "s" : ""} ago`;
        if (hours < 24) return `${hours} hour${hours > 1 ? "s" : ""} ago`;
        if (days < 7) return `${days} day${days > 1 ? "s" : ""} ago`;
        if (weeks < 4) return `${weeks} week${weeks > 1 ? "s" : ""} ago`;
        if (months < 30) return `${months} month${months > 1 ? "s" : ""} ago`;

        let finalDate = new Date(date).toLocaleDateString();

        return finalDate;
    }

    return (
        <div className="p-4 border border-gray-300 rounded-2xl bg-gray-100 space-y-2">
            <div className="flex flex-col items-center sm:items-start gap-2">
                <div className={`w-full flex ${panelFlag ? 'flex-col sm:flex-row justify-start sm:justify-between' : 'justify-between'} gap-1 text-sm text-gray-500`}>
                    <div className="flex items-center gap-2 justify-between sm:justify-start">
                        <span className="font-medium text-gray-600">{user.username}</span>
                        {panelFlag && status == 'APPROVED' && (
                            <Link href={`/property/${propertyId.slug}?q=${id}`} className="bg-white rounded-xl p-1 px-2 xs:p-2 xs:px-4 cursor-pointer text-xs xs:text-sm">visit Comment</Link>
                        )}
                        {panelFlag && status == "PENDING" && (
                            <Link href={`/property/${propertyId.slug}`} className="text-gray-500 underline cursor-pointer text-[0.6rem] xs:text-xs">for {propertyId.slug}</Link>
                        )}
                    </div>

                    <div className="flex items-center gap-2 text-xs sm:text-sm sm:ml-auto">
                        <span>{timeAgo(createdAt)}</span>
                        {panelFlag && (
                            <span className={`${status == 'APPROVED' ? 'text-green-500' : status == 'REJECTED' ? 'text-red-500' : 'text-gray-500'}`}>{status}</span>
                        )}
                    </div>
                </div>
                <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            viewBox="0 0 24 24"
                            strokeWidth={1.5}
                            stroke="currentColor"
                            className={`w-4 h-4 transition ${star <= rating
                                ? "fill-yellow-500 stroke-yellow-500"
                                : "fill-transparent stroke-gray-500"
                                }`}
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M11.48 3.499a.562.562 0 0 1 1.04 0l2.125 5.111a.563.563 0 0 0 .475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 0 0-.182.557l1.285 5.385a.562.562 0 0 1-.84.61l-4.725-2.885a.562.562 0 0 0-.586 0L6.982 20.54a.562.562 0 0 1-.84-.61l1.285-5.386a.562.562 0 0 0-.182-.557l-4.204-3.602a.562.562 0 0 1 .321-.988l5.518-.442a.563.563 0 0 0 .475-.345L11.48 3.5Z"
                            />
                        </svg>
                    ))}
                </div>
            </div>

            <p className="text-sm text-gray-500 leading-relaxed text-center sm:text-justify">
                {commentText}
            </p>
        </div>
    )
}

export default Comment