const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const CropRecommendation = require('../models/CropRecommendation');
const CropLog = require('../models/CropLog');
const User = require('../models/User');

// Path to the Python crop AI directory
const CROP_AI_PATH = path.join(__dirname, '../../crop-ai');

/**
 * Execute Python script and return results
 */
const executePythonScript = (scriptName, args = []) => {
    return new Promise((resolve, reject) => {
        const pythonProcess = spawn('python', [
            path.join(CROP_AI_PATH, scriptName),
            ...args
        ], {
            cwd: CROP_AI_PATH
        });

        let dataString = '';
        let errorString = '';

        pythonProcess.stdout.on('data', (data) => {
            dataString += data.toString();
        });

        pythonProcess.stderr.on('data', (data) => {
            errorString += data.toString();
        });

        pythonProcess.on('close', (code) => {
            if (code !== 0) {
                reject(new Error(`Python script failed: ${errorString}`));
            } else {
                try {
                    // Try to parse JSON output, fallback to raw string
                    const result = JSON.parse(dataString.trim());
                    resolve(result);
                } catch (e) {
                    resolve({ output: dataString.trim(), raw: true });
                }
            }
        });

        pythonProcess.on('error', (error) => {
            reject(new Error(`Failed to start Python process: ${error.message}`));
        });
    });
};

/**
 * Get crop recommendation based on soil and weather parameters
 * POST /api/crops/recommend
 */
const getCropRecommendation = async (req, res) => {
    const startTime = Date.now();
    try {
        const {
            nitrogen,
            phosphorous,
            potassium,
            ph,
            district = 'Chennai',
            temperature,
            humidity,
            rainfall
        } = req.body;

        // Validate required parameters
        if (!nitrogen || !phosphorous || !potassium || !ph) {
            return res.status(400).json({
                success: false,
                message: 'Missing required parameters: nitrogen, phosphorous, potassium, ph'
            });
        }

        // Create a temporary Python script for crop recommendation
        const scriptContent = `
import sys
import os
sys.path.append('${CROP_AI_PATH.replace(/\\/g, '/')}')

from crop_recommender import CropRecommender
import json

try:
    recommender = CropRecommender()
    
    if ${temperature} and ${humidity} and ${rainfall}:
        # Use provided weather data
        result = recommender.predict_crop(${nitrogen}, ${phosphorous}, ${potassium}, ${temperature}, ${humidity}, ${ph}, ${rainfall})
        if result:
            result['weather_data'] = {
                'temperature': ${temperature},
                'humidity': ${humidity},
                'rainfall': ${rainfall}
            }
            result['location'] = '${district}'
    else:
        # Use weather integration
        result = recommender.get_crop_recommendation_with_weather(
            ${nitrogen}, ${phosphorous}, ${potassium}, ${ph}, '${district}'
        )
    
    print(json.dumps(result))
except Exception as e:
    print(json.dumps({'error': str(e)}))
`;

        const tempScriptPath = path.join(CROP_AI_PATH, 'temp_recommendation.py');
        fs.writeFileSync(tempScriptPath, scriptContent);

        try {
            const result = await executePythonScript('temp_recommendation.py');
            
            // Clean up temp file
            fs.unlinkSync(tempScriptPath);

            if (result.error) {
                return res.status(500).json({
                    success: false,
                    message: 'Crop recommendation failed',
                    error: result.error
                });
            }

            // Save recommendation to database if user is authenticated
            if (req.user) {
                try {
                    const cropRecommendation = new CropRecommendation({
                        farmerId: req.user.id,
                        inputData: {
                            soilData: {
                                type: 'mixed', // Default value, can be enhanced
                                ph: ph,
                                nitrogen: nitrogen,
                                phosphorus: phosphorous,
                                potassium: potassium
                            },
                            climateData: {
                                avgTemperature: result.weather_data?.temperature || temperature,
                                avgRainfall: result.weather_data?.rainfall || rainfall,
                                avgHumidity: result.weather_data?.humidity || humidity,
                                season: 'kharif' // Default, can be enhanced
                            },
                            location: {
                                district: district,
                                state: 'Tamil Nadu'
                            }
                        },
                        recommendations: [{
                            cropName: result.crop,
                            confidence: result.confidence,
                            suitabilityFactors: {
                                soilSuitability: { score: 85, reason: 'Based on NPK values' },
                                climateSuitability: { score: 80, reason: 'Based on weather data' }
                            }
                        }],
                        modelInfo: {
                            version: '1.0',
                            algorithm: 'Random Forest',
                            accuracy: 99.55
                        },
                        season: {
                            year: new Date().getFullYear(),
                            season: 'kharif'
                        }
                    });

                    await cropRecommendation.save();
                } catch (dbError) {
                    console.error('Error saving crop recommendation:', dbError);
                    // Continue without failing the request
                }
            }

            // Log the API call
            const responseTime = Date.now() - startTime;
            if (req.user) {
                try {
                    const cropLog = new CropLog({
                        userId: req.user.id,
                        action: 'crop_recommendation',
                        inputData: { nitrogen, phosphorous, potassium, ph, district, temperature, humidity, rainfall },
                        outputData: result,
                        success: true,
                        responseTime,
                        ipAddress: req.ip || req.connection.remoteAddress,
                        userAgent: req.get('User-Agent'),
                        location: { district, state: 'Tamil Nadu', country: 'India' },
                        modelInfo: { version: '1.0', algorithm: 'Random Forest', accuracy: 99.55 }
                    });
                    await cropLog.save();
                } catch (logError) {
                    console.error('Error saving crop log:', logError);
                }
            }

            res.json({
                success: true,
                data: {
                    recommendedCrop: result.crop,
                    confidence: result.confidence,
                    location: result.location,
                    weatherData: result.weather_data,
                    allProbabilities: result.all_probabilities,
                    inputParameters: {
                        nitrogen,
                        phosphorous,
                        potassium,
                        ph,
                        district
                    }
                }
            });

        } catch (scriptError) {
            // Clean up temp file in case of error
            if (fs.existsSync(tempScriptPath)) {
                fs.unlinkSync(tempScriptPath);
            }
            throw scriptError;
        }

    } catch (error) {
        console.error('Crop recommendation error:', error);
        
        // Log failed API call
        const responseTime = Date.now() - startTime;
        if (req.user) {
            try {
                const cropLog = new CropLog({
                    userId: req.user.id,
                    action: 'crop_recommendation',
                    inputData: req.body,
                    outputData: { error: error.message },
                    success: false,
                    errorMessage: error.message,
                    responseTime,
                    ipAddress: req.ip || req.connection.remoteAddress,
                    userAgent: req.get('User-Agent')
                });
                await cropLog.save();
            } catch (logError) {
                console.error('Error saving crop log:', logError);
            }
        }
        
        res.status(500).json({
            success: false,
            message: 'Internal server error during crop recommendation',
            error: error.message
        });
    }
};

/**
 * Get yield prediction for a specific crop
 * POST /api/crops/predict-yield
 */
const getYieldPrediction = async (req, res) => {
    const startTime = Date.now();
    try {
        const {
            district,
            crop,
            season,
            area,
            year = new Date().getFullYear()
        } = req.body;

        // Validate required parameters
        if (!district || !crop || !season || !area) {
            return res.status(400).json({
                success: false,
                message: 'Missing required parameters: district, crop, season, area'
            });
        }

        // Create a temporary Python script for yield prediction
        const scriptContent = `
import sys
import os
sys.path.append('${CROP_AI_PATH.replace(/\\/g, '/')}')

from yield_predictor import YieldPredictor
import json

try:
    predictor = YieldPredictor()
    result = predictor.predict_yield('${district}', ${year}, '${season}', '${crop}', ${area})
    print(json.dumps(result))
except Exception as e:
    print(json.dumps({'error': str(e)}))
`;

        const tempScriptPath = path.join(CROP_AI_PATH, 'temp_yield.py');
        fs.writeFileSync(tempScriptPath, scriptContent);

        try {
            const result = await executePythonScript('temp_yield.py');
            
            // Clean up temp file
            fs.unlinkSync(tempScriptPath);

            if (result.error) {
                return res.status(400).json({
                    success: false,
                    message: 'Yield prediction failed',
                    error: result.error,
                    availableOptions: result.available_options
                });
            }

            res.json({
                success: true,
                data: result
            });

        } catch (scriptError) {
            // Clean up temp file in case of error
            if (fs.existsSync(tempScriptPath)) {
                fs.unlinkSync(tempScriptPath);
            }
            throw scriptError;
        }

    } catch (error) {
        console.error('Yield prediction error:', error);
        
        // Log failed API call
        const responseTime = Date.now() - startTime;
        if (req.user) {
            try {
                const cropLog = new CropLog({
                    userId: req.user.id,
                    action: 'yield_prediction',
                    inputData: req.body,
                    outputData: { error: error.message },
                    success: false,
                    errorMessage: error.message,
                    responseTime,
                    ipAddress: req.ip || req.connection.remoteAddress,
                    userAgent: req.get('User-Agent')
                });
                await cropLog.save();
            } catch (logError) {
                console.error('Error saving crop log:', logError);
            }
        }
        
        res.status(500).json({
            success: false,
            message: 'Internal server error during yield prediction',
            error: error.message
        });
    }
};

/**
 * Get available options for crop prediction
 * GET /api/crops/options
 */
const getCropOptions = async (req, res) => {
    try {
        const scriptContent = `
import sys
import os
sys.path.append('${CROP_AI_PATH.replace(/\\/g, '/')}')

from yield_predictor import YieldPredictor
import json

try:
    predictor = YieldPredictor()
    result = predictor.get_available_options()
    print(json.dumps(result))
except Exception as e:
    print(json.dumps({'error': str(e)}))
`;

        const tempScriptPath = path.join(CROP_AI_PATH, 'temp_options.py');
        fs.writeFileSync(tempScriptPath, scriptContent);

        try {
            const result = await executePythonScript('temp_options.py');
            
            // Clean up temp file
            fs.unlinkSync(tempScriptPath);

            if (result.error) {
                return res.status(500).json({
                    success: false,
                    message: 'Failed to get crop options',
                    error: result.error
                });
            }

            res.json({
                success: true,
                data: result
            });

        } catch (scriptError) {
            // Clean up temp file in case of error
            if (fs.existsSync(tempScriptPath)) {
                fs.unlinkSync(tempScriptPath);
            }
            throw scriptError;
        }

    } catch (error) {
        console.error('Get crop options error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

/**
 * Get crop statistics
 * GET /api/crops/statistics/:crop?
 */
const getCropStatistics = async (req, res) => {
    try {
        // Safely get crop from params (will be undefined for the /statistics route)
        const crop = req.params.crop;

        const scriptContent = `
import sys
import os
sys.path.append('${CROP_AI_PATH.replace(/\\/g, '/')}')

from yield_predictor import YieldPredictor
import json

try:
    predictor = YieldPredictor()
    result = predictor.get_crop_statistics(${crop ? `'${crop}'` : 'None'})
    print(json.dumps(result))
except Exception as e:
    print(json.dumps({'error': str(e)}))
`;

        const tempScriptPath = path.join(CROP_AI_PATH, 'temp_stats.py');
        fs.writeFileSync(tempScriptPath, scriptContent);

        try {
            const result = await executePythonScript('temp_stats.py');
            
            // Clean up temp file
            fs.unlinkSync(tempScriptPath);

            if (result.error) {
                return res.status(400).json({
                    success: false,
                    message: 'Failed to get crop statistics',
                    error: result.error
                });
            }

            res.json({
                success: true,
                data: result
            });

        } catch (scriptError) {
            // Clean up temp file in case of error
            if (fs.existsSync(tempScriptPath)) {
                fs.unlinkSync(tempScriptPath);
            }
            throw scriptError;
        }

    } catch (error) {
        console.error('Get crop statistics error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

/**
 * Get user's crop recommendation history
 * GET /api/crops/history
 */
const getCropRecommendationHistory = async (req, res) => {
    try {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            });
        }

        const recommendations = await CropRecommendation.find({
            farmerId: req.user.id
        }).sort({ createdAt: -1 }).limit(20);

        res.json({
            success: true,
            data: recommendations
        });

    } catch (error) {
        console.error('Get recommendation history error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error',
            error: error.message
        });
    }
};

module.exports = {
    getCropRecommendation,
    getYieldPrediction,
    getCropOptions,
    getCropStatistics,
    getCropRecommendationHistory
};
