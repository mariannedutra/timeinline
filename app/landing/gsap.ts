"use client";

import gsap from "gsap";
import { Draggable } from "gsap/Draggable";
import { InertiaPlugin } from "gsap/InertiaPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// Register once; every landing module imports from here.
gsap.registerPlugin(ScrollTrigger, Draggable, InertiaPlugin);

export { gsap, Draggable, InertiaPlugin, ScrollTrigger };
