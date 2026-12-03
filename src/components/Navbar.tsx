
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { useGetCurrentUserQuery } from '../store/authStore';
import { getInitials } from '../utils/generators';
import { faMoon, faSun } from '@fortawesome/free-solid-svg-icons';
import { useTheme } from '../hooks/uswTheme';

export interface dataPropNavbar {
    isOpen: boolean,
};

export default function Navbar({isOpen}: dataPropNavbar) {
    const {toggle, theme} = useTheme();
    const {data} = useGetCurrentUserQuery();

     if(!data) return;
    
   return (
    <>
       <header className="flex items-center justify-end ">
           <nav className={`flex items-center justify-start px-3 py-3 border-b-2 border-gray-200 
               ${isOpen ? "w-[85%]" : "w-full"} fixed top-0 right-0 bg-[#ffffff] dark:bg-gray-800 z-30 transition-all duration-300`}>
               <ul className="flex items-center justify-center space-x-3 w-[18%]">
                <li className=" text-gray-700 dark:text-white font-bold flex  items-center justify-center shadow shadow-gray-700/70 dark:shadow-white rounded-md p-2 relative">
                    <span className=' absolute top-0.5 left-0.5 w-2 h-2 rounded-full bg-green-500 animate-pulse '></span>
                     <span className="text-blue-600 bg-blue-700/20 py-1 px-2 rounded-full ml-1 mx-1.5 text-md">
                     {getInitials(data.user.name)}</span>
                     {data.user.name}
                </li>
               </ul>
               {theme === "light" ?
                <button onClick={toggle}
                 title='Dark mode' className='bg-gray-800 rounded-full text-white px-2 py-1.5 hover:bg-gray-700 cursor-pointer
                transition-all duration-150 active:scale-80
                '>
                    <FontAwesomeIcon icon={faMoon} />
                </button>
                :
                <button onClick={toggle}
                title='Light mode' className='bg-yellow-400 rounded-full text-yellow-50 px-2 py-1.5 hover:bg-yellow-300 cursor-pointer
                  transition-all duration-150 active:scale-80
                  '>
                    <FontAwesomeIcon icon={faSun} />
                </button>
                }
           </nav>
       </header>
    </>
   )
};