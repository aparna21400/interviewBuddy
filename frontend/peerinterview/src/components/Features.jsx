import {
  Video,
  BarChart3,
  Shield,
  Users,
  Star,
  Calendar,
  CalendarCheck,
  UserCheck,
  Award,
} from "lucide-react";

export default function Features() {
  return (
    <>
      {/* How It Works */}
      <section className="py-20 px-6">
        <h2 className="text-3xl font-semibold text-center mb-12">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <InfoCard icon={<CalendarCheck />} title="Request Interview" desc="Select your domain and preferred time slot. Our smart matching algorithm finds the perfect interviewer for you." />
          <InfoCard icon={<UserCheck />} title="Conduct Interviews" desc="Give interviews to peers in your areas of expertise. Earn credits and sharpen your own skills." />
          <InfoCard icon={<Award />} title="Get Feedback" desc="Receive detailed feedback on technical skills, communication, and problem-solving." />
        </div>
      </section>

      {/* Key Features */}
      <section className="py-20 px-6 bg-black">
        <h2 className="text-3xl font-semibold text-center mb-12">Key Features</h2>
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <InfoCard icon={<Video />} title="Google Meet Integration" desc="Auto-generated meeting links for seamless interviews." />
          <InfoCard icon={<BarChart3 />} title="Performance Analytics" desc="Track ratings and improvement over time." />
          <InfoCard icon={<Shield />} title="Credit System" desc="Fair reciprocal system ensures everyone contributes." />
          <InfoCard icon={<Users />} title="Smart Matching" desc="Matches users based on skills and availability." />
          <InfoCard icon={<Star />} title="Rating System" desc="Build your reputation with 5-star ratings." />
          <InfoCard icon={<Calendar />} title="Flexible Scheduling" desc="Set availability and get matched automatically." />
        </div>
      </section>
    </>
  );
}

function InfoCard({ icon, title, desc }) {
  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-6 hover:bg-white/10 transition">
      <div className="text-purple-400 mb-4">{icon}</div>
      <h3 className="text-lg font-semibold mb-2">{title}</h3>
      <p className="text-white/60 text-sm">{desc}</p>
    </div>
  );
}
