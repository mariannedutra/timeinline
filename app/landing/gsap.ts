"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register once; every landing module imports from here.
gsap.registerPlugin(ScrollTrigger);

export { gsap, ScrollTrigger };
