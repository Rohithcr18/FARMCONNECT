import React, { useState, useEffect } from 'react';
import Weather from './Weather';
const GEMINI_API_KEY = 'AIzaSyCg2ykGwCVAmfeEQH5w8V1TMtAgUXEZSIA';
const CropRecommendation = () => {
    // State for crop recommendation
    const [recommendationData, setRecommendationData] = useState({
        nitrogen: 50,
        phosphorous: 40,
        potassium: 35,
        ph: 6.5,
        district: 'Chennai',
        temperature: '',
        humidity: '',
        rainfall: ''
    });

    // State for yield prediction
    const [yieldData, setYieldData] = useState({
        district: '',
        crop: '',
        season: '',
        area: 100,
        year: new Date().getFullYear()
    });

    // State for results and UI
    const [recommendation, setRecommendation] = useState(null);
    const [yieldPrediction, setYieldPrediction] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [activeTab, setActiveTab] = useState('recommendation');
    const [options, setOptions] = useState({
        districts: ["Karur", "Chennai", "Coimbatore", "Salem", "Madurai", "Tirunelveli", "Trichy", "Thanjavur"],
        crops: ["Rice", "Wheat", "Maize", "Cotton", "Sugarcane", "Pulses", "Millets", "Vegetables", "Fruits"],
        seasons: ["Kharif", "Rabi", "Summer", "Winter", "Whole Year"]
    });

    // Set default values
    useEffect(() => {
        if (options.districts.length > 0) {
            setRecommendationData(prev => ({
                ...prev,
                district: options.districts[0]
            }));
            setYieldData(prev => ({
                ...prev,
                district: options.districts[0],
                crop: options.crops[0],
                season: options.seasons[0]
            }));
        }
    }, []);

    const handleRecommendationSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        
        try {
            // Call Gemini API directly from frontend with simplified approach
            const prompt = `Given the following soil and climate data, recommend the top 3 most suitable crops.

IMPORTANT: Your response MUST be ONLY a valid JSON object with NO markdown formatting, NO code blocks, and NO additional text.
Return a JSON object with a "recommendations" array of objects, each with "crop", "suitability", "explanation", and "careInstructions" fields.

Example of the expected response format:
{
  "recommendations": [
    {
      "crop": "Rice",
      "suitability": 95,
      "explanation": "Rice grows well in these nitrogen levels and climate conditions",
      "careInstructions": "Keep field flooded during growth stages"
    }
  ]
}

Soil Data:
- Nitrogen: ${recommendationData.nitrogen} mg/kg
- Phosphorous: ${recommendationData.phosphorous} mg/kg
- Potassium: ${recommendationData.potassium} mg/kg
- pH: ${recommendationData.ph}

Location: ${recommendationData.district}, Tamil Nadu, India
${recommendationData.temperature ? `Temperature: ${recommendationData.temperature}°C` : ''}
${recommendationData.humidity ? `Humidity: ${recommendationData.humidity}%` : ''}
${recommendationData.rainfall ? `Rainfall: ${recommendationData.rainfall} mm` : ''}`;

            const apiKey = import.meta.env.VITE_GEMINI_API_KEY || 'AIzaSyCg2ykGwCVAmfeEQH5w8V1TMtAgUXEZSIA';
            if (!apiKey) {
                throw new Error("Gemini API key is missing. Please check your environment variables.");
            }

            const apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";
            const res = await fetch(`${apiUrl}?key=${apiKey}`, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        temperature: 0.7,
                        maxOutputTokens: 1024,
                    }
                })
            });
            
            const data = await res.json();
            console.log("Gemini API response:", data);
            const geminiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
            let jsonResponse = { recommendations: [] };
            
            try {
                // First, check if the response contains a markdown code block and extract it
                const codeBlockMatch = geminiText.match(/```(?:json)?\n([\s\S]*?)\n```/);
                if (codeBlockMatch && codeBlockMatch[1]) {
                    // Found a code block, try to parse its contents
                    jsonResponse = JSON.parse(codeBlockMatch[1]);
                } else {
                    // No code block found, try to parse the entire response
                    jsonResponse = JSON.parse(geminiText);
                }
            } catch (parseError) {
                // Fallback: try to extract JSON from the response using a more forgiving regex
                console.error('Error parsing JSON response:', parseError);
                const match = geminiText.match(/\{[\s\S]*\}/);
                if (match) {
                    try { 
                        jsonResponse = JSON.parse(match[0]); 
                    } catch (matchError) {
                        console.error('Error parsing extracted JSON:', matchError);
                        // If all parsing fails, create a default response
                        jsonResponse = {
                            recommendations: [
                                {
                                    crop: "Processing Error",
                                    suitability: 0,
                                    explanation: "Failed to process AI response",
                                    careInstructions: "Please try again"
                                }
                            ]
                        };
                    }
                }
            }

            // Create a response format compatible with the existing UI
            setRecommendation({
                recommendedCrop: jsonResponse.recommendations[0]?.crop || "Unknown",
                confidence: jsonResponse.recommendations[0]?.suitability || 0,
                location: recommendationData.district,
                weatherData: {
                    temperature: recommendationData.temperature || "N/A",
                    humidity: recommendationData.humidity || "N/A",
                    rainfall: recommendationData.rainfall || "N/A"
                },
                // Add the full recommendations array for enhanced display
                recommendations: jsonResponse.recommendations || []
            });
        } catch (err) {
            console.error("Gemini API Error:", err);
            setError("Failed to get recommendation from Gemini. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    const handleYieldSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            // Use the same Gemini model and parsing as crop recommendation
            const prompt = `As an agricultural yield prediction expert, I need to predict the yield for the following conditions:

Crop: ${yieldData.crop}
Location: ${yieldData.district}, Tamil Nadu, India
Growing Season: ${yieldData.season}
Cultivation Area: ${yieldData.area} hectares
Year: ${yieldData.year}

IMPORTANT: Your response MUST be ONLY a valid JSON object with NO markdown formatting, NO code blocks, and NO additional text.

Please provide:
1. Predicted yield (in quintals per hectare)
2. Total expected production (in quintals) for the given area
3. Expected market value (range in INR)
4. Key factors that might affect this prediction
5. Tips to maximize yield

Format the response as a JSON object with this structure:
{
  "yieldPrediction": {
    "quintalsPerHectare": 25.5,
    "totalProduction": 2550,
    "marketValue": "₹76,500 - ₹102,000",
    "factors": ["Rainfall patterns", "Soil health", "Pest management"],
    "tips": ["Optimize irrigation", "Use appropriate fertilizers", "Monitor for pests regularly"]
  }
}`;

            const apiKey = import.meta.env.VITE_GEMINI_API_KEY || 'AIzaSyCg2ykGwCVAmfeEQH5w8V1TMtAgUXEZSIA';
            if (!apiKey) {
                throw new Error("Gemini API key is missing. Please check your environment variables.");
            }

            const apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";
            const res = await fetch(`${apiUrl}?key=${apiKey}`, {
                method: "POST",
                headers: { 
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    contents: [{ parts: [{ text: prompt }] }],
                    generationConfig: {
                        temperature: 0.4,
                        maxOutputTokens: 1024,
                    }
                })
            });
            if (!res.ok) {
                throw new Error(`API Error: ${res.status} ${res.statusText}`);
            }
            const data = await res.json();
            console.log("Yield prediction response:", data);
            const geminiText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
            let jsonResponse = { yieldPrediction: {} };
            try {
                // First, check if the response contains a markdown code block and extract it
                const codeBlockMatch = geminiText.match(/```(?:json)?\n([\s\S]*?)\n```/);
                if (codeBlockMatch && codeBlockMatch[1]) {
                    // Found a code block, try to parse its contents
                    jsonResponse = JSON.parse(codeBlockMatch[1]);
                } else {
                    // No code block found, try to parse the entire response
                    jsonResponse = JSON.parse(geminiText);
                }
            } catch (parseError) {
                // Fallback: try to extract JSON from the response using a more forgiving regex
                console.error('Error parsing JSON response:', parseError);
                const match = geminiText.match(/\{[\s\S]*\}/);
                if (match) {
                    try { 
                        jsonResponse = JSON.parse(match[0]); 
                    } catch (matchError) {
                        console.error('Error parsing extracted JSON:', matchError);
                        // If all parsing fails, create a default response
                        jsonResponse = {
                            yieldPrediction: {
                                quintalsPerHectare: 0,
                                totalProduction: 0,
                                marketValue: "Unavailable",
                                factors: ["Error processing the response"],
                                tips: ["Please try again"]
                            }
                        };
                    }
                }
            }
            setYieldPrediction({
                predicted_yield_per_hectare: jsonResponse.yieldPrediction?.quintalsPerHectare || 0,
                predicted_total_production: jsonResponse.yieldPrediction?.totalProduction || 0,
                district: yieldData.district,
                crop: yieldData.crop,
                season: yieldData.season,
                area_hectares: yieldData.area,
                year: yieldData.year,
                market_value: jsonResponse.yieldPrediction?.marketValue || "N/A",
                factors: jsonResponse.yieldPrediction?.factors || [],
                tips: jsonResponse.yieldPrediction?.tips || []
            });
        } catch (err) {
            console.error("Gemini API Error:", err);
            setError("Failed to get yield prediction from Gemini. Please try again later.");
        } finally {
            setLoading(false);
        }
    };

    const handleRecommendationInputChange = (e) => {
        const { name, value } = e.target;
        setRecommendationData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleYieldInputChange = (e) => {
        const { name, value } = e.target;
        setYieldData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    return (
        <div className="max-w-6xl mx-auto p-6">
            <div className="bg-white rounded-lg shadow-lg">
                {/* Header */}
                <div className="border-b border-gray-200">
                    <div className="px-6 py-4">
                        <h1 className="text-3xl font-bold text-gray-900">Crop Intelligence System</h1>
                        <p className="text-gray-600 mt-2">Get AI-powered crop recommendations and yield predictions</p>
                    </div>
                    
                    {/* Tab Navigation */}
                    <div className="flex">
                        <button
                            onClick={() => setActiveTab('recommendation')}
                            className={`px-6 py-3 font-medium text-sm ${
                                activeTab === 'recommendation'
                                    ? 'border-b-2 border-blue-500 text-blue-600'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            Crop Recommendation
                        </button>
                        <button
                            onClick={() => setActiveTab('yield')}
                            className={`px-6 py-3 font-medium text-sm ${
                                activeTab === 'yield'
                                    ? 'border-b-2 border-blue-500 text-blue-600'
                                    : 'text-gray-500 hover:text-gray-700'
                            }`}
                        >
                            Yield Prediction
                        </button>
                    </div>
                </div>

                <div className="p-6">
                    {error && (
                        <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
                            {error}
                        </div>
                    )}

                    {/* Crop Recommendation Tab */}
                    {activeTab === 'recommendation' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Input Form */}
                            <div>
                                <h2 className="text-xl font-semibold mb-4">Soil & Location Parameters</h2>
                                <form onSubmit={handleRecommendationSubmit} className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Nitrogen (N)
                                            </label>
                                            <input
                                                type="number"
                                                name="nitrogen"
                                                value={recommendationData.nitrogen}
                                                onChange={handleRecommendationInputChange}
                                                min="0"
                                                max="100"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Phosphorous (P)
                                            </label>
                                            <input
                                                type="number"
                                                name="phosphorous"
                                                value={recommendationData.phosphorous}
                                                onChange={handleRecommendationInputChange}
                                                min="0"
                                                max="100"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Potassium (K)
                                            </label>
                                            <input
                                                type="number"
                                                name="potassium"
                                                value={recommendationData.potassium}
                                                onChange={handleRecommendationInputChange}
                                                min="0"
                                                max="100"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                pH Level
                                            </label>
                                            <input
                                                type="number"
                                                name="ph"
                                                value={recommendationData.ph}
                                                onChange={handleRecommendationInputChange}
                                                min="3"
                                                max="10"
                                                step="0.1"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            District
                                        </label>
                                        <select
                                            name="district"
                                            value={recommendationData.district}
                                            onChange={handleRecommendationInputChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        >
                                            {options.districts.map((district, index) => (
                                                <option key={index} value={district}>{district}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="bg-gray-50 p-4 rounded-md">
                                        <h3 className="text-sm font-medium text-gray-700 mb-2">
                                            Optional Weather Data (leave empty to use automatic weather)
                                        </h3>
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                            <input
                                                type="number"
                                                name="temperature"
                                                placeholder="Temperature (°C)"
                                                value={recommendationData.temperature}
                                                onChange={handleRecommendationInputChange}
                                                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                            <input
                                                type="number"
                                                name="humidity"
                                                placeholder="Humidity (%)"
                                                value={recommendationData.humidity}
                                                onChange={handleRecommendationInputChange}
                                                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                            <input
                                                type="number"
                                                name="rainfall"
                                                placeholder="Rainfall (mm)"
                                                value={recommendationData.rainfall}
                                                onChange={handleRecommendationInputChange}
                                                className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            />
                                        </div>
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 font-medium"
                                    >
                                        {loading ? 'Getting Recommendation...' : 'Get Crop Recommendation'}
                                    </button>
                                </form>
                            </div>

                            {/* Results */}
                            <div>
                                {recommendation && (
                                    <div className="bg-green-50 border border-green-200 rounded-lg p-6">
                                        <h3 className="text-lg font-semibold text-green-800 mb-4">
                                            🌾 Recommended Crops
                                        </h3>

                                        {recommendation.recommendations && recommendation.recommendations.length > 0 ? (
                                            <div className="space-y-4">
                                                {recommendation.recommendations.map((crop, index) => (
                                                    <div key={index} className="bg-white rounded-lg border border-green-100 p-4">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <div className="text-xl font-bold text-green-700 capitalize">
                                                                {crop.crop}
                                                            </div>
                                                            <div className="bg-green-100 text-green-800 text-sm px-2 py-1 rounded-full">
                                                                {crop.suitability}% suitable
                                                            </div>
                                                        </div>
                                                        
                                                        {crop.explanation && (
                                                            <div className="text-sm text-gray-600 mb-2">
                                                                <strong>Why:</strong> {crop.explanation}
                                                            </div>
                                                        )}
                                                        
                                                        {crop.careInstructions && (
                                                            <div className="text-sm text-gray-600 border-t pt-2 mt-2">
                                                                <strong>Care:</strong> {crop.careInstructions}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                                
                                                <div className="bg-blue-50 p-3 rounded-lg border border-blue-100 mt-4">
                                                    <div className="text-sm font-medium text-blue-700 mb-2">Soil Analysis</div>
                                                    <div className="grid grid-cols-2 gap-2 text-xs">
                                                        <div><span className="font-medium">Nitrogen:</span> {recommendationData.nitrogen} mg/kg</div>
                                                        <div><span className="font-medium">Phosphorous:</span> {recommendationData.phosphorous} mg/kg</div>
                                                        <div><span className="font-medium">Potassium:</span> {recommendationData.potassium} mg/kg</div>
                                                        <div><span className="font-medium">pH:</span> {recommendationData.ph}</div>
                                                    </div>
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="text-red-500">No recommendations available</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Yield Prediction Tab */}
                    {activeTab === 'yield' && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                            {/* Input Form */}
                            <div>
                                <h2 className="text-xl font-semibold mb-4">Yield Prediction Parameters</h2>
                                <form onSubmit={handleYieldSubmit} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            District
                                        </label>
                                        <select
                                            name="district"
                                            value={yieldData.district}
                                            onChange={handleYieldInputChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        >
                                            <option value="">Select District</option>
                                            {options.districts.map((district, index) => (
                                                <option key={index} value={district}>{district}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Crop
                                        </label>
                                        <select
                                            name="crop"
                                            value={yieldData.crop}
                                            onChange={handleYieldInputChange}
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        >
                                            <option value="">Select Crop</option>
                                            {options.crops.map((crop, index) => (
                                                <option key={index} value={crop}>{crop}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Season
                                            </label>
                                            <select
                                                name="season"
                                                value={yieldData.season}
                                                onChange={handleYieldInputChange}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            >
                                                <option value="">Select Season</option>
                                                {options.seasons.map((season, index) => (
                                                    <option key={index} value={season}>{season.trim()}</option>
                                                ))}
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                Year
                                            </label>
                                            <input
                                                type="number"
                                                name="year"
                                                value={yieldData.year}
                                                onChange={handleYieldInputChange}
                                                min="2020"
                                                max={new Date().getFullYear() + 5}
                                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">
                                            Area (hectares)
                                        </label>
                                        <input
                                            type="number"
                                            name="area"
                                            value={yieldData.area}
                                            onChange={handleYieldInputChange}
                                            min="0.1"
                                            step="0.1"
                                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            required
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 disabled:opacity-50 font-medium"
                                    >
                                        {loading ? 'Predicting Yield...' : 'Predict Yield'}
                                    </button>
                                </form>
                            </div>

                            {/* Results */}
                            <div>
                                {yieldPrediction && (
                                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
                                        <h3 className="text-lg font-semibold text-blue-800 mb-4">
                                            📊 Yield Prediction Results
                                        </h3>
                                        <div className="space-y-4">
                                            <div className="flex items-center space-x-4">
                                                <div>
                                                    <div className="text-2xl font-bold text-blue-700">
                                                        {yieldPrediction.predicted_yield_per_hectare} qt/ha
                                                    </div>
                                                    <div className="text-sm text-blue-600">
                                                        Total: {yieldPrediction.predicted_total_production} quintals
                                                    </div>
                                                </div>
                                                <div className="bg-blue-100 p-2 rounded-lg">
                                                    <div className="text-sm font-medium text-blue-800">
                                                        Market Value
                                                    </div>
                                                    <div className="text-sm text-blue-700">
                                                        {yieldPrediction.market_value || 'N/A'}
                                                    </div>
                                                </div>
                                            </div>
                                            
                                            {yieldPrediction.factors && yieldPrediction.factors.length > 0 && (
                                                <div className="bg-white p-4 rounded-lg border">
                                                    <div className="text-sm font-medium text-gray-700 mb-2">
                                                        Key Factors
                                                    </div>
                                                    <ul className="list-disc pl-5 text-sm text-gray-600 space-y-1">
                                                        {yieldPrediction.factors.map((factor, index) => (
                                                            <li key={index}>{factor}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                            
                                            {yieldPrediction.tips && yieldPrediction.tips.length > 0 && (
                                                <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                                                    <div className="text-sm font-medium text-green-700 mb-2">
                                                        Tips to Maximize Yield
                                                    </div>
                                                    <ul className="list-disc pl-5 text-sm text-green-600 space-y-1">
                                                        {yieldPrediction.tips.map((tip, index) => (
                                                            <li key={index}>{tip}</li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}
                                            
                                            <div className="bg-blue-50 p-3 rounded border space-y-2">
                                                <div className="text-sm text-gray-600">
                                                    <strong>District:</strong> {yieldPrediction.district}
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                    <strong>Crop:</strong> {yieldPrediction.crop}
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                    <strong>Season:</strong> {yieldPrediction.season}
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                    <strong>Area:</strong> {yieldPrediction.area_hectares} hectares
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                    <strong>Year:</strong> {yieldPrediction.year}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <div className="mt-8 text-center text-gray-500 text-sm">
                <Weather />

                </div>
        </div>
    );
};

export default CropRecommendation;
