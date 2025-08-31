import { motion } from 'framer-motion'

const SpeechVisualizer = ({ isActive, className = '' }) => {
  if (!isActive) return null

  return (
    <div className={`flex items-center justify-center space-x-1 ${className}`}>
      {[...Array(5)].map((_, i) => (
        <motion.div
          key={i}
          className="w-1 bg-green-500 rounded-full"
          animate={{
            height: [4, 20, 4],
            opacity: [0.5, 1, 0.5]
          }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            delay: i * 0.1,
            ease: "easeInOut"
          }}
        />
      ))}
    </div>
  )
}

export default SpeechVisualizer

