import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Activity, TrendingUp, Clock, Heart } from 'lucide-react';
import { toast } from 'sonner';
import { Link } from 'react-router-dom';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const Dashboard = () => {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get(`${API}/history`, { withCredentials: true });
      setHistory(response.data.history);
    } catch (error) {
      console.error('Failed to fetch history:', error);
      toast.error('Failed to load prediction history');
    } finally {
      setLoading(false);
    }
  };

  const stats = [
    {
      label: 'Total Checks',
      value: history.length,
      icon: Activity,
      color: 'from-teal-500 to-cyan-600',
      bgColor: 'bg-teal-50',
    },
    {
      label: 'Recent Symptoms',
      value: history[0]?.symptoms.length || 0,
      icon: TrendingUp,
      color: 'from-blue-500 to-indigo-600',
      bgColor: 'bg-blue-50',
    },
    {
      label: 'Last Check',
      value: history[0] ? 'Today' : 'N/A',
      icon: Clock,
      color: 'from-purple-500 to-pink-600',
      bgColor: 'bg-purple-50',
    },
    {
      label: 'Health Score',
      value: '85%',
      icon: Heart,
      color: 'from-rose-500 to-orange-600',
      bgColor: 'bg-rose-50',
    },
  ];

  return (
    <div data-testid="dashboard" className="min-h-screen p-8 fade-in">
      {/* Welcome Section */}
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2">
          Welcome back, <span className="gradient-text">{user?.name}</span>!
        </h1>
        <p className="text-gray-600 text-lg">Here's an overview of your health journey</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div
              key={index}
              data-testid={`stat-${stat.label.toLowerCase().replace(' ', '-')}`}
              className="glass-card p-6 card-hover"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 ${stat.bgColor} rounded-xl flex items-center justify-center`}>
                  <Icon className="text-teal-600" size={24} />
                </div>
              </div>
              <h3 className="text-3xl font-bold text-gray-800 mb-1">{stat.value}</h3>
              <p className="text-sm text-gray-600 font-medium">{stat.label}</p>
            </div>
          );
        })}
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Link
            to="/symptom-check"
            data-testid="quick-action-symptom-check"
            className="glass-card p-6 card-hover group cursor-pointer"
          >
            <div className="w-14 h-14 bg-gradient-to-br from-teal-500 to-cyan-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <Activity className="text-white" size={28} />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Check Symptoms</h3>
            <p className="text-gray-600">Get instant health insights based on your symptoms</p>
          </Link>

          <Link
            to="/health-updates"
            data-testid="quick-action-health-updates"
            className="glass-card p-6 card-hover group cursor-pointer"
          >
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <TrendingUp className="text-white" size={28} />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Health Updates</h3>
            <p className="text-gray-600">Stay informed with the latest health news</p>
          </Link>

          <Link
            to="/life-tips"
            data-testid="quick-action-life-tips"
            className="glass-card p-6 card-hover group cursor-pointer"
          >
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <Heart className="text-white" size={28} />
            </div>
            <h3 className="text-xl font-bold text-gray-800 mb-2">Life Tips</h3>
            <p className="text-gray-600">Discover tips for a healthier lifestyle</p>
          </Link>
        </div>
      </div>

      {/* Recent History */}
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-4">Recent Predictions</h2>
        {loading ? (
          <div className="glass-card p-8 text-center">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-teal-600 border-r-transparent"></div>
            <p className="mt-4 text-gray-600">Loading history...</p>
          </div>
        ) : history.length === 0 ? (
          <div data-testid="no-history" className="glass-card p-8 text-center">
            <Activity className="mx-auto text-gray-400 mb-4" size={48} />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">No predictions yet</h3>
            <p className="text-gray-600 mb-4">Start by checking your symptoms to get personalized health insights</p>
            <Link
              to="/symptom-check"
              data-testid="start-checking-button"
              className="btn-primary inline-block"
            >
              Start Checking
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {history.slice(0, 3).map((item, index) => (
              <div
                key={item.id || index}
                data-testid={`history-item-${index}`}
                className="glass-card p-6 card-hover"
              >
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <h3 className="text-lg font-bold text-gray-800 mb-1">
                      Prediction #{history.length - index}
                    </h3>
                    <p className="text-sm text-gray-500">
                      {new Date(item.timestamp).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
                <div className="mb-4">
                  <p className="text-sm font-semibold text-gray-700 mb-2">Symptoms:</p>
                  <div className="flex flex-wrap gap-2">
                    {item.symptoms.map((symptom, idx) => (
                      <span
                        key={idx}
                        className="px-3 py-1 bg-teal-100 text-teal-700 rounded-full text-xs font-medium"
                      >
                        {symptom}
                      </span>
                    ))}
                  </div>
                </div>
                {item.predictions && item.predictions.length > 0 && (
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-2">Top Prediction:</p>
                    <div className="bg-gradient-to-r from-teal-50 to-cyan-50 p-4 rounded-xl">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-bold text-gray-800">{item.predictions[0].disease}</h4>
                        <span className="px-3 py-1 bg-teal-600 text-white rounded-full text-xs font-bold">
                          {item.predictions[0].confidence}%
                        </span>
                      </div>
                      <p className="text-sm text-gray-600">{item.predictions[0].category}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;