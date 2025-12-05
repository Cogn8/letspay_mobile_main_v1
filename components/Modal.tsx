import React from 'react';
import { CloseIcon, BackArrowIcon } from './icons';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  showBack?: boolean;
  onBack?: () => void;
}

export const Modal: React.FC<ModalProps> = ({ isOpen, onClose, title, children, showBack, onBack }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md m-4 transform transition-all animate-fade-in-up">
        <div className="flex justify-between items-center p-4 border-b">
          <div className="flex items-center gap-2">
            {showBack && (
              <button onClick={onBack} className="text-gray-500 hover:text-gh-navy p-1 rounded-full hover:bg-gray-100 transition-colors">
                <BackArrowIcon className="w-6 h-6" />
              </button>
            )}
            <h2 className="text-xl font-bold text-gh-navy">{title}</h2>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gh-navy p-1 rounded-full hover:bg-gray-100 transition-colors">
            <CloseIcon className="w-6 h-6" />
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
       <style>{`
        @keyframes fade-in-up {
          0% {
            opacity: 0;
            transform: translateY(20px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};