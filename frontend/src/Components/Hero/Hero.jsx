import React from "react";
import { useNavigate } from "react-router-dom";
import './Hero.css'
import hand_icon from '../Assets/wavehand.png'
import arrow_icon from '../Assets/Arrow.png'
import hero_image from '../Assets/Hero.png'

const Hero=()=>{
    const nav = useNavigate();

    const handleLatestCollectionClick = () => {
        nav('/');
        setTimeout(() => {
            document.getElementById('new-collections')?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    return(
        <div className='hero'>
            <div className="hero-left">
                <h2>NEW ARRIVALS ONLY</h2>
                <div>
                    <div className="hero-hand-icon">
                        <p>New</p>
                        <img src={hand_icon} alt=""/>
                    </div>
                    <p>Collection</p>
                    <p>For Everyone</p>
                </div>
                <div className="hero-latest-btn" onClick={handleLatestCollectionClick}>
                    <div>
                        Latest Collection
                    </div>
                    <img src={arrow_icon} alt="" />
                </div>
            </div>
            <div className="hero-right">
                <img src={hero_image} alt="" />
            </div>
        </div>
    )
}

export default Hero;
