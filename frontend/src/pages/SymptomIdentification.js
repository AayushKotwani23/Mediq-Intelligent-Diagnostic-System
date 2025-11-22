import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Search, AlertCircle, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Progress } from '../components/ui/progress';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SymptomIdentification = () => {
  const [symptoms, setSymptoms] = useState([]);
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [predictions, setPredictions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Select symptoms, 2: View results

  useEffect(() => {
    fetchSymptoms();
  }, []);

  const fetchSymptoms = async () => {
    try {
      const response = await axios.get(`${API}/symptoms`);
      setSymptoms(response.data.symptoms);
    } catch (error) {
      console.error('Failed to fetch symptoms:', error);
      toast.error('Failed to load symptoms');
    }
  };

  const toggleSymptom = (symptom) => {
    if (selectedSymptoms.includes(symptom)) {
      setSelectedSymptoms(selectedSymptoms.filter((s) => s !== symptom));
    } else {
      setSelectedSymptoms([...selectedSymptoms, symptom]);
    }
  };

  const handlePredict = async () => {
    if (selectedSymptoms.length === 0) {
      toast.error('Please select at least one symptom');
      return;
    }

    setLoading(true);
    try {
      const response = await axios.post(
        `${API}/predict`,
        { symptoms: selectedSymptoms },
        { withCredentials: true }
      );
      setPredictions(response.data.predictions);
      setStep(2);
      toast.success('Prediction completed successfully');
    } catch (error) {
      console.error('Prediction failed:', error);
      toast.error(error.response?.data?.detail || 'Prediction failed');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedSymptoms([]);
    setPredictions([]);
    setStep(1);
    setSearchTerm('');
  };

  const filteredSymptoms = symptoms.filter((symptom) =>
    symptom.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div data-testid="symptom-identification" className="min-h-screen p-8 fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2">
          <span className="gradient-text">Symptom</span> Checker
        </h1>
        <p className="text-gray-600 text-lg">
          {step === 1
            ? 'Select your symptoms to get personalized health insights'
            : 'Your health predictions are ready'}
        </p>
      </div>

      {step === 1 ? (
        <>
          {/* Search Bar */}
          <div className="glass-card p-6 mb-6">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                data-testid="symptom-search-input"
                placeholder="Search symptoms..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-white border-2 border-gray-200 rounded-xl focus:border-teal-500 focus:outline-none transition-colors duration-200"
              />
            </div>
          </div>

          {/* Selected Symptoms */}
          {selectedSymptoms.length > 0 && (
            <div className="glass-card p-6 mb-6" data-testid="selected-symptoms-container">
              <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                <CheckCircle2 className="text-teal-600 mr-2" size={20} />
                Selected Symptoms ({selectedSymptoms.length})
              </h3>
              <div className="flex flex-wrap gap-2">
                {selectedSymptoms.map((symptom) => (
                  <button
                    key={symptom}
                    data-testid={`selected-symptom-${symptom}`}
                    onClick={() => toggleSymptom(symptom)}
                    className="px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-200"
                  >
                    {symptom} ×
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Symptoms Grid */}
          <div className="glass-card p-6 mb-6">
            <h3 className="text-lg font-bold text-gray-800 mb-4">Available Symptoms</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-96 overflow-y-auto">
              {filteredSymptoms.map((symptom) => (
                <button
                  key={symptom}
                  data-testid={`symptom-${symptom}`}
                  onClick={() => toggleSymptom(symptom)}
                  className={`
                    px-4 py-3 rounded-xl font-medium transition-all duration-200
                    ${selectedSymptoms.includes(symptom)
                      ? 'bg-teal-100 text-teal-700 border-2 border-teal-500'
                      : 'bg-white text-gray-700 border-2 border-gray-200 hover:border-teal-300'
                    }
                  `}
                >
                  {symptom}
                </button>
              ))}
            </div>
          </div>

          {/* Action Button */}
          <div className="flex justify-center">
            <button
              data-testid="predict-button"
              onClick={handlePredict}
              disabled={loading || selectedSymptoms.length === 0}
              className="btn-primary flex items-center space-x-2 px-8 py-4 text-lg disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>Analyzing...</span>
                </>
              ) : (
                <>
                  <AlertCircle size={20} />
                  <span>Get Predictions</span>
                </>
              )}
            </button>
          </div>
        </>
      ) : (
        <>
          {/* Results */}
          <div className="space-y-6">
            {predictions.length === 0 ? (
              <div data-testid="no-predictions" className="glass-card p-8 text-center">
                <AlertCircle className="mx-auto text-gray-400 mb-4" size={48} />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">No matches found</h3>
                <p className="text-gray-600 mb-4">
                  We couldn't find any diseases matching your symptoms. Please try different symptoms.
                </p>
                <button data-testid="try-again-button" onClick={handleReset} className="btn-primary">
                  Try Again
                </button>
              </div>
            ) : (
              predictions.map((prediction, index) => (
                <div
                  key={index}
                  data-testid={`prediction-${index}`}
                  className="glass-card p-6 card-hover"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="text-2xl font-bold text-gray-800 mb-1">{prediction.disease}</h3>
                      <p className="text-sm text-gray-600 font-medium">{prediction.category}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-3xl font-bold text-teal-600">{prediction.confidence}%</div>
                      <p className="text-xs text-gray-500">Confidence</p>
                    </div>
                  </div>

                  <div className="mb-4">
                    <Progress value={prediction.confidence} className="h-2" />
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h4 className="text-sm font-bold text-gray-700 mb-2">Description:</h4>
                      <p className="text-gray-600">{prediction.description}</p>
                    </div>

                    <div>
                      <h4 className="text-sm font-bold text-gray-700 mb-2">Recommended Treatment:</h4>
                      <p className="text-gray-600">{prediction.cure}</p>
                    </div>
                  </div>
                </div>
              ))
            )}

            <div className="flex justify-center gap-4">
              <button
                data-testid="new-check-button"
                onClick={handleReset}
                className="btn-primary px-8 py-3"
              >
                New Check
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default SymptomIdentification;