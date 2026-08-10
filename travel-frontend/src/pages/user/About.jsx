import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { Link } from 'react-router-dom'

function About() {
    return (
        <div className="min-h-screen" style={{fontFamily:'Barlow'}}>
            <Navbar />

            {/* Hero */}
            <div className="relative pt-32 pb-20 overflow-hidden">
                <img src="https://images.unsplash.com/photo-1503220317375-aaad61436b1b?w=1920&q=80"
                    alt="" className="absolute inset-0 w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gray-900/75" />
                <div className="relative z-10 max-w-7xl mx-auto px-6">
                    <p className="text-[#c9a96e] text-sm font-semibold uppercase tracking-[4px] mb-3">
                        Who We Are
                    </p>
                    <h1 className="text-white text-5xl md:text-6xl font-black"
                        style={{fontFamily:'Poppins'}}>
                        About Us
                    </h1>
                    <div className="flex items-center gap-2 mt-4 text-sm text-gray-300">
                        <a href="/" className="hover:text-[#c9a96e]">Home</a>
                        <span>›</span>
                        <span className="text-[#c9a96e]">About</span>
                    </div>
                </div>
            </div>

            {/* Story */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                        <div>
                            <p className="text-[#c9a96e] text-sm font-semibold uppercase
                                          tracking-[4px] mb-4">Our Story</p>
                            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-6"
                                style={{fontFamily:'Poppins'}}>
                                We Create <span className="text-[#c9a96e]">Memories</span>
                            </h2>
                            <p className="text-gray-600 leading-relaxed mb-4">
                                Founded with a passion for exploration, TravelNest was born from the belief
                                that every journey has the power to transform. We started as a small team of
                                travel enthusiasts who believed that travel should be accessible, memorable,
                                and hassle-free.
                            </p>
                            <p className="text-gray-600 leading-relaxed mb-8">
                                Today, we are a trusted platform serving thousands of happy travellers with
                                curated packages across India's most spectacular destinations — from the
                                ancient ruins of Hampi to the pristine beaches of Andaman.
                            </p>
                            <Link to="/packages"
                                className="bg-gray-900 hover:bg-[#c9a96e] text-white hover:text-gray-900
                                           px-8 py-4 font-bold uppercase tracking-wider text-sm
                                           transition-all duration-300 inline-block">
                                Explore Our Tours
                            </Link>
                        </div>
                        <div className="relative">
                            <img
                                src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80"
                                alt="Travel"
                                className="rounded-lg w-full h-96 object-cover"
                            />
                            {/* Gold accent box */}
                            <div className="absolute -bottom-6 -left-6 bg-[#c9a96e] p-6 hidden md:block">
                                <p className="text-gray-900 text-4xl font-black"
                                   style={{fontFamily:'Poppins'}}>
                                    10+
                                </p>
                                <p className="text-gray-900 text-sm font-semibold uppercase">Years Experience</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Stats */}
            <section className="py-20 bg-gray-900">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
                        {[
                            { number: '500+',  label: 'Happy Clients' },
                            { number: '50+',   label: 'Destinations' },
                            { number: '100+',  label: 'Tour Packages' },
                            { number: '10+',   label: 'Years Experience' },
                        ].map(stat => (
                            <div key={stat.label} className="border border-gray-700 p-8 rounded-lg
                                                             hover:border-[#c9a96e] transition-colors">
                                <p className="text-[#c9a96e] text-4xl md:text-5xl font-black mb-2"
                                   style={{fontFamily:'Poppins'}}>
                                    {stat.number}
                                </p>
                                <p className="text-gray-400 uppercase text-sm tracking-wider">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Team */}
            <section className="py-20 bg-white">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-14">
                        <p className="text-[#c9a96e] text-sm font-semibold uppercase tracking-[4px] mb-3">
                            Our Team
                        </p>
                        <h2 className="text-4xl font-black text-gray-900"
                            style={{fontFamily:'Poppins'}}>
                            Meet The <span className="text-[#c9a96e]">Experts</span>
                        </h2>
                        <div className="w-16 h-1 bg-[#c9a96e] mx-auto mt-4" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            {
                                name: 'Arjun Mehta',
                                role: 'Founder & CEO',
                                image: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&q=80',
                            },
                            {
                                name: 'Priya Singh',
                                role: 'Head of Operations',
                                image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&q=80',
                            },
                            {
                                name: 'Vikram Patel',
                                role: 'Lead Travel Expert',
                                image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&q=80',
                            },
                        ].map(member => (
                            <div key={member.name} className="group text-center">
                                <div className="relative overflow-hidden rounded-lg mb-4 h-72">
                                    <img src={member.image} alt={member.name}
                                        className="w-full h-full object-cover group-hover:scale-110
                                                   transition-transform duration-700" />
                                    <div className="absolute inset-0 bg-gray-900/0 group-hover:bg-gray-900/30
                                                    transition-all duration-300" />
                                </div>
                                <h3 className="font-bold text-gray-900 text-xl"
                                    style={{fontFamily:'Poppins'}}>
                                    {member.name}
                                </h3>
                                <p className="text-[#c9a96e] text-sm font-semibold uppercase
                                              tracking-wider mt-1">
                                    {member.role}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Values */}
            <section className="py-20 bg-gray-50">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-14">
                        <p className="text-[#c9a96e] text-sm font-semibold uppercase tracking-[4px] mb-3">
                            Our Values
                        </p>
                        <h2 className="text-4xl font-black text-gray-900"
                            style={{fontFamily:'Poppins'}}>
                            What We <span className="text-[#c9a96e]">Stand For</span>
                        </h2>
                        <div className="w-16 h-1 bg-[#c9a96e] mx-auto mt-4" />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {[
                            { icon: '🤝', title: 'Trust',         desc: 'Complete transparency with our customers. No hidden charges, no surprises.' },
                            { icon: '🌱', title: 'Sustainability', desc: 'Committed to responsible tourism that respects local cultures and environments.' },
                            { icon: '💎', title: 'Quality',       desc: 'Every package curated to deliver the highest quality experience at best value.' },
                        ].map(val => (
                            <div key={val.title}
                                 className="bg-white p-8 rounded-lg border border-gray-100
                                            hover:border-[#c9a96e] hover:shadow-lg transition-all group">
                                <div className="text-5xl mb-4">{val.icon}</div>
                                <h3 className="font-bold text-gray-900 text-xl mb-3
                                               group-hover:text-[#c9a96e] transition-colors"
                                    style={{fontFamily:'Poppins'}}>
                                    {val.title}
                                </h3>
                                <p className="text-gray-600 text-sm leading-relaxed">{val.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <Footer />
        </div>
    )
}

export default About