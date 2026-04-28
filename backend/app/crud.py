from datetime import date

from sqlalchemy import func
from sqlalchemy.orm import Session

from . import models, schemas


def create_task(db: Session, payload: schemas.TaskCreate) -> models.Task:
    task = models.Task(**payload.model_dump())
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def list_tasks(
    db: Session,
    status: models.TaskStatus | None = None,
    priority: models.TaskPriority | None = None,
    search: str | None = None,
) -> list[models.Task]:
    query = db.query(models.Task)
    if status:
        query = query.filter(models.Task.status == status)
    if priority:
        query = query.filter(models.Task.priority == priority)
    if search:
        like = f"%{search.strip()}%"
        query = query.filter(
            (models.Task.title.ilike(like)) | (models.Task.description.ilike(like))
        )
    return query.order_by(models.Task.created_at.desc()).all()


def get_task(db: Session, task_id: int) -> models.Task | None:
    return db.query(models.Task).filter(models.Task.id == task_id).first()


def update_task(
    db: Session, task: models.Task, payload: schemas.TaskUpdate
) -> models.Task:
    changes = payload.model_dump(exclude_unset=True)
    for key, value in changes.items():
        setattr(task, key, value)
    db.commit()
    db.refresh(task)
    return task


def delete_task(db: Session, task: models.Task) -> None:
    db.delete(task)
    db.commit()


def get_stats(db: Session) -> schemas.StatsRead:
    today = date.today()
    total = db.query(func.count(models.Task.id)).scalar() or 0
    todo = (
        db.query(func.count(models.Task.id))
        .filter(models.Task.status == models.TaskStatus.TODO)
        .scalar()
        or 0
    )
    doing = (
        db.query(func.count(models.Task.id))
        .filter(models.Task.status == models.TaskStatus.DOING)
        .scalar()
        or 0
    )
    done = (
        db.query(func.count(models.Task.id))
        .filter(models.Task.status == models.TaskStatus.DONE)
        .scalar()
        or 0
    )
    high_priority = (
        db.query(func.count(models.Task.id))
        .filter(models.Task.priority == models.TaskPriority.HIGH)
        .scalar()
        or 0
    )
    overdue = (
        db.query(func.count(models.Task.id))
        .filter(models.Task.due_date.is_not(None))
        .filter(models.Task.due_date < today)
        .filter(models.Task.status != models.TaskStatus.DONE)
        .scalar()
        or 0
    )
    return schemas.StatsRead(
        total=total,
        todo=todo,
        doing=doing,
        done=done,
        high_priority=high_priority,
        overdue=overdue,
    )

