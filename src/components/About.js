import React from "react";
import "./About.css";
import { profile } from "./profileData";
export default function About(){return <section id="about" className="p-4"><img className="profile-image" src={process.env.PUBLIC_URL+"/images/IMG_1905.JPG"} alt={profile.name}/><h1 className="intro-text">Hello! I’m Prajwal.</h1><h2>{profile.role}</h2><p>{profile.summary}</p></section>;}
