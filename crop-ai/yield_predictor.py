import pandas as pd
import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import LabelEncoder
from sklearn.metrics import mean_squared_error, r2_score
import joblib
import matplotlib.pyplot as plt
import seaborn as sns

class YieldPredictor:
    def __init__(self):
        self.model = None
        self.label_encoders = {}
        self.model_performance = {}
        self.load_and_train_model()
    
    def load_and_train_model(self):
        """Load crop yield data and train the prediction model"""
        try:
            # Load the dataset
            df = pd.read_csv('crop_yield.csv')
            print(f"Dataset loaded with {len(df)} samples")
            
            # Clean the data
            df_clean = self.clean_data(df)
            print(f"After cleaning: {len(df_clean)} samples")
            
            # Prepare features and target
            X, y = self.prepare_features(df_clean)
            
            # Split the data
            X_train, X_test, y_train, y_test = train_test_split(
                X, y, test_size=0.2, random_state=42
            )
            
            # Train Random Forest model
            self.model = RandomForestRegressor(
                n_estimators=100,
                random_state=42,
                max_depth=15,
                min_samples_split=5
            )
            self.model.fit(X_train, y_train)
            
            # Evaluate the model
            y_pred = self.model.predict(X_test)
            mse = mean_squared_error(y_test, y_pred)
            r2 = r2_score(y_test, y_pred)
            
            self.model_performance = {
                'mse': mse,
                'rmse': np.sqrt(mse),
                'r2_score': r2
            }
            
            print(f"Model Performance:")
            print(f"  R² Score: {r2:.4f}")
            print(f"  RMSE: {np.sqrt(mse):.2f}")
            
            # Save the model and encoders
            joblib.dump(self.model, 'yield_predictor.pkl')
            joblib.dump(self.label_encoders, 'label_encoders.pkl')
            print("Yield prediction model saved successfully")
            
        except Exception as e:
            print(f"Error training yield prediction model: {e}")
    
    def clean_data(self, df):
        """Clean the dataset"""
        # Remove rows with missing production values
        df_clean = df.dropna(subset=['Production'])
        
        # Remove rows where production is 0 or negative
        df_clean = df_clean[df_clean['Production'] > 0]
        
        # Remove rows where area is 0 or negative
        df_clean = df_clean[df_clean['Area'] > 0]
        
        # Calculate yield per hectare
        df_clean['Yield_Per_Hectare'] = df_clean['Production'] / df_clean['Area']
        
        # Remove extreme outliers (beyond 3 standard deviations)
        mean_yield = df_clean['Yield_Per_Hectare'].mean()
        std_yield = df_clean['Yield_Per_Hectare'].std()
        df_clean = df_clean[
            (df_clean['Yield_Per_Hectare'] >= mean_yield - 3*std_yield) &
            (df_clean['Yield_Per_Hectare'] <= mean_yield + 3*std_yield)
        ]
        
        return df_clean
    
    def prepare_features(self, df):
        """Prepare features for the model"""
        # Select relevant columns
        feature_columns = ['District_Name', 'Crop_Year', 'Season', 'Crop', 'Area']
        X = df[feature_columns].copy()
        
        # Encode categorical variables
        categorical_cols = ['District_Name', 'Season', 'Crop']
        for col in categorical_cols:
            le = LabelEncoder()
            X[col] = le.fit_transform(X[col])
            self.label_encoders[col] = le
        
        # Target variable (yield per hectare)
        y = df['Yield_Per_Hectare'].values
        
        print(f"Features: {list(X.columns)}")
        print(f"Unique crops: {len(self.label_encoders['Crop'].classes_)}")
        print(f"Unique districts: {len(self.label_encoders['District_Name'].classes_)}")
        
        return X, y
    
    def predict_yield(self, district, crop_year, season, crop, area):
        """Predict yield for given parameters"""
        if self.model is None:
            return {"error": "Model not loaded"}
        
        try:
            # Prepare input data
            input_data = pd.DataFrame({
                'District_Name': [district],
                'Crop_Year': [crop_year],
                'Season': [season],
                'Crop': [crop],
                'Area': [area]
            })
            
            # Encode categorical variables
            for col in ['District_Name', 'Season', 'Crop']:
                if col in self.label_encoders:
                    try:
                        input_data[col] = self.label_encoders[col].transform(input_data[col])
                    except ValueError:
                        return {
                            "error": f"Unknown {col}: {input_data[col].iloc[0]}",
                            "available_options": list(self.label_encoders[col].classes_)
                        }
            
            # Make prediction
            yield_per_hectare = self.model.predict(input_data)[0]
            total_production = yield_per_hectare * area
            
            return {
                'district': district,
                'crop': crop,
                'season': season,
                'year': crop_year,
                'area_hectares': area,
                'predicted_yield_per_hectare': round(yield_per_hectare, 2),
                'predicted_total_production': round(total_production, 2),
                'model_performance': self.model_performance
            }
            
        except Exception as e:
            return {"error": f"Prediction error: {e}"}
    
    def get_available_options(self):
        """Get available districts, crops, and seasons"""
        return {
            'districts': list(self.label_encoders.get('District_Name', {}).classes_ if 'District_Name' in self.label_encoders else []),
            'crops': list(self.label_encoders.get('Crop', {}).classes_ if 'Crop' in self.label_encoders else []),
            'seasons': list(self.label_encoders.get('Season', {}).classes_ if 'Season' in self.label_encoders else [])
        }
    
    def get_crop_statistics(self, crop=None):
        """Get statistics for a specific crop or all crops"""
        try:
            df = pd.read_csv('crop_yield.csv')
            df_clean = self.clean_data(df)
            
            if crop:
                df_crop = df_clean[df_clean['Crop'] == crop]
                if len(df_crop) == 0:
                    return {"error": f"No data found for crop: {crop}"}
                
                stats = {
                    'crop': crop,
                    'total_records': len(df_crop),
                    'avg_yield_per_hectare': df_crop['Yield_Per_Hectare'].mean(),
                    'max_yield_per_hectare': df_crop['Yield_Per_Hectare'].max(),
                    'min_yield_per_hectare': df_crop['Yield_Per_Hectare'].min(),
                    'std_yield_per_hectare': df_crop['Yield_Per_Hectare'].std(),
                    'districts': df_crop['District_Name'].unique().tolist()
                }
            else:
                # Overall statistics
                stats = {
                    'total_records': len(df_clean),
                    'unique_crops': df_clean['Crop'].nunique(),
                    'unique_districts': df_clean['District_Name'].nunique(),
                    'year_range': f"{df_clean['Crop_Year'].min()}-{df_clean['Crop_Year'].max()}",
                    'avg_yield_per_hectare': df_clean['Yield_Per_Hectare'].mean(),
                    'top_crops_by_avg_yield': df_clean.groupby('Crop')['Yield_Per_Hectare'].mean().sort_values(ascending=False).head(10).to_dict()
                }
            
            return stats
            
        except Exception as e:
            return {"error": f"Error getting statistics: {e}"}


def test_yield_predictor():
    """Test the yield prediction system"""
    print("Testing Yield Prediction System...")
    predictor = YieldPredictor()
    
    # Get available options
    options = predictor.get_available_options()
    print(f"\nAvailable Districts (first 10): {options['districts'][:10]}")
    print(f"Available Crops (first 10): {options['crops'][:10]}")
    print(f"Available Seasons: {options['seasons']}")
    
    # Test prediction
    if options['districts'] and options['crops']:
        print("\n--- Test Prediction ---")
        result = predictor.predict_yield(
            district=options['districts'][0],
            crop_year=2020,
            season=options['seasons'][0] if options['seasons'] else 'Kharif',
            crop=options['crops'][0],
            area=100
        )
        print(f"Prediction Result: {result}")
    
    # Get crop statistics
    print("\n--- Overall Statistics ---")
    stats = predictor.get_crop_statistics()
    print(f"Statistics: {stats}")
    
    # Test specific crop statistics
    if options['crops']:
        print(f"\n--- Statistics for {options['crops'][0]} ---")
        crop_stats = predictor.get_crop_statistics(options['crops'][0])
        print(f"Crop Statistics: {crop_stats}")

if __name__ == "__main__":
    test_yield_predictor()
