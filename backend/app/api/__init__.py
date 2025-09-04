from flask import Blueprint

bp = Blueprint('api', __name__)

# 导入所有API路由
from app.api import auth, customers, products, orders, inventory, services, finance, analytics, settings