'use client';

import { motion } from 'framer-motion';

export function MountainBackground() {
    return (
        <motion.div
            className="absolute inset-0 z-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
        >
            <div 
                className="w-full h-full bg-cover bg-center bg-no-repeat"
                style={{
                    backgroundImage: 'url(/assets/dunes-login-dark.png)',
                    filter: 'brightness(1.0) contrast(1.2)',
                }}
            />
            <div 
                className="absolute inset-0"
                style={{
                    background: 'linear-gradient(to bottom, rgba(0,0,0,0.4) 0%, rgba(0,0,0,0.6) 100%)',
                }}
            />
        </motion.div>
    );
}
