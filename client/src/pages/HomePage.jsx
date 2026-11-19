import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { HeroSection } from '../components/home/HeroSection';
import { TestimonialsCarousel } from '../components/home/TestimonialsCarousel';
import { CategoriesSection } from '../components/home/CategoriesSection';
import { ProductCatalogue } from '../components/home/ProductCatalogue';

export function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const location = useLocation();

  useEffect(() => {
    // If hash matches #catalogue or #categories, scroll smoothly
    if (location.hash) {
      const elem = document.querySelector(location.hash);
      if (elem) {
        setTimeout(() => elem.scrollIntoView({ behavior: 'smooth' }), 100);
      }
    }
  }, [location]);

  return (
    <div className="min-h-screen">
      {/* 1. Hero Section */}
      <HeroSection />

      {/* 2. Customer Testimonials: FIRST main content section as strictly required! */}
      <TestimonialsCarousel />

      {/* 3. Product Categories */}
      <CategoriesSection
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* 4. Product Catalogue */}
      <ProductCatalogue
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />
    </div>
  );
}
