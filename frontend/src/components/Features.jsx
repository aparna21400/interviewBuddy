import React from 'react';
import { Video, LineChart, ShieldCheck, Users, Star, Calendar } from 'lucide-react';

const FeatureCard = ({ icon: Icon, title, desc }) => (
  <div className="bg-[#121212] p-6 rounded-xl border border-zinc-800/50 hover:bg-zinc-800/40 transition-all group">
    <Icon className="text-purple-500 mb-4 group-hover:scale-110 transition-transform" size={24} />
    <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
    <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
  </div>
);

const Features = () => {
  const features = [
    { icon: Video, title: "Google Meet Integration", desc: "Seamless video interviews with auto-generated meeting links" },
    { icon: LineChart, title: "Performance Analytics", desc: "Track your ratings and improvement over time" },
    { icon: ShieldCheck, title: "Credit System", desc: "Fair reciprocal system ensures everyone contributes" },
    { icon: Users, title: "Smart Matching", desc: "Algorithm matches based on skills and availability" },
    { icon: Star, title: "Rating System", desc: "Build your reputation with 5-star ratings" },
    { icon: Calendar, title: "Flexible Scheduling", desc: "Set your availability and get matched automatically" },
  ];

  return (
    <section className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <h2 className="text-4xl font-bold text-white text-center mb-16">Key Features</h2>
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f, i) => <FeatureCard key={i} {...f} />)}
        </div>
      </div>
    </section>
  );
};
export default Features;