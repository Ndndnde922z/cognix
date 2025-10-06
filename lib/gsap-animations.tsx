import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"

gsap.registerPlugin(ScrollTrigger)

export const animateTextReveal = (element: HTMLElement, options = {}) => {
  const chars = element.textContent?.split("") || []
  element.innerHTML = chars
    .map((char) => `<span class="inline-block">${char === " " ? "&nbsp;" : char}</span>`)
    .join("")

  return gsap.from(element.children, {
    opacity: 0,
    y: 50,
    rotateX: -90,
    stagger: 0.02,
    duration: 0.8,
    ease: "back.out(1.7)",
    ...options,
  })
}

export const animateScrollFade = (element: HTMLElement, options = {}) => {
  return gsap.from(element, {
    scrollTrigger: {
      trigger: element,
      start: "top 85%",
      end: "top 20%",
      scrub: 1,
      ...options.scrollTrigger,
    },
    y: 100,
    opacity: 0,
    scale: 0.95,
    ...options,
  })
}

export const animateStagger = (elements: HTMLElement[], options = {}) => {
  return gsap.from(elements, {
    opacity: 0,
    y: 60,
    stagger: 0.15,
    duration: 1,
    ease: "power3.out",
    ...options,
  })
}

export const animateParallax = (element: HTMLElement, speed = 0.5) => {
  return gsap.to(element, {
    scrollTrigger: {
      trigger: element,
      start: "top bottom",
      end: "bottom top",
      scrub: true,
    },
    y: (i, target) => -ScrollTrigger.maxScroll(window) * speed,
    ease: "none",
  })
}

export const animateMorphing = (element: HTMLElement, options = {}) => {
  return gsap.to(element, {
    scrollTrigger: {
      trigger: element,
      start: "top center",
      end: "bottom center",
      scrub: 1,
    },
    scale: 1.1,
    rotation: 5,
    ease: "power2.inOut",
    ...options,
  })
}
