# Farm Management Frontend

This application provides a comprehensive farm management system including land management, crop recommendations, and yield predictions using Google's Gemini AI API.

## Setup Instructions

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create a `.env` file in the root of the frontend directory with:
   ```
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

## Environment Variables

The application requires the following environment variables:

- `VITE_GEMINI_API_KEY`: Your Google Gemini AI API key. You can get one from the [Google AI Studio](https://makersuite.google.com/app/apikey).

## Features

- **Land Management**: Add, edit, and manage agricultural and development lands
- **Crop Recommendation**: AI-powered crop suggestions based on soil and location data
- **Yield Prediction**: Estimate crop yields based on various parameters
- **Weather Data**: Real-time weather information for better planning
- **Equipment Management**: Track farm equipment
- **Farmer Dashboard**: Comprehensive overview of farming operations

## AI Integration

The application uses Google's Gemini API for:

1. **Crop Recommendations** based on:
   - Soil data (Nitrogen, Phosphorous, Potassium, pH)
   - Location (District)
   - Weather conditions (optional)

2. **Yield Prediction** based on:
   - Crop type
   - Location (District)
   - Season
   - Area size
   - Year

## Troubleshooting

If you encounter issues with the Gemini API:

1. Make sure your API key is valid and has sufficient quota
2. Check that the `.env` file is correctly set up in the frontend directory
3. Ensure you're using the correct API endpoint for the Gemini model (version 1.0-pro is recommended)
4. Verify that your API requests are properly formatted

## Tech Stack

- React
- Vite
- Tailwind CSS
- Google Gemini AI API
