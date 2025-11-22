import React from 'react';
import { Heart, Activity, Brain, Apple, Moon, Droplets, Smile, Sun } from 'lucide-react';

const LifeTips = () => {
  const tips = [
    {
      category: 'Physical Health',
      icon: Activity,
      color: 'from-teal-500 to-cyan-600',
      bgColor: 'bg-teal-50',
      tips: [
        'Exercise for at least 30 minutes daily to maintain cardiovascular health',
        'Take regular breaks from sitting - stand and stretch every hour',
        'Maintain good posture to prevent back and neck pain',
        'Get regular health check-ups and screenings',
      ],
    },
    {
      category: 'Nutrition',
      icon: Apple,
      color: 'from-green-500 to-emerald-600',
      bgColor: 'bg-green-50',
      tips: [
        'Eat a balanced diet with plenty of fruits and vegetables',
        'Stay hydrated - drink at least 8 glasses of water daily',
        'Limit processed foods and added sugars',
        'Practice portion control and mindful eating',
      ],
    },
    {
      category: 'Mental Health',
      icon: Brain,
      color: 'from-purple-500 to-pink-600',
      bgColor: 'bg-purple-50',
      tips: [
        'Practice mindfulness and meditation for stress relief',
        'Maintain social connections with friends and family',
        'Set realistic goals and celebrate small achievements',
        'Seek professional help when feeling overwhelmed',
      ],
    },
    {
      category: 'Sleep',
      icon: Moon,
      color: 'from-indigo-500 to-blue-600',
      bgColor: 'bg-indigo-50',
      tips: [
        'Aim for 7-9 hours of quality sleep each night',
        'Maintain a consistent sleep schedule',
        'Create a relaxing bedtime routine',
        'Avoid screens at least 1 hour before bed',
      ],
    },
    {
      category: 'Hydration',
      icon: Droplets,
      color: 'from-blue-400 to-cyan-500',
      bgColor: 'bg-blue-50',
      tips: [
        'Start your day with a glass of water',
        'Carry a reusable water bottle throughout the day',
        'Eat water-rich foods like cucumbers and watermelon',
        'Monitor urine color to assess hydration levels',
      ],
    },
    {
      category: 'Emotional Wellness',
      icon: Smile,
      color: 'from-yellow-400 to-orange-500',
      bgColor: 'bg-yellow-50',
      tips: [
        'Practice gratitude daily - write down three things you\'re thankful for',
        'Engage in hobbies and activities you enjoy',
        'Express your emotions in healthy ways',
        'Surround yourself with positive influences',
      ],
    },
    {
      category: 'Prevention',
      icon: Heart,
      color: 'from-rose-500 to-red-600',
      bgColor: 'bg-rose-50',
      tips: [
        'Wash your hands frequently to prevent infections',
        'Get vaccinated according to recommended schedules',
        'Wear sunscreen daily to protect your skin',
        'Avoid smoking and limit alcohol consumption',
      ],
    },
    {
      category: 'Lifestyle',
      icon: Sun,
      color: 'from-amber-400 to-orange-600',
      bgColor: 'bg-amber-50',
      tips: [
        'Spend time outdoors to boost vitamin D levels',
        'Limit screen time and take regular digital detox breaks',
        'Build and maintain healthy relationships',
        'Find work-life balance to reduce stress',
      ],
    },
  ];

  return (
    <div data-testid="life-tips" className="min-h-screen p-8 fade-in">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-2">
          <span className="gradient-text">Life</span> Tips
        </h1>
        <p className="text-gray-600 text-lg">Practical advice for a healthier and happier life</p>
      </div>

      {/* Tips Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {tips.map((tipCategory, index) => {
          const Icon = tipCategory.icon;
          return (
            <div
              key={index}
              data-testid={`tip-category-${tipCategory.category.toLowerCase().replace(' ', '-')}`}
              className="glass-card p-6 card-hover"
            >
              <div className="flex items-center space-x-4 mb-4">
                <div className={`w-14 h-14 ${tipCategory.bgColor} rounded-2xl flex items-center justify-center`}>
                  <Icon className="text-teal-600" size={28} />
                </div>
                <h3 className="text-2xl font-bold text-gray-800">{tipCategory.category}</h3>
              </div>
              <ul className="space-y-3">
                {tipCategory.tips.map((tip, tipIndex) => (
                  <li
                    key={tipIndex}
                    data-testid={`tip-${index}-${tipIndex}`}
                    className="flex items-start space-x-3 text-gray-700"
                  >
                    <span className="w-2 h-2 bg-teal-600 rounded-full mt-2 flex-shrink-0"></span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>

      {/* Disclaimer */}
      <div className="mt-8 glass-card p-6 bg-gradient-to-r from-amber-50 to-orange-50">
        <div className="flex items-start space-x-4">
          <div className="w-12 h-12 bg-amber-500 rounded-xl flex items-center justify-center flex-shrink-0">
            <Heart className="text-white" size={24} />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Important Notice</h3>
            <p className="text-gray-600">
              These tips are general wellness recommendations and should not replace professional medical advice. Always consult with your healthcare provider before making significant changes to your health routine.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LifeTips;