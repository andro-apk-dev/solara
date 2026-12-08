import react from "react";
import {FaFacebook,FaTwitter,FaDiscord,FaLinkedin,FaTelegram,FaReddit} from "react-icons/fa";

const socialLinks=[
        {id:1,name: "Facebook",url:"https://facebook.com/solara",icon:<FaFacebook/>},
        {id:2,name: "Twitter",url:"https://twitter.com/solara",icon:<FaTwitter/>},
        {id:3,name: "Linkedin",url:"https://linkedin.com/solara",icon:<FaLinkedin/>},
        {id:4,name: "Discord",url:"https://discord.com/solara",icon:<FaDiscord/>},
        {id:5,name: "Telegram",url:"https://t.me/solara",icon:<FaTelegram/>},
        {id:6,name: "Reddit",url:"https://reddit.com/solara",icon:<FaReddit/>},
];
/*<span>{link.name}</span>*/
const Community=()=>{
    return(
        <div>
                <div className="social-links">
                    {socialLinks.map((link)=>(
                        <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" className="social-icon">
                            {link.icon}
                            
                        </a>
                    ))} 
                </div>
        </div>
    );
};
export default Community;