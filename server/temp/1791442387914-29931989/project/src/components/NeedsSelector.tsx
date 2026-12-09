import React, { useState } from 'react';
import { Home, Utensils, Car, Briefcase, Wrench, ChevronLeft, Filter, Sliders } from 'lucide-react';

interface NeedsSelectorProps {
  location: string;
  onNeedsSubmit: (needs: string[], budget: { min: number; max: number }) => void;
  onBack: () => void;
}

const NeedsSelector: React.FC<NeedsSelectorProps> = ({ location, onNeedsSubmit, onBack }) => {
  const [selectedNeeds, setSelectedNeeds] = useState<string[]>([]);
  const [budget, setBudget] = useState({ min: 0, max: 25000 });
  const [showBudgetFilter, setShowBudgetFilter] = useState(false);

  const needsCategories = [
    {
      id: 'accommodation',
      name: 'Accommodation',
      icon: Home,
      description: 'PG, Flats, Hostels',
      color: 'bg-blue-500',
      popular: true
    },
    {
      id: 'food',
      name: 'Food',
      icon: Utensils,
      description: 'Tiffin, Restaurants',
      color: 'bg-green-500',
      popular: true
    },
    {
      id: 'transport',
      name: 'Transport',
      icon: Car,
      description: 'Bikes, Cabs, Metro',
      color: 'bg-yellow-500',
      popular: true
    },
    {
      id: 'coworking',
      name: 'Co-working',
      icon: Briefcase,
      description: 'Workspaces, Cafes',
      color: 'bg-purple-500',
      popular: false
    },
    {
      id: 'utilities',
      name: 'Utilities',
      icon: Wrench,
      description: 'Laundry, Groceries',
      color: 'bg-pink-500',
      popular: false
    }
  ];

  const toggleNeed = (needId: string) => {
    setSelectedNeeds(prev => 
      prev.includes(needId) 
        ? prev.filter(id => id !== needId)
        : [...prev, needId]
    );
  };

  const handleSubmit = () => {
    if (selectedNeeds.length > 0) {
      onNeedsSubmit(selectedNeeds, budget);
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <div className="bg-orange-500 px-4 py-4">
        <div className="flex items-center space-x-3 mb-4">
          <button onClick={onBack} className="text-white">
            <ChevronLeft className="h-6 w-6" />
          </button>
          <div>
            <h2 className="text-white text-lg font-semibold">Select Services</h2>
            <p className="text-orange-100 text-sm">{location}</p>
          </div>
        </div>
        
        {/* Budget Filter Toggle */}
        <button
          onClick={() => setShowBudgetFilter(!showBudgetFilter)}
          className="flex items-center space-x-2 bg-white/20 text-white px-3 py-2 rounded-lg"
        >
          <Sliders className="h-4 w-4" />
          <span>Budget: ₹{budget.min} - ₹{budget.max}</span>
        </button>
      </div>

      {/* Budget Filter Panel */}
      {showBudgetFilter && (
        <div className="bg-white border-b border-gray-200 px-4 py-4">
          <h3 className="font-medium text-gray-900 mb-3">Monthly Budget Range</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Min Amount</label>
              <input
                type="number"
                value={budget.min}
                onChange={(e) => setBudget(prev => ({ ...prev, min: parseInt(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="0"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-600 mb-1">Max Amount</label>
              <input
                type="number"
                value={budget.max}
                onChange={(e) => setBudget(prev => ({ ...prev, max: parseInt(e.target.value) || 50000 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                placeholder="25000"
              />
            </div>
          </div>
        </div>
      )}

      {/* Popular Services */}
      <div className="px-4 py-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Popular Services</h3>
        <div className="grid grid-cols-2 gap-3 mb-6">
          {needsCategories.filter(cat => cat.popular).map((category) => {
            const Icon = category.icon;
            const isSelected = selectedNeeds.includes(category.id);
            
            return (
              <button
                key={category.id}
                onClick={() => toggleNeed(category.id)}
                className={`p-4 rounded-lg border-2 transition-all duration-200 ${
                  isSelected
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="text-center">
                  <div className={`w-12 h-12 ${category.color} rounded-lg flex items-center justify-center mx-auto mb-2`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="font-medium text-gray-900 text-sm">{category.name}</div>
                  <div className="text-xs text-gray-500">{category.description}</div>
                </div>
                {isSelected && (
                  <div className="mt-2 w-4 h-4 bg-orange-500 rounded-full mx-auto flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* All Services */}
      <div className="px-4 py-4 border-t border-gray-100">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">All Services</h3>
        <div className="space-y-3">
          {needsCategories.map((category) => {
            const Icon = category.icon;
            const isSelected = selectedNeeds.includes(category.id);
            
            return (
              <button
                key={category.id}
                onClick={() => toggleNeed(category.id)}
                className={`w-full p-4 rounded-lg border transition-all duration-200 ${
                  isSelected
                    ? 'border-orange-500 bg-orange-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 ${category.color} rounded-lg flex items-center justify-center`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="flex-1 text-left">
                    <div className="font-medium text-gray-900">{category.name}</div>
                    <div className="text-sm text-gray-500">{category.description}</div>
                  </div>
                  {isSelected ? (
                    <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </div>
                  ) : (
                    <div className="w-6 h-6 border-2 border-gray-300 rounded-full" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Count */}
      {selectedNeeds.length > 0 && (
        <div className="px-4 py-3 bg-orange-50 border-t border-orange-100">
          <div className="text-center">
            <span className="text-orange-700 font-medium">
              {selectedNeeds.length} service{selectedNeeds.length > 1 ? 's' : ''} selected
            </span>
          </div>
        </div>
      )}

      {/* Continue Button */}
      {selectedNeeds.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4">
          <button
            onClick={handleSubmit}
            className="w-full bg-orange-500 text-white py-4 rounded-lg font-semibold hover:bg-orange-600 transition-colors flex items-center justify-center space-x-2"
          >
            <span>Find Best Options</span>
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </div>
  );
};

export default NeedsSelector;