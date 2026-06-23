import { useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import Magnetic from '../components/Magnetic';

const fadeUpVariant = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }
};

const FloatingInput = ({ type, name, label, required, value, onChange }) => (
  <div className="relative mb-6">
    <input
      type={type}
      name={name}
      id={name}
      value={value}
      onChange={onChange}
      required={required}
      className="block w-full px-0 py-4 text-background bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-accent peer transition-colors duration-300"
      placeholder=" "
    />
    <label
      htmlFor={name}
      className="absolute text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:left-0 peer-focus:text-accent peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
    >
      {label}
    </label>
  </div>
);

const Contact = () => {
  const [formData, setFormData] = useState({
    name: '', email: '', phone: '', event_type: '', event_date: '', message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await axios.post(`${import.meta.env.VITE_API_URL}/contact`, formData);
      setIsSubmitting(false);
      setIsSuccess(true);
      
      // WhatsApp redirection logic
      const waNumber = '9347581733';
      const waMessage = `Hello, my name is ${formData.name}. I am inquiring about ${formData.event_type} photography on ${formData.event_date}.\n\nMessage: ${formData.message}`;
      setTimeout(() => {
        window.open(`https://wa.me/${waNumber}?text=${encodeURIComponent(waMessage)}`, '_blank');
        setIsSuccess(false);
        setFormData({ name: '', email: '', phone: '', event_type: '', event_date: '', message: '' });
      }, 2000);
    } catch (err) {
      console.error("Submission failed", err);
      setIsSubmitting(false);
      alert('Failed to send message. Please try again.');
    }
  };



  return (
    <div className="min-h-screen bg-primary flex items-center justify-center relative overflow-hidden py-32">
      {/* Background elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-accent/10 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-white/5 blur-[120px] rounded-full pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full flex flex-col lg:flex-row items-center gap-16 relative z-10">
        
        {/* Left Side: Copy */}
        <motion.div 
          initial="hidden" animate="visible" variants={fadeUpVariant}
          className="lg:w-1/2"
        >
          <h1 className="text-4xl sm:text-5xl md:text-7xl font-heading font-bold text-background mb-6 leading-tight">
            Let's create something <span className="italic text-accent font-light">beautiful.</span>
          </h1>
          <p className="text-gray-400 text-lg font-light leading-relaxed mb-8 max-w-md">
            Whether it's a wedding, portrait session, or corporate event, we are here to capture your story. Fill out the form, and we'll connect via WhatsApp.
          </p>
          <div className="space-y-4 text-gray-400 font-light">
            <p>Email: hello@blackandwhitestories.com</p>
            <p>Phone: +91 9347581733</p>
            <p>Studio: 123 Photography Lane, NY</p>
          </div>
        </motion.div>

        {/* Right Side: Form */}
        <motion.div 
          initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2 }}
          className="lg:w-1/2 w-full"
        >
          <div className="glass-dark p-6 sm:p-8 md:p-12 rounded-2xl relative overflow-hidden">
            {isSuccess ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                className="flex flex-col items-center justify-center text-center h-full min-h-[400px]"
              >
                <div className="w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
                  <svg className="w-10 h-10 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                </div>
                <h3 className="text-3xl font-heading text-background mb-2">Message Sent!</h3>
                <p className="text-gray-400 font-light">Redirecting to WhatsApp to complete your booking...</p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
                  <FloatingInput type="text" name="name" label="Your Name" value={formData.name} onChange={handleChange} required />
                  <FloatingInput type="email" name="email" label="Email Address" value={formData.email} onChange={handleChange} required />
                  <FloatingInput type="tel" name="phone" label="Phone Number" value={formData.phone} onChange={handleChange} required />
                  <FloatingInput type="text" name="event_type" label="Event Type (e.g. Wedding)" value={formData.event_type} onChange={handleChange} required />
                </div>
                <FloatingInput type="date" name="event_date" label="Event Date" value={formData.event_date} onChange={handleChange} required />
                
                <div className="relative mb-8 mt-2">
                  <textarea
                    name="message"
                    id="message"
                    rows="4"
                    value={formData.message}
                    onChange={handleChange}
                    className="block w-full px-0 py-4 text-background bg-transparent border-0 border-b-2 border-gray-600 appearance-none focus:outline-none focus:ring-0 focus:border-accent peer transition-colors duration-300 resize-none"
                    placeholder=" "
                  ></textarea>
                  <label
                    htmlFor="message"
                    className="absolute text-gray-400 duration-300 transform -translate-y-6 scale-75 top-3 -z-10 origin-[0] peer-focus:left-0 peer-focus:text-accent peer-placeholder-shown:scale-100 peer-placeholder-shown:translate-y-0 peer-focus:scale-75 peer-focus:-translate-y-6"
                  >
                    Tell us about your event
                  </label>
                </div>

                <Magnetic>
                  <button 
                    type="submit" 
                    disabled={isSubmitting}
                    className="w-full bg-background text-primary py-5 sm:py-4 rounded-sm font-semibold tracking-widest uppercase hover:bg-accent transition-colors duration-300 disabled:opacity-50"
                  >
                    {isSubmitting ? 'Sending...' : 'Send Inquiry'}
                  </button>
                </Magnetic>
              </form>
            )}
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default Contact;
