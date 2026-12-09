import React, { useState } from 'react';
import { Calculator, TrendingUp, PieChart, DollarSign, ChevronDown, Info } from 'lucide-react';

interface CostCalculatorProps {
  results: any;
  selectedNeeds: string[];
}

const CostCalculator: React.FC<CostCalculatorProps> = ({ results, selectedNeeds }) => {
  const [selectedOptions, setSelectedOptions] = useState<{ [key: string]: any }>({});
  const [showBreakdown, setShowBreakdown] = useState(false);

  const calculateCosts = () => {
    let dailyCost = 0;
    let monthlyCost = 0;

    Object.keys(selectedOptions).forEach(category => {
      const option = selectedOptions[category];
      if (option) {
        if (category === 'accommodation') {
          monthlyCost += option.price;
          dailyCost += option.price / 30;
        } else if (category === 'food') {
          dailyCost += option.price;
          monthlyCost += option.price * 30;
        } else if (category === 'transport') {
          dailyCost += option.price * 2;
          monthlyCost += option.price * 60;
        } else if (category === 'coworking') {
          dailyCost += option.price;
          monthlyCost += option.price * 22;
        } else if (category === 'utilities') {
          monthlyCost += option.price;
          dailyCost += option.price / 30;
        }
      }
    });

    return { dailyCost: Math.round(dailyCost), monthlyCost: Math.round(monthlyCost) };
  };

  const { dailyCost, monthlyCost } = calculateCosts();

  const handleOptionSelect = (category: string, option: any) => {
    setSelectedOptions(prev => ({
      ...prev,
      [category]: option
    }));
  };

  const categoryNames = {
    accommodation: 'Accommodation',
    food: 'Food',
    transport: 'Transport',
    coworking: 'Co-working',
    utilities: 'Utilities'
  };

  return (
    <div className="bg-white border-t-8 border-orange-500">
      {/* Header */}
      <div className="px-4 py-4 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-orange-500 rounded-lg flex items-center justify-center">
            <Calculator className="h-5 w-5 text-white" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Cost Calculator</h3>
            <p className="text-sm text-gray-600">Select options to calculate costs</p>
          </div>
        </div>
      </div>

      {/* Cost Summary Cards */}
      <div className="px-4 py-4">
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gradient-to-r from-orange-500 to-red-500 rounded-lg p-4 text-white">
            <div className="flex items-center space-x-2 mb-2">
              <DollarSign className="h-4 w-4" />
              <span className="text-sm font-medium">Daily</span>
            </div>
            <div className="text-2xl font-bold">₹{dailyCost}</div>
            <div className="text-orange-100 text-xs">Per day cost</div>
          </div>
          <div className="bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg p-4 text-white">
            <div className="flex items-center space-x-2 mb-2">
              <TrendingUp className="h-4 w-4" />
              <span className="text-sm font-medium">Monthly</span>
            </div>
            <div className="text-2xl font-bold">₹{monthlyCost}</div>
            <div className="text-green-100 text-xs">Per month cost</div>
          </div>
        </div>

        {/* Breakdown Toggle */}
        <button
          onClick={() => setShowBreakdown(!showBreakdown)}
          className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-lg mb-4"
        >
          <span className="font-medium text-gray-900">Cost Breakdown</span>
          <ChevronDown className={`h-4 w-4 text-gray-600 transition-transform ${showBreakdown ? 'rotate-180' : ''}`} />
        </button>

        {showBreakdown && (
          <div className="space-y-3 mb-6">
            {Object.keys(selectedOptions).map(category => {
              const option = selectedOptions[category];
              if (!option) return null;
              
              let monthlyCost = 0;
              if (category === 'accommodation') monthlyCost = option.price;
              else if (category === 'food') monthlyCost = option.price * 30;
              else if (category === 'transport') monthlyCost = option.price * 60;
              else if (category === 'coworking') monthlyCost = option.price * 22;
              else if (category === 'utilities') monthlyCost = option.price;

              return (
                <div key={category} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium text-gray-900 text-sm">{categoryNames[category as keyof typeof categoryNames]}</div>
                    <div className="text-xs text-gray-500">{option.name}</div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold text-gray-900">₹{monthlyCost}</div>
                    <div className="text-xs text-gray-500">/month</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Option Selectors */}
      <div className="px-4 space-y-4">
        {selectedNeeds.map(category => (
          <div key={category} className="border border-gray-200 rounded-lg">
            <div className="p-3 bg-gray-50 border-b border-gray-200">
              <h4 className="font-medium text-gray-900 text-sm flex items-center justify-between">
                <span>{categoryNames[category as keyof typeof categoryNames]}</span>
                {selectedOptions[category] && (
                  <span className="bg-orange-100 text-orange-700 px-2 py-1 rounded-full text-xs">
                    Selected
                  </span>
                )}
              </h4>
            </div>
            <div className="p-3 space-y-2">
              {(results.results[category] || []).slice(0, 3).map((option: any) => (
                <button
                  key={option.id}
                  onClick={() => handleOptionSelect(category, option)}
                  className={`w-full p-3 rounded-lg border transition-all duration-200 text-left ${
                    selectedOptions[category]?.id === option.id
                      ? 'border-orange-500 bg-orange-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900 text-sm">{option.name}</div>
                      <div className="text-xs text-gray-500">{option.type}</div>
                      <div className="flex items-center space-x-1 mt-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-3 w-3 ${
                              star <= option.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                            }`}
                          />
                        ))}
                        <span className="text-xs text-gray-500 ml-1">{option.rating}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-gray-900">₹{option.price}</div>
                      <div className="text-xs text-gray-500">
                        {category === 'accommodation' ? '/month' : 
                         category === 'food' ? '/day' : 
                         category === 'transport' ? '/trip' :
                         category === 'coworking' ? '/day' : '/service'}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Tips Section */}
      <div className="px-4 py-4 border-t border-gray-200 bg-blue-50">
        <div className="flex items-start space-x-3">
          <Info className="h-5 w-5 text-blue-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-blue-900 text-sm mb-1">Money Saving Tips</h4>
            <ul className="text-xs text-blue-700 space-y-1">
              <li>• Choose PG over apartments to save on deposits</li>
              <li>• Opt for tiffin services instead of ordering daily</li>
              <li>• Use public transport for longer distances</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CostCalculator;