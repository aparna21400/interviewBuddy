export default function CTA() {
  return (
    <section className="py-24 px-6 relative">
      <div className="absolute inset-0 bg-gradient-to-br from-red-900/40 via-black to-purple-900/40" />
      <div className="relative z-10 text-center max-w-3xl mx-auto">
        <h2 className="text-4xl font-bold mb-4">
          Ready to Level Up Your Interview Skills?
        </h2>
        <p className="text-white/70 mb-8">
          Join hundreds of students practicing interviews and building confidence
        </p>
        <button className="bg-red-600 hover:bg-red-700 px-8 py-3 rounded-lg font-medium">
          Start Practicing Today
        </button>
      </div>
    </section>
  );
}
