from flask import request, jsonify
# from flask_jwt_extended import jwt_required
from app.api import bp

@bp.route('/customers', methods=['GET'])
def get_customers():
    """获取客户列表"""
    return jsonify({
        'customers': [],
        'total': 0,
        'page': 1,
        'per_page': 20
    })

@bp.route('/customers', methods=['POST'])
def create_customer():
    """创建新客户"""
    data = request.get_json()
    return jsonify({'message': '客户创建成功', 'customer': data})

@bp.route('/customers/<int:customer_id>', methods=['GET'])
def get_customer(customer_id):
    """获取客户详情"""
    return jsonify({'customer': {'id': customer_id}})

@bp.route('/customers/<int:customer_id>', methods=['PUT'])
def update_customer(customer_id):
    """更新客户信息"""
    data = request.get_json()
    return jsonify({'message': '客户信息更新成功', 'customer': data})

@bp.route('/customers/<int:customer_id>', methods=['DELETE'])
def delete_customer(customer_id):
    """删除客户"""
    return jsonify({'message': '客户删除成功'})