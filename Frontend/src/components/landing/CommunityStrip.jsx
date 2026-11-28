import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function CommunityStrip() {
    const sectionRef = useRef(null);
    const textRef = useRef(null);

    useEffect(() => {
        const section = sectionRef.current;
        const text = textRef.current;

        if (!section || !text) return;

        const ctx = gsap.context(() => {
            gsap.fromTo(
                text,
                {
                    x: window.innerWidth * 0.67,
                },
                {
                    x: () => -text.scrollWidth,
                    ease: "none",
                    scrollTrigger: {
                        trigger: section,
                        start: "top bottom",
                        end: "+=2500",
                        scrub: 2,
                    },
                }
            );
        }, section);

        return () => ctx.revert();
    }, []);

    return (
        <section className="community-strip" ref={sectionRef}>
            <div className="community-strip-track">
                <h2 className="community-strip-text" ref={textRef}>
                    MADE OF IDEAS. BUILT WITH PEOPLE. ✦ MADE OF IDEAS. BUILT WITH PEOPLE. ✦
                </h2>
            </div>
        </section>
    );
}