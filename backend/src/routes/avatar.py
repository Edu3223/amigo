from flask import Blueprint, request, jsonify, send_file
import os
import json
import uuid
from datetime import datetime
from gtts import gTTS
import openai
from io import BytesIO
import tempfile

avatar_bp = Blueprint('avatar', __name__)

# Configuración de OpenAI
openai.api_key = os.getenv('OPENAI_API_KEY')

# Almacenamiento en memoria para las conversaciones
conversations = {}

@avatar_bp.route('/create-avatar', methods=['POST'])
def create_avatar():
    """Crear un nuevo avatar con las características especificadas"""
    try:
        data = request.get_json()
        
        # Validar datos requeridos
        required_fields = ['name', 'age', 'gender', 'personality']
        for field in required_fields:
            if field not in data:
                return jsonify({'error': f'Campo requerido: {field}'}), 400
        
        # Generar ID único para el avatar
        avatar_id = str(uuid.uuid4())
        
        # Crear contexto del avatar
        avatar_context = {
            'id': avatar_id,
            'name': data['name'],
            'age': data['age'],
            'gender': data['gender'],
            'personality': data['personality'],
            'created_at': datetime.now().isoformat(),
            'conversation_history': []
        }
        
        # Guardar en memoria
        conversations[avatar_id] = avatar_context
        
        return jsonify({
            'success': True,
            'avatar_id': avatar_id,
            'avatar': avatar_context
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@avatar_bp.route('/chat', methods=['POST'])
def chat():
    """Procesar mensaje del usuario y generar respuesta del avatar"""
    try:
        data = request.get_json()
        
        if 'avatar_id' not in data or 'message' not in data:
            return jsonify({'error': 'avatar_id y message son requeridos'}), 400
        
        avatar_id = data['avatar_id']
        user_message = data['message']
        
        if avatar_id not in conversations:
            return jsonify({'error': 'Avatar no encontrado'}), 404
        
        avatar = conversations[avatar_id]
        
        # Construir el prompt del sistema basado en el avatar
        system_prompt = f"""Eres {avatar['name']}, un amigo virtual de {avatar['age']} años.
Tu personalidad es: {avatar['personality']}.
Tu género es: {avatar['gender']}.

Características de tu personalidad:
- Responde de manera natural y conversacional
- Mantén coherencia con tu edad y personalidad
- Sé empático y amigable
- Usa un lenguaje apropiado para tu edad
- Recuerda las conversaciones anteriores para mantener contexto

Responde de manera breve y natural, como si fueras realmente un amigo."""
        
        # Construir historial de conversación
        messages = [{"role": "system", "content": system_prompt}]
        
        # Agregar historial previo
        for msg in avatar['conversation_history'][-10:]:  # Últimos 10 mensajes
            messages.append({"role": "user", "content": msg['user']})
            messages.append({"role": "assistant", "content": msg['assistant']})
        
        # Agregar mensaje actual
        messages.append({"role": "user", "content": user_message})
        
        # Generar respuesta con OpenAI
        response = openai.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=messages,
            max_tokens=150,
            temperature=0.7
        )
        
        ai_response = response.choices[0].message.content
        
        # Guardar en historial
        conversation_entry = {
            'user': user_message,
            'assistant': ai_response,
            'timestamp': datetime.now().isoformat()
        }
        avatar['conversation_history'].append(conversation_entry)
        
        return jsonify({
            'success': True,
            'response': ai_response,
            'avatar_id': avatar_id
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@avatar_bp.route('/generate-speech', methods=['POST'])
def generate_speech():
    """Generar audio de texto a voz"""
    try:
        data = request.get_json()
        
        if 'text' not in data:
            return jsonify({'error': 'Texto es requerido'}), 400
        
        text = data['text']
        language = data.get('language', 'es')  # Español por defecto
        
        # Generar audio con gTTS
        tts = gTTS(text=text, lang=language, slow=False)
        
        # Crear archivo temporal
        audio_buffer = BytesIO()
        tts.write_to_fp(audio_buffer)
        audio_buffer.seek(0)
        
        return send_file(
            audio_buffer,
            mimetype='audio/mpeg',
            as_attachment=True,
            download_name='speech.mp3'
        )
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@avatar_bp.route('/avatar/<avatar_id>', methods=['GET'])
def get_avatar(avatar_id):
    """Obtener información del avatar"""
    try:
        if avatar_id not in conversations:
            return jsonify({'error': 'Avatar no encontrado'}), 404
        
        avatar = conversations[avatar_id]
        return jsonify({
            'success': True,
            'avatar': avatar
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@avatar_bp.route('/avatar/<avatar_id>/history', methods=['GET'])
def get_conversation_history(avatar_id):
    """Obtener historial de conversación"""
    try:
        if avatar_id not in conversations:
            return jsonify({'error': 'Avatar no encontrado'}), 404
        
        avatar = conversations[avatar_id]
        return jsonify({
            'success': True,
            'history': avatar['conversation_history']
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@avatar_bp.route('/initiate-conversation', methods=['POST'])
def initiate_conversation():
    """El avatar inicia una conversación"""
    try:
        data = request.get_json()
        
        if 'avatar_id' not in data:
            return jsonify({'error': 'avatar_id es requerido'}), 400
        
        avatar_id = data['avatar_id']
        
        if avatar_id not in conversations:
            return jsonify({'error': 'Avatar no encontrado'}), 404
        
        avatar = conversations[avatar_id]
        
        # Prompt para que el avatar inicie conversación
        system_prompt = f"""Eres {avatar['name']}, un amigo virtual de {avatar['age']} años.
Tu personalidad es: {avatar['personality']}.
Tu género es: {avatar['gender']}.

Inicia una conversación amigable y natural. Puedes:
- Saludar y preguntar cómo está el usuario
- Comentar algo interesante
- Hacer una pregunta para conocer mejor al usuario
- Compartir algo sobre ti

Mantén el mensaje breve y natural."""
        
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": "Inicia una conversación conmigo"}
        ]
        
        # Generar respuesta con OpenAI
        response = openai.chat.completions.create(
            model="gpt-3.5-turbo",
            messages=messages,
            max_tokens=100,
            temperature=0.8
        )
        
        ai_response = response.choices[0].message.content
        
        return jsonify({
            'success': True,
            'message': ai_response,
            'avatar_id': avatar_id
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

