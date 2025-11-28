import { useEffect,useState } from "react"
import { FaCloudSun,FaSeedling,FaPlus,FaTrash } from "react-icons/fa";
function Weather() {

const [weatherLoading, setWeatherLoading] = useState(true)
const [weatherError, setWeatherError] = useState(null)
const [weather, setWeather] = useState(null)
const [hourly, setHourly] = useState([])
const [daily, setDaily] = useState([])

const WEATHER_API_KEY = "thltkMYhfQUiGEr01K7HDwN5vEGq4fiW" // Replace with your actual API key
  // Fetch weather on mount
  useEffect(() => {
    if (!navigator.geolocation) {
      setWeatherError("Geolocation not supported")
      setWeatherLoading(false)
      return
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords
        fetch(
          `https://api.tomorrow.io/v4/weather/forecast?location=${latitude},${longitude}&apikey=${WEATHER_API_KEY}&timesteps=1h,1d&units=metric`
        )
          .then((res) => res.json())
          .then((data) => {
            const current = data.timelines.hourly[0]
            setWeather({
              temp: current.values.temperature,
              desc: getWeatherDesc(current.values.weatherCode),
              icon: getWeatherIcon(current.values.weatherCode),
              time: current.time,
              humidity: current.values.humidity || null,
            })
            console.log("Weather data:", data)
            setHourly(data.timelines.hourly.slice(0, 6))
            setDaily(data.timelines.daily.slice(0, 7))
            setWeatherLoading(false)
          })
          .catch(() => {
            setWeatherError("Failed to fetch weather")
            setWeatherLoading(false)
          })
      },
      () => {
        setWeatherError("Location access denied")
        setWeatherLoading(false)
      }
    )
  }, [])

  // Weather code to description (simplified)
  const getWeatherDesc = (code) => {
    const map = {
      1000: "Clear",
      1100: "Mostly Clear",
      1101: "Partly Cloudy",
      1102: "Mostly Cloudy",
      1001: "Cloudy",
      2000: "Fog",
      2100: "Light Fog",
      4000: "Drizzle",
      4001: "Rain",
      4200: "Light Rain",
      4201: "Heavy Rain",
      5000: "Snow",
      5001: "Flurries",
      5100: "Light Snow",
      5101: "Heavy Snow",
      6000: "Freezing Drizzle",
      6001: "Freezing Rain",
      6200: "Light Freezing Rain",
      6201: "Heavy Freezing Rain",
      7000: "Ice Pellets",
      7101: "Heavy Ice Pellets",
      7102: "Light Ice Pellets",
      8000: "Thunderstorm",
    }
    return map[code] || "Unknown"
  }

  // Weather code to icon (use openweathermap icons as fallback)
  const getWeatherIcon = (code) => {
    const map = {
      1000: "01d",
      1100: "02d",
      1101: "03d",
      1102: "04d",
      1001: "04d",
      2000: "50d",
      2100: "50d",
      4000: "09d",
      4001: "10d",
      4200: "09d",
      4201: "10d",
      5000: "13d",
      5001: "13d",
      5100: "13d",
      5101: "13d",
      6000: "13d",
      6001: "13d",
      6200: "13d",
      6201: "13d",
      7000: "13d",
      7101: "13d",
      7102: "13d",
      8000: "11d",
    }
    return map[code] || "01d"
  }

  // Format hour
  const formatHour = (iso) => {
    const date = new Date(iso)
    return date.getHours() + ":00"
  }
  // Format day
  const formatDay = (iso) => {
    const date = new Date(iso)
    return date.toLocaleDateString(undefined, { weekday: 'short' })
  }
const card =
    "rounded-2xl shadow-lg bg-gradient-to-br from-white via-gray-50 to-gray-100 border border-gray-200 p-8 mb-8"
  const sectionTitle =
    "text-2xl font-bold text-gray-800 mb-4 tracking-tight"
  const subTitle =
    "text-lg font-semibold text-gray-600 mb-2"
  const inputStyle =
    "border border-gray-300 px-3 py-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-400 transition text-base"
  const buttonStyle =
    "bg-gradient-to-r from-green-400 to-green-600 text-white px-4 py-2 rounded-lg shadow hover:from-green-500 hover:to-green-700 transition font-semibold flex items-center gap-2"
  const iconBox =
    "flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-br from-yellow-100 to-yellow-300 shadow text-yellow-600 text-2xl mb-2"

  return (
    
          <div className={`${card} w-full`}>
            <div className="flex items-center gap-4 mb-6">
              <div className={iconBox}>
                <FaCloudSun />
              </div>
              <div>
                <h2 className={sectionTitle}>weather</h2>
                <p className="text-gray-500 text-sm">local forecast</p>
              </div>
            </div>

            {/* Hourly Forecast */}
            {!weatherLoading && !weatherError && (
              <div className="mb-4">
                <div className={subTitle}>next_hours</div>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {hourly.map((h, idx) => (
                    <div key={idx} className="flex flex-col items-center bg-white/70 rounded-lg p-2 shadow min-w-[64px]">
                      <span className="font-semibold text-gray-700">{formatHour(h.time)}</span>
                      <img src={`https://openweathermap.org/img/wn/${getWeatherIcon(h.values.weatherCode)}.png`} alt="" className="w-8 h-8" />
                      <span className="text-base font-bold text-gray-800">{Math.round(h.values.temperature)}°C</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {/* Daily Forecast */}
            {!weatherLoading && !weatherError && (
              <div>
                <div className={subTitle}>next_7_days</div>
                <div className="flex gap-2 overflow-x-auto pb-2">
                  {daily.map((d, idx) => (
                    <div key={idx} className="flex flex-col items-center bg-white/70 rounded-lg p-2 shadow min-w-[64px]">
                      <span className="font-semibold text-gray-700">{formatDay(d.time)}</span>
                      <img src={`https://openweathermap.org/img/wn/${getWeatherIcon(d.values.weatherCodeMax)}.png`} alt="" className="w-8 h-8" />
                      <span className="text-base font-bold text-gray-800">{Math.round(d.values.temperatureMax)}°C</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

  );
}

export default Weather;
