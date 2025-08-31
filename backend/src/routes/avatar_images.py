from flask import Blueprint, request, jsonify, send_file
import os

avatar_images_bp = Blueprint('avatar_images', __name__)

# Mapeo de avatares disponibles
AVATAR_MAPPING = {
    'masculino': {
        'simpática': 'avatar_masculino_simpatico.png',
        'seria': 'avatar_masculino_serio.png',
        'divertida': 'avatar_masculino_divertido.png',
        'cariñosa': 'avatar_masculino_carinoso.png',
        'intelectual': 'avatar_masculino_intelectual.png'
    },
    'femenino': {
        'simpática': 'avatar_femenino_simpatica.png',
        'seria': 'avatar_femenino_seria.png',
        'divertida': 'avatar_femenino_divertida.png',
        'cariñosa': 'avatar_femenino_carinosa.png',
        'intelectual': 'avatar_femenino_intelectual.png'
    }
}

@avatar_images_bp.route('/get-avatar-image', methods=['POST'])
def get_avatar_image():
    """Obtener la imagen del avatar basada en género y personalidad"""
    try:
        data = request.get_json()
        
        if 'gender' not in data or 'personality' not in data:
            return jsonify({'error': 'gender y personality son requeridos'}), 400
        
        gender = data['gender']
        personality = data['personality']
        
        if gender not in AVATAR_MAPPING:
            return jsonify({'error': 'Género no válido'}), 400
        
        if personality not in AVATAR_MAPPING[gender]:
            return jsonify({'error': 'Personalidad no válida'}), 400
        
        avatar_filename = AVATAR_MAPPING[gender][personality]
        
        return jsonify({
            'success': True,
            'avatar_image': f'/api/avatar-image/{avatar_filename}',
            'filename': avatar_filename
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@avatar_images_bp.route('/avatar-image/<filename>', methods=['GET'])
def serve_avatar_image(filename):
    """Servir la imagen del avatar"""
    try:
        # Ruta a las imágenes de avatares en el frontend
        avatar_path = os.path.join(
            os.path.dirname(os.path.dirname(os.path.dirname(__file__))),
            'frontend', 'src', 'assets', 'avatars', filename
        )
        
        if not os.path.exists(avatar_path):
            return jsonify({'error': 'Imagen no encontrada'}), 404
        
        return send_file(avatar_path, mimetype='image/png')
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@avatar_images_bp.route('/available-avatars', methods=['GET'])
def get_available_avatars():
    """Obtener lista de avatares disponibles"""
    try:
        return jsonify({
            'success': True,
            'avatars': AVATAR_MAPPING
        })
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

