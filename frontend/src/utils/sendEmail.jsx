import emailjs from "emailjs-com";
const senEmail=async(email,username,passcode)=>{
    try{
        const serviceID="service-id";//service_m9y3...
        const templateID="template";//template_ew.....
        const userID="userID";//9KLcmODWLRtuh....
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
