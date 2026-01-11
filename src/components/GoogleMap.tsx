"use client";

import { MapPin } from 'lucide-react';

interface GoogleMapProps {
  center?: { lat: number; lng: number };
  zoom?: number;
  className?: string;
}

// Google Maps Embed with actual map view
export default function GoogleMap({ className = "w-full h-96" }: GoogleMapProps) {
  // OM Sai Bhojnalay Location - Official Google Maps Link
  const mapUrl = "https://www.google.com/maps/place/Omsai+Bhojnalay/@19.8430525,75.3214136,940m/data=!3m2!1e3!4b1!4m6!3m5!1s0x3bdb997e3ff40bb1:0xcb3781744314b96f!8m2!3d19.8430525!4d75.3239885!16s%2Fg%2F11zjj5wtjy?entry=ttu&g_ep=EgoyMDI1MTIwOS4wIKXMDSoASAFQAw%3D%3D";
  
  // Embed URL with marker - Using exact coordinates from the link
  const embedUrl = `https://maps.google.com/maps?q=19.8430525,75.3239885&output=embed&z=15`;

  const handleViewInMaps = () => {
    window.open(mapUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="w-full">
      <div className="relative w-full h-[450px] lg:h-[500px] overflow-hidden shadow-2xl">
        {/* Google Maps Iframe */}
        <iframe
          src={embedUrl}
          className="absolute inset-0 w-full h-full"
          style={{ border: 0 }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          title="OM Sai Bhojnalay Location"
        ></iframe>
        
        {/* Floating "View in Google Maps" button */}
        <button
          onClick={handleViewInMaps}
          className="absolute bottom-4 right-4 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg shadow-lg font-semibold flex items-center space-x-2 transition-all hover:scale-105 z-10"
        >
          <MapPin className="h-5 w-5" />
          <span>View in Google Maps</span>
        </button>
        
        {/* Location label */}
        <div className="absolute top-4 left-4 bg-white px-4 py-2 rounded-lg shadow-lg z-10">
          <p className="text-sm font-bold text-black">OM Sai Bhojnalay</p>
          <p className="text-xs text-gray-600">Chhatrapati Sambhajinagar</p>
        </div>
      </div>
    </div>
  );
}