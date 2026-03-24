"""
EduAI — Synthetic Dataset Generator
Generates a student_data.csv that mirrors the UCI Student Performance dataset
Run once before training: python generate_data.py
"""
import pandas as pd
import numpy as np

np.random.seed(42)
N = 800  # number of students

# Base features
studytime  = np.random.randint(1, 5, N)
failures   = np.random.choice([0, 1, 2, 3], N, p=[0.65, 0.20, 0.10, 0.05])
schoolsup  = np.random.choice([0, 1], N, p=[0.7, 0.3])
medu       = np.random.randint(0, 5, N)
fedu       = np.random.randint(0, 5, N)
absences   = np.random.negative_binomial(3, 0.5, N).clip(0, 30)
attendance = ((30 - absences) / 30 * 100).round(1)

# Grades — positively correlated with studytime, education, inversely with failures/absences
base = (
    15
    + studytime * 1.5
    - failures * 3.0
    + (medu + fedu) * 0.4
    - absences * 0.3
    + np.random.normal(0, 2.5, N)
)
G1 = base.clip(0, 20).round(1)
G2 = (G1 + np.random.normal(0.5, 1.5, N)).clip(0, 20).round(1)
G3 = (G2 + np.random.normal(0.5, 1.2, N)).clip(0, 20).round(1)

df = pd.DataFrame({
    "studytime": studytime,
    "failures": failures,
    "schoolsup": schoolsup,
    "Medu": medu,
    "Fedu": fedu,
    "absences": absences,
    "attendance": attendance,
    "G1": G1,
    "G2": G2,
    "G3": G3,
})

df.to_csv("data/student_data.csv", index=False)
print(f"✅ Generated {N} student records → data/student_data.csv")
print(df.describe().round(2).to_string())
