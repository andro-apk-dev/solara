import emailjs from "emailjs-com";
const senEmail=async(email,username,passcode)=>{
    try{
        const serviceID="service_m9y3jqf";
        const templateID="template_ewihubf";
        const userID="9KLcmODWLRtuhFHB9";
        const templateParams={
            username:username,
            to_email:email,
            passcode:passcode,
        };
        await emailjs.send(serviceID,templateID,templateParams,userID);
        console.log("Passcode sent successfully!");
    }catch(error){
        console.error("Error sending email:",error);
    }
};
export default senEmail;