import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  FaUser, 
  FaLock, 
  FaEnvelope, 
  FaPhone, 
  FaMapMarkerAlt,
  FaEye,
  FaEyeSlash,
  FaCheckCircle,
  FaArrowRight,
  FaGoogle,
  FaGithub,
  FaShieldAlt
} from 'react-icons/fa';
import { RiGovernmentLine } from 'react-icons/ri';
import toast from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    location: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const getUserLocation = () => {
    if (navigator.geolocation) {
      toast.loading('Detecting your location...', { id: 'location' });
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${position.coords.latitude}&lon=${position.coords.longitude}`
            );
            const data = await response.json();
            setFormData({
              ...formData,
              location: data.display_name
            });
            toast.success('Location detected!', { id: 'location' });
          } catch (error) {
            toast.error('Could not get address', { id: 'location' });
          }
        },
        () => {
          toast.error('Please enable location access', { id: 'location' });
        }
      );
    } else {
      toast.error('Geolocation not supported');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.password !== formData.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    if (!agreeTerms) {
      toast.error('Please agree to Terms & Conditions');
      return;
    }

    setIsLoading(true);
    const success = await register({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      location: formData.location
    });
    
    if (success) {
      toast.success('Account created! Redirecting to login...', {
        icon: '🎉',
        duration: 3000,
      });
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen w-full relative overflow-hidden bg-gradient-to-br from-[#FF6B6B] via-[#4ECDC4] to-[#45B7D1]">
      {/* Animated Background Shapes */}
      <div className="background-shapes">
        <div className="shape shape-1"></div>
        <div className="shape shape-2"></div>
        <div className="shape shape-3"></div>
        <div className="shape shape-4"></div>
        <div className="shape shape-5"></div>
      </div>

      {/* Main Content - Perfectly Centered */}
      <div className="content-container">
        <div className="w-full max-w-md mx-auto">
          {/* Logo Section */}
          <div className="text-center mb-6 animate-slide-top">
            <div className="inline-block p-4 glass-card rounded-3xl mb-3 animate-float">
              <RiGovernmentLine className="text-4xl text-white" />
            </div>
            <h1 className="text-3xl font-bold text-white mb-1">Join UrbanResolve</h1>
            <p className="text-white/70 text-sm">Create your account</p>
          </div>

          {/* Register Card */}
          <div className="glass-card rounded-3xl p-6 animate-slide-bottom">
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Full Name */}
              <div className="input-group">
                <FaUser className="input-icon" />
                <input
                  type="text"
                  name="name"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Full Name"
                />
              </div>

              {/* Email */}
              <div className="input-group">
                <FaEnvelope className="input-icon" />
                <input
                  type="email"
                  name="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="Email Address"
                />
              </div>

              {/* Phone */}
              <div className="input-group">
                <FaPhone className="input-icon" />
                <input
                  type="tel"
                  name="phone"
                  required
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="Phone Number"
                />
              </div>

              {/* Password */}
              <div className="input-group">
                <FaLock className="input-icon" />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/50 hover:text-white"
                >
                  {showPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>

              {/* Confirm Password */}
              <div className="input-group">
                <FaLock className="input-icon" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm Password"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 text-white/50 hover:text-white"
                >
                  {showConfirmPassword ? <FaEyeSlash size={16} /> : <FaEye size={16} />}
                </button>
              </div>

              {/* Location with Detect Button */}
              <div className="input-group">
                <FaMapMarkerAlt className="input-icon" />
                <input
                  type="text"
                  name="location"
                  required
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Your Location"
                />
                <button
                  type="button"
                  onClick={getUserLocation}
                  className="absolute right-4 top-1/2 transform -translate-y-1/2 px-3 py-1 bg-white/10 hover:bg-white/20 rounded-lg text-white text-xs transition-all"
                >
                  Detect
                </button>
              </div>

              {/* Terms Checkbox */}
              <label className="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                  className="w-4 h-4 rounded border-white/30 bg-white/10 checked:bg-[#FF6B6B] checked:border-[#FF6B6B] focus:ring-0"
                />
                <span className="text-white/70 text-xs group-hover:text-white/90 transition-colors">
                  I agree to the Terms & Conditions
                </span>
              </label>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="btn-primary w-full group mt-2"
              >
                {isLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Creating Account...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center gap-2">
                    <span>Create Account</span>
                    <FaArrowRight className="group-hover:translate-x-1 transition-transform" />
                  </div>
                )}
              </button>

              {/* Divider */}
              <div className="divider">
                <span className="divider-line"></span>
                <span className="divider-text">Or sign up with</span>
                <span className="divider-line"></span>
              </div>

              {/* Social Buttons */}
              <div className="flex gap-3">
                <button type="button" className="social-button">
                  <FaGoogle className="text-[#ea4335]" />
                  <span>Google</span>
                </button>
                <button type="button" className="social-button">
                  <FaGithub />
                  <span>GitHub</span>
                </button>
              </div>

              {/* Login Link */}
              <p className="text-center text-white/60 text-sm">
                Already have an account?{' '}
                <Link 
                  to="/login" 
                  className="text-white font-semibold hover:underline inline-flex items-center gap-1 group"
                >
                  Sign in
                  <FaArrowRight className="text-xs group-hover:translate-x-1 transition-transform" />
                </Link>
              </p>

              {/* Trust Badge */}
              <div className="trust-badge">
                <FaShieldAlt />
                <span>Your data is protected</span>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;
