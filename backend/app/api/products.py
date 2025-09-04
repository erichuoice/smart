from flask import request, jsonify
from app.api import bp

@bp.route('/products', methods=['GET'])
def get_products():
    """获取产品列表"""
    # 获取查询参数
    search = request.args.get('search', '')
    category = request.args.get('category', '')
    status = request.args.get('status', '')
    page = int(request.args.get('page', 1))
    per_page = int(request.args.get('per_page', 20))
    
    # 模拟产品数据
    mock_products = [
        {
            'id': 1,
            'name': '小米智能门锁',
            'category': '智能安防',
            'price': 1299.00,
            'stock': 50,
            'status': 'active',
            'image': '/images/smart-lock.jpg',
            'description': '指纹识别，密码开锁，远程控制'
        },
        {
            'id': 2,
            'name': '米家扫地机器人',
            'category': '智能清洁',
            'price': 1699.00,
            'stock': 30,
            'status': 'active',
            'image': '/images/robot-vacuum.jpg',
            'description': '激光导航，智能规划清扫路径'
        },
        {
            'id': 3,
            'name': '小米空气净化器',
            'category': '智能家电',
            'price': 899.00,
            'stock': 80,
            'status': 'active',
            'image': '/images/air-purifier.jpg',
            'description': 'HEPA滤网，实时空气质量监测'
        }
    ]
    
    # 简单的搜索和过滤逻辑
    filtered_products = mock_products
    if search:
        filtered_products = [p for p in filtered_products if search.lower() in p['name'].lower()]
    if category:
        filtered_products = [p for p in filtered_products if p['category'] == category]
    if status:
        filtered_products = [p for p in filtered_products if p['status'] == status]
    
    return jsonify({
        'products': filtered_products,
        'total': len(filtered_products),
        'page': page,
        'per_page': per_page
    })

@bp.route('/products/categories', methods=['GET'])
def get_product_categories():
    """获取产品分类列表"""
    categories = [
        {'id': 1, 'name': '智能安防', 'count': 15},
        {'id': 2, 'name': '智能清洁', 'count': 8},
        {'id': 3, 'name': '智能家电', 'count': 25},
        {'id': 4, 'name': '智能照明', 'count': 12},
        {'id': 5, 'name': '智能音响', 'count': 6}
    ]
    
    return jsonify({
        'categories': categories,
        'total': len(categories)
    })

@bp.route('/products', methods=['POST'])
def create_product():
    """创建新产品"""
    data = request.get_json()
    return jsonify({'message': '产品创建成功', 'product': data})

@bp.route('/products/<int:product_id>', methods=['GET'])
def get_product(product_id):
    """获取产品详情"""
    return jsonify({'product': {'id': product_id}})

@bp.route('/products/<int:product_id>', methods=['PUT'])
def update_product(product_id):
    """更新产品信息"""
    data = request.get_json()
    return jsonify({'message': '产品信息更新成功', 'product': data})

@bp.route('/products/<int:product_id>', methods=['DELETE'])
def delete_product(product_id):
    """删除产品"""
    return jsonify({'message': '产品删除成功'})