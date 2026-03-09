import pandas as pd
import numpy as np

def generate_synthetic_data(n_samples=1000):
    np.random.seed(42)
    
    data = {
        'company_id': range(1, n_samples + 1),
        'revenue': np.random.uniform(100000, 10000000, n_samples),
        'deductions': np.random.uniform(10000, 5000000, n_samples),
        'taxes_paid': np.random.uniform(5000, 2000000, n_samples),
        'cash_transactions_ratio': np.random.uniform(0, 1, n_samples),
        'offshore_accounts_count': np.random.randint(0, 10, n_samples),
        'employee_count_growth': np.random.uniform(-0.2, 0.5, n_samples),
        'reported_profit_margin': np.random.uniform(-0.1, 0.4, n_samples),
    }
    
    df = pd.DataFrame(data)
    
    # Simple logic for ground truth tax evasion risk
    # Risk increases with high cash ratio, high offshore accounts, and mismatched taxes vs revenue
    calculated_risk = (
        (df['cash_transactions_ratio'] * 0.4) +
        (df['offshore_accounts_count'] * 0.05) +
        ((df['revenue'] - df['taxes_paid']) / df['revenue'] * 0.3) -
        (df['reported_profit_margin'] * 0.1)
    )
    
    # Scale to 0-1
    calculated_risk = (calculated_risk - calculated_risk.min()) / (calculated_risk.max() - calculated_risk.min())
    
    df['is_evasion'] = (calculated_risk > 0.7).astype(int)
    df['risk_score'] = calculated_risk * 100
    
    return df

if __name__ == "__main__":
    df = generate_synthetic_data()
    df.to_csv('tax_data.csv', index=False)
    print("Synthetic data generated: tax_data.csv")
