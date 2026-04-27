import List "mo:core/List";
import Map "mo:core/Map";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Principal "mo:core/Principal";

import UTypes "types/users";
import DTypes "types/detections";
import PTypes "types/prices";
import NTypes "types/news";
import RTypes "types/rentals";
import WTypes "types/weather";
import CTypes "types/chatbot";
import STypes "types/satellite";
import PestTypes "types/pests";
import RecoTypes "types/recommendations";
import Common "types/common";
import LowcTypes "types/lowc";
import AHTypes "types/api-health";

import UsersMixin "mixins/users-api";
import DetectionsMixin "mixins/detections-api";
import PricesMixin "mixins/prices-api";
import NewsMixin "mixins/news-api";
import AdminMixin "mixins/admin-api";
import RentalsMixin "mixins/rentals-api";
import WeatherMixin "mixins/weather-api";
import ChatbotMixin "mixins/chatbot-api";
import SatelliteMixin "mixins/satellite-api";
import PestsMixin "mixins/pests-api";
import RecoMixin "mixins/recommendations-api";
import ApiHealthMixin "mixins/api-health-api";
import LowcMixin "mixins/lowc-api";
import Migration "migration";

(with migration = Migration.run)
actor {
  // ── Core domain state ────────────────────────────────────────────────────────
  let profiles          = List.empty<UTypes.UserProfile>();
  let detectionHistory  = List.empty<DTypes.DetectionEntry>();
  let priceCache        = List.empty<PTypes.PriceRecord>();
  let newsArticles      = List.empty<NTypes.NewsArticle>();
  let rentalListings    = List.empty<RTypes.RentalListing>();
  let rentalBookings    = List.empty<RTypes.RentalBooking>();
  let weatherCache      = Map.empty<Text, WTypes.WeatherCacheEntry>();
  let chatHistory       = Map.empty<Text, CTypes.ChatHistoryEntry>();
  let ndviCache         = Map.empty<Text, STypes.NdviCacheEntry>();
  let pestDetections    = List.empty<PestTypes.PestEntry>();
  let cropRecommendations = List.empty<RecoTypes.RecommendationRecord>();
  let apiStats          = Map.empty<Text, AHTypes.ApiStatus>();

  // ── LOWC / LOIC protection state ─────────────────────────────────────────────
  let lowcRateWindows = Map.empty<Principal, LowcTypes.RateWindow>();
  let lowcNonces      = Map.empty<Text, LowcTypes.IdempotencyEntry>();
  let lowcRoles       = Map.empty<Principal, Common.Role>();

  // ── Seed: 10 mandis × 5 crops ────────────────────────────────────────────────
  let seedPrices : [(Text, Text, Text, Text, Text, Float, Float, Float)] = [
    ("APMC_Delhi",     "Delhi",     "Delhi",     "Wheat",   "Sharbati",  2100.0, 2350.0, 2280.0),
    ("APMC_Delhi",     "Delhi",     "Delhi",     "Rice",    "Basmati",   2900.0, 3100.0, 3050.0),
    ("APMC_Delhi",     "Delhi",     "Delhi",     "Tomato",  "Hybrid",    1400.0, 1800.0, 1650.0),
    ("APMC_Delhi",     "Delhi",     "Delhi",     "Onion",   "Red",       1900.0, 2200.0, 2100.0),
    ("APMC_Delhi",     "Delhi",     "Delhi",     "Potato",  "Kufri",     1200.0, 1400.0, 1320.0),
    ("APMC_Mumbai",    "Mumbai",    "Maharashtra","Wheat",  "Local",     2200.0, 2420.0, 2350.0),
    ("APMC_Mumbai",    "Mumbai",    "Maharashtra","Rice",   "IR-64",     3000.0, 3250.0, 3150.0),
    ("APMC_Mumbai",    "Mumbai",    "Maharashtra","Tomato", "Hybrid",    1800.0, 2100.0, 1950.0),
    ("APMC_Mumbai",    "Mumbai",    "Maharashtra","Onion",  "Red",       2200.0, 2450.0, 2350.0),
    ("APMC_Mumbai",    "Mumbai",    "Maharashtra","Potato", "Kufri",     1350.0, 1550.0, 1480.0),
    ("APMC_Chennai",   "Chennai",   "Tamil Nadu", "Wheat",  "Local",     2100.0, 2300.0, 2200.0),
    ("APMC_Chennai",   "Chennai",   "Tamil Nadu", "Rice",   "Sona Masoori",2800.0,2980.0,2900.0),
    ("APMC_Chennai",   "Chennai",   "Tamil Nadu", "Tomato", "Hybrid",    1400.0, 1650.0, 1550.0),
    ("APMC_Chennai",   "Chennai",   "Tamil Nadu", "Onion",  "Red",       1800.0, 2050.0, 1950.0),
    ("APMC_Chennai",   "Chennai",   "Tamil Nadu", "Potato", "Kufri",     1150.0, 1320.0, 1240.0),
    ("APMC_Kolkata",   "Kolkata",   "West Bengal","Wheat",  "Local",     2050.0, 2280.0, 2180.0),
    ("APMC_Kolkata",   "Kolkata",   "West Bengal","Rice",   "Gobindobhog",2900.0,3050.0,2980.0),
    ("APMC_Kolkata",   "Kolkata",   "West Bengal","Tomato", "Hybrid",    1450.0, 1750.0, 1620.0),
    ("APMC_Kolkata",   "Kolkata",   "West Bengal","Onion",  "Red",       1900.0, 2150.0, 2050.0),
    ("APMC_Kolkata",   "Kolkata",   "West Bengal","Potato", "Kufri",     1180.0, 1380.0, 1300.0),
    ("APMC_Ahmedabad", "Ahmedabad", "Gujarat",   "Wheat",  "GW-496",    2200.0, 2380.0, 2310.0),
    ("APMC_Ahmedabad", "Ahmedabad", "Gujarat",   "Rice",   "IR-64",     2950.0, 3150.0, 3080.0),
    ("APMC_Ahmedabad", "Ahmedabad", "Gujarat",   "Tomato", "Hybrid",    1600.0, 1920.0, 1780.0),
    ("APMC_Ahmedabad", "Ahmedabad", "Gujarat",   "Onion",  "White",     2050.0, 2300.0, 2200.0),
    ("APMC_Ahmedabad", "Ahmedabad", "Gujarat",   "Potato", "Kufri",     1250.0, 1450.0, 1380.0),
    ("APMC_Pune",      "Pune",      "Maharashtra","Wheat",  "Local",     2250.0, 2410.0, 2340.0),
    ("APMC_Pune",      "Pune",      "Maharashtra","Rice",   "Kolam",     3000.0, 3200.0, 3120.0),
    ("APMC_Pune",      "Pune",      "Maharashtra","Tomato", "Hybrid",    1750.0, 2050.0, 1900.0),
    ("APMC_Pune",      "Pune",      "Maharashtra","Onion",  "Red",       2100.0, 2400.0, 2280.0),
    ("APMC_Pune",      "Pune",      "Maharashtra","Potato", "Kufri",     1300.0, 1500.0, 1420.0),
    ("APMC_Hyderabad", "Hyderabad", "Telangana",  "Wheat",  "HI-8498",   2150.0, 2330.0, 2250.0),
    ("APMC_Hyderabad", "Hyderabad", "Telangana",  "Rice",   "HMT",       2820.0, 3000.0, 2920.0),
    ("APMC_Hyderabad", "Hyderabad", "Telangana",  "Tomato", "Hybrid",    1480.0, 1700.0, 1600.0),
    ("APMC_Hyderabad", "Hyderabad", "Telangana",  "Onion",  "Red",       1870.0, 2100.0, 2000.0),
    ("APMC_Hyderabad", "Hyderabad", "Telangana",  "Potato", "Kufri",     1180.0, 1360.0, 1280.0),
    ("APMC_Jaipur",    "Jaipur",    "Rajasthan",  "Wheat",  "Raj-4083",  2180.0, 2360.0, 2270.0),
    ("APMC_Jaipur",    "Jaipur",    "Rajasthan",  "Rice",   "Local",     2900.0, 3080.0, 3000.0),
    ("APMC_Jaipur",    "Jaipur",    "Rajasthan",  "Tomato", "Hybrid",    1530.0, 1780.0, 1660.0),
    ("APMC_Jaipur",    "Jaipur",    "Rajasthan",  "Onion",  "White",     1950.0, 2180.0, 2080.0),
    ("APMC_Jaipur",    "Jaipur",    "Rajasthan",  "Potato", "Kufri",     1200.0, 1410.0, 1320.0),
    ("APMC_Lucknow",   "Lucknow",   "Uttar Pradesh","Wheat","K-9107",   2100.0, 2290.0, 2210.0),
    ("APMC_Lucknow",   "Lucknow",   "Uttar Pradesh","Rice", "Sona",      2850.0, 3020.0, 2940.0),
    ("APMC_Lucknow",   "Lucknow",   "Uttar Pradesh","Tomato","Hybrid",   1480.0, 1720.0, 1600.0),
    ("APMC_Lucknow",   "Lucknow",   "Uttar Pradesh","Onion","Red",       1890.0, 2120.0, 2020.0),
    ("APMC_Lucknow",   "Lucknow",   "Uttar Pradesh","Potato","Kufri",    1150.0, 1350.0, 1270.0),
    ("APMC_Bhopal",    "Bhopal",    "Madhya Pradesh","Wheat","JW-322",   2130.0, 2310.0, 2230.0),
    ("APMC_Bhopal",    "Bhopal",    "Madhya Pradesh","Rice", "Sona",     2880.0, 3060.0, 2970.0),
    ("APMC_Bhopal",    "Bhopal",    "Madhya Pradesh","Tomato","Hybrid",  1510.0, 1760.0, 1630.0),
    ("APMC_Bhopal",    "Bhopal",    "Madhya Pradesh","Onion","Red",      1920.0, 2160.0, 2050.0),
    ("APMC_Bhopal",    "Bhopal",    "Madhya Pradesh","Potato","Kufri",   1170.0, 1390.0, 1290.0),
  ];

  // ── Seed: 15 news articles ────────────────────────────────────────────────────
  let seedNews : [(NTypes.NewsCategory, Text, Text, Text, Text, Text, Text)] = [
    (
      #schemes,
      "PM-KISAN: 15th Installment Released — Rs 2000 Deposited Directly",
      "Rs 2000 deposited in accounts of 8+ crore farmers under PM-KISAN 15th installment.",
      "Under PM-KISAN, small and marginal farmers receive Rs 6000 per year in three equal installments. The 15th installment has been disbursed. Verify your status on the official portal or through the PM-KISAN app.",
      "Ministry of Agriculture",
      "https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=400",
      "https://pmkisan.gov.in",
    ),
    (
      #schemes,
      "Soil Health Card Scheme: Free Soil Testing for Rabi Season",
      "Free soil testing camps at Krishi Vigyan Kendras before Rabi sowing season.",
      "The Soil Health Card scheme provides crop-wise recommendations of nutrients and fertilizers required for each farm. Free testing camps are being set up at Krishi Vigyan Kendras.",
      "Department of Agriculture",
      "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400",
      "https://soilhealth.dac.gov.in",
    ),
    (
      #schemes,
      "Fasal Bima: Crop Insurance Premium Deadline Extended to November 30",
      "PMFBY Rabi enrollment deadline extended. Wheat, mustard, gram farmers urged to register.",
      "PMFBY offers comprehensive risk coverage from pre-sowing to post-harvest. The premium for Rabi crops is just 1.5% of sum insured for most crops. Register before November 30.",
      "PMFBY Portal",
      "https://images.unsplash.com/photo-1560493676-04071c5f467b?w=400",
      "https://pmfby.gov.in",
    ),
    (
      #weather,
      "IMD Alert: Northeast Monsoon to Bring Heavy Rainfall in Tamil Nadu This Week",
      "Orange alert for Tamil Nadu and Puducherry. Farmers advised to harvest mature crops immediately.",
      "Northeast monsoon is expected to deliver 120-150% of normal rainfall over Tamil Nadu this week. Delta districts including Thanjavur, Tiruvarur face waterlogging risk. Paddy farmers should complete harvest of ripe crops.",
      "India Meteorological Department",
      "https://images.unsplash.com/photo-1504608524841-42584120d693?w=400",
      "https://imd.gov.in",
    ),
    (
      #weather,
      "Western Disturbance: Cold Wave Alert for North India — Protect Winter Crops",
      "Temperatures below 5°C in Punjab, Haryana, UP. Mustard, potato, wheat crops at frost risk.",
      "Irrigation before forecasted frost nights can protect crops by releasing latent heat. Covering nursery beds and applying potassium sprays are recommended protective measures.",
      "IMD Forecast Centre",
      "https://images.unsplash.com/photo-1491555103944-7c647fd857e6?w=400",
      "https://imd.gov.in",
    ),
    (
      #weather,
      "Heatwave Warning: Central India to Face 42°C+ Temperatures — Protect Orchards",
      "Extreme heat forecast for Madhya Pradesh, Vidarbha, and Chhattisgarh.",
      "Heatwave conditions increase crop water requirement by 40-60%. Mulching reduces soil temperature and moisture loss. Avoid spraying pesticides during peak afternoon heat.",
      "National Weather Service",
      "https://images.unsplash.com/photo-1561531052-6fc91fff25cc?w=400",
      "https://mausam.imd.gov.in",
    ),
    (
      #markets,
      "Onion Prices Surge 35% in Delhi APMC — Supply Crunch from Maharashtra",
      "Wholesale onion prices rose from Rs 1600 to Rs 2200/quintal in one week.",
      "Supply disruption from Nashik is the primary driver of the price spike. New season onions from MP and Rajasthan expected to arrive in 2-3 weeks, which should ease prices.",
      "AgriMarket Watch",
      "https://images.unsplash.com/photo-1518977676601-b53f82aba655?w=400",
      "https://agmarknet.gov.in",
    ),
    (
      #markets,
      "Wheat MSP Increased to Rs 2275/Quintal for 2024-25 Rabi Season",
      "Cabinet approves 7% MSP hike for wheat. Procurement begins April 2025.",
      "The MSP increase covers cost of production plus 50% margin. Farmers are advised to register on the government procurement portal before the buying season begins in April.",
      "CACP Press Release",
      "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?w=400",
      "https://cacp.dacnet.nic.in",
    ),
    (
      #markets,
      "Tomato Prices Crash to Rs 5/kg in Andhra — Farmers Request MSP Protection",
      "Bumper harvest + poor storage collapses prices in Kurnool and Chittoor.",
      "Tomato prices cycle between extreme highs and lows due to lack of processing infrastructure. Farmers are urged to explore contract farming and direct selling to retailers to reduce price volatility.",
      "AP Farmers Association",
      "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400",
      "https://apmarkfed.ap.gov.in",
    ),
    (
      #pestAlerts,
      "Fall Armyworm Outbreak in Maize Crops — Karnataka and Telangana Affected",
      "Fall armyworm detected in 12 districts. Emamectin benzoate recommended by ICAR.",
      "Fall armyworm can destroy 20-73% of maize yield if not controlled early. Spray emamectin benzoate 1.9% EC at 220mL/ha or chlorantraniliprole 18.5% SC at 150mL/ha. Early morning application preferred.",
      "ICAR Research Centre",
      "https://images.unsplash.com/photo-1464226184884-fa280b87c399?w=400",
      "https://icar.org.in",
    ),
    (
      #pestAlerts,
      "Brown Plant Hopper Alert: Punjab Paddy Fields at Risk — Monitor Regularly",
      "Brown plant hopper populations cross economic threshold levels in Punjab.",
      "Keep fields well-drained to reduce hopper-friendly conditions. Use buprofezin or pymetrozine sprays only when population exceeds 5 hoppers per tiller. Avoid broad-spectrum insecticides to preserve natural enemies.",
      "Punjab Agricultural University",
      "https://images.unsplash.com/photo-1500595046743-cd271d694d30?w=400",
      "https://pau.edu",
    ),
    (
      #pestAlerts,
      "Whitefly-Transmitted Cotton Leaf Curl Virus Spreading in Punjab-Haryana Belt",
      "Cotton leaf curl disease spreading due to high whitefly populations in Punjab-Haryana.",
      "There is no direct cure for CLCuD once plants are infected. Control whitefly populations with imidacloprid seed treatment and neem-based sprays. Remove and destroy infected plants to prevent spread.",
      "Central Institute for Cotton Research",
      "https://images.unsplash.com/photo-1602524812347-8b8ed2e9e3ea?w=400",
      "https://cicr.org.in",
    ),
    (
      #schemes,
      "eNAM Portal: 1000+ Mandis Now Online — Farmers Get Better Price Discovery",
      "National Agriculture Market connects 1021 mandis across 22 states for online bidding.",
      "eNAM enables farmers to sell produce via online bidding to buyers across India. Bring quality-tested, graded produce to enrolled mandis to access the highest bids. Registration is free via the eNAM portal.",
      "eNAM Helpdesk",
      "https://images.unsplash.com/photo-1486312338219-ce68d2c6f44d?w=400",
      "https://enam.gov.in",
    ),
    (
      #general,
      "Natural Farming: Andhra Pradesh Reports 70% Cost Reduction in Zero Budget Farming",
      "7 lakh farmers in AP switch to ZBNF, reporting lower expenditure and healthier soils.",
      "Zero Budget Natural Farming relies on Jeevamrutha and Bijamrutha preparations made from local cow dung and urine. The approach eliminates chemical input costs and improves soil microbial diversity over time.",
      "APCNF Initiative",
      "https://images.unsplash.com/photo-1495107334309-fcf20504a5ab?w=400",
      "https://apzbnf.in",
    ),
    (
      #general,
      "Kisan Drone Yojana: Subsidized Drones for Pesticide Spraying Available",
      "40-100% subsidy on agricultural drones under Kisan Drone Yojana. Applications open.",
      "Agricultural drones can spray pesticides 8x faster than manual methods and reduce chemical usage by 30%. Individual farmers get 40% subsidy, while SC/ST, women and FPOs get up to 100% subsidy.",
      "Ministry of Agriculture",
      "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=400",
      "https://agricoop.nic.in",
    ),
  ];

  // ── Populate seed price data ───────────────────────────────────────────────────
  do {
    let now = Time.now();
    let dayNs : Int = 24 * 60 * 60 * 1_000_000_000;
    var idx : Int = 0;
    var tempPrices : List.List<PTypes.PriceRecord> = List.nil();
    for ((mandiId, mandiName, state, commodity, variety, minPrice, maxPrice, modalPrice) in seedPrices.values()) {
      let record : PTypes.PriceRecord = {
        mandiId;
        mandiName;
        district = mandiName;
        state;
        commodity;
        variety;
        minPrice;
        maxPrice;
        modalPrice;
        arrivalDate = "2025-04-24";
        source = #agmarknet;
        cachedAt = now - dayNs * (idx % 3);
      };
      tempPrices := List.push(record, tempPrices);
      idx += 1;
    };
  };

  // ── Populate seed news articles ────────────────────────────────────────────────
  do {
    let now = Time.now();
    let dayNs : Int = 24 * 60 * 60 * 1_000_000_000;
    var newsIdx : Int = 0;
    var tempNews : List.List<NTypes.NewsArticle> = List.nil();
    for ((category, title, summary, fullText, source, imageUrl, externalUrl) in seedNews.values()) {
      let article : NTypes.NewsArticle = {
        id = Int.abs(newsIdx);
        title;
        summary;
        fullText;
        category;
        source;
        imageUrl;
        publishedAt = now - dayNs * (newsIdx % 7);
        isRead = false;
        aiSummary = summary;
        externalUrl;
        timestamp = now - dayNs * (newsIdx % 7);
      };
      tempNews := List.push(article, tempNews);
      newsIdx += 1;
    };
  };

  // ── Mixin composition ─────────────────────────────────────────────────────────
  include UsersMixin(profiles, lowcRateWindows, lowcNonces, lowcRoles);
  include DetectionsMixin(detectionHistory, profiles, 0, lowcRateWindows, lowcNonces, lowcRoles);
  include PricesMixin(priceCache, profiles, 0);
  include NewsMixin(newsArticles, profiles, 0);
  include AdminMixin(profiles, detectionHistory, priceCache, lowcRateWindows, lowcNonces, lowcRoles);
  include RentalsMixin(rentalListings, rentalBookings, 0, 0);
  include WeatherMixin(weatherCache);
  include ChatbotMixin(chatHistory, lowcRateWindows, lowcNonces, lowcRoles);
  include SatelliteMixin(ndviCache);
  include PestsMixin(pestDetections, 0);
  include RecoMixin(cropRecommendations, profiles);
  include ApiHealthMixin(apiStats, profiles);
  include LowcMixin(lowcRateWindows, lowcNonces, lowcRoles);
};
