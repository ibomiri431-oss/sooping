
import React, { useRef, useState } from 'react';

interface Props {
  images: string[];
}

export const ProductSlider: React.FC<Props> = ({ images }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, clientWidth } = scrollRef.current;
      const index = Math.round(scrollLeft / clientWidth);
      setActiveIndex(index);
    }
  };

  return (
    <div className="relative group">
      <div 
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar rounded-3xl"
      >
        {images.map((img, i) => (
          <div key={i} className="min-w-full snap-center flex justify-center items-center bg-gray-100 aspect-square">
            <img 
              src={img} 
              alt={`Product view ${i + 1}`} 
              className="w-full h-full object-cover"
            />
          </div>
        ))}
      </div>
      
      {/* Dots Indicator */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2">
        {images.map((_, i) => (
          <div 
            key={i} 
            className={`w-2 h-2 rounded-full transition-all duration-300 ${activeIndex === i ? 'bg-orange-500 w-4' : 'bg-gray-300'}`}
          />
        ))}
      </div>
    </div>
  );
};
