import { useState, useEffect } from 'react'
import Navbar from '../../components/Navbar'
import Footer from '../../components/Footer'
import { getProfile, updateProfile } from '../../api/userApi'
import toast from 'react-hot-toast'

function Profile() {
    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [form, setForm] = useState({
        first_name: '', last_name: '', phone_number: '',
        date_of_birth: '', gender: '', nationality: '',
        passport_number: '', passport_expiry: '',
        address: '', city: '', state: '', country: '', pincode: ''
    })

    useEffect(() => { fetchProfile() }, [])

    const fetchProfile = async () => {
        try {
            const data = await getProfile()
            setForm({
                first_name: data.first_name || '',
                last_name: data.last_name || '',
                phone_number: data.phone_number || '',
                gender: data.gender || '',
                nationality: data.nationality || '',
                passport_number: data.passport_number || '',
                address: data.address || '',
                city: data.city || '',
                state: data.state || '',
                country: data.country || '',
                pincode: data.pincode || '',
                date_of_birth: data.date_of_birth
                    ? data.date_of_birth.split('T')[0]
                    : '',

                passport_expiry: data.passport_expiry
                    ? data.passport_expiry.split('T')[0]
                    : '',
            })
        } catch { toast.error('Failed to load profile') }
        finally { setLoading(false) }
    }

    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setSaving(true)
        try {
            await updateProfile(form)
            toast.success('Profile updated!')
        } catch { toast.error('Failed to update profile') }
        finally { setSaving(false) }
    }

    const inputClass = `w-full px-4 py-3 border border-gray-200 text-sm text-gray-800
                        focus:outline-none focus:border-[#c8a96e] transition-colors`

    return (
        <div className="min-h-screen bg-white">
            <Navbar />

            <div className="relative h-48 bg-[#0d1b2a] flex flex-col items-center justify-center">
                <p className="text-[#c8a96e] text-sm uppercase tracking-widest mb-2">Account</p>
                <h1 className="text-white font-bold text-3xl"
                    style={{ fontFamily: 'Barlow, sans-serif' }}>My Profile</h1>
            </div>

            <div className="max-w-3xl mx-auto px-6 py-12">
                {loading ? (
                    <div className="space-y-4">
                        {[1, 2, 3].map(i => <div key={i} className="h-16 bg-gray-100 animate-pulse" />)}
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="space-y-8">

                        {/* Personal Info */}
                        <div className="border border-gray-100 p-8">
                            <h3 className="font-bold text-[#0d1b2a] uppercase tracking-wider text-xs mb-6
                                           flex items-center gap-3">
                                <span className="w-6 h-0.5 bg-[#c8a96e]" />
                                Personal Information
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {[
                                    { name: 'first_name', label: 'First Name', type: 'text' },
                                    { name: 'last_name', label: 'Last Name', type: 'text' },
                                    { name: 'phone_number', label: 'Phone', type: 'text' },
                                    { name: 'date_of_birth', label: 'Date of Birth', type: 'date' },
                                    { name: 'nationality', label: 'Nationality', type: 'text' },
                                ].map(f => (
                                    <div key={f.name}>
                                        <label className="block text-xs text-gray-400 uppercase
                                                           tracking-wide mb-1">{f.label}</label>
                                        <input name={f.name} value={form[f.name]}
                                            onChange={handleChange} type={f.type}
                                            className={inputClass} />
                                    </div>
                                ))}
                                <div>
                                    <label className="block text-xs text-gray-400 uppercase
                                                       tracking-wide mb-1">Gender</label>
                                    <select name="gender" value={form.gender} onChange={handleChange}
                                        className={inputClass}>
                                        <option value="">Select</option>
                                        <option value="male">Male</option>
                                        <option value="female">Female</option>
                                        <option value="other">Other</option>
                                    </select>
                                </div>
                            </div>
                        </div>

                        {/* Travel Documents */}
                        <div className="border border-gray-100 p-8">
                            <h3 className="font-bold text-[#0d1b2a] uppercase tracking-wider text-xs mb-6
                                           flex items-center gap-3">
                                <span className="w-6 h-0.5 bg-[#c8a96e]" />
                                Travel Documents
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-gray-400 uppercase
                                                       tracking-wide mb-1">Passport Number</label>
                                    <input name="passport_number" value={form.passport_number}
                                        onChange={handleChange} placeholder="A1234567"
                                        className={inputClass} />
                                </div>
                                <div>
                                    <label className="block text-xs text-gray-400 uppercase
                                                       tracking-wide mb-1">Passport Expiry</label>
                                    <input name="passport_expiry" value={form.passport_expiry}
                                        onChange={handleChange} type="date"
                                        className={inputClass} />
                                </div>
                            </div>
                        </div>

                        {/* Address */}
                        <div className="border border-gray-100 p-8">
                            <h3 className="font-bold text-[#0d1b2a] uppercase tracking-wider text-xs mb-6
                                           flex items-center gap-3">
                                <span className="w-6 h-0.5 bg-[#c8a96e]" />
                                Address
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <label className="block text-xs text-gray-400 uppercase
                                                       tracking-wide mb-1">Street Address</label>
                                    <textarea name="address" value={form.address}
                                        onChange={handleChange} rows={2}
                                        className={inputClass} />
                                </div>
                                {[
                                    { name: 'city', label: 'City' },
                                    { name: 'state', label: 'State' },
                                    { name: 'country', label: 'Country' },
                                    { name: 'pincode', label: 'Pincode' },
                                ].map(f => (
                                    <div key={f.name}>
                                        <label className="block text-xs text-gray-400 uppercase
                                                           tracking-wide mb-1">{f.label}</label>
                                        <input name={f.name} value={form[f.name]}
                                            onChange={handleChange} className={inputClass} />
                                    </div>
                                ))}
                            </div>
                        </div>

                        <button type="submit" disabled={saving}
                            className="w-full bg-[#c8a96e] text-white py-4 font-medium uppercase
                                       tracking-wide hover:bg-[#0d1b2a] transition-colors
                                       disabled:opacity-50 text-sm">
                            {saving ? 'Saving...' : 'Save Changes'}
                        </button>
                    </form>
                )}
            </div>

            <Footer />
        </div>
    )
}

export default Profile