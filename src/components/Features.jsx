import React from 'react';
import { Video, LineChart, ShieldCheck, Users, Star, Calendar } from 'lucide-react';

const FeatureCard = ({ icon: Icon, title, desc }) => (
<<<<<<< HEAD
  <div className="bg-[#121212] p-6 rounded-xl border border-zinc-800/50 hover:bg-zinc-800/40 transition-all group">
    <Icon className="text-purple-500 mb-4 group-hover:scale-110 transition-transform" size={24} />
    <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
    <p className="text-gray-400 text-sm leading-relaxed">{desc}</p>
=======
  <div className="bg-sky-700 p-6 rounded-xl border border-zinc-800/50 hover:bg-zinc-800/40 transition-all group">
    <Icon className="text-purple-500 mb-4 group-hover:scale-110 transition-transform" size={24} />
    <h3 className="text-lg font-bold text-white- mb-2">{title}</h3>
    <p className="text-gray-200 text-sm leading-relaxed">{desc}</p>
>>>>>>> db647c90be414f6356ede1ef1515b979525489cb
  </div>
);

const Features = () => {
  const features = [
<<<<<<< HEAD
    { icon: Video, title: "Google Meet Integration", desc: "Seamless video interviews with auto-generated meeting links" },
    { icon: LineChart, title: "Performance Analytics", desc: "Track your ratings and improvement over time" },
    { icon: ShieldCheck, title: "Credit System", desc: "Fair reciprocal system ensures everyone contributes" },
=======
    { icon: Video, title: "Domain-Specific Practice", desc: "Filter by SWE, PM, Design and more. Practice exactly what your target role demands." },
    { icon: LineChart, title: "Credit System", desc: "Give an interview, earn a credit. Spend credits to request your own session. Fair and balanced." },
    { icon: ShieldCheck, title: "Structured Feedback", desc: "Rate and be rated on communication, problem-solving, and culture fit with written notes." },
>>>>>>> db647c90be414f6356ede1ef1515b979525489cb
    { icon: Users, title: "Smart Matching", desc: "Algorithm matches based on skills and availability" },
    { icon: Star, title: "Rating System", desc: "Build your reputation with 5-star ratings" },
    { icon: Calendar, title: "Flexible Scheduling", desc: "Set your availability and get matched automatically" },
  ];

  return (
    <section className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
<<<<<<< HEAD
        <h2 className="text-4xl font-bold text-white text-center mb-16">Key Features</h2>
=======
        <h2 className="text-4xl font-bold text-sky-900 text-center mb-16">Key Features</h2>
>>>>>>> db647c90be414f6356ede1ef1515b979525489cb
        <div className="grid md:grid-cols-3 gap-6">
          {features.map((f, i) => <FeatureCard key={i} {...f} />)}
        </div>
      </div>
    </section>
  );
};
export default Features;