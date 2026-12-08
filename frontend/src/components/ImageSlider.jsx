import react from "react";
import { Swiper,SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import 'swiper/css';
import 'swiper/css/navigation';
import "swiper/css/pagination";
import './ImageSlider.css';
import DecentralizedImg from '../images/Decentralized.webp';
import TransparencyImg from '../images/Transparency.webp';
import InnovationImg from '../images/Innovation.webp';
const slides=[
    {
        image:DecentralizedImg,
        title:"Decentralized",
        description:"Our platform ensures energy distribution is fair and transparent."
    },
    {
        image:TransparencyImg,
        title:"Transparency",
        description:"Every transaction is recorded on the blockchain for full visibility."
    },
    {
        image:InnovationImg,
        title:"Innovation",
        description:"Every transaction is recorded on the blockchain for full visibility."
    },
];
const ImageSlider=()=>{
    return(
        <div className="slider-container">
            <Swiper
                modules={[Navigation,Pagination,Autoplay]}
                navigation
                pagination={{ clickable:true}}
                autoplay={{delay:5000}}
                loop={true}
                style={{width:"100%",height:"100%"}}>
                    {slides.map((slide,index)=>(
                        <SwiperSlide key={index}>
                            <div className="slide"
                                style={{backgroundImage:`url(${slide.image})`,
                                backgroundSize:"cover",
                                backgroundPosition:"center",
                                width:"100%",
                                height:"100%"
                                }}>
                                    <div className="slide-content">
                                        <h2>{slide.title}</h2>
                                        <p>{slide.description}</p>
                                    </div>
                                </div>
                        </SwiperSlide>
                    ))}
                </Swiper>
        </div>
    );
};
export default ImageSlider;