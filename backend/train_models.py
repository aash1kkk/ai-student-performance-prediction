"""
EduAI — ML Model Training Script
Trains 3 models: Grade Predictor, Risk Classifier, At-Risk SVM
Run: python train_models.py
"""
import os
import pandas as pd
import numpy as np
import joblib

from sklearn.linear_model    import LinearRegression
from sklearn.ensemble        import RandomForestClassifier, GradientBoostingRegressor
from sklearn.svm             import SVC
from sklearn.pipeline        import Pipeline
from sklearn.preprocessing   import StandardScaler
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics         import (mean_absolute_error, r2_score,
                                     accuracy_score, classification_report)

# ── 1. Load Data ──────────────────────────────────────────────────────────────
DATA_PATH = "data/student_data.csv"
if not os.path.exists(DATA_PATH):
    print("Dataset not found. Generating synthetic data...")
    os.system("python generate_data.py")

df = pd.read_csv(DATA_PATH)
print(f"Loaded {len(df)} records from {DATA_PATH}")
print(df.head(3).to_string())

FEATURES = ["G1", "G2", "absences", "studytime", "failures",
            "schoolsup", "Medu", "Fedu", "attendance"]

X = df[FEATURES].fillna(df[FEATURES].mean())
y_grade  = df["G3"]                                           # Regression target
y_pass   = (df["G3"] >= 10).astype(int)                      # Classification: pass/fail
y_atrisk = ((df["G3"] < 10) | (df["absences"] > 12)).astype(int)  # At-risk label

os.makedirs("ml_models", exist_ok=True)

# ── 2. Train-Test Split ───────────────────────────────────────────────────────
X_tr, X_te, yg_tr, yg_te = train_test_split(X, y_grade,  test_size=0.2, random_state=42)
_,    _,    yp_tr, yp_te = train_test_split(X, y_pass,   test_size=0.2, random_state=42)
_,    _,    ya_tr, ya_te = train_test_split(X, y_atrisk,  test_size=0.2, random_state=42)

# ─────────────────────────────────────────────────────────────────────────────
# MODEL A — Grade Predictor (Gradient Boosting Regressor)
# Better than plain Linear Regression; handles non-linear interactions
# ─────────────────────────────────────────────────────────────────────────────
print("\n" + "="*55)
print("Training Model A: Grade Predictor (GBR)")
grade_model = GradientBoostingRegressor(
    n_estimators=200, learning_rate=0.08, max_depth=4, random_state=42
)
grade_model.fit(X_tr, yg_tr)
preds_g = grade_model.predict(X_te)
mae = mean_absolute_error(yg_te, preds_g)
r2  = r2_score(yg_te, preds_g)
cv  = cross_val_score(grade_model, X, y_grade, cv=5, scoring="r2").mean()
print(f"  MAE : {mae:.3f}  |  R² : {r2:.3f}  |  CV-R² : {cv:.3f}")

# Also store a LinearRegression for subject-level predictions (fast)
lr = LinearRegression().fit(X_tr, yg_tr)
joblib.dump(lr,          "ml_models/linear_regressor.pkl")
joblib.dump(grade_model, "ml_models/grade_predictor.pkl")
print("  ✅ Saved → ml_models/grade_predictor.pkl")

# ─────────────────────────────────────────────────────────────────────────────
# MODEL B — Pass/Fail Classifier (Random Forest)
# Uses feature_importances for explainability shown in the UI
# ─────────────────────────────────────────────────────────────────────────────
print("\nTraining Model B: Pass/Fail Classifier (Random Forest)")
rf = RandomForestClassifier(
    n_estimators=150, max_depth=8, class_weight="balanced", random_state=42
)
rf.fit(X_tr, yp_tr)
preds_p = rf.predict(X_te)
acc = accuracy_score(yp_te, preds_p)
cv  = cross_val_score(rf, X, y_pass, cv=5, scoring="accuracy").mean()
print(f"  Accuracy : {acc:.3f}  |  CV-Acc : {cv:.3f}")
print(classification_report(yp_te, preds_p, target_names=["Fail","Pass"]))

# Feature importances
importances = dict(zip(FEATURES, rf.feature_importances_.round(4)))
print(f"  Feature importances: {importances}")
joblib.dump(rf,          "ml_models/passfail_classifier.pkl")
joblib.dump(importances, "ml_models/feature_importances.pkl")
print("  ✅ Saved → ml_models/passfail_classifier.pkl")

# ─────────────────────────────────────────────────────────────────────────────
# MODEL C — At-Risk SVM (with probability scores)
# Gives a continuous risk probability used by the frontend risk gauge
# ─────────────────────────────────────────────────────────────────────────────
print("\nTraining Model C: At-Risk Detector (SVM RBF)")
svm_pipe = Pipeline([
    ("scaler", StandardScaler()),
    ("svm",    SVC(kernel="rbf", C=2.0, gamma="scale",
                   probability=True, class_weight="balanced", random_state=42))
])
svm_pipe.fit(X_tr, ya_tr)
preds_a = svm_pipe.predict(X_te)
acc_a = accuracy_score(ya_te, preds_a)
cv_a  = cross_val_score(svm_pipe, X, y_atrisk, cv=5, scoring="accuracy").mean()
print(f"  Accuracy : {acc_a:.3f}  |  CV-Acc : {cv_a:.3f}")
print(classification_report(ya_te, preds_a, target_names=["Safe","At-Risk"]))

joblib.dump(svm_pipe, "ml_models/atrisk_svm.pkl")
print("  ✅ Saved → ml_models/atrisk_svm.pkl")

# ─────────────────────────────────────────────────────────────────────────────
# Summary
# ─────────────────────────────────────────────────────────────────────────────
print("\n" + "="*55)
print("✅ All 3 models trained and saved to ml_models/")
print("   Run the server: uvicorn main:app --reload --port 8080")
