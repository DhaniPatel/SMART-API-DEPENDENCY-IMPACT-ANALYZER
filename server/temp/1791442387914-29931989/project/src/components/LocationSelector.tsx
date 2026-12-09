import React, { useState, useEffect } from 'react';
import { MapPin, Search, TrendingUp, ChevronRight } from 'lucide-react';

interface LocationSelectorProps {
  onLocationSubmit: (city: string) => void;
}

const LocationSelector: React.FC<LocationSelectorProps> = ({ onLocationSubmit }) => {
  const [cities, setCities] = useState<string[]>([]);
  const [selectedCity, setSelectedCity] = useState('');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchCities();
  }, []);

  const fetchCities = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/cities');
      const data = await response.json();
      setCities(data.cities);
    } catch (error) {
      console.error('Error fetching cities:', error);
    }
  };

  const filteredCities = cities.filter(city =>
    city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const popularCities = ['Bangalore', 'Delhi', 'Mumbai', 'Chennai'];

  return (
    <div className="bg-white">
      {/* Search Header */}
      <div className="bg-orange-500 px-4 py-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search your city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-white rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-orange-300"
          />
        </div>
      </div>

      {/* Current Location */}
      <div className="px-4 py-4 border-b border-gray-100">
        <button className="flex items-center space-x-3 w-full text-left">
          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
            <MapPin className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <div className="font-medium text-gray-900">Use Current Location</div>
            <div className="text-sm text-gray-500">Auto-detect your city</div>
          </div>
          <ChevronRight className="h-5 w-5 text-gray-400 ml-auto" />
        </button>
      </div>

      {/* Popular Cities */}
      <div className="px-4 py-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
          <TrendingUp className="h-5 w-5 text-orange-500" />
          <span>Popular Cities</span>
        </h3>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {popularCities.map((city) => (
            <button
              key={city}
              onClick={() => setSelectedCity(city)}
              className={`p-4 rounded-lg border text-left transition-all duration-200 ${
                selectedCity === city
                  ? 'border-orange-500 bg-orange-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="font-medium text-gray-900">{city}</div>
              <div className="text-sm text-gray-500">Popular destination</div>
            </button>
          ))}
        </div>
      </div>

      {/* All Cities */}
      <div className="px-4 py-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">All Cities</h3>
        <div className="space-y-2">
          {filteredCities.map((city) => (
            <button
              key={city}
              onClick={() => setSelectedCity(city)}
              className={`w-full p-4 rounded-lg border text-left transition-all duration-200 ${
                selectedCity === city
                  ? 'border-orange-500 bg-orange-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="font-medium text-gray-900">{city}</div>
                {selectedCity === city && (
                  <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full" />
                  </div>
                )}
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Continue Button */}
      {selectedCity && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
          <button
            onClick={() => onLocationSubmit(selectedCity)}
            className="w-full bg-orange-500 text-white py-4 rounded-lg font-semibold hover:bg-orange-600 transition-colors"
          >
            Continue with {selectedCity}
          </button>
        </div>
      )}
    </div>
  );
};

export default LocationSelector;