
import React from 'react';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  icon?: React.ReactNode;
}

export const Input: React.FC<InputProps> = ({ label, icon, ...props }) => {
  return (
    <div className="w-full">
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      <div className="relative">
        {icon && <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">{icon}</div>}
        <input
          className={`w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-gh-teal focus:border-transparent transition ${icon ? 'pl-10' : ''}`}
          {...props}
        />
      </div>
    </div>
  );
};
