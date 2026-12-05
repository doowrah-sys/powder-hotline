// Realistic White Mountains Telemetry Fixture Builder for ?mock=1 / Dev Snapshot Mode
// Zero live API calls! Dynamically anchored to today's local date so 5-day & 48h views are always current.
window.buildMockTelemetryPacks = function buildMockTelemetryPacks(resorts) {
  const now = new Date();
  const pad2 = (n) => String(n).padStart(2, "0");
  const fmtDate = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

  const dailyTimes = [];
  for (let i = -2; i < 6; i++) {
    const d = new Date(now);
    d.setDate(now.getDate() + i);
    dailyTimes.push(fmtDate(d));
  }

  // Include 48h past + 72h future hourly slots so Past 24h / Past 48h snow totals & 48h charts work in Mock Mode
  const hourlyTimes = [];
  const startHour = new Date(now);
  startHour.setMinutes(0, 0, 0);
  startHour.setHours(startHour.getHours() - 48);
  for (let h = 0; h < 120; h++) {
    const d = new Date(startHour.getTime() + h * 3600000);
    hourlyTimes.push(`${fmtDate(d)}T${pad2(d.getHours())}:00`);
  }

  function makeSeries(baseTemp, amp, snowPerHr, windBase, gustBase, windDir, flBaseM, baseRh = 82) {
    const temps = [];
    const dews = [];
    const rhs = [];
    const snows = [];
    const rains = [];
    const precips = [];
    const clouds = [];
    const vis = [];
    const codes = [];
    const fls = [];
    const winds = [];
    const gusts = [];
    const dirs = [];
    for (let h = 0; h < hourlyTimes.length; h++) {
      const relH = h - 48; // 0 = current hour, negative = past 48h
      const diurnal = Math.sin(((h - 6) / 24) * Math.PI * 2) * amp;
      const t = Math.round((baseTemp + diurnal) * 10) / 10;
      let sn = 0;
      if (relH < -24) sn = (h % 3 === 0) ? snowPerHr * 0.45 : 0; // Past 24-48h light refresher
      else if (relH < 0) sn = (relH >= -14) ? snowPerHr * 0.65 : snowPerHr * 0.15; // Past 24h fresh storm
      else if (relH < 18) sn = snowPerHr * (0.65 + 0.55 * Math.sin((relH / 18) * Math.PI));
      else if (relH >= 34 && relH < 46) sn = snowPerHr * 0.5;
      // Include realistic snow, brief freezing-rain/mix nose, and light rain window so Precip Type chart tests all phases
      const isFreezingMix = relH >= 25 && relH < 28;
      const isWarmNose = relH >= 28 && relH < 32;
      let rn = 0;
      if (isFreezingMix) {
        rn = 0.05;
        sn = Math.max(0, sn * 0.2);
      } else if (isWarmNose) {
        rn = 0.09;
        sn = 0;
      }
      const pr = Math.round((sn * 0.1 + rn) * 100) / 100;
      const cc = (sn > 0 || rn > 0) ? Math.min(100, Math.round(84 + Math.sin(h * 0.3) * 14))
        : (relH >= 19 && relH < 25 ? Math.max(8, Math.round(16 + Math.sin(h * 0.45) * 10)) : Math.round(52 + Math.sin(h * 0.35) * 28));
      let wCode = sn > 0.18 ? 75 : sn > 0 ? 73 : cc < 25 ? 0 : 2;
      if (isFreezingMix) wCode = 66;
      else if (isWarmNose) wCode = t <= 32 ? 67 : 61;
      const rh = Math.max(42, Math.min(98, Math.round(baseRh - (100 - cc) * 0.28)));
      const dew = Math.round((t - ((100 - rh) / 5) * 1.8) * 10) / 10;
      const visibilityM = sn > 0.2 ? 1200 : sn > 0 ? 3600 : cc < 30 ? 24000 : 14000;

      temps.push(t);
      dews.push(dew);
      rhs.push(rh);
      snows.push(Math.round(sn * 100) / 100);
      rains.push(rn);
      precips.push(pr);
      clouds.push(cc);
      vis.push(visibilityM);
      codes.push(wCode);
      fls.push(Math.round(flBaseM + diurnal * 45));
      winds.push(Math.max(4, Math.round(windBase + Math.sin(h * 0.35) * 6)));
      gusts.push(Math.max(8, Math.round(gustBase + Math.sin(h * 0.35) * 9)));
      dirs.push(windDir);
    }
    return { temps, dews, rhs, snows, rains, precips, clouds, vis, codes, fls, winds, gusts, dirs };
  }

  function makeBand(cfg) {
    const s = makeSeries(
      cfg.curTemp, cfg.amp || 4.5, cfg.snowRate, cfg.wind, cfg.gust, cfg.windDir, cfg.flM, cfg.rh
    );
    const padPast = (arr) => [arr[0], arr[0], ...arr];
    const current = {
      temperature_2m: cfg.curTemp,
      relative_humidity_2m: cfg.rh,
      precipitation: cfg.precip,
      rain: cfg.rain || 0,
      showers: 0,
      snowfall: cfg.curSnow,
      weather_code: cfg.weatherCode,
      cloud_cover: cfg.cloudCover,
      wind_speed_10m: cfg.wind,
      wind_gusts_10m: cfg.gust,
      wind_direction_10m: cfg.windDir
    };
    const hourlyBlock = {
      time: hourlyTimes,
      temperature_2m: s.temps,
      dew_point_2m: s.dews,
      relative_humidity_2m: s.rhs,
      precipitation: s.precips,
      rain: s.rains,
      snowfall: s.snows,
      weather_code: s.codes,
      cloud_cover: s.clouds,
      visibility: s.vis,
      freezing_level_height: s.fls,
      wind_speed_10m: s.winds,
      wind_gusts_10m: s.gusts,
      wind_direction_10m: s.dirs
    };
    const gfs = {
      current,
      hourly: hourlyBlock,
      daily: {
        time: dailyTimes,
        temperature_2m_min: padPast(cfg.dMin),
        temperature_2m_max: padPast(cfg.dMax),
        snowfall_sum: padPast(cfg.dSnow),
        precipitation_sum: padPast(cfg.dPrecip),
        wind_speed_10m_max: padPast(cfg.dWind),
        wind_gusts_10m_max: padPast(cfg.dGust)
      }
    };
    const rrfs = {
      current,
      hourly: hourlyBlock
    };
    return { rrfsUrl: "mock://rrfs", gfsUrl: "mock://gfs", rrfs, gfs };
  }

  function makeNws(label, gridId, elevFt, periods) {
    return { label, pointUrl: "mock://nws", forecastUrl: "mock://nws-forecast", gridId, elevFt, periods };
  }

  return {
    cannon: {
      resort: resorts.cannon,
      nwsSummit: makeNws("Summit Grid", "GYX (21,72)", 3720, [
        { name: "Today", temperature: 19, temperatureUnit: "F", windSpeed: "25 to 34 mph", windDirection: "WNW", probabilityOfPrecipitation: { value: 90 }, detailedForecast: "Heavy upslope snow through afternoon. New snow accumulation of 5 to 8 inches possible on upper ridge. Gusts up to 44 mph." },
        { name: "Tonight", temperature: 11, temperatureUnit: "F", windSpeed: "22 to 30 mph", windDirection: "NW", probabilityOfPrecipitation: { value: 70 }, detailedForecast: "Snow showers likely, mainly before 2am. Cold and blustery with additional 2 to 4 inches." },
        { name: "Tomorrow", temperature: 22, temperatureUnit: "F", windSpeed: "16 to 22 mph", windDirection: "NW", probabilityOfPrecipitation: { value: 30 }, detailedForecast: "Mostly sunny early, scattered afternoon flurries. Crisp packed powder conditions." }
      ]),
      nwsBase: makeNws("Base Grid", "GYX (21,73)", 2014, [
        { name: "Today", temperature: 27, temperatureUnit: "F", windSpeed: "14 to 20 mph", windDirection: "WNW", probabilityOfPrecipitation: { value: 85 }, detailedForecast: "Steady snow in Franconia Notch. Accumulation of 3 to 5 inches at Peabody Base." },
        { name: "Tonight", temperature: 17, temperatureUnit: "F", windSpeed: "12 to 18 mph", windDirection: "NW", probabilityOfPrecipitation: { value: 60 }, detailedForecast: "Scattered snow showers tapering overnight. Another 1 to 2 inches possible." },
        { name: "Tomorrow", temperature: 29, temperatureUnit: "F", windSpeed: "10 to 15 mph", windDirection: "NW", probabilityOfPrecipitation: { value: 20 }, detailedForecast: "Partly sunny and brisk. Excellent snowmaking overnight." }
      ]),
      elevData: {
        summit: makeBand({
          curTemp: 18, rh: 92, precip: 0.14, curSnow: 0.45, weatherCode: 75, cloudCover: 98,
          wind: 28, gust: 41, windDir: 295, snowRate: 0.35, flM: 550,
          dMin: [11, 14, 18, 22, 16, 12], dMax: [20, 23, 27, 33, 25, 21],
          dSnow: [7.2, 2.4, 0.6, 0.2, 4.1, 1.5], dPrecip: [0.62, 0.2, 0.05, 0.12, 0.35, 0.12],
          dWind: [31, 21, 18, 24, 27, 19], dGust: [42, 30, 26, 35, 38, 28]
        }),
        mid: makeBand({
          curTemp: 23, rh: 88, precip: 0.11, curSnow: 0.32, weatherCode: 73, cloudCover: 95,
          wind: 20, gust: 31, windDir: 290, snowRate: 0.24, flM: 550,
          dMin: [15, 18, 22, 26, 20, 16], dMax: [24, 27, 30, 36, 28, 25],
          dSnow: [5.5, 1.8, 0.4, 0.0, 3.0, 1.0], dPrecip: [0.5, 0.15, 0.04, 0.12, 0.28, 0.1],
          dWind: [22, 16, 14, 18, 20, 15], dGust: [32, 24, 21, 27, 29, 22]
        }),
        base: makeBand({
          curTemp: 27, rh: 85, precip: 0.08, curSnow: 0.22, weatherCode: 73, cloudCover: 92,
          wind: 14, gust: 22, windDir: 285, snowRate: 0.16, flM: 550,
          dMin: [18, 21, 25, 29, 23, 19], dMax: [28, 30, 33, 39, 31, 28],
          dSnow: [4.1, 1.2, 0.2, 0.0, 2.1, 0.6], dPrecip: [0.42, 0.12, 0.03, 0.12, 0.22, 0.08],
          dWind: [16, 12, 10, 14, 15, 11], dGust: [24, 18, 16, 21, 23, 17]
        })
      }
    },
    waterville: {
      resort: resorts.waterville,
      nwsSummit: makeNws("Summit Grid", "GYX (27,63)", 3510, [
        { name: "Today", temperature: 21, temperatureUnit: "F", windSpeed: "18 to 24 mph", windDirection: "WNW", probabilityOfPrecipitation: { value: 80 }, detailedForecast: "Steady mountain snow showers across Mt. Tecumseh bowl. 4 to 6 inches expected with lighter gusts than Franconia Notch." },
        { name: "Tonight", temperature: 13, temperatureUnit: "F", windSpeed: "14 to 20 mph", windDirection: "NW", probabilityOfPrecipitation: { value: 50 }, detailedForecast: "Scattered flurries and cold. 1 to 2 inches additional accumulation." },
        { name: "Tomorrow", temperature: 24, temperatureUnit: "F", windSpeed: "12 to 17 mph", windDirection: "NW", probabilityOfPrecipitation: { value: 20 }, detailedForecast: "Bluebird morning giving way to light afternoon clouds. Prime packed powder." }
      ]),
      nwsBase: makeNws("Base Grid", "GYX (27,63)", 1980, [
        { name: "Today", temperature: 28, temperatureUnit: "F", windSpeed: "10 to 15 mph", windDirection: "W", probabilityOfPrecipitation: { value: 75 }, detailedForecast: "Light to moderate snow at base area. 2 to 4 inches expected." },
        { name: "Tonight", temperature: 19, temperatureUnit: "F", windSpeed: "8 to 13 mph", windDirection: "NW", probabilityOfPrecipitation: { value: 45 }, detailedForecast: "Partly cloudy with isolated snow showers." },
        { name: "Tomorrow", temperature: 30, temperatureUnit: "F", windSpeed: "8 to 12 mph", windDirection: "NW", probabilityOfPrecipitation: { value: 15 }, detailedForecast: "Mostly sunny and pleasant for skiing." }
      ]),
      elevData: {
        summit: makeBand({
          curTemp: 20, rh: 88, precip: 0.09, curSnow: 0.28, weatherCode: 73, cloudCover: 90,
          wind: 21, gust: 31, windDir: 285, snowRate: 0.25, flM: 600,
          dMin: [13, 16, 20, 24, 18, 14], dMax: [22, 25, 29, 34, 26, 23],
          dSnow: [5.8, 1.9, 0.4, 0.1, 3.6, 1.1], dPrecip: [0.48, 0.16, 0.04, 0.1, 0.3, 0.1],
          dWind: [23, 16, 14, 19, 21, 15], dGust: [32, 24, 21, 28, 30, 22]
        }),
        mid: makeBand({
          curTemp: 24, rh: 84, precip: 0.07, curSnow: 0.2, weatherCode: 73, cloudCover: 86,
          wind: 15, gust: 23, windDir: 280, snowRate: 0.18, flM: 600,
          dMin: [17, 20, 23, 27, 21, 18], dMax: [26, 28, 31, 37, 29, 26],
          dSnow: [4.2, 1.4, 0.3, 0.0, 2.5, 0.8], dPrecip: [0.38, 0.12, 0.03, 0.1, 0.24, 0.08],
          dWind: [16, 12, 11, 15, 16, 12], dGust: [24, 19, 17, 22, 24, 18]
        }),
        base: makeBand({
          curTemp: 28, rh: 80, precip: 0.05, curSnow: 0.14, weatherCode: 71, cloudCover: 82,
          wind: 10, gust: 16, windDir: 275, snowRate: 0.12, flM: 600,
          dMin: [20, 23, 26, 30, 24, 21], dMax: [29, 31, 34, 40, 32, 29],
          dSnow: [3.1, 0.9, 0.1, 0.0, 1.8, 0.5], dPrecip: [0.3, 0.1, 0.02, 0.1, 0.18, 0.06],
          dWind: [12, 9, 8, 11, 12, 9], dGust: [18, 14, 13, 17, 18, 14]
        })
      }
    },
    bretton: {
      resort: resorts.bretton,
      nwsSummit: makeNws("Summit Grid", "GYX (30,76)", 2780, [
        { name: "Today", temperature: 24, temperatureUnit: "F", windSpeed: "13 to 18 mph", windDirection: "WNW", probabilityOfPrecipitation: { value: 65 }, detailedForecast: "Light snow showers and sheltered glades on Rosebrook Summit. 3 to 5 inches expected with gentle winds." },
        { name: "Tonight", temperature: 16, temperatureUnit: "F", windSpeed: "10 to 14 mph", windDirection: "NW", probabilityOfPrecipitation: { value: 40 }, detailedForecast: "Flurries ending late. Crisp winter snow surface." },
        { name: "Tomorrow", temperature: 26, temperatureUnit: "F", windSpeed: "8 to 13 mph", windDirection: "NW", probabilityOfPrecipitation: { value: 15 }, detailedForecast: "Mostly sunny with views of Mt. Washington. Ideal family ski day." }
      ]),
      nwsBase: makeNws("Base Grid", "GYX (31,77)", 1680, [
        { name: "Today", temperature: 29, temperatureUnit: "F", windSpeed: "8 to 12 mph", windDirection: "W", probabilityOfPrecipitation: { value: 60 }, detailedForecast: "Light snow showers at base lodge. 2 to 3 inches expected." },
        { name: "Tonight", temperature: 20, temperatureUnit: "F", windSpeed: "6 to 10 mph", windDirection: "NW", probabilityOfPrecipitation: { value: 35 }, detailedForecast: "Partly cloudy and cold." },
        { name: "Tomorrow", temperature: 31, temperatureUnit: "F", windSpeed: "6 to 10 mph", windDirection: "NW", probabilityOfPrecipitation: { value: 10 }, detailedForecast: "Sunny and calm across the valley." }
      ]),
      elevData: {
        summit: makeBand({
          curTemp: 23, rh: 82, precip: 0.04, curSnow: 0.12, weatherCode: 71, cloudCover: 78,
          wind: 15, gust: 22, windDir: 290, snowRate: 0.18, flM: 640,
          dMin: [15, 18, 21, 25, 19, 16], dMax: [24, 27, 30, 35, 27, 25],
          dSnow: [4.6, 1.5, 0.3, 0.0, 2.9, 0.9], dPrecip: [0.38, 0.13, 0.03, 0.08, 0.25, 0.08],
          dWind: [16, 12, 11, 15, 16, 12], dGust: [24, 18, 16, 22, 23, 17]
        }),
        mid: makeBand({
          curTemp: 26, rh: 79, precip: 0.03, curSnow: 0.09, weatherCode: 71, cloudCover: 75,
          wind: 11, gust: 17, windDir: 285, snowRate: 0.14, flM: 640,
          dMin: [18, 21, 24, 28, 22, 19], dMax: [27, 29, 32, 38, 30, 28],
          dSnow: [3.6, 1.1, 0.2, 0.0, 2.2, 0.6], dPrecip: [0.31, 0.1, 0.02, 0.08, 0.2, 0.06],
          dWind: [12, 9, 8, 12, 13, 9], dGust: [18, 14, 13, 18, 19, 14]
        }),
        base: makeBand({
          curTemp: 29, rh: 76, precip: 0.02, curSnow: 0.06, weatherCode: 71, cloudCover: 70,
          wind: 8, gust: 13, windDir: 280, snowRate: 0.1, flM: 640,
          dMin: [20, 23, 26, 31, 25, 22], dMax: [30, 32, 35, 41, 33, 30],
          dSnow: [2.6, 0.7, 0.1, 0.0, 1.5, 0.4], dPrecip: [0.24, 0.08, 0.02, 0.08, 0.15, 0.05],
          dWind: [9, 7, 6, 9, 10, 7], dGust: [14, 11, 10, 14, 15, 11]
        })
      }
    }
  };
};
