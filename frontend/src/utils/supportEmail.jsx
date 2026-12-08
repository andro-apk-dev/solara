import emailjs from "emailjs-com";
const supportEmail=async(email,clientname,body)=>{
    try{
        const serviceID="service_m9y3jqf";
        const templateID="template_cc55d9j";
        const userID="9KLcmODWLRtuhFHB9";
        const templateParams={
            clientname:clientname,
            clientemail:email,
            to_email:"rajeh.babai.2012@gmail.com",
            body:body,
        };
        console.log(templateParams);
        await emailjs.send(serviceID,templateID,templateParams,userID);
        console.log("Email sent successfully!");
    }catch(error){
        console.error("Error sending email:",error);
    }
};
export default supportEmail;