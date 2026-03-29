// import React, { useEffect, useMemo, useState } from "react";
// import { useOutletContext } from "react-router-dom";
// import FullCalendar from "@fullcalendar/react";
// import dayGridPlugin from "@fullcalendar/daygrid";

// import {
//   Target,
//   Flame,
//   Star,
//   Users,
//   Coins,
//   Clock,
//   CalendarDays,
// } from "lucide-react";

// const Dashboard = () => {
//   const context = useOutletContext();
//   const user = context?.[0] || { name: "User" };

//   // 🔥 Greeting
//   const [greeting, setGreeting] = useState("");

//   useEffect(() => {
//     const updateGreeting = () => {
//       const hour = new Date().getHours();
//       if (hour < 12) setGreeting("Morning Focus");
//       else if (hour < 18) setGreeting("Keep the Momentum");
//       else setGreeting("Evening Wrap-up");
//     };

//     updateGreeting();
//     const interval = setInterval(updateGreeting, 60000);
//     return () => clearInterval(interval);
//   }, []);

//   // 🔥 EVENTS STATE
//   const [events, setEvents] = useState([
//     { title: "Mock Interview", date: "2026-03-26", time: "10:00" },
//   ]);

//   // 🔥 MODAL STATE
//   const [showModal, setShowModal] = useState(false);
//   const [selectedDate, setSelectedDate] = useState("");
//   const [newEvent, setNewEvent] = useState({ title: "", time: "" });

//   // 🔥 HANDLE DATE CLICK
//   const handleDateClick = (info) => {
//     setSelectedDate(info.dateStr);
//     setShowModal(true);
//   };

//   // 🔥 ADD EVENT
//   const addEvent = () => {
//     if (!newEvent.title || !newEvent.time) return;

//     const event = {
//       title: newEvent.title,
//       date: selectedDate,
//       time: newEvent.time,
//     };

//     setEvents((prev) => [...prev, event]);
//     setShowModal(false);
//     setNewEvent({ title: "", time: "" });
//   };

//   // 🔥 UPCOMING EVENTS
//   const upcomingEvents = useMemo(() => {
//     return events
//       .filter((e) => new Date(e.date) >= new Date().setHours(0, 0, 0, 0))
//       .sort((a, b) => new Date(a.date) - new Date(b.date));
//   }, [events]);

//   const nextEvent = upcomingEvents[0];

//   // 🔥 STATS
//   const stats = [
//     { label: "Rating", value: "4.6", icon: <Star />, color: "bg-yellow-100 text-yellow-600" },
//     { label: "Interviews", value: "18", icon: <Users />, color: "bg-teal-100 text-teal-600" },
//     { label: "Credits", value: "12", icon: <Coins />, color: "bg-purple-100 text-purple-600" },
//     { label: "Hours", value: "125", icon: <Clock />, color: "bg-orange-100 text-orange-600" },
//   ];

//   return (
//     <div className="p-6 lg:p-10 bg-slate-50 min-h-screen space-y-8">

//       {/* HEADER */}
//       <div>
//         <h1 className="text-3xl font-bold text-slate-900">
//           {greeting}, {user.name || "User"} 👋
//         </h1>
//         <p className="text-sm text-slate-500">
//           Manage your interviews and stay consistent 🚀
//         </p>
//       </div>

//       {/* STATS */}
//       <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
//         {stats.map((item, i) => (
//           <div key={i} className="bg-white p-5 rounded-2xl shadow-sm border hover:shadow-md transition">
//             <div className={`w-10 h-10 flex items-center justify-center rounded-lg mb-3 ${item.color}`}>
//               {item.icon}
//             </div>
//             <h3 className="text-xl font-bold text-slate-900">{item.value}</h3>
//             <p className="text-xs text-slate-500">{item.label}</p>
//           </div>
//         ))}
//       </div>

//       {/* MAIN */}
//       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

//         {/* LEFT */}
//         <div className="lg:col-span-2 space-y-6">

//           {/* NEXT EVENT */}
//           {nextEvent && (
//             <div className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white p-6 rounded-2xl shadow">
//               <p className="text-xs opacity-80">NEXT MEETING</p>
//               <h2 className="text-lg font-semibold">{nextEvent.title}</h2>
//               <p className="text-sm mt-1">
//                 {nextEvent.date} • {nextEvent.time}
//               </p>
//             </div>
//           )}

//           {/* CALENDAR */}
//           <div className="bg-white p-6 rounded-2xl shadow-sm border">
//             <div className="flex items-center gap-2 mb-4">
//               <CalendarDays size={18} className="text-indigo-500" />
//               <h2 className="font-semibold text-slate-900">
//                 Interview Calendar
//               </h2>
//             </div>

//             <FullCalendar
//               plugins={[dayGridPlugin]}
//               initialView="dayGridMonth"
//               events={events}
//               dateClick={handleDateClick}
//               height="auto"
//             />
//           </div>
//         </div>

//         {/* RIGHT */}
//         <div className="bg-white p-6 rounded-2xl shadow-sm border flex flex-col">

//           <h2 className="font-semibold text-slate-900 mb-4">
//             Upcoming Meetings
//           </h2>

//           <div className="space-y-4 flex-1">
//             {upcomingEvents.length > 0 ? (
//               upcomingEvents.map((event, i) => (
//                 <div key={i} className="p-4 border rounded-xl hover:shadow-md transition">
//                   <p className="font-semibold text-slate-800 text-sm">
//                     {event.title}
//                   </p>
//                   <p className="text-xs text-slate-500 mt-1">
//                     {event.date} • {event.time}
//                   </p>
//                 </div>
//               ))
//             ) : (
//               <p className="text-sm text-slate-400 text-center">
//                 No meetings scheduled
//               </p>
//             )}
//           </div>

//           <button
//             onClick={() => setShowModal(true)}
//             className="mt-6 py-3 bg-slate-900 text-white rounded-xl text-sm font-semibold hover:bg-indigo-600 transition"
//           >
//             + Schedule Meeting
//           </button>
//         </div>
//       </div>

//       {/* WEEKLY PROGRESS */}
//       <div className="bg-white p-6 rounded-2xl shadow-sm border">
//         <div className="flex items-center gap-3 mb-4">
//           <Target className="text-teal-500" />
//           <h2 className="font-semibold text-slate-900">
//             Weekly Progress
//           </h2>
//         </div>

//         <div className="w-full h-3 bg-slate-200 rounded-full">
//           <div className="h-3 bg-teal-500 rounded-full w-[60%]" />
//         </div>

//         <p className="text-xs text-slate-500 mt-2">
//           3 of 5 interviews completed
//         </p>
//       </div>

//       {/* STREAK */}
//       <div className="bg-white p-6 rounded-2xl shadow-sm border flex justify-between items-center">
//         <div className="flex items-center gap-3">
//           <Flame className="text-orange-500" />
//           <div>
//             <h3 className="font-semibold text-slate-900">
//               Current Streak
//             </h3>
//             <p className="text-sm text-slate-500">
//               Keep pushing 🚀
//             </p>
//           </div>
//         </div>

//         <h2 className="text-2xl font-bold">5 days</h2>
//       </div>

      
//       {showModal && (
//         <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
//           <div className="bg-black p-6 rounded-2xl w-80 shadow-xl space-y-4">

//             <h2 className="text-lg font-semibold">Schedule Meeting</h2>
//             <p className="text-sm text-slate-500">{selectedDate}</p>

//             <input
//               type="text"
//               placeholder="Meeting Title"
//               value={newEvent.title}
//               onChange={(e) =>
//                 setNewEvent({ ...newEvent, title: e.target.value })
//               }
//               className="w-full p-3 border rounded-xl text-sm"
//             />

//             <input
//               type="time"
//               value={newEvent.time}
//               onChange={(e) =>
//                 setNewEvent({ ...newEvent, time: e.target.value })
//               }
//               className="w-full p-3 border rounded-xl text-sm"
//             />

//             <div className="flex gap-3">
//               <button
//                 onClick={() => setShowModal(false)}
//                 className="flex-1 py-2 bg-slate-100 text-black rounded-xl"
//               >
//                 Cancel
//               </button>

//               <button
//                 onClick={addEvent}
//                 className="flex-1 py-2 bg-blue-900 text-white rounded-xl"
//               >
//                 Save
//               </button>
//             </div>

//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default Dashboard;

