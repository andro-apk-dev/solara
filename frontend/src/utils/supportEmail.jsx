import emailjs from "emailjs-com";
const supportEmail=async(email,clientname,body)=>{
    try{
        const serviceID="service-id";//service_m9y3....
        const templateID="template";//template_cc55....
        const userID="user Id";//9KLcmODWLRtuh...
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
