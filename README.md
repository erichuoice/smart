# 米家智能化服务综合网站

一个集成米家服务的综合性智能家居服务网站，包含产品销售、安装服务管理、CRM和ERP功能。

## 技术架构

### 前端
- **框架**: Vue 3 + TypeScript
- **UI库**: Element Plus
- **样式**: Tailwind CSS
- **构建工具**: Vite
- **状态管理**: Pinia
- **路由**: Vue Router

### 后端
- **框架**: Flask + Python
- **数据库**: MySQL
- **ORM**: SQLAlchemy
- **认证**: JWT
- **API**: RESTful

## 项目结构

```
smart/
├── frontend/          # Vue 3前端项目
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
├── backend/           # Flask后端项目
│   ├── app/
│   │   ├── api/       # API路由
│   │   ├── models/    # 数据模型
│   │   ├── services/  # 业务逻辑
│   │   └── utils/     # 工具函数
│   ├── config/        # 配置文件
│   ├── migrations/    # 数据库迁移
│   ├── tests/         # 测试文件
│   ├── app.py         # 应用入口
│   └── requirements.txt
└── README.md
```

## 快速开始

### 前端开发

```bash
cd frontend
pnpm install
pnpm run dev
```

### 后端开发

```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# 编辑.env文件配置数据库等信息
flask db init
flask db migrate
flask db upgrade
python app.py
```

## 主要功能模块

1. **客户关系管理 (CRM)**
   - 客户信息管理
   - 销售跟踪
   - 客户服务记录

2. **企业资源规划 (ERP)**
   - 订单管理
   - 库存管理
   - 财务管理

3. **产品与服务**
   - 米家产品展示
   - 安装服务管理
   - 售后服务

4. **智能分析**
   - 数据分析
   - 智能推荐
   - 自动化工作流

## 开发规范

- 前端使用TypeScript进行类型检查
- 后端使用Flask蓝图组织API路由
- 数据库使用SQLAlchemy ORM
- API遵循RESTful设计原则
- 使用JWT进行用户认证

## 部署说明

详细的部署说明请参考项目文档。