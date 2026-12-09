import React, { useState } from 'react';
import { Star, MapPin, Phone, Filter, SortAsc, ChevronDown, Heart, Share2 } from 'lucide-react';

interface ResultsDashboardProps {
  results: any;
  location: string;
  selectedNeeds: string[];
  budget: { min: number; max: number };
  onNewSearch: () => void;
}

const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ 
  results, 
  location, 
  selectedNeeds, 
  budget,
  onNewSearch 
}) => {
  const [activeCategory, setActiveCategory] = useState(Object.keys(results.results)[0]);
  const [sortBy, setSortBy] = useState('rating');
  const [showSortOptions, setShowSortOptions] = useState(false);

  const categoryNames = {
    accommodation: 'Accommodation',
    food: 'Food',
    transport: 'Transport',
    coworking: 'Co-working',
    utilities: 'Utilities'
  };

  const categoryIcons = {
    accommodation: '🏠',
    food: '🍽️',
    transport: '🚗',
    coworking: '💼',
    utilities: '🛠️'
  };

  const sortOptions = (items: any[]) => {
    return [...items].sort((a, b) => {
      switch (sortBy) {
        case 'price': return a.price - b.price;
        case 'rating': return b.rating - a.rating;
        case 'distance': return a.distance - b.distance;
        default: return 0;
      }
    });
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-3 w-3 ${
              star <= rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
            }`}
          />
        ))}
        <span className="text-xs text-gray-600 ml-1">{rating}</span>
      </div>
    );
  };

  return (
    <div className="bg-white">
      {/* Results Header */}
      <div className="bg-orange-500 px-4 py-4">
        <div className="flex items-center justify-between text-white">
          <div>
            <h2 className="text-lg font-semibold">{results.totalOptions} Results</h2>
            <p className="text-orange-100 text-sm">{location}</p>
          </div>
          <button
            onClick={onNewSearch}
            className="bg-white/20 px-3 py-1 rounded-lg text-sm"
          >
            New Search
          </button>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="flex overflow-x-auto">
          {Object.keys(results.results).map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`flex-shrink-0 px-4 py-3 text-sm font-medium border-b-2 transition-colors ${
                activeCategory === category
                  ? 'border-orange-500 text-orange-600'
                  : 'border-transparent text-gray-600'
              }`}
            >
              <div className="flex items-center space-x-2">
                <span>{categoryIcons[category as keyof typeof categoryIcons]}</span>
                <span>{categoryNames[category as keyof typeof categoryNames]}</span>
                <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded-full text-xs">
                  {results.results[category].length}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Sort and Filter */}
      <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <button
            onClick={() => setShowSortOptions(!showSortOptions)}
            className="flex items-center space-x-2 text-gray-700"
          >
            <SortAsc className="h-4 w-4" />
            <span className="text-sm">Sort by {sortBy}</span>
            <ChevronDown className="h-4 w-4" />
          </button>
          <button className="flex items-center space-x-2 text-gray-700">
            <Filter className="h-4 w-4" />
            <span className="text-sm">Filter</span>
          </button>
        </div>
        
        {showSortOptions && (
          <div className="mt-3 bg-white rounded-lg shadow-lg border border-gray-200 overflow-hidden">
            {['rating', 'price', 'distance'].map((option) => (
              <button
                key={option}
                onClick={() => {
                  setSortBy(option);
                  setShowSortOptions(false);
                }}
                className={`w-full px-4 py-3 text-left text-sm hover:bg-gray-50 ${
                  sortBy === option ? 'bg-orange-50 text-orange-600' : 'text-gray-700'
                }`}
              >
                Sort by {option.charAt(0).toUpperCase() + option.slice(1)}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Results List */}
      <div className="px-4 py-4 space-y-4">
        {sortOptions(results.results[activeCategory] || []).map((item: any) => (
          <div key={item.id} className="bg-white border border-gray-200 rounded-lg shadow-sm">
            <div className="p-4">
              {/* Item Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 text-base mb-1">{item.name}</h3>
                  <div className="flex items-center space-x-2 mb-2">
                    {renderStars(item.rating)}
                    <span className="text-xs text-gray-500">•</span>
                    <span className="text-xs text-gray-500">{item.type}</span>
                  </div>
                  <div className="flex items-center space-x-1 text-gray-500">
                    <MapPin className="h-3 w-3" />
                    <span className="text-xs">{item.distance} km away</span>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-lg font-bold text-gray-900">₹{item.price}</div>
                  <div className="text-xs text-gray-500">
                    {activeCategory === 'accommodation' ? '/month' : 
                     activeCategory === 'food' ? '/day' : 
                     activeCategory === 'transport' ? '/trip' :
                     activeCategory === 'coworking' ? '/day' : '/service'}
                  </div>
                </div>
              </div>

              {/* Features */}
              <div className="flex flex-wrap gap-1 mb-3">
                {(item.amenities || item.features || item.services || []).slice(0, 3).map((feature: string, index: number) => (
                  <span key={index} className="bg-gray-100 text-gray-600 px-2 py-1 rounded text-xs">
                    {feature}
                  </span>
                ))}
              </div>

              {/* Action Buttons */}
              <div className="flex space-x-2">
                <button className="flex-1 bg-orange-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-orange-600 transition-colors">
                  View Details
                </button>
                <button className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Phone className="h-4 w-4 text-gray-600" />
                </button>
                <button className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Heart className="h-4 w-4 text-gray-600" />
                </button>
                <button className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
                  <Share2 className="h-4 w-4 text-gray-600" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {(!results.results[activeCategory] || results.results[activeCategory].length === 0) && (
        <div className="text-center py-12 px-4">
          <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">😔</span>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No results found</h3>
          <p className="text-gray-600 text-sm">Try adjusting your budget or selecting different services</p>
        </div>
      )}

      {/* Load More */}
      {results.results[activeCategory]?.length > 0 && (
        <div className="px-4 py-4">
          <button className="w-full py-3 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors">
            Load More Results
          </button>
        </div>
      )}
    </div>
  );
};

export default ResultsDashboard;