import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Newspaper, Calendar, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const HealthUpdates = () => {
  const [updates, setUpdates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUpdates();
  }, []);

  const fetchUpdates = async () => {
    try {
      const response = await axios.get(`${API}/health-updates`);
      setUpdates(response.data.updates);
    } catch (error) {
      console.error('Failed to fetch updates:', error);
      toast.error('Failed to load health updates');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div data-testid="health-updates" className="min-h-screen p-8 fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2">
          <span className="gradient-text">Health</span> Updates
        </h1>
        <p className="text-gray-600 text-lg">Stay informed with the latest medical news and research</p>
      </div>

      {/* Updates Grid */}
      {loading ? (
        <div className="glass-card p-8 text-center">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-teal-600 border-r-transparent"></div>
          <p className="mt-4 text-gray-600">Loading updates...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {updates.map((update) => (
            <div
              key={update.id}
              data-testid={`update-${update.id}`}
              className="glass-card p-6 card-hover group"
            >
              <div className="flex items-start space-x-4">
                <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-300">
                  <Newspaper className="text-white" size={24} />
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-gray-800 mb-2 group-hover:text-teal-600 transition-colors duration-200">
                    {update.title}
                  </h3>
                  <p className="text-gray-600 mb-4">{update.summary}</p>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-2 text-gray-500">
                      <Calendar size={16} />
                      <span>{new Date(update.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}</span>
                    </div>
                    <div className="flex items-center space-x-1 text-teal-600 font-medium">
                      <span>{update.source}</span>
                      <ExternalLink size={16} />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Info Banner */}
      <div className="mt-8 glass-card p-6 bg-gradient-to-r from-teal-50 to-cyan-50">
        <div className="flex items-start space-x-4">
          <div className="w-12 h-12 bg-teal-600 rounded-xl flex items-center justify-center flex-shrink-0">
            <Newspaper className="text-white" size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Stay Updated</h3>
            <p className="text-gray-600">
              Health updates are curated from trusted medical sources and research institutions. Always consult with a healthcare professional for medical advice.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HealthUpdates;