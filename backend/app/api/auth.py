from flask import request, jsonify
# from flask_jwt_extended import create_access_token, create_refresh_token, jwt_required, get_jwt_identity
from app.api import bp
# from app.models.user import User
# from app import db

@bp.route('/auth/login', methods=['POST'])
def login():
    """用户登录"""
    data = request.get_json()
    username = data.get('username')
    password = data.get('password')
    
    if not username or not password:
        return jsonify({'message': '用户名和密码不能为空'}), 400
    
    # 简单的用户验证（临时实现）
    if username == 'admin' and password == 'admin123':
        return jsonify({
            'success': True,
            'message': '登录成功',
            'user': {
                'id': 1,
                'username': username,
                'role': 'admin'
            }
        })
    else:
        return jsonify({'success': False, 'message': '用户名或密码错误'}), 401

@bp.route('/auth/refresh', methods=['POST'])
def refresh():
    """刷新访问令牌"""
    return jsonify({'message': '刷新令牌功能暂未实现'})

@bp.route('/auth/logout', methods=['POST'])
def logout():
    """用户登出"""
    return jsonify({'message': '登出成功'})