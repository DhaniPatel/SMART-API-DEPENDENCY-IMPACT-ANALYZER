import React, { useState } from 'react';
import { Search, MapPin, Calculator, Menu, Bell, User } from 'lucide-react';
import LocationSelector from './components/LocationSelector';
import NeedsSelector from './components/NeedsSelector';
import ResultsDashboard from './components/ResultsDashboard';
import CostCalculator from './components/CostCalculator';

function App() {
  const [step, setStep] = useState(1);
  const [location, setLocation] = useState('');
  const [selectedNeeds, setSelectedNeeds] = useState([]);
  const [budget, setBudget] = useState({ min: 0, max: 50000 });
  const [searchResults, setSearchResults] = useState(null);

  const handleLocationSubmit = (city) => {
    setLocation(city);
    setStep(2);
  };

  const handleNeedsSubmit = async (needs, budgetRange) => {
    setSelectedNeeds(needs);
    setBudget(budgetRange);
    setStep(3);
    
    // Fetch results from API
    try {
      const categories = needs.join(',');
      const response = await fetch(
        `http://localhost:3001/api/search?city=${location}&categories=${categories}&budget=${budgetRange.max}`
      );
      const data = await response.json();
      setSearchResults(data);
    } catch (error) {
      console.error('Error fetching results:', error);
    }
  };

  const resetSearch = () => {
    setStep(1);
    setLocation('');
    setSelectedNeeds([]);
    setBudget({ min: 0, max: 50000 });
    setSearchResults(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* JustDial Style Header */}
      <header className="bg-white shadow-sm border-b border-gray-100 sticky top-0 z-50">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Menu className="h-6 w-6 text-gray-600" />
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-orange-500 rounded-lg flex items-center justify-center">
                  <Search className="h-5 w-5 text-white" />
                </div>
                <span className="text-lg font-bold text-gray-900">RequireHub</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Bell className="h-6 w-6 text-gray-600" />
              <User className="h-6 w-6 text-gray-600" />
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="pb-20">
        {step === 1 && (
          <LocationSelector onLocationSubmit={handleLocationSubmit} />
        )}
        
        {step === 2 && (
          <NeedsSelector 
            location={location}
            onNeedsSubmit={handleNeedsSubmit}
            onBack={() => setStep(1)}
          />
        )}
        
        {step === 3 && searchResults && (
          <div className="space-y-4">
            <ResultsDashboard 
              results={searchResults}
              location={location}
              selectedNeeds={selectedNeeds}
              budget={budget}
              onNewSearch={resetSearch}
            />
            <CostCalculator 
              results={searchResults}
              selectedNeeds={selectedNeeds}
            />
          </div>
        )}
      </main>

      {/* Bottom Navigation (JustDial Style) */}
      {step > 1 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-4 py-3">
          <div className="flex items-center justify-between">
            <button
              onClick={onBack || resetSearch}
              className="flex items-center space-x-2 text-gray-600"
            >
              <span>← Back</span>
            </button>
            {step === 2 && (
              <div className="text-sm text-gray-500">
                Select your requirements
              </div>
            )}
            {step === 3 && (
              <div className="text-sm text-orange-600 font-medium">
                {searchResults?.totalOptions} results found
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default App;