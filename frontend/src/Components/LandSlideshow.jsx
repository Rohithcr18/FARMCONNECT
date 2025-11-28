
import React, { useState, useEffect } from 'react';
import { ChevronLeftIcon, ChevronRightIcon } from '@heroicons/react/24/outline';

// Import local slideshow images
import agricultural_land from '../../../slideshow/agricultural_land.jpeg';
import crop_field_sunrise from '../../../slideshow/crop_field_sunrise.jpeg';
import farmland_aerial_view from '../../../slideshow/farmland_aerial_view.jpeg';
import irrigation_system_farm from '../../../slideshow/irrigation_system_farm.jpg';
import modern_farming from '../../../slideshow/modern_farming.jpg';
import Tamil_Nadu_countryside from '../../../slideshow/Tamil_Nadu_countryside.jpg';
import tractor_in_field from '../../../slideshow/tractor_in_field.png';

const LandSlideshow = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  // Slideshow data using local images
  const sampleLands = [
    {
      id: 1,
      title: "Modern Farming Techniques",
      location: "Technology meets tradition",
      type: "Modern Farming",
      image: modern_farming,
      description: "Boost productivity with advanced farming equipment and practices."
    },
    {
      id: 2,
      title: "Vast Agricultural Land",
      location: "Ideal for farming, investment, or lease",
      type: "Agricultural Land",
      image: agricultural_land,
      description: "Explore fertile agricultural land perfect for crops, orchards, or organic farming."
    },
    {
      id: 3,
      title: "Sunrise Over Crop Fields",
      location: "Beautiful sunrise, ready for cultivation",
      type: "Crop Field",
      image: crop_field_sunrise,
      description: "Start your day with a view of lush fields and endless possibilities."
    },
    {
      id: 4,
      title: "Aerial View of Farmland",
      location: "Expansive plots, clear boundaries",
      type: "Farmland",
      image: farmland_aerial_view,
      description: "Bird's-eye view of well-maintained farmland, ready for your next project."
    },
    {
      id: 5,
      title: "Modern Irrigation System",
      location: "Efficient water management",
      type: "Irrigation",
      image: irrigation_system_farm,
      description: "Land equipped with modern irrigation for high-yield farming."
    },
    {
      id: 6,
      title: "Countryside Beauty",
      location: "Tamil Nadu, India",
      type: "Countryside",
      image: Tamil_Nadu_countryside,
      description: "Experience the serene beauty of the Indian countryside."
    },
    {
      id: 7,
      title: "Tractor in the Field",
      location: "Ready for cultivation",
      type: "Machinery",
      image: tractor_in_field,
      description: "Modern machinery for efficient land preparation and farming."
    }
  ];

  // Auto-advance slideshow
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prevSlide) => 
        prevSlide === sampleLands.length - 1 ? 0 : prevSlide + 1
      );
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(timer);
  }, [sampleLands.length]);

  const nextSlide = () => {
    setCurrentSlide(currentSlide === sampleLands.length - 1 ? 0 : currentSlide + 1);
  };

  const prevSlide = () => {
    setCurrentSlide(currentSlide === 0 ? sampleLands.length - 1 : currentSlide - 1);
  };

  const goToSlide = (slideIndex) => {
    setCurrentSlide(slideIndex);
  };

  return (
    <div className="relative w-full h-96 md:h-[500px] overflow-hidden rounded-xl shadow-2xl bg-gray-100">
      {/* Slides */}
      <div 
        className="flex transition-transform duration-500 ease-in-out h-full"
        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
      >
        {sampleLands.map((land, index) => (
          <div key={land.id} className="w-full flex-shrink-0 relative">
            <img
              src={land.image}
              alt={land.title}
              className="w-full h-full object-cover"
            />
            {/* Only image, no overlay or text */}
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button
        onClick={prevSlide}
  className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-gray-800 bg-opacity-40 backdrop-blur-sm hover:bg-opacity-60 rounded-full p-2 transition-all duration-200"
        aria-label="Previous slide"
      >
  <ChevronLeftIcon className="h-6 w-6 text-gray-100" />
      </button>
      <button
        onClick={nextSlide}
  className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-gray-800 bg-opacity-40 backdrop-blur-sm hover:bg-opacity-60 rounded-full p-2 transition-all duration-200"
        aria-label="Next slide"
      >
  <ChevronRightIcon className="h-6 w-6 text-gray-100" />
      </button>

      {/* Dots Indicator */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex space-x-2">
        {sampleLands.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-all duration-200 ${
              index === currentSlide
                ? 'bg-primary-600'
                : 'bg-gray-300 bg-opacity-60 hover:bg-opacity-90'
            }`}
            aria-label={`Go to slide ${index + 1}`}
          />
        ))}
      </div>

      {/* Slide Counter */}
  <div className="absolute top-4 right-4 bg-gray-900 bg-opacity-60 text-gray-100 px-3 py-1 rounded-full text-sm">
        {currentSlide + 1} / {sampleLands.length}
      </div>
    </div>
  );
};

export default LandSlideshow;
