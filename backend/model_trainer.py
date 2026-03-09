import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import AdaBoostClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.preprocessing import StandardScaler
import tensorflow as tf
from tensorflow.keras import layers, models
import pickle
import os

def train_models():
    if not os.path.exists('tax_data.csv'):
        from data_gen import generate_synthetic_data
        df = generate_synthetic_data()
        df.to_csv('tax_data.csv', index=False)
    else:
        df = pd.read_csv('tax_data.csv')

    features = ['revenue', 'deductions', 'taxes_paid', 'cash_transactions_ratio', 
                'offshore_accounts_count', 'employee_count_growth', 'reported_profit_margin']
    X = df[features]
    y = df['is_evasion']

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # 1. AdaBoost
    ada_model = AdaBoostClassifier(n_estimators=100, random_state=42)
    ada_model.fit(X_train, y_train)
    
    # 2. DNN
    dnn_model = models.Sequential([
        layers.Input(shape=(len(features),)),
        layers.Dense(64, activation='relu'),
        layers.Dropout(0.2),
        layers.Dense(32, activation='relu'),
        layers.Dense(1, activation='sigmoid')
    ])
    dnn_model.compile(optimizer='adam', loss='binary_crossentropy', metrics=['accuracy'])
    dnn_model.fit(X_train_scaled, y_train, epochs=20, batch_size=32, verbose=0)

    # Save models and scaler
    with open('ada_model.pkl', 'wb') as f:
        pickle.dump(ada_model, f)
    with open('scaler.pkl', 'wb') as f:
        pickle.dump(scaler, f)
    dnn_model.save('dnn_model.h5')

    print("Models trained and saved.")

if __name__ == "__main__":
    train_models()
