// components/auth/auth-layout.tsx
import Image from "next/image";
import { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
  imageUrl?: string;
  imageAlt?: string;
  overlayText?: string;
  highlightedWord?: string;
}

export default function AuthLayout({
  children,
  imageUrl = "/images/auth/clinic-entrance.png",
  imageAlt = "Medical clinic entrance",
  overlayText = "Get notified with each patient's attention.",
  highlightedWord = "Get notified",
}: AuthLayoutProps) {
  // Function to highlight specific word in the text
  const renderHighlightedText = () => {
    if (!highlightedWord) return overlayText;

    const parts = overlayText.split(new RegExp(`(${highlightedWord})`, "gi"));

    return parts.map((part, index) => {
      if (part.toLowerCase() === highlightedWord.toLowerCase()) {
        return (
          <span key={index} style={{ color: "#FFF70D" }}>
            {part}
          </span>
        );
      }
      return part;
    });
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen">
      {/* Left Side - Image with Overlay */}
      <div className="relative w-full lg:w-1/2 h-64 lg:h-screen flex-shrink-0 bg-gray-900">
        <Image
          src={imageUrl}
          alt={imageAlt}
          fill
          className="object-cover"
          priority
          sizes="(max-width: 1024px) 50vw, 50vw"
        />

        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />

        {/* Overlay Text */}
        <div className="absolute bottom-6 left-6 right-6 z-10 flex justify-center">
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white leading-tight text-center max-w-md">
            {renderHighlightedText()}
          </h2>
        </div>
      </div>

      {/* Right Side - Form Content */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-8 bg-white">
        <div className="w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
