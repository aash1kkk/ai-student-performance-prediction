"""
EduAI — SQLAlchemy Database Layer
"""
from sqlalchemy import (create_engine, Column, Integer, String,
                        Float, DateTime, Text, Boolean)
from sqlalchemy.orm import declarative_base, sessionmaker
from datetime import datetime

DATABASE_URL = "sqlite:///./eduai.db"
engine  = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
Base    = declarative_base()
Session = sessionmaker(bind=engine, autoflush=False, autocommit=False)

def get_db():
    db = Session()
    try:
        yield db
    finally:
        db.close()

# ── Tables ─────────────────────────────────────────────────────────────────
class StudentRecord(Base):
    __tablename__ = "students"
    id              = Column(Integer, primary_key=True, index=True)
    student_id      = Column(String, unique=True, index=True)   # e.g. "S001"
    name            = Column(String)
    username        = Column(String, unique=True)
    password_hash   = Column(String)
    section         = Column(String)
    year            = Column(Integer)
    # Latest metrics
    attendance      = Column(Float, default=80.0)
    assignment_score = Column(Float, default=75.0)
    avg_grade       = Column(Float, default=70.0)
    risk_label      = Column(String, default="On-Track")
    risk_probability = Column(Float, default=0.0)
    created_at      = Column(DateTime, default=datetime.utcnow)
    updated_at      = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

class GradeRecord(Base):
    __tablename__ = "grades"
    id          = Column(Integer, primary_key=True, index=True)
    student_id  = Column(String, index=True)
    subject     = Column(String)   # Math, Phys, Chem, Eng, CS
    exam_number = Column(Integer)  # 1-5
    score       = Column(Float)
    recorded_at = Column(DateTime, default=datetime.utcnow)

class UserAccount(Base):
    __tablename__ = "users"
    id       = Column(Integer, primary_key=True)
    user_id  = Column(String, unique=True)
    username = Column(String, unique=True)
    password = Column(String)
    role     = Column(String)         # student | teacher | admin
    name     = Column(String)
    department = Column(String, nullable=True)
    is_active  = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class PredictionLog(Base):
    __tablename__ = "prediction_logs"
    id           = Column(Integer, primary_key=True)
    student_id   = Column(String, index=True)
    subject      = Column(String)
    predicted    = Column(Float)
    model_used   = Column(String)
    created_at   = Column(DateTime, default=datetime.utcnow)

class AuditLog(Base):
    __tablename__ = "audit_logs"
    id         = Column(Integer, primary_key=True)
    username   = Column(String)
    action     = Column(Text)
    timestamp  = Column(DateTime, default=datetime.utcnow)

def init_db():
    Base.metadata.create_all(bind=engine)
    print("✅ Database tables created.")
