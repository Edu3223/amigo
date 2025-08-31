import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import { Input } from '@/components/ui/input.jsx'
import { Label } from '@/components/ui/label.jsx'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select.jsx'
import { Textarea } from '@/components/ui/textarea.jsx'
import { Badge } from '@/components/ui/badge.jsx'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar.jsx'
import { Mic, MicOff, Send, Volume2, VolumeX, User, Bot, Heart, Sparkles } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import AvatarAnimation from './components/AvatarAnimation.jsx'
import SpeechVisualizer from './components/SpeechVisualizer.jsx'
import './App.css'

function App() {
  const [currentStep, setCurrentStep] = useState('welcome') // welcome, chat
  const [avatarData, setAvatarData] = useState({
    name: '',
    age: '',
    gender: '',
    personality: ''
  })
  const [avatarId, setAvatarId] = useState(null)
  const [messages, setMessages] = useState([])
  const [currentMessage, setCurrentMessage] = useState('')
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [avatarImage, setAvatarImage] = useState(null)

  const personalities = [
    { value: 'simpática', label: 'Simpática', icon: '😊' },
    { value: 'seria', label: 'Seria', icon: '🤔' },
    { value: 'divertida', label: 'Divertida', icon: '😄' },
    { value: 'cariñosa', label: 'Cariñosa', icon: '🥰' },
    { value: 'intelectual', label: 'Intelectual', icon: '🤓' }
  ]

  const handleCreateAvatar = async () => {
    if (!avatarData.name || !avatarData.age || !avatarData.gender || !avatarData.personality) {
      alert('Por favor completa todos los campos')
      return
    }

    setIsLoading(true)
    try {
      // Crear avatar en el backend
      const response = await fetch('/api/create-avatar', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(avatarData),
      })

      const data = await response.json()
      
      if (data.success) {
        setAvatarId(data.avatar_id)
        setCurrentStep('chat')
        
        // Generar imagen del avatar
        generateAvatarImage()
        
        // Iniciar conversación automáticamente
        setTimeout(() => {
          initiateConversation(data.avatar_id)
        }, 1000)
      } else {
        alert('Error al crear el avatar: ' + data.error)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error de conexión')
    } finally {
      setIsLoading(false)
    }
  }

  const generateAvatarImage = async () => {
    try {
      const response = await fetch('/api/get-avatar-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          gender: avatarData.gender,
          personality: avatarData.personality
        }),
      })

      const data = await response.json()
      
      if (data.success) {
        setAvatarImage(data.avatar_image)
      } else {
        // Fallback a emoji si no se encuentra la imagen
        const genderEmoji = avatarData.gender === 'masculino' ? '👨' : '👩'
        const personalityEmoji = personalities.find(p => p.value === avatarData.personality)?.icon || '😊'
        setAvatarImage(`${genderEmoji}${personalityEmoji}`)
      }
    } catch (error) {
      console.error('Error loading avatar image:', error)
      // Fallback a emoji
      const genderEmoji = avatarData.gender === 'masculino' ? '👨' : '👩'
      const personalityEmoji = personalities.find(p => p.value === avatarData.personality)?.icon || '😊'
      setAvatarImage(`${genderEmoji}${personalityEmoji}`)
    }
  }

  const initiateConversation = async (id) => {
    try {
      const response = await fetch('/api/initiate-conversation', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ avatar_id: id }),
      })

      const data = await response.json()
      
      if (data.success) {
        const newMessage = {
          id: Date.now(),
          text: data.message,
          sender: 'avatar',
          timestamp: new Date()
        }
        setMessages([newMessage])
        
        // Generar y reproducir audio
        generateSpeech(data.message)
      }
    } catch (error) {
      console.error('Error:', error)
    }
  }

  const sendMessage = async () => {
    if (!currentMessage.trim() || !avatarId) return

    const userMessage = {
      id: Date.now(),
      text: currentMessage,
      sender: 'user',
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setCurrentMessage('')
    setIsLoading(true)

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          avatar_id: avatarId,
          message: currentMessage
        }),
      })

      const data = await response.json()
      
      if (data.success) {
        const avatarMessage = {
          id: Date.now() + 1,
          text: data.response,
          sender: 'avatar',
          timestamp: new Date()
        }
        setMessages(prev => [...prev, avatarMessage])
        
        // Generar y reproducir audio
        generateSpeech(data.response)
      } else {
        alert('Error en la conversación: ' + data.error)
      }
    } catch (error) {
      console.error('Error:', error)
      alert('Error de conexión')
    } finally {
      setIsLoading(false)
    }
  }

  const generateSpeech = async (text) => {
    try {
      setIsSpeaking(true)
      const response = await fetch('/api/generate-speech', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ text }),
      })

      if (response.ok) {
        const audioBlob = await response.blob()
        const audioUrl = URL.createObjectURL(audioBlob)
        const audio = new Audio(audioUrl)
        
        audio.onended = () => {
          setIsSpeaking(false)
          URL.revokeObjectURL(audioUrl)
        }
        
        audio.play()
      }
    } catch (error) {
      console.error('Error generating speech:', error)
      setIsSpeaking(false)
    }
  }

  const startListening = () => {
    if ('webkitSpeechRecognition' in window) {
      const recognition = new window.webkitSpeechRecognition()
      recognition.lang = 'es-ES'
      recognition.continuous = false
      recognition.interimResults = false

      recognition.onstart = () => {
        setIsListening(true)
      }

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript
        setCurrentMessage(transcript)
        setIsListening(false)
      }

      recognition.onerror = () => {
        setIsListening(false)
      }

      recognition.onend = () => {
        setIsListening(false)
      }

      recognition.start()
    } else {
      alert('Tu navegador no soporta reconocimiento de voz')
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  if (currentStep === 'welcome') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="w-full max-w-md"
        >
          <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center pb-6">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="mx-auto mb-4 w-20 h-20 bg-gradient-to-r from-purple-500 to-blue-500 rounded-full flex items-center justify-center"
              >
                <Sparkles className="w-10 h-10 text-white" />
              </motion.div>
              <CardTitle className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                Amigo Virtual
              </CardTitle>
              <p className="text-gray-600 mt-2">Crea tu compañero de conversación personalizado</p>
            </CardHeader>
            
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name" className="text-sm font-medium">Nombre</Label>
                <Input
                  id="name"
                  placeholder="¿Cómo se llama tu amigo virtual?"
                  value={avatarData.name}
                  onChange={(e) => setAvatarData({...avatarData, name: e.target.value})}
                  className="transition-all duration-200 focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="age" className="text-sm font-medium">Edad</Label>
                <Input
                  id="age"
                  type="number"
                  placeholder="Edad (ej: 25)"
                  value={avatarData.age}
                  onChange={(e) => setAvatarData({...avatarData, age: e.target.value})}
                  className="transition-all duration-200 focus:ring-2 focus:ring-purple-500"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="gender" className="text-sm font-medium">Género</Label>
                <Select onValueChange={(value) => setAvatarData({...avatarData, gender: value})}>
                  <SelectTrigger className="transition-all duration-200 focus:ring-2 focus:ring-purple-500">
                    <SelectValue placeholder="Selecciona el género" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="masculino">Masculino</SelectItem>
                    <SelectItem value="femenino">Femenino</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="personality" className="text-sm font-medium">Personalidad</Label>
                <Select onValueChange={(value) => setAvatarData({...avatarData, personality: value})}>
                  <SelectTrigger className="transition-all duration-200 focus:ring-2 focus:ring-purple-500">
                    <SelectValue placeholder="Elige una personalidad" />
                  </SelectTrigger>
                  <SelectContent>
                    {personalities.map((personality) => (
                      <SelectItem key={personality.value} value={personality.value}>
                        <span className="flex items-center gap-2">
                          <span>{personality.icon}</span>
                          {personality.label}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <Button 
                  onClick={handleCreateAvatar}
                  disabled={isLoading}
                  className="w-full bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white font-medium py-3 rounded-lg transition-all duration-200 shadow-lg hover:shadow-xl"
                >
                  {isLoading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                    />
                  ) : (
                    <>
                      <Heart className="w-5 h-5 mr-2" />
                      Crear Mi Amigo Virtual
                    </>
                  )}
                </Button>
              </motion.div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100">
      <div className="container mx-auto p-4 h-screen flex flex-col">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/80 backdrop-blur-sm rounded-lg shadow-lg p-4 mb-4"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <AvatarAnimation
                avatarImage={avatarImage}
                isSpeaking={isSpeaking}
                emotion={isLoading ? 'thinking' : 'neutral'}
                className="w-12 h-12"
              />
              <div>
                <h1 className="text-xl font-bold text-gray-800">{avatarData.name}</h1>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {avatarData.age} años
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {personalities.find(p => p.value === avatarData.personality)?.label}
                  </Badge>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <SpeechVisualizer isActive={isSpeaking} className="mr-2" />
              {isSpeaking ? (
                <motion.div
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ duration: 0.5, repeat: Infinity }}
                >
                  <Volume2 className="w-6 h-6 text-green-500" />
                </motion.div>
              ) : (
                <VolumeX className="w-6 h-6 text-gray-400" />
              )}
            </div>
          </div>
        </motion.div>

        {/* Chat Area */}
        <div className="flex-1 bg-white/80 backdrop-blur-sm rounded-lg shadow-lg p-4 flex flex-col">
          <div className="flex-1 overflow-y-auto space-y-4 mb-4">
            <AnimatePresence>
              {messages.map((message) => (
                <motion.div
                  key={message.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex items-start gap-3 max-w-[80%] ${message.sender === 'user' ? 'flex-row-reverse' : ''}`}>
                    <Avatar className="w-8 h-8 flex-shrink-0">
                      <AvatarFallback className={message.sender === 'user' ? 'bg-blue-500 text-white' : 'bg-purple-500 text-white'}>
                        {message.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`rounded-lg p-3 ${
                      message.sender === 'user' 
                        ? 'bg-blue-500 text-white' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      <p className="text-sm">{message.text}</p>
                      <p className="text-xs opacity-70 mt-1">
                        {message.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {isLoading && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex justify-start"
              >
                <div className="flex items-center gap-3">
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="bg-purple-500 text-white">
                      <Bot className="w-4 h-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-gray-100 rounded-lg p-3">
                    <div className="flex space-x-1">
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                        className="w-2 h-2 bg-gray-400 rounded-full"
                      />
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                        className="w-2 h-2 bg-gray-400 rounded-full"
                      />
                      <motion.div
                        animate={{ scale: [1, 1.2, 1] }}
                        transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                        className="w-2 h-2 bg-gray-400 rounded-full"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          {/* Input Area */}
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Textarea
                placeholder="Escribe tu mensaje..."
                value={currentMessage}
                onChange={(e) => setCurrentMessage(e.target.value)}
                onKeyPress={handleKeyPress}
                className="resize-none min-h-[50px] max-h-[120px] transition-all duration-200 focus:ring-2 focus:ring-purple-500"
                rows={1}
              />
            </div>
            <div className="flex gap-2">
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  onClick={startListening}
                  disabled={isListening}
                  variant="outline"
                  size="icon"
                  className={`transition-all duration-200 ${isListening ? 'bg-red-500 text-white' : 'hover:bg-purple-50'}`}
                >
                  {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                </Button>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button
                  onClick={sendMessage}
                  disabled={!currentMessage.trim() || isLoading}
                  className="bg-gradient-to-r from-purple-500 to-blue-500 hover:from-purple-600 hover:to-blue-600 text-white transition-all duration-200"
                  size="icon"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App

