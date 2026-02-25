"use client";

import React, { useState, useRef, useEffect } from "react";
import { CaretDownIcon } from "@phosphor-icons/react";
import { motion, AnimatePresence } from "motion/react";

export interface SelectOption {
  label: string;
  value: string;
}

interface SelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string; // For the button itself
  containerClassName?: string; // For the wrapper div
  disabled?: boolean;
  icon?: React.ReactNode;
}

export function Select({
  options,
  value,
  onChange,
  placeholder = "Select an option",
  className = "",
  containerClassName = "",
  disabled = false,
  icon,
}: SelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const selectedOption = options.find((opt) => opt.value === value);

  // Default clean styles if not totally overridden
  const defaultClasses = className
    ? className
    : "w-full px-4 py-2.5 bg-white border border-gray-200 text-gray-700 text-sm font-medium rounded-xl hover:border-gray-900 focus:outline-none focus:ring-2 focus:ring-gray-200 transition-all";

  return (
    <div className={`relative ${containerClassName}`} ref={containerRef}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center justify-between text-left cursor-pointer ${defaultClasses} ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        } ${isOpen ? "ring-2 ring-gray-200 border-gray-900" : ""}`}
      >
        <div className="flex items-center gap-2.5 truncate">
          {icon && <span className="shrink-0 text-gray-400">{icon}</span>}
          <span
            className={`block truncate ${!selectedOption ? "text-gray-400" : ""}`}
          >
            {selectedOption ? selectedOption.label : placeholder}
          </span>
        </div>
        <CaretDownIcon
          size={16}
          weight="bold"
          className={`shrink-0 text-gray-400 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-black" : ""
          }`}
        />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute z-50 w-full mt-2 bg-white/95 backdrop-blur-xl border border-gray-100 rounded-xl shadow-[0_8px_30px_rgb(0,0,0,0.12)] py-1.5 max-h-60 overflow-auto custom-scrollbar"
          >
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-3 py-2.5 text-[13px] font-medium transition-colors ${
                  option.value === value
                    ? "bg-gray-100 text-black font-semibold"
                    : "text-gray-700 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                {option.label}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
