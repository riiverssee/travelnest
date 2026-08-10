import { useState } from 'react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import toast from 'react-hot-toast'
import API from '../../api/axiosConfig'

function Contact() {
    const [form, setForm]     = useState({ name: '', email: '', phone: '', subject: '', message: '' })
    const [sending, setSending] = useState(false)

    const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

   const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.message) {
        toast.error("Please fill all required fields.");
        return;
    }

    try {
        setSending(true);

        const response = await API.post("/contact/send/", {
            name: form.name,
            email: form.email,
            phone: form.phone,
            subject: form.subject,
            message: form.message,
        });

        toast.success(
            response.data.message ||
            "Message sent! We will get back to you within 24 hours."
        );

        setForm({
            name: "",
            email: "",
            phone: "",
            subject: "",
            message: "",
        });

    } catch (error) {
        console.error(error);

        toast.error(
            error.response?.data?.message ||
            "Failed to send message."
        );
    } finally {
        setSending(false);
    }
};
    return (
        <div className="min-h-screen" style={{fontFamily:'Barlow'}}>
            <Navbar />

            {/* Hero */}
            <div className="relative pt-32 pb-20 overflow-hidden">
                <img src="https://images.unsplash.com/photo-1432888498266-38ffec3eaf0a?w=1920&q=80"
                    alt="" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gray-900/75" />
                <div className="relative z-10 max-w-7xl mx-auto px-6">
                    <p className="text-[#c9a96e] text-sm font-semibold uppercase tracking-[4px] mb-3">
                        Get In Touch
                    </p>
                    <h1 className="text-white text-5xl md:text-6xl font-black"
                        style={{fontFamily:'Poppins'}}>
                        Contact Us
                    </h1>
                    <div className="flex items-center gap-2 mt-4 text-sm text-gray-300">
                        <a href="/" className="hover:text-[#c9a96e]">Home</a>
                        <span>›</span>
                        <span className="text-[#c9a96e]">Contact</span>
                    </div>
                </div>
            </div>

            {/* Contact Info Cards */}
            <section className="py-12 bg-gray-900">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                        {[
                            { icon: '📍', title: 'Our Office',   value: '123 Travel St, Mumbai, MH 400001' },
                            { icon: '📞', title: 'Call Us',      value: '+91 98765 43210' },
                            { icon: '📧', title: 'Email Us',     value: 'hello@travelnest.in' },
                            { icon: '🕒', title: 'Working Hours', value: 'Mon–Sat: 9AM – 7PM' },
                        ].map(item => (
                            <div key={item.title}
                                 className="border border-gray-700 rounded-lg p-6 text-center
                                            hover:border-[#c9a96e] transition-colors">
                                <div className="text-4xl mb-3">{item.icon}</div>
                                <p className="text-[#c9a96e] text-xs font-bold uppercase tracking-wider mb-2">
                                    {item.title}
                                </p>
                                <p className="text-gray-300 text-sm">{item.value}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Contact Form + Map */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">

                        {/* Form */}
                        <div>
                            <p className="text-[#c9a96e] text-sm font-semibold uppercase
                                          tracking-[4px] mb-4">Send Message</p>
                            <h2 className="text-3xl font-black text-gray-900 mb-8"
                                style={{fontFamily:'Poppins'}}>
                                We'd Love To <span className="text-[#c9a96e]">Hear From You</span>
                            </h2>

                            <form onSubmit={handleSubmit} className="space-y-5">
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-bold uppercase
                                                           tracking-wider text-gray-700 mb-2">
                                            Full Name
                                        </label>
                                        <input name="name" value={form.name} onChange={handleChange}
                                            placeholder="Your Name" required
                                            className="w-full px-4 py-3 border-2 border-gray-200
                                                       focus:border-[#c9a96e] focus:outline-none
                                                       text-sm rounded transition-colors" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold uppercase
                                                           tracking-wider text-gray-700 mb-2">
                                            Phone
                                        </label>
                                        <input name="phone" value={form.phone} onChange={handleChange}
                                            placeholder="+91 98765 43210"
                                            className="w-full px-4 py-3 border-2 border-gray-200
                                                       focus:border-[#c9a96e] focus:outline-none
                                                       text-sm rounded transition-colors" />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase
                                                       tracking-wider text-gray-700 mb-2">Email</label>
                                    <input name="email" value={form.email} onChange={handleChange}
                                        placeholder="your@email.com" type="email" required
                                        className="w-full px-4 py-3 border-2 border-gray-200
                                                   focus:border-[#c9a96e] focus:outline-none
                                                   text-sm rounded transition-colors" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase
                                                       tracking-wider text-gray-700 mb-2">Subject</label>
                                    <input name="subject" value={form.subject} onChange={handleChange}
                                        placeholder="How can we help?"
                                        className="w-full px-4 py-3 border-2 border-gray-200
                                                   focus:border-[#c9a96e] focus:outline-none
                                                   text-sm rounded transition-colors" />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold uppercase
                                                       tracking-wider text-gray-700 mb-2">Message</label>
                                    <textarea name="message" value={form.message} onChange={handleChange}
                                        placeholder="Tell us about your dream trip..."
                                        rows={5} required
                                        className="w-full px-4 py-3 border-2 border-gray-200
                                                   focus:border-[#c9a96e] focus:outline-none
                                                   text-sm rounded transition-colors resize-none" />
                                </div>
                                <button type="submit" disabled={sending}
                                    className="w-full bg-gray-900 hover:bg-[#c9a96e] text-white
                                               hover:text-gray-900 py-4 font-bold uppercase tracking-wider
                                               text-sm transition-all duration-300 disabled:opacity-50">
                                    {sending ? 'Sending...' : 'Send Message'}
                                </button>
                            </form>
                        </div>

                        {/* Map placeholder + Info */}
                        <div>
                            <p className="text-[#c9a96e] text-sm font-semibold uppercase
                                          tracking-[4px] mb-4">Location</p>
                            <h2 className="text-3xl font-black text-gray-900 mb-8"
                                style={{fontFamily:'Poppins'}}>
                                Find <span className="text-[#c9a96e]">Our Office</span>
                            </h2>

                            {/* Map */}
                            <div className="h-64 bg-gray-200 rounded-lg overflow-hidden mb-6">
                                <iframe
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d241317.11609823053!2d72.74109995709657!3d19.08250066050551!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7c6306644edc1%3A0x5da4ed8f8d648c69!2sMumbai%2C%20Maharashtra!5e0!3m2!1sen!2sin!4v1635000000000!5m2!1sen!2sin"
                                    width="100%"
                                    height="100%"
                                    style={{border:0}}
                                    allowFullScreen=""
                                    loading="lazy"
                                    title="Office Location"
                                />
                            </div>

                            {/* Quick Contact */}
                            <div className="bg-gray-900 rounded-lg p-6">
                                <h3 className="text-white font-bold text-lg mb-4"
                                    style={{fontFamily:'Poppins'}}>
                                    Need Urgent Assistance?
                                </h3>
                                <p className="text-gray-400 text-sm mb-4">
                                    Our travel experts are available during working hours to help you
                                    plan your perfect trip.
                                </p>
                                <a href="tel:+919876543210"
                                   className="bg-[#c9a96e] text-gray-900 px-6 py-3 font-bold
                                              uppercase tracking-wider text-sm hover:bg-white
                                              transition-colors inline-block">
                                    Call Now
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    )
}

export default Contact