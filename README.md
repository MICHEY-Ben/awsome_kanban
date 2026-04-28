# OpenKanban

开源、轻量、实用任务看板。  
技术栈：`Python + FastAPI + SQLite + SQLAlchemy + Vanilla JS`。

## 功能

- 任务增删改查
- 状态流转（`todo -> doing -> done`）
- 优先级和截止日期
- 搜索与筛选
- 即时统计（总任务、逾期、高优先级等）
- 单体部署，适合个人项目和小团队内部工具

## 项目结构

```text
.
├─ backend/
│  ├─ app/
│  │  ├─ crud.py
│  │  ├─ database.py
│  │  ├─ main.py
│  │  ├─ models.py
│  │  └─ schemas.py
│  ├─ web/
│  │  ├─ app.js
│  │  ├─ index.html
│  │  └─ styles.css
│  └─ requirements.txt
└─ tests/
   └─ test_api.py
```

## 快速启动

1. 创建环境并安装依赖

```bash
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

pip install -r backend/requirements.txt
```

2. 启动服务

```bash
uvicorn backend.app.main:app --reload
```

3. 访问

- 页面: [http://127.0.0.1:8000](http://127.0.0.1:8000)
- API 文档: [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs)

## 测试

```bash
pytest -q
```

## 开源建议路线图

- 用户登录与团队权限
- WebSocket 实时协作
- 标签、附件、评论
- Docker Compose 一键部署
- GitHub Actions 自动测试与发布

## License

MIT

