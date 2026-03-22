import React from 'react';

const CTA = ({ onOpenAuth }) => {
  return (
<<<<<<< HEAD
    <section className="py-24 px-6 relative overflow-hidden border-t border-zinc-800">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-gradient-to-t from-red-900/10 to-transparent pointer-events-none" />
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <h2 className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight">
          Ready to Level Up Your Interview Skills?
=======
    <section className="py-24 px-6 relative overflow-hidden ">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full bg-gradient-to-t from-red-900/10 to-transparent pointer-events-none" />
      <div className="max-w-4xl mx-auto text-center relative z-10">
        <h2 className="text-4xl md:text-5xl font-bold text-sky-950 mb-4 tracking-tight">
          Ready to ace your next interview?
>>>>>>> db647c90be414f6356ede1ef1515b979525489cb
        </h2>
        <p className="text-gray-400 mb-10 text-lg md:text-xl font-medium">
          Join hundreds of students practicing interviews and building confidence.
        </p>
        <button 
          onClick={() => onOpenAuth('register')}
          className="bg-red-600 hover:bg-red-700 text-white px-10 py-4 rounded-xl font-bold text-lg transition-all shadow-xl shadow-red-900/20 active:scale-95"
        >
          Start Practicing Today
        </button>
      </div>
    </section>
  );
};

export default CTA;