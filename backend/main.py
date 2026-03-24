"""
EduAI — FastAPI Main Server
Endpoints: Auth, Students (CRUD), ML Predictions, Analytics, Reports
Run: uvicorn main:app --reload --port 8080
"""
import os, joblib
import numpy as np
from datetime import datetime
from typing   import List, Optional

from fastapi             import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses   import JSONResponse
from pydantic            import BaseModel
from sqlalchemy.orm      import Session

from database import (get_db, init_db, StudentRecord, GradeRecord,
                      UserAccount, PredictionLog, AuditLog, engine)
import pandas as pd

# ── App Init ────────────────────────────────────────────────────────────────
app = FastAPI(
    title="EduAI Backend API",
    description="AI-powered student performance analysis backend",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],   # Allow all origins (file://, localhost:*)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Load ML Models ───────────────────────────────────────────────────────────
MODELS = {}
MODELS_DIR = "ml_models"

def load_models():
    global MODELS
    paths = {
        "grade":        os.path.join(MODELS_DIR, "grade_predictor.pkl"),
        "linear":       os.path.join(MODELS_DIR, "linear_regressor.pkl"),
        "passfail":     os.path.join(MODELS_DIR, "passfail_classifier.pkl"),
        "atrisk":       os.path.join(MODELS_DIR, "atrisk_svm.pkl"),
        "importances":  os.path.join(MODELS_DIR, "feature_importances.pkl"),
    }
    for key, path in paths.items():
        if os.path.exists(path):
            MODELS[key] = joblib.load(path)
            print(f"✅ Loaded model: {key} ← {path}")
        else:
            print(f"⚠️  Model not found: {path}  (run train_models.py first)")

@app.on_event("startup")
def startup():
    init_db()
    load_models()
    seed_db_if_empty()

def build_feature_vector(g1, g2, absences, studytime, failures,
                          schoolsup, medu, fedu, attendance):
    return [[float(g1), float(g2), float(absences), float(studytime),
             float(failures), float(schoolsup), float(medu), float(fedu),
             float(attendance)]]


# ═══════════════════════════════════════════════════════════
# Pydantic Schemas
# ═══════════════════════════════════════════════════════════

class LoginRequest(BaseModel):
    username: str
    password: str
    role: str

class PredictRequest(BaseModel):
    student_id: str
    g1: float            # first exam score (0-100 scale → scaled to 0-20 internally)
    g2: float
    absences: int
    studytime: int       # 1-4
    failures: int
    schoolsup: int       # 0 or 1
    medu: int
    fedu: int
    attendance: float    # percentage 0-100

class GradeUpdate(BaseModel):
    student_id: str
    subject: str
    exam_number: int
    score: float

class NewUserRequest(BaseModel):
    name: str
    username: str
    password: str
    role: str
    department: Optional[str] = "General"

class AttendanceUpdate(BaseModel):
    student_id: str
    attendance: float


# ═══════════════════════════════════════════════════════════
# Helpers
# ═══════════════════════════════════════════════════════════

def scale20(val):
    """Convert 0-100 grade to 0-20 for model input."""
    return round((val / 100) * 20, 2)

def unscale20(val):
    """Convert 0-20 model output to 0-100."""
    return round((val / 20) * 100, 1)


# ═══════════════════════════════════════════════════════════
# Health
# ═══════════════════════════════════════════════════════════

@app.get("/favicon.ico", include_in_schema=False)
def favicon():
    from fastapi.responses import Response
    return Response(status_code=204)

@app.get("/")
def root():
    return {"status": "online", "app": "EduAI Backend", "models_loaded": list(MODELS.keys())}

@app.get("/api/health")
def health():
    return {
        "status": "ok",
        "models": {k: "loaded" for k in MODELS},
        "timestamp": datetime.utcnow().isoformat()
    }


# ═══════════════════════════════════════════════════════════
# Auth
# ═══════════════════════════════════════════════════════════

@app.post("/api/auth/login")
def login(req: LoginRequest, db: Session = Depends(get_db)):
    user = db.query(UserAccount).filter(
        UserAccount.username == req.username,
        UserAccount.password == req.password,    # plain text for demo; use bcrypt in prod
        UserAccount.role == req.role,
        UserAccount.is_active == True
    ).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")

    # Audit
    db.add(AuditLog(username=user.username, action=f"Login ({user.role})"))
    db.commit()

    return {
        "success": True,
        "user": {
            "id": user.user_id, "name": user.name,
            "username": user.username, "role": user.role
        }
    }


# ═══════════════════════════════════════════════════════════
# Students — CRUD
# ═══════════════════════════════════════════════════════════

@app.get("/api/students")
def get_students(db: Session = Depends(get_db)):
    students = db.query(StudentRecord).all()
    result = []
    for s in students:
        grades = db.query(GradeRecord).filter(GradeRecord.student_id == s.student_id).all()
        grade_map = {}
        for g in grades:
            grade_map.setdefault(g.subject, {})[g.exam_number] = g.score
        grade_history = {
            sub: [grade_map.get(sub, {}).get(i, 0) for i in range(1, 6)]
            for sub in ["Math", "Phys", "Chem", "Eng", "CS"]
        }
        latest = {sub: hist[-1] for sub, hist in grade_history.items()}
        avg = round(sum(latest.values()) / len(latest), 1)
        result.append({
            "id": s.student_id, "name": s.name, "username": s.username,
            "section": s.section, "year": s.year,
            "attendance": s.attendance, "assignmentScore": s.assignment_score,
            "avgGrade": avg, "riskLabel": s.risk_label,
            "riskProbability": s.risk_probability,
            "gradeHistory": grade_history, "latestGrades": latest,
            "behaviorFlags": []
        })
    return result

@app.get("/api/students/{student_id}")
def get_student(student_id: str, db: Session = Depends(get_db)):
    s = db.query(StudentRecord).filter(StudentRecord.student_id == student_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Student not found")
    grades = db.query(GradeRecord).filter(GradeRecord.student_id == student_id).all()
    grade_map = {}
    for g in grades:
        grade_map.setdefault(g.subject, {})[g.exam_number] = g.score
    grade_history = {
        sub: [grade_map.get(sub, {}).get(i, 0) for i in range(1, 6)]
        for sub in ["Math", "Phys", "Chem", "Eng", "CS"]
    }
    latest = {sub: hist[-1] for sub, hist in grade_history.items()}
    avg    = round(sum(latest.values()) / len(latest), 1)
    return {
        "id": s.student_id, "name": s.name, "section": s.section, "year": s.year,
        "attendance": s.attendance, "assignmentScore": s.assignment_score,
        "avgGrade": avg, "riskLabel": s.risk_label, "riskProbability": s.risk_probability,
        "gradeHistory": grade_history, "latestGrades": latest, "behaviorFlags": []
    }


# ═══════════════════════════════════════════════════════════
# ML Predictions
# ═══════════════════════════════════════════════════════════

@app.post("/api/predict/grade")
def predict_grade(req: PredictRequest, db: Session = Depends(get_db)):
    if "grade" not in MODELS:
        raise HTTPException(status_code=503, detail="Grade model not loaded. Run train_models.py.")

    # Convert 0-100 scale to 0-20 for model
    g1_s  = scale20(req.g1)
    g2_s  = scale20(req.g2)
    X = build_feature_vector(g1_s, g2_s, req.absences, req.studytime,
                             req.failures, req.schoolsup, req.medu, req.fedu, req.attendance)
    raw = float(MODELS["grade"].predict(X)[0])
    predicted_100 = unscale20(raw)

    # Log prediction
    db.add(PredictionLog(student_id=req.student_id, subject="overall",
                         predicted=predicted_100, model_used="GBR"))
    db.commit()
    return {"predicted_grade": predicted_100, "scale": "0-100"}

@app.post("/api/predict/risk")
def predict_risk(req: PredictRequest, db: Session = Depends(get_db)):
    if "atrisk" not in MODELS:
        raise HTTPException(status_code=503, detail="Risk model not loaded.")

    g1_s = scale20(req.g1)
    g2_s = scale20(req.g2)
    X = build_feature_vector(g1_s, g2_s, req.absences, req.studytime,
                             req.failures, req.schoolsup, req.medu, req.fedu, req.attendance)
    prob    = float(MODELS["atrisk"].predict_proba(X)[0][1])
    label   = "At-Risk" if prob > 0.60 else "Needs Attention" if prob > 0.35 else "On-Track"
    is_pass = bool(MODELS["passfail"].predict(X)[0]) if "passfail" in MODELS else None

    # Update student record
    s = db.query(StudentRecord).filter(StudentRecord.student_id == req.student_id).first()
    if s:
        s.risk_label = label
        s.risk_probability = round(prob, 3)
        db.commit()

    return {"risk_label": label, "risk_probability": round(prob, 3), "pass_predicted": is_pass}

@app.post("/api/predict/batch")
def batch_predict(db: Session = Depends(get_db)):
    """Run AI predictions for all students and update the database."""
    if "grade" not in MODELS or "atrisk" not in MODELS:
        raise HTTPException(status_code=503, detail="Models not loaded.")

    students = db.query(StudentRecord).all()
    results  = []
    for s in students:
        grades  = db.query(GradeRecord).filter(GradeRecord.student_id == s.student_id).all()
        gmap    = {}
        for g in grades:
            gmap.setdefault(g.subject, {})[g.exam_number] = g.score

        latest_math = gmap.get("Math", {})
        g1 = scale20(latest_math.get(4, 60))
        g2 = scale20(latest_math.get(5, 60))
        absences = int((1 - s.attendance / 100) * 30)

        X = build_feature_vector(g1, g2, absences, 2, 0, 0, 3, 3, s.attendance)

        raw_pred  = float(MODELS["grade"].predict(X)[0])
        pred_100  = unscale20(raw_pred)
        risk_prob = float(MODELS["atrisk"].predict_proba(X)[0][1])
        risk_lbl  = "At-Risk" if risk_prob > 0.60 else "Needs Attention" if risk_prob > 0.35 else "On-Track"

        s.risk_label       = risk_lbl
        s.risk_probability = round(risk_prob, 3)
        results.append({"student_id": s.student_id, "predicted": pred_100, "risk": risk_lbl})

    db.commit()
    return {"updated": len(results), "results": results}

@app.get("/api/predict/feature-importance")
def feature_importance():
    if "importances" not in MODELS:
        raise HTTPException(status_code=503, detail="Importances not loaded.")
    return MODELS["importances"]


# ═══════════════════════════════════════════════════════════
# Grades — CRUD
# ═══════════════════════════════════════════════════════════

@app.post("/api/grades/update")
def update_grade(req: GradeUpdate, db: Session = Depends(get_db)):
    existing = db.query(GradeRecord).filter(
        GradeRecord.student_id == req.student_id,
        GradeRecord.subject    == req.subject,
        GradeRecord.exam_number == req.exam_number
    ).first()
    if existing:
        existing.score = req.score
        existing.recorded_at = datetime.utcnow()
    else:
        db.add(GradeRecord(student_id=req.student_id, subject=req.subject,
                           exam_number=req.exam_number, score=req.score))
    db.add(AuditLog(username="teacher",
                    action=f"Updated grade: {req.student_id} {req.subject} Exam{req.exam_number} = {req.score}"))
    db.commit()
    return {"success": True, "message": "Grade updated"}

@app.post("/api/attendance/update")
def update_attendance(req: AttendanceUpdate, db: Session = Depends(get_db)):
    s = db.query(StudentRecord).filter(StudentRecord.student_id == req.student_id).first()
    if not s:
        raise HTTPException(status_code=404, detail="Student not found")
    s.attendance = req.attendance
    s.updated_at = datetime.utcnow()
    db.add(AuditLog(username="teacher",
                    action=f"Updated attendance: {req.student_id} → {req.attendance}%"))
    db.commit()
    return {"success": True}


# ═══════════════════════════════════════════════════════════
# Analytics
# ═══════════════════════════════════════════════════════════

@app.get("/api/analytics/class")
def class_analytics(db: Session = Depends(get_db)):
    students = db.query(StudentRecord).all()
    if not students:
        return {"error": "No students found"}
    avg_att   = round(sum(s.attendance for s in students) / len(students), 1)
    risk_dist = {"At-Risk": 0, "Needs Attention": 0, "On-Track": 0}
    for s in students:
        risk_dist[s.risk_label] = risk_dist.get(s.risk_label, 0) + 1
    return {
        "total": len(students),
        "avg_attendance": avg_att,
        "risk_distribution": risk_dist,
    }

@app.get("/api/analytics/subject-averages")
def subject_averages(db: Session = Depends(get_db)):
    grades  = db.query(GradeRecord).all()
    subject_scores = {}
    for g in grades:
        subject_scores.setdefault(g.subject, []).append(g.score)
    return {sub: round(sum(v)/len(v), 1) for sub, v in subject_scores.items()}


# ═══════════════════════════════════════════════════════════
# User Management
# ═══════════════════════════════════════════════════════════

@app.get("/api/users")
def get_users(db: Session = Depends(get_db)):
    users = db.query(UserAccount).all()
    return [{"id":u.user_id,"name":u.name,"username":u.username,"role":u.role,
             "department":u.department,"is_active":u.is_active} for u in users]

@app.post("/api/users/add")
def add_user(req: NewUserRequest, db: Session = Depends(get_db)):
    uid = req.role[0] + str(int(datetime.utcnow().timestamp()))
    db.add(UserAccount(user_id=uid, username=req.username, password=req.password,
                       role=req.role, name=req.name, department=req.department))
    db.add(AuditLog(username="admin", action=f"Created user: {req.username} ({req.role})"))
    db.commit()
    return {"success": True, "user_id": uid}

@app.delete("/api/users/{user_id}")
def delete_user(user_id: str, db: Session = Depends(get_db)):
    u = db.query(UserAccount).filter(UserAccount.user_id == user_id).first()
    if not u:
        raise HTTPException(status_code=404, detail="User not found")
    name = u.name
    db.delete(u)
    db.add(AuditLog(username="admin", action=f"Deleted user: {name}"))
    db.commit()
    return {"success": True}


# ═══════════════════════════════════════════════════════════
# Audit Log
# ═══════════════════════════════════════════════════════════

@app.get("/api/audit")
def get_audit(limit: int = 50, db: Session = Depends(get_db)):
    logs = db.query(AuditLog).order_by(AuditLog.timestamp.desc()).limit(limit).all()
    return [{"time": l.timestamp.strftime("%Y-%m-%d %H:%M"),
             "user": l.username, "action": l.action} for l in logs]


# ═══════════════════════════════════════════════════════════
# Config
# ═══════════════════════════════════════════════════════════

_config = {
    "riskThresholdHigh": 50,
    "riskThresholdMedium": 65,
    "attendanceMinimum": 75,
    "predictionWeight_grades": 0.55,
    "predictionWeight_attendance": 0.25,
    "predictionWeight_assignments": 0.20,
}

@app.get("/api/config")
def get_config():
    return _config

@app.post("/api/config")
def update_config(cfg: dict):
    _config.update(cfg)
    return {"success": True, "config": _config}

@app.post("/api/retrain")
def retrain(db: Session = Depends(get_db)):
    """Trigger model retraining (runs train_models.py in background)."""
    import subprocess, sys
    proc = subprocess.Popen([sys.executable, "train_models.py"],
                            cwd=os.path.dirname(__file__))
    db.add(AuditLog(username="admin", action="Model retraining triggered"))
    db.commit()
    return {"success": True, "message": "Retraining started (PID {})".format(proc.pid)}


# ═══════════════════════════════════════════════════════════
# Seed DB with mock data on first run
# ═══════════════════════════════════════════════════════════

def seed_db_if_empty():
    """Load the 20 mock students from data.js into the real DB on first run."""
    from sqlalchemy.orm import Session as Sess
    db = Sess(bind=engine)

    if db.query(UserAccount).count() > 0:
        db.close()
        return   # already seeded

    print("🌱 Seeding database with initial mock data...")

    # Users
    users_data = [
        # Students
        ("s1","S001","alice","student123","student","Alice Johnson","A",3),
        ("s2","S002","bob","student123","student","Bob Williams","A",3),
        ("s3","S003","carol","student123","student","Carol Martinez","B",2),
        ("s4","S004","david","student123","student","David Lee","B",2),
        ("s5","S005","emma","student123","student","Emma Brown","A",3),
        ("s6","S006","frank","student123","student","Frank Davis","C",1),
        ("s7","S007","grace","student123","student","Grace Wilson","C",1),
        ("s8","S008","henry","student123","student","Henry Anderson","B",2),
        ("s9","S009","irene","student123","student","Irene Thomas","A",3),
        ("s10","S010","jack","student123","student","Jack Garcia","C",1),
        ("s11","S011","kate","student123","student","Kate Robinson","B",2),
        ("s12","S012","liam","student123","student","Liam Walker","A",3),
        ("s13","S013","mia","student123","student","Mia Hall","C",1),
        ("s14","S014","noah","student123","student","Noah Allen","B",2),
        ("s15","S015","olivia","student123","student","Olivia Young","A",3),
        ("s16","S016","peter","student123","student","Peter King","C",1),
        ("s17","S017","quinn","student123","student","Quinn Scott","B",2),
        ("s18","S018","ryan","student123","student","Ryan Green","A",3),
        ("s19","S019","sara","student123","student","Sara Adams","C",1),
        ("s20","S020","tom","student123","student","Tom Baker","B",2),
        # Teachers
        ("t1",None,"mr.smith","teacher123","teacher","Mr. John Smith",None,None),
        ("t2",None,"ms.jones","teacher123","teacher","Ms. Emily Jones",None,None),
        # Admin
        ("a1",None,"admin","admin123","admin","Dr. Admin Kumar",None,None),
    ]

    attendance_map = {
        "s1":94,"s2":62,"s3":97,"s4":55,"s5":88,"s6":82,"s7":91,
        "s8":48,"s9":93,"s10":70,"s11":85,"s12":58,"s13":96,
        "s14":78,"s15":99,"s16":60,"s17":83,"s18":72,"s19":90,"s20":65,
    }
    assignment_map = {
        "s1":88,"s2":60,"s3":95,"s4":42,"s5":82,"s6":75,"s7":90,
        "s8":35,"s9":87,"s10":65,"s11":84,"s12":48,"s13":93,
        "s14":76,"s15":98,"s16":55,"s17":80,"s18":68,"s19":88,"s20":62,
    }

    for row in users_data:
        uid, sid, username, pw, role, name, section, year = row
        db.add(UserAccount(user_id=uid, username=username, password=pw,
                           role=role, name=name, department=None, is_active=True))
        if role == "student":
            att = attendance_map.get(uid, 80)
            asg = assignment_map.get(uid, 75)
            db.add(StudentRecord(
                student_id=sid, name=name, username=username,
                password_hash=pw, section=section, year=year,
                attendance=att, assignment_score=asg,
                avg_grade=75.0, risk_label="On-Track", risk_probability=0.1
            ))

    # Grades
    grade_data = {
        "s1": {"Math":[78,82,85,88,90],"Phys":[70,74,79,76,82],"Chem":[88,85,90,92,94],"Eng":[80,83,86,89,91],"CS":[92,94,96,97,98]},
        "s2": {"Math":[52,55,48,50,58],"Phys":[45,48,44,52,55],"Chem":[60,58,55,62,65],"Eng":[70,72,68,75,78],"CS":[55,58,52,60,63]},
        "s3": {"Math":[90,92,88,95,97],"Phys":[85,88,90,92,94],"Chem":[82,85,88,90,92],"Eng":[91,93,95,96,98],"CS":[88,90,92,94,96]},
        "s4": {"Math":[40,38,42,35,45],"Phys":[38,35,40,32,42],"Chem":[50,48,52,45,55],"Eng":[55,58,52,60,62],"CS":[42,40,45,38,48]},
        "s5": {"Math":[72,75,78,80,82],"Phys":[68,70,73,75,78],"Chem":[75,78,80,82,85],"Eng":[85,87,88,90,92],"CS":[80,82,85,86,88]},
        "s6": {"Math":[58,60,62,65,68],"Phys":[52,55,58,60,63],"Chem":[65,67,70,72,75],"Eng":[72,74,76,78,80],"CS":[68,70,73,75,78]},
        "s7": {"Math":[85,87,89,91,93],"Phys":[80,82,84,86,88],"Chem":[78,80,83,85,87],"Eng":[90,92,94,95,97],"CS":[87,89,91,93,95]},
        "s8": {"Math":[35,38,33,40,42],"Phys":[30,33,28,35,38],"Chem":[42,40,44,38,46],"Eng":[48,50,46,53,55],"CS":[38,36,41,35,43]},
        "s9": {"Math":[80,83,85,87,89],"Phys":[78,80,82,84,86],"Chem":[82,84,86,88,90],"Eng":[88,90,92,94,96],"CS":[90,92,94,95,97]},
        "s10":{"Math":[55,52,58,50,60],"Phys":[48,50,46,54,57],"Chem":[62,60,65,58,68],"Eng":[65,68,62,70,72],"CS":[58,55,62,53,65]},
        "s11":{"Math":[76,79,82,84,86],"Phys":[72,75,78,80,83],"Chem":[80,82,84,86,88],"Eng":[86,88,90,91,93],"CS":[82,84,86,88,90]},
        "s12":{"Math":[43,40,46,38,48],"Phys":[40,38,43,35,45],"Chem":[52,49,55,47,57],"Eng":[58,61,55,64,67],"CS":[46,44,49,42,52]},
        "s13":{"Math":[88,90,92,94,96],"Phys":[86,88,90,92,94],"Chem":[90,92,94,95,97],"Eng":[92,94,96,97,99],"CS":[94,96,97,98,99]},
        "s14":{"Math":[62,65,68,70,73],"Phys":[58,61,64,66,70],"Chem":[68,71,74,76,79],"Eng":[75,77,80,82,84],"CS":[72,75,78,80,83]},
        "s15":{"Math":[95,96,97,98,99],"Phys":[92,94,95,96,97],"Chem":[93,95,96,97,98],"Eng":[96,97,98,99,99],"CS":[97,98,99,99,100]},
        "s16":{"Math":[48,45,50,43,53],"Phys":[44,42,47,40,50],"Chem":[56,53,59,51,62],"Eng":[62,65,59,68,71],"CS":[52,50,55,48,58]},
        "s17":{"Math":[70,73,76,78,80],"Phys":[66,69,72,74,77],"Chem":[74,77,80,82,85],"Eng":[80,82,84,86,88],"CS":[78,80,82,84,86]},
        "s18":{"Math":[60,58,63,55,65],"Phys":[55,52,57,50,60],"Chem":[65,62,68,60,70],"Eng":[70,73,67,76,79],"CS":[62,60,65,58,68]},
        "s19":{"Math":[82,84,86,88,90],"Phys":[80,82,84,86,88],"Chem":[84,86,88,90,92],"Eng":[88,90,92,94,96],"CS":[86,88,90,92,94]},
        "s20":{"Math":[54,56,52,60,63],"Phys":[50,52,48,56,59],"Chem":[62,64,60,68,71],"Eng":[68,70,66,74,77],"CS":[58,60,56,64,67]},
    }
    sid_map = {
        "s1":"S001","s2":"S002","s3":"S003","s4":"S004","s5":"S005",
        "s6":"S006","s7":"S007","s8":"S008","s9":"S009","s10":"S010",
        "s11":"S011","s12":"S012","s13":"S013","s14":"S014","s15":"S015",
        "s16":"S016","s17":"S017","s18":"S018","s19":"S019","s20":"S020",
    }
    for uid, gdata in grade_data.items():
        sid = sid_map[uid]
        for sub, scores in gdata.items():
            for exam_num, score in enumerate(scores, 1):
                db.add(GradeRecord(student_id=sid, subject=sub,
                                   exam_number=exam_num, score=score))
    db.commit()
    db.close()
    print(f"✅ Seeded {len(users_data)} users + grade records.")
