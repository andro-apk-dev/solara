import React from "react";
import './Footer.css';
import Community from "../pages/Community";
import { Link } from "react-router-dom";
const Footer=()=>{
    /*<Link to={"/support"}>Support</Link>*/
    return(
        <footer className="footer">
            <div className="footer-content">
                <div className="footer-column">
                    <h3>Community</h3>
                    <Link to={"/Community"}>Join Us</Link>
                    <h3><Community/></h3>
                    <Link to={"/Events"}>Events</Link>
                </div>
                <div className="footer-column">
                    <h3>About</h3>
                    <Link to={"/About"}>Our Mission</Link>
                    <Link to={"/team"}>Team</Link>
                </div>
                <div className="footer-column">
                    <h3>Contact</h3>
                    <Link to={"/Contact Us"}>Contact Us</Link>
                    
                </div>
                <div className="footer-column">
                    <h3>Support</h3>
                    <Link to={"/FAQ"}>FAQs</Link>
                    <Link to={"/help"}>Help Center</Link>
                </div>
            </div>
            <div className="footer-bottom">
                 © 2025 Solara. All rights reserved.
            </div>
        </footer>
    );
}
export default Footer;