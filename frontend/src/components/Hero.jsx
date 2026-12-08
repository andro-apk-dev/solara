import React from "react";
import './Hero.css';
import ImageSlider from "./ImageSlider";
import LeftComponent from "./LeftComponent";
const Hero=()=>{
    return(
        <section className="hero">
            <div className="left-component">
                <LeftComponent/>
            </div>
            <div className="image-slider">
                <div className="image-box">
                <ImageSlider/>
                </div>
            </div>
        </section>
    );
};
export default Hero;