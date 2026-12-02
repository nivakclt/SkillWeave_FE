import { useEffect, useState } from 'react'
import {
    UserRound,
    Mail,
    BookOpen,
    GraduationCap,
    BriefcaseBusiness,
    Globe,
    FileText,
    Save,
    Pencil,
    CircleAlert,
    CheckCircle2
} from 'lucide-react'

import axiosInstance from '../../api/axiosInstance'

function InstructorProfile() {

    const [profile, setProfile] = useState({
        name: '',
        email: '',
        teachingDomain: '',
        qualifications: '',
        experience: '',
        portfolioUrl: '',
        teachingIntroduction: ''
    })

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [editing, setEditing] = useState(false)
    const [error, setError] = useState('')
    const [success, setSuccess] = useState('')

    // Fetch instructor profile
    useEffect(() => {

        const fetchProfile = async () => {
            try {
                const response = await axiosInstance.get('/instructor/profile')

                const user = response.data.user

                setProfile({
                    name: user.name || '',
                    email: user.email || '',
                    teachingDomain: user.instructorProfile?.teachingDomain || '',
                    qualifications: user.instructorProfile?.qualifications || '',
                    experience: user.instructorProfile?.experience || '',
                    portfolioUrl: user.instructorProfile?.portfolioUrl || '',
                    teachingIntroduction: user.instructorProfile?.teachingIntroduction || ''
                })

            } catch (err) {
                console.error('Profile fetch error:', err)
                setError(
                    err.response?.data?.message ||
                    'Unable to load instructor profile.'
                )
            } finally {
                setLoading(false)
            }
        }

        fetchProfile()

    }, [])

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target

        setProfile(prev => ({
            ...prev,
            [name]: value
        }))
    }

    // Update instructor profile
    const handleSubmit = async (e) => {
        e.preventDefault()

        setSaving(true)
        setError('')
        setSuccess('')

        try {
            const response = await axiosInstance.put(
                '/instructor/profile',
                {
                    name: profile.name,
                    teachingDomain: profile.teachingDomain,
                    qualifications: profile.qualifications,
                    experience: profile.experience,
                    portfolioUrl: profile.portfolioUrl,
                    teachingIntroduction: profile.teachingIntroduction
                }
            )

            const user = response.data.user

            setProfile(prev => ({
                ...prev,
                name: user.name,
                teachingDomain: user.instructorProfile?.teachingDomain || '',
                qualifications: user.instructorProfile?.qualifications || '',
                experience: user.instructorProfile?.experience || '',
                portfolioUrl: user.instructorProfile?.portfolioUrl || '',
                teachingIntroduction: user.instructorProfile?.teachingIntroduction || ''
            }))

            setSuccess('Profile updated successfully.')
            setEditing(false)

        } catch (err) {
            console.error('Profile update error:', err)

            setError(
                err.response?.data?.message ||
                'Unable to update profile.'
            )
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="instructor-profile-message">
                Loading profile...
            </div>
        )
    }

    if (error && !profile.email) {
        return (
            <div className="instructor-profile-message error">
                <CircleAlert size={20} />
                {error}
            </div>
        )
    }

    return (
        <div className="instructor-profile-page">

            {/* PAGE HEADING */}
            <div className="instructor-profile-heading">
                <div>
                    <span className="instructor-eyebrow">
                        ACCOUNT SETTINGS
                    </span>

                    <h1>My Profile</h1>

                    <p>
                        Manage your professional information and teaching profile.
                    </p>
                </div>

                {!editing && (
                    <button
                        className="instructor-profile-edit-btn"
                        onClick={() => {
                            setEditing(true)
                            setError('')
                            setSuccess('')
                        }}
                    >
                        <Pencil size={16} />
                        Edit Profile
                    </button>
                )}
            </div>

            {/* PROFILE CARD */}
            <div className="instructor-profile-card">

                <div className="instructor-profile-banner">
                    <div className="instructor-profile-avatar">
                        <UserRound size={38} />
                    </div>

                    <div>
                        <h2>{profile.name}</h2>
                        <span>Instructor</span>
                    </div>
                </div>

                <form onSubmit={handleSubmit}>

                    {/* PERSONAL INFORMATION */}
                    <section className="instructor-profile-section">

                        <div className="instructor-profile-section-title">
                            <UserRound size={19} />
                            <h3>Personal Information</h3>
                        </div>

                        <div className="instructor-profile-grid">

                            <div className="instructor-profile-field">
                                <label>Full Name</label>

                                <input
                                    type="text"
                                    name="name"
                                    value={profile.name}
                                    onChange={handleChange}
                                    disabled={!editing}
                                    required
                                />
                            </div>

                            <div className="instructor-profile-field">
                                <label>Email Address</label>

                                <div className="instructor-profile-input-icon">
                                    <Mail size={17} />

                                    <input
                                        type="email"
                                        value={profile.email}
                                        disabled
                                    />
                                </div>

                                <small>Email address cannot be changed here.</small>
                            </div>

                        </div>

                    </section>

                    {/* PROFESSIONAL INFORMATION */}
                    <section className="instructor-profile-section">

                        <div className="instructor-profile-section-title">
                            <GraduationCap size={19} />
                            <h3>Professional Information</h3>
                        </div>

                        <div className="instructor-profile-grid">

                            <div className="instructor-profile-field">
                                <label>Teaching Domain</label>

                                <select
                                    name="teachingDomain"
                                    value={profile.teachingDomain}
                                    onChange={handleChange}
                                    disabled={!editing}
                                    required
                                >
                                    <option value="">Select Domain</option>
                                    <option value="Software & Web Development">Software & Web Development</option>
                                    <option value="Cybersecurity">Cybersecurity</option>
                                    <option value="Networking & Infrastructure">Networking & Infrastructure</option>
                                    <option value="Cloud Computing & DevOps">Cloud Computing & DevOps</option>
                                    <option value="Data Science & AI">Data Science & AI</option>
                                    <option value="UI/UX Design">UI/UX Design</option>
                                    <option value="Database Management">Database Management</option>
                                    <option value="Software Testing & QA">Software Testing & QA</option>
                                </select>
                            </div>

                            <div className="instructor-profile-field">
                                <label>Qualifications</label>

                                <input
                                    type="text"
                                    name="qualifications"
                                    value={profile.qualifications}
                                    onChange={handleChange}
                                    disabled={!editing}
                                    required
                                />
                            </div>

                            <div className="instructor-profile-field">
                                <label>Experience</label>

                                <input
                                    type="text"
                                    name="experience"
                                    value={profile.experience}
                                    onChange={handleChange}
                                    disabled={!editing}
                                    required
                                />
                            </div>

                            <div className="instructor-profile-field">
                                <label>Portfolio URL</label>

                                <div className="instructor-profile-input-icon">
                                    <Globe size={17} />

                                    <input
                                        type="url"
                                        name="portfolioUrl"
                                        value={profile.portfolioUrl}
                                        onChange={handleChange}
                                        disabled={!editing}
                                        placeholder="https://example.com"
                                    />
                                </div>
                            </div>

                        </div>

                        <div className="instructor-profile-field full">
                            <label>Teaching Introduction</label>

                            <textarea
                                name="teachingIntroduction"
                                value={profile.teachingIntroduction}
                                onChange={handleChange}
                                disabled={!editing}
                                rows="5"
                                required
                            />
                        </div>

                    </section>

                    {/* ALERTS */}
                    {error && (
                        <div className="instructor-profile-alert error">
                            <CircleAlert size={17} />
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="instructor-profile-alert success">
                            <CheckCircle2 size={17} />
                            {success}
                        </div>
                    )}

                    {/* ACTION BUTTONS */}
                    {editing && (
                        <div className="instructor-profile-actions">

                            <button
                                type="button"
                                className="instructor-profile-cancel-btn"
                                onClick={() => window.location.reload()}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="instructor-profile-save-btn"
                                disabled={saving}
                            >
                                <Save size={17} />
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>

                        </div>
                    )}

                </form>

            </div>

        </div>
    )
}

export default InstructorProfile