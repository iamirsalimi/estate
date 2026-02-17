import React from 'react'

function Message({ senderMessageFlag , content , createdAt , spectateFlag , sender}) {
    const getTime = () => {
        let time = new Date(createdAt)

        return `${time.getHours() < 10 ? `0${time.getHours()}` : time.getHours()}:${time.getMinutes() < 10 ? `0${time.getMinutes()}` : time.getMinutes()}`
    }
    return (
        <div className={`flex items-center ${senderMessageFlag ? 'mr-auto justify-start' : 'ml-auto justify-end'} w-3/4 select-none`}>
            <li className={`w-fit p-3 pb-7 rounded-2xl ${senderMessageFlag ? 'bg-sky-500 text-white rounded-bl-none' : 'bg-gray-300 text-black rounded-br-none'}  ${spectateFlag ? 'min-w-32' : 'min-w-16'} relative font-semibold`}>
                <span className="text-sm">{content}</span>
                <span className={`font-light text-sm absolute bottom-1 ${senderMessageFlag ? 'right-3 text-gray-200' : 'left-3 text-gray-600'}`}>{getTime()}{spectateFlag ? ` | ${sender.username} ${sender.role == 'owner' ? '(Owner)' : '(User)'}` : ''}</span>
            </li>
        </div >
    )
}

export default Message