import { useState, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'

const AvatarAnimation = ({ 
  avatarImage, 
  isSpeaking, 
  emotion = 'neutral',
  className = '' 
}) => {
  const [currentExpression, setCurrentExpression] = useState('neutral')
  const animationRef = useRef(null)

  // Expresiones faciales básicas
  const expressions = {
    neutral: {
      scale: 1,
      rotate: 0,
      filter: 'brightness(1) contrast(1)',
    },
    happy: {
      scale: 1.05,
      rotate: 1,
      filter: 'brightness(1.1) contrast(1.1)',
    },
    thinking: {
      scale: 0.98,
      rotate: -1,
      filter: 'brightness(0.95) contrast(1.05)',
    },
    excited: {
      scale: 1.08,
      rotate: 2,
      filter: 'brightness(1.15) contrast(1.15)',
    },
    sad: {
      scale: 0.95,
      rotate: -2,
      filter: 'brightness(0.9) contrast(0.9)',
    }
  }

  // Animación de habla (movimiento sutil)
  const speakingAnimation = {
    scale: [1, 1.02, 1],
    y: [0, -1, 0],
    transition: {
      duration: 0.5,
      repeat: Infinity,
      ease: "easeInOut"
    }
  }

  // Cambiar expresión basada en la emoción
  useEffect(() => {
    if (emotion && expressions[emotion]) {
      setCurrentExpression(emotion)
    }
  }, [emotion])

  // Animación de parpadeo ocasional
  const blinkAnimation = {
    scaleY: [1, 0.1, 1],
    transition: {
      duration: 0.15,
      repeat: Infinity,
      repeatDelay: Math.random() * 3 + 2, // Parpadeo cada 2-5 segundos
    }
  }

  return (
    <div className={`relative ${className}`}>
      {/* Avatar principal */}
      <motion.div
        ref={animationRef}
        className="relative overflow-hidden rounded-full"
        animate={isSpeaking ? speakingAnimation : expressions[currentExpression]}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      >
        {avatarImage && avatarImage.startsWith('/api/') ? (
          <img 
            src={avatarImage} 
            alt="Avatar"
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-r from-purple-500 to-blue-500 text-white text-4xl">
            {avatarImage || '👤'}
          </div>
        )}
        
        {/* Overlay para efectos de expresión */}
        <motion.div
          className="absolute inset-0 bg-gradient-to-t from-transparent via-transparent to-white/10"
          animate={{
            opacity: isSpeaking ? [0.3, 0.6, 0.3] : 0.3
          }}
          transition={{
            duration: 0.5,
            repeat: isSpeaking ? Infinity : 0,
            ease: "easeInOut"
          }}
        />
      </motion.div>

      {/* Indicador de habla */}
      {isSpeaking && (
        <motion.div
          className="absolute -bottom-2 -right-2 w-6 h-6 bg-green-500 rounded-full flex items-center justify-center"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.7, 1, 0.7]
          }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        >
          <div className="w-2 h-2 bg-white rounded-full" />
        </motion.div>
      )}

      {/* Ondas de sonido cuando habla */}
      {isSpeaking && (
        <div className="absolute -inset-4 pointer-events-none">
          {[...Array(3)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute inset-0 border-2 border-green-400/30 rounded-full"
              animate={{
                scale: [1, 1.5, 2],
                opacity: [0.6, 0.3, 0]
              }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                delay: i * 0.5,
                ease: "easeOut"
              }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

export default AvatarAnimation

