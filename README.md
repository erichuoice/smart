# 米家智能化服务网站

一个基于 Vue 3 + Flask 的现代化智能家居服务管理平台，采用米家设计风格。

## 🚀 项目特色

- **现代化技术栈**：Vue 3 + TypeScript + Flask + SQLite
- **米家设计风格**：橙色主题UI，简洁现代
- **响应式设计**：完美适配桌面和移动端
- **前后端分离**：RESTful API架构
- **完整功能**：用户认证、产品管理、客户管理、订单管理、数据分析

## 📋 功能模块

### 前端功能
- 🔐 用户登录/登出
- 📊 数据仪表板
- 📦 产品管理（增删改查、分类筛选）
- 👥 客户管理
- 📋 订单管理
- ⚙️ 系统设置

### 后端功能
- 🔑 JWT身份认证
- 📡 RESTful API接口
- 🗄️ SQLite数据库
- 🛡️ 数据验证和安全控制

## 🛠️ 技术栈

### 前端
- **框架**：Vue 3 + TypeScript
- **UI组件**：Element Plus
- **样式**：Tailwind CSS
- **构建工具**：Vite
- **状态管理**：Pinia
- **路由**：Vue Router

### 后端
- **框架**：Flask + Python
- **数据库**：SQLite
- **ORM**：SQLAlchemy
- **认证**：JWT
- **API**：RESTful

## 🚀 快速开始

### 环境要求
- Node.js 18+
- Python 3.8+
- pnpm (推荐) 或 npm

### 安装依赖

```bash
# 安装前端依赖
cd frontend
pnpm install

# 安装后端依赖
cd ../backend
pip install -r requirements.txt
```

### 启动开发服务器

```bash
# 启动前端开发服务器 (端口: 3000)
cd frontend
pnpm dev

# 启动后端服务器 (端口: 5000)
cd backend
python app.py
```

### 访问应用
- 前端地址：http://localhost:3000
- 后端API：http://localhost:5000

## 🔑 测试账号

- **用户名**：admin
- **密码**：admin123

## 📁 项目结构

```
smart/
├── frontend/                 # 前端项目
│   ├── src/
│   │   ├── components/      # 组件
│   │   ├── views/          # 页面
│   │   ├── api/            # API接口
│   │   ├── stores/         # 状态管理
│   │   └── utils/          # 工具函数
│   ├── public/             # 静态资源
│   └── package.json
├── backend/                  # 后端项目
│   ├── app/
│   │   ├── api/            # API路由
│   │   └── models/         # 数据模型
│   ├── config/             # 配置文件
│   ├── app.py              # 应用入口
│   └── requirements.txt
├── docs/                     # 项目文档
└── README.md
```

## 🔧 开发指南

### API接口

#### 认证接口
- `POST /auth/login` - 用户登录
- `POST /auth/logout` - 用户登出
- `POST /auth/refresh` - 刷新令牌

#### 产品接口
- `GET /api/products` - 获取产品列表
- `GET /api/products/categories` - 获取产品分类
- `POST /api/products` - 创建产品
- `PUT /api/products/:id` - 更新产品
- `DELETE /api/products/:id` - 删除产品

#### 客户接口
- `GET /api/customers` - 获取客户列表
- `POST /api/customers` - 创建客户
- `PUT /api/customers/:id` - 更新客户
- `DELETE /api/customers/:id` - 删除客户

#### 订单接口
- `GET /api/orders` - 获取订单列表
- `POST /api/orders` - 创建订单
- `PUT /api/orders/:id` - 更新订单
- `DELETE /api/orders/:id` - 删除订单

### 数据库

项目使用SQLite数据库，数据库文件位于 `backend/instance/database.db`

## 🚀 部署

### 前端部署
```bash
cd frontend
pnpm build
# 将 dist/ 目录部署到静态文件服务器
```

### 后端部署
```bash
cd backend
# 配置生产环境变量
# 使用 gunicorn 或其他 WSGI 服务器部署
gunicorn -w 4 -b 0.0.0.0:5000 app:app
```

## 📝 更新日志

### v1.0.0 (2024-01-XX)
- ✨ 初始版本发布
- 🎨 米家设计风格UI
- 🔐 用户认证系统
- 📦 产品管理功能
- 👥 客户管理功能
- 📋 订单管理功能
- 📊 数据仪表板
- 🗄️ SQLite数据库集成

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

MIT License

## 📞 联系方式

如有问题或建议，请通过以下方式联系：
- 创建 Issue
- 发送邮件

---

**米家智能化服务网站** - 让智能家居管理更简单！ 🏠✨