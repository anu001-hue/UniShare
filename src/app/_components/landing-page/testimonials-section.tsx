import React from 'react';

interface TestimonialCardProps {
  text: string;
  name: string;
  label: string;
  profileImage?: string; // Path to profile image
  profileColor?: string; // Fallback color for placeholder avatar
  href?: string; // Optional link URL
}

function TestimonialCard({ text, name, label, profileImage, profileColor = '#222', href }: TestimonialCardProps) {
  const cardContent = (
    <div className={`bg-background-onlook border border-foreground-secondary/10 rounded-xl p-6 flex flex-col justify-between min-h-[160px] duration-200 select-none ${href ? 'cursor-pointer hover:bg-background-onlook hover:border-foreground-secondary/20 transition-colors duration-50' : ''}`}>
      <div className="text-foreground-primary text-regular mb-6">{text}</div>
      <div className="flex items-center gap-3 mt-auto">
        {/* Profile picture */}
        <div className="w-10 h-10 min-w-10 min-h-10 rounded-full overflow-hidden flex items-center justify-center">
          {profileImage ? (
            <img
              src={profileImage}
              alt={`${name} profile`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className="w-full h-full bg-white/10 flex items-center justify-center"
              style={{ background: profileColor }}
            >
            </div>
          )}
        </div>
        <div className="flex flex-col">
          <span className="text-foreground-secondary text-small">{name}</span>
          <span className="text-muted-foreground/50 text-mini">{label}</span>
        </div>
      </div>
    </div>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className="block">
        {cardContent}
      </a>
    );
  }

  return cardContent;
}

import { AnimatedTestimonials } from "@/components/ui/animated-testimonials";

export function TestimonialsSection() {
  const testimonials = [
    {
      quote: "The attention to detail and innovative features have completely transformed our workflow. This is exactly what we've been looking for.",
      name: "Gaurav Kumar Yadav",
      designation: "Ceo at FlyingDarkDev",
      src: "assets/Testimonials/Ceo.png",
    },
    {
      quote: "Implementation was seamless and the results exceeded our expectations. The platform's flexibility is remarkable.",
      name: "Michael Rodriguez",
      designation: "CTO at InnovateSphere",
      src: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=3540&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      quote: "This solution has significantly improved our team's productivity. The intuitive interface makes complex tasks simple.",
      name: "Emily Watson",
      designation: "Operations Director at CloudScale",
      src: "https://images.unsplash.com/photo-1623582854588-d60de57fa33f?q=80&w=3540&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      quote: "Outstanding support and robust features. It's rare to find a product that delivers on all its promises.",
      name: "James Kim",
      designation: "Engineering Lead at DataPro",
      src: "https://images.unsplash.com/photo-1636041293178-808a6762ab39?q=80&w=3464&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      quote: "The scalability and performance have been game-changing for our organization. Highly recommend to any growing business.",
      name: "Lisa Thompson",
      designation: "VP of Technology at FutureNet",
      src: "https://images.unsplash.com/photo-1624561172888-ac93c696e10c?q=80&w=2592&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
  ];

  return (
    <section className="w-full py-20 bg-gradient-to-b from-white to-gray-50 dark:from-black dark:to-gray-900">
      <div className="container mx-auto">
        <h2 className="text-4xl font-bold text-center mb-12 text-black dark:text-white">
          What Our Users Say
        </h2>
        <AnimatedTestimonials testimonials={testimonials} autoplay={true} />
      </div>
    </section>
  );
}
