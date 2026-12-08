import React, { useState, useEffect } from "react";
import "./ContactUs.css";
import {
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaFacebook,
  FaLinkedin,
  FaTwitter,
} from "react-icons/fa";
import Header from "../components/Header";
import { dbase } from "../firebaseConfig"; // Make sure this is your Firebase config
import { doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import supportEmail from "../utils/supportEmail";

const ContactUs = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    message: "",
  });

  const [sending, setSending] = useState(false);
  const [contactDetails, setContactDetails] = useState({
    phone: "",
    email: "",
    address: "",
  });
  const navigate=useNavigate();
  // Fetch contact info from Firestore on load
  useEffect(() => {
    const fetchContactDetails = async () => {
      try {
        const docRef = doc(dbase, "appSettings", "contactInfo");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setContactDetails({
            phone: data.phone || "",
            email: data.email || "",
            address: data.address || "",
          });
        } else {
          console.warn("No contact info found in Firestore.");
        }
      } catch (error) {
        console.error("Error fetching contact info:", error);
      }
    };

    fetchContactDetails();
  }, []);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true)
   try{
      console.log(formData);
      await supportEmail(formData.email,formData.name,formData.message); 
      alert("Message sent sucessfully");
      navigate("/");
   }catch(err){
    console.error("Something wrong",err);
    alert("Something wrong")
   }
    setSending(false);
  };

  return (
    <div>
      <Header />
      <div className="contact-container">
      <div className="contact-us-container">
        <h1>Contact Us</h1>
        <p>Have questions? Reach out to us anytime!</p>

        <div className="contact-info">
          <div><FaPhone /> {contactDetails.phone}</div>
          <div><FaEnvelope /> {contactDetails.email}</div>
          <div><FaMapMarkerAlt /> {contactDetails.address}</div>
        </div>

        <form onSubmit={handleSubmit} className="contact-form">
          <input
            type="text"
            name="name"
            placeholder="Your Name"
            value={formData.name}
            onChange={handleChange}
            required
          />
          <input
            type="email"
            name="email"
            placeholder="Your Email"
            value={formData.email}
            onChange={handleChange}
            required
          />
          <textarea
            name="message"
            placeholder="Your Message"
            value={formData.message}
            onChange={handleChange}
            required
          ></textarea>
          <button type="submit" disabled={sending}>
            {sending ? "Sending..." : "Send Message"}
          </button>
        </form>

        <div className="social-links">
          <a href="https://facebook.com/solara" target="_blank" rel="noopener noreferrer"><FaFacebook /></a>
          <a href="https://twitter.com/solara" target="_blank" rel="noopener noreferrer"><FaTwitter /></a>
          <a href="https://linkedin.com/solara" target="_blank" rel="noopener noreferrer"><FaLinkedin /></a>
        </div>
      </div>
      </div>
    </div>
  );
};

export default ContactUs;
