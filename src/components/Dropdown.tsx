import React from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faRightFromBracket, faXmark } from '@fortawesome/free-solid-svg-icons';

interface DropDownProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  isLoading?: boolean;
}

export const DropDown: React.FC<DropDownProps> = ({
  isOpen,
  onClose,
  onConfirm,
  isLoading = false,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 transition-opacity"
    >
      <div
        className={`relative w-full max-w-md rounded-2xl bg-white dark:bg-gray-800 p-6 shadow-xl border
             border-gray-100 dark:border-gray-700 transform transition-all ${isOpen ? 'opacity-100 scale-100' : 'opacity-0 scale-0'} duration-300`}
        onClick={(e) => e.stopPropagation()} 
      >
        <button
          onClick={onClose}
          disabled={isLoading}
          className="absolute top-4 left-4 cursor-pointer text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700"
          aria-label="close"
        >
          <FontAwesomeIcon icon={faXmark} className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center text-center mt-2">

          <div className="flex items-center justify-center w-14 h-14 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 mb-4">
            <FontAwesomeIcon icon={faRightFromBracket} className="w-6 h-6" />
          </div>
   
          <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Log out 
          </h3>
  
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 leading-relaxed">
            Are you sure you want to log out of your account? You will need to log in again to access the dashboard.
          </p>

          <div className="flex flex-row-reverse items-center gap-3 w-full">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1 py-2.5 px-4 rounded-xl text-sm font-medium text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700
               hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={onConfirm}
              disabled={isLoading}
              className="flex-1 py-2.5 px-4 rounded-xl text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:ring-red-500/30
               transition-colors disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
            >
              {isLoading ? (
                <span>Logging out...</span>
              ) : (
                <>
                  <FontAwesomeIcon icon={faRightFromBracket} className="w-4 h-4" />
                  <span>Confirm</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
