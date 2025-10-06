"use client"

import { useEffect, useRef, memo } from "react"
// Lazy import three to avoid adding it to initial JS chunk
let THREERef: typeof import("three") | null = null

// Utility для throttle функций
const throttle = (func: Function, limit: number) => {
  let inThrottle: boolean
  return function (this: any, ...args: any[]) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

export const ThreeBackground = memo(function ThreeBackground() {
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!containerRef.current) return

    let animationId: number
    let scene: any,
      camera: any,
      renderer: any,
      particles: any,
      mouseX = 0,
      mouseY = 0

    const initThree = async () => {
      if (!THREERef) {
        THREERef = await import("three")
      }
      const THREE = THREERef

      // Scene setup
      scene = new THREE!.Scene()
      camera = new THREE!.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000)
      camera.position.z = 50

      // Оптимизированные настройки рендера
      renderer = new THREE!.WebGLRenderer({ 
        antialias: false, // Отключаем для производительности
        alpha: true,
        powerPreference: "high-performance", // Используем GPU эффективнее
        stencil: false,
        depth: false
      })
      renderer.setSize(window.innerWidth, window.innerHeight)
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5)) // Ограничиваем pixelRatio
      containerRef.current?.appendChild(renderer.domElement)

      // Уменьшаем количество частиц для производительности
      const particleCount = 800
      const positions = new Float32Array(particleCount * 3)
      const colors = new Float32Array(particleCount * 3)
      const sizes = new Float32Array(particleCount)

      for (let i = 0; i < particleCount; i++) {
        // Position particles in a sphere
        const radius = 80
        const theta = Math.random() * Math.PI * 2
        const phi = Math.acos(Math.random() * 2 - 1)

        positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
        positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta)
        positions[i * 3 + 2] = radius * Math.cos(phi)

        // Color gradient from silver to blue
        const colorMix = Math.random()
        colors[i * 3] = 0.7 + colorMix * 0.3 // R
        colors[i * 3 + 1] = 0.7 + colorMix * 0.3 // G
        colors[i * 3 + 2] = 0.8 + colorMix * 0.2 // B

        sizes[i] = Math.random() * 2 + 0.5
      }

      const geometry = new THREE!.BufferGeometry()
      geometry.setAttribute("position", new THREE!.BufferAttribute(positions, 3))
      geometry.setAttribute("aColor", new THREE!.BufferAttribute(colors, 3))
      geometry.setAttribute("size", new THREE!.BufferAttribute(sizes, 1))

      const material = new THREE!.ShaderMaterial({
        uniforms: {
          time: { value: 0 },
          pixelRatio: { value: renderer.getPixelRatio() },
        },
        vertexShader: `
          precision mediump float;

          attribute float size;
          attribute vec3 aColor;
          varying vec3 vColor;
          uniform float time;
          uniform float pixelRatio;

          void main() {
            vColor = aColor;
            vec3 pos = position;

            // Облегченный animated wave effect
            pos.x += sin(time + position.y * 0.1) * 1.5;
            pos.y += cos(time + position.x * 0.1) * 1.5;
            pos.z += sin(time + position.z * 0.1) * 1.5;

            vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
            gl_PointSize = size * pixelRatio * (300.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          precision mediump float;

          varying vec3 vColor;

          void main() {
            float dist = length(gl_PointCoord - vec2(0.5));
            if (dist > 0.5) discard;

            float alpha = 1.0 - (dist * 2.0);
            alpha = pow(alpha, 2.0);

            gl_FragColor = vec4(vColor, alpha * 0.7);
          }
        `,
        transparent: true,
        vertexColors: true,
        blending: THREE!.AdditiveBlending,
        depthWrite: false,
      })

      particles = new THREE!.Points(geometry, material)
      scene.add(particles)

      // Add ambient glow
      const ambientLight = new THREE!.AmbientLight(0x0d1428, 0.5)
      scene.add(ambientLight)

      // Mouse interaction с throttle для оптимизации
      const handleMouseMove = throttle((event: MouseEvent) => {
        mouseX = (event.clientX / window.innerWidth) * 2 - 1
        mouseY = -(event.clientY / window.innerHeight) * 2 + 1
      }, 50)
      window.addEventListener("mousemove", handleMouseMove as EventListener)

      // Handle resize с throttle
      const handleResize = throttle(() => {
        camera.aspect = window.innerWidth / window.innerHeight
        camera.updateProjectionMatrix()
        renderer.setSize(window.innerWidth, window.innerHeight)
      }, 200)
      window.addEventListener("resize", handleResize as EventListener)

      // Оптимизированный animation loop
      const animate = () => {
        animationId = requestAnimationFrame(animate)

        // Update time uniform
        material.uniforms.time.value += 0.005

        // Плавное движение камеры
        camera.position.x += (mouseX * 5 - camera.position.x) * 0.05
        camera.position.y += (mouseY * 5 - camera.position.y) * 0.05
        camera.lookAt(scene.position)

        // Плавное вращение частиц
        particles.rotation.y += 0.0005
        particles.rotation.x += 0.0002

        renderer.render(scene, camera)
      }

      animate()

      return () => {
        window.removeEventListener("mousemove", handleMouseMove as EventListener)
        window.removeEventListener("resize", handleResize as EventListener)
        cancelAnimationFrame(animationId)
        renderer.dispose()
        geometry.dispose()
        material.dispose()
      }
    }

    initThree()

    return () => {
      if (animationId) cancelAnimationFrame(animationId)
      if (renderer) {
        renderer.dispose()
        containerRef.current?.removeChild(renderer.domElement)
      }
    }
  }, [])

  return <div ref={containerRef} className="fixed inset-0 w-full h-full pointer-events-none" style={{ zIndex: 0 }} />
})
