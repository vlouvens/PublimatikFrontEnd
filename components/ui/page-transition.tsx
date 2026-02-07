import { motion, AnimatePresence } from 'framer-motion'
import React from 'react'

interface PageTransitionProps {
  children: React.ReactNode
}

export const PageTransition: React.FC<PageTransitionProps> = ({ children }) => (
  <AnimatePresence mode='wait'>
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.35, ease: 'easeInOut' }}
      className='w-full h-full'
    >
      {children}
    </motion.div>
  </AnimatePresence>
)
