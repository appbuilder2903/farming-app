import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface PriceRecord {
    mandiId: string;
    arrivalDate: string;
    source: ApiSource;
    maxPrice: number;
    district: string;
    state: string;
    cachedAt: Timestamp;
    minPrice: number;
    commodity: string;
    variety: string;
    modalPrice: number;
    mandiName: string;
}
export type Timestamp = bigint;
export interface TransformationOutput {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface NdviEntry {
    lat: number;
    lng: number;
    source: ApiSource;
    date: string;
    healthScore: NdviHealth;
    ndviValue: number;
}
export interface DetectionEntry {
    id: bigint;
    source: ApiSource;
    userId: UserId;
    treatment: string;
    imageUrl: string;
    fertilizerRecommendation: string;
    diseaseName: string;
    timestamp: Timestamp;
    cropName: string;
    confidence: number;
    medicineRecommended: string;
    detectionType: DetectionType;
}
export interface CreateBookingInput {
    paymentMethod: string;
    endDate: string;
    totalHours: number;
    listingId: bigint;
    startDate: string;
}
export interface PestResult {
    chemicalTreatment: Array<string>;
    pestName: string;
    error?: string;
    sourceApiUsed: ApiSource;
    spraySchedule: string;
    severity: PestSeverity;
    confidence: number;
    organicTreatment: Array<string>;
}
export interface Page_1 {
    total: bigint;
    page: bigint;
    pageSize: bigint;
    items: Array<RecommendationRecord>;
}
export interface CreateDetectionInput {
    treatmentNotes: string;
    source: ApiSource;
    medicineRecommendation: string;
    imageUrl: string;
    fertilizerRecommendation: string;
    diseaseName: string;
    cropName: string;
    confidence: number;
    detectionType: DetectionType;
    aiResult: string;
}
export interface IrrigationAlert {
    alertType: IrrigationAlertType;
    message: string;
    severity: IrrigationAlertSeverity;
}
export interface Page {
    total: bigint;
    page: bigint;
    pageSize: bigint;
    items: Array<DetectionEntry>;
}
export interface ChatMessageInput {
    content: string;
    role: ChatRole;
}
export interface TransformationInput {
    context: Uint8Array;
    response: http_request_result;
}
export interface ChatMessage {
    id: bigint;
    content: string;
    userId: UserId;
    role: ChatRole;
    timestamp: Timestamp;
    modelUsed: string;
    sessionId: string;
}
export interface WeatherForecast {
    precipitation: number;
    source: ApiSource;
    date: string;
    icon: string;
    tempMax: number;
    tempMin: number;
    windSpeed: number;
    uvIndex: number;
    humidity: number;
    condition: string;
}
export interface CropRecommendation {
    inputCost: number;
    source: ApiSource;
    successRate: number;
    plantingSeason: string;
    waterRequirement: string;
    harvestSeason: string;
    marketDemand: MarketDemand;
    cropName: string;
    estimatedRevenue: number;
    profitMargin: number;
    variety: string;
    fertilizerNeeds: string;
    expectedYield: string;
}
export interface NdviTrend {
    soilMoisture?: number;
    recommendations: Array<string>;
    entries: Array<NdviEntry>;
    farmBoundary: string;
}
export interface ApiStatus {
    lastSuccessAt: bigint;
    apiName: string;
    avgResponseMs: bigint;
    isActive: boolean;
    cacheAgeHours: number;
    lastErrorAt: bigint;
    errorCount: bigint;
}
export interface RentalBooking {
    id: bigint;
    status: BookingStatus;
    paymentMethod: string;
    endDate: string;
    farmerId: UserId;
    totalHours: number;
    listingId: bigint;
    createdAt: Timestamp;
    totalCost: number;
    ownerContact: string;
    startDate: string;
}
export interface CreateNewsInput {
    title: string;
    source: string;
    publishedAt: bigint;
    fullText: string;
    summary: string;
    imageUrl: string;
    category: NewsCategory;
    aiSummary: string;
    externalUrl: string;
}
export interface UpdateUserInput {
    name?: string;
    langPref?: string;
    email?: string;
    avatarUrl?: string;
}
export interface NdviResult {
    soilMoisture?: number;
    source: string;
    ndvi: number;
    error?: string;
    healthScore: string;
}
export interface CreateUserInput {
    name: string;
    langPref: string;
    email: string;
}
export interface WeatherData {
    lat: number;
    lng: number;
    forecasts: Array<WeatherForecast>;
    soilMoisture?: number;
    alerts: Array<IrrigationAlert>;
    cachedAt: Timestamp;
    location: string;
    airQuality?: number;
}
export interface PestEntry {
    id: bigint;
    chemicalTreatment: Array<string>;
    source: ApiSource;
    userId: UserId;
    pestName: string;
    imageUrl: string;
    timestamp: Timestamp;
    spraySchedule: string;
    severity: PestSeverity;
    organicTreatment: Array<string>;
}
export interface CreateListingInput {
    lat: number;
    lng: number;
    dailyRate: number;
    hourlyRate: number;
    equipmentType: EquipmentType;
    description: string;
    specs: string;
    ownerContact: string;
    locationName: string;
    photos: Array<string>;
}
export interface RentalListing {
    id: bigint;
    lat: number;
    lng: number;
    status: ListingStatus;
    dailyRate: number;
    ownerId: UserId;
    createdAt: Timestamp;
    hourlyRate: number;
    equipmentType: EquipmentType;
    description: string;
    available: boolean;
    specs: string;
    ownerContact: string;
    rating: number;
    locationName: string;
    photos: Array<string>;
}
export interface http_header {
    value: string;
    name: string;
}
export interface http_request_result {
    status: bigint;
    body: Uint8Array;
    headers: Array<http_header>;
}
export interface UserProfilePublic {
    id: UserId;
    name: string;
    createdAt: Timestamp;
    role: Role;
    langPref: string;
    email: string;
    avatarUrl: string;
    lastLogin: Timestamp;
}
export type UserId = Principal;
export interface RecommendationRequest {
    region: string;
    waterAvailability: string;
    farmSize: number;
    soilType: string;
    temperature: number;
    season: string;
    rainfallMm: bigint;
    budget: number;
}
export interface RecommendationRecord {
    id: string;
    region: string;
    waterAvailability: string;
    farmSize: number;
    soilType: string;
    temperature: number;
    userId: UserId;
    recommendations: Array<CropRecommendation>;
    createdAt: Timestamp;
    season: string;
    sources: Array<string>;
    rainfallMm: bigint;
    budget: number;
}
export interface PriceAnomaly {
    currentPrice: number;
    mandiId: string;
    swingPercent: number;
    timestamp: Timestamp;
    commodity: string;
    previousPrice: number;
}
export interface DetectionResult {
    name: string;
    treatment: string;
    description: string;
    sourceApiUsed: ApiSource;
    confidence: number;
    prevention: string;
    medicineRecommended: string;
}
export interface NewsArticle {
    id: bigint;
    title: string;
    source: string;
    publishedAt: bigint;
    fullText: string;
    isRead: boolean;
    summary: string;
    imageUrl: string;
    timestamp: Timestamp;
    category: NewsCategory;
    aiSummary: string;
    externalUrl: string;
}
export interface CreatePriceInput {
    mandiId: string;
    arrivalDate: string;
    source: ApiSource;
    maxPrice: number;
    district: string;
    state: string;
    minPrice: number;
    commodity: string;
    variety: string;
    modalPrice: number;
    mandiName: string;
}
export interface ChatResponse {
    model: string;
    error?: string;
    message: string;
}
export interface UserStats {
    totalDetections: bigint;
    userId: UserId;
    totalChatMessages: bigint;
    totalPriceQueries: bigint;
}
export interface ApiHealthReport {
    generatedAt: bigint;
    statuses: Array<ApiStatus>;
}
export enum ApiSource {
    imd = "imd",
    visualCrossing = "visualCrossing",
    farmonaut = "farmonaut",
    inaturalist = "inaturalist",
    bhashini = "bhashini",
    newsApi = "newsApi",
    myGov = "myGov",
    openai = "openai",
    openStreetMap = "openStreetMap",
    apeda = "apeda",
    weatherbit = "weatherbit",
    alphaVantage = "alphaVantage",
    googleTranslate = "googleTranslate",
    nasaEarthdata = "nasaEarthdata",
    pmKisan = "pmKisan",
    enam = "enam",
    groq = "groq",
    oxlo = "oxlo",
    worldBank = "worldBank",
    agmarknet = "agmarknet",
    openWeatherMap = "openWeatherMap",
    libretranslate = "libretranslate",
    openMeteo = "openMeteo",
    cropHealth = "cropHealth",
    tomorrowIo = "tomorrowIo",
    pibRss = "pibRss",
    plantId = "plantId",
    longcat = "longcat",
    gnews = "gnews",
    gemini = "gemini",
    perplexity = "perplexity",
    isroBhuvan = "isroBhuvan",
    bytez = "bytez",
    sentinelHub = "sentinelHub",
    dataGovIn = "dataGovIn",
    unknown_ = "unknown",
    openrouter = "openrouter",
    googleMaps = "googleMaps",
    indicTrans2 = "indicTrans2",
    googleNews = "googleNews",
    soilGrids = "soilGrids",
    plantnet = "plantnet"
}
export enum BookingStatus {
    cancelled = "cancelled",
    pending = "pending",
    completed = "completed",
    confirmed = "confirmed"
}
export enum ChatRole {
    user = "user",
    sysPrompt = "sysPrompt",
    assistant = "assistant"
}
export enum DetectionType {
    pest = "pest",
    disease = "disease"
}
export enum EquipmentType {
    other = "other",
    pump = "pump",
    sprayer = "sprayer",
    seeder = "seeder",
    harvester = "harvester",
    tractor = "tractor",
    thresher = "thresher"
}
export enum IrrigationAlertSeverity {
    warning = "warning",
    danger = "danger",
    info = "info"
}
export enum IrrigationAlertType {
    irrigate = "irrigate",
    skip = "skip",
    urgent = "urgent"
}
export enum ListingStatus {
    active = "active",
    inactive = "inactive"
}
export enum LowcError {
    TimestampOutOfRange = "TimestampOutOfRange",
    DuplicateRequest = "DuplicateRequest",
    Unauthorized = "Unauthorized",
    RateLimitExceeded = "RateLimitExceeded"
}
export enum MarketDemand {
    low = "low",
    high = "high",
    medium = "medium"
}
export enum NdviHealth {
    normal = "normal",
    poor = "poor",
    stressed = "stressed"
}
export enum NewsCategory {
    pestAlerts = "pestAlerts",
    markets = "markets",
    schemes = "schemes",
    pestAlert = "pestAlert",
    general = "general",
    government = "government",
    weather = "weather"
}
export enum PestSeverity {
    mild = "mild",
    dangerous = "dangerous",
    moderate = "moderate"
}
export enum Role {
    admin = "admin",
    guest = "guest",
    farmer = "farmer"
}
export interface backendInterface {
    addDetection(input: CreateDetectionInput, nonce: string, timestamp: bigint): Promise<{
        __kind__: "ok";
        ok: DetectionEntry;
    } | {
        __kind__: "err";
        err: string;
    }>;
    adminGetAllDetections(page: bigint, pageSize: bigint): Promise<Page>;
    adminGetAnomalies(): Promise<Array<PriceAnomaly>>;
    adminGetStats(): Promise<{
        farmerCount: bigint;
        detectionCount: bigint;
    }>;
    adminListFarmers(): Promise<Array<UserProfilePublic>>;
    adminSetRole(targetId: UserId, role: Role, nonce: string, timestamp: bigint): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    analyzeDisease(imageData: Uint8Array, cropName: string, nonce: string, timestamp: bigint): Promise<{
        __kind__: "ok";
        ok: DetectionResult;
    } | {
        __kind__: "err";
        err: string;
    }>;
    chatbotTransform(input: TransformationInput): Promise<TransformationOutput>;
    checkIdempotency(nonce: string, timestamp: bigint): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: LowcError;
    }>;
    clearChatHistory(nonce: string, timestamp: bigint): Promise<boolean>;
    createBooking(input: CreateBookingInput): Promise<{
        __kind__: "ok";
        ok: RentalBooking;
    } | {
        __kind__: "err";
        err: string;
    }>;
    createCropRecommendation(input: RecommendationRequest): Promise<RecommendationRecord>;
    createListing(input: CreateListingInput): Promise<{
        __kind__: "ok";
        ok: RentalListing;
    } | {
        __kind__: "err";
        err: string;
    }>;
    createProfile(input: CreateUserInput, nonce: string, timestamp: bigint): Promise<{
        __kind__: "ok";
        ok: UserProfilePublic;
    } | {
        __kind__: "err";
        err: string;
    }>;
    deleteMyProfile(nonce: string, timestamp: bigint): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    detectionsTransform(input: TransformationInput): Promise<TransformationOutput>;
    fetchLiveNews(): Promise<{
        __kind__: "ok";
        ok: bigint;
    } | {
        __kind__: "err";
        err: string;
    }>;
    fetchLivePrices(): Promise<{
        __kind__: "ok";
        ok: bigint;
    } | {
        __kind__: "err";
        err: string;
    }>;
    getAllActiveListings(): Promise<Array<RentalListing>>;
    getAllCropRecommendations(page: bigint, pageSize: bigint): Promise<Page_1>;
    getAllLatestPrices(): Promise<Array<PriceRecord>>;
    getAllNews(): Promise<Array<NewsArticle>>;
    getApiHealthReport(): Promise<ApiHealthReport>;
    getApiStatus(apiName: string): Promise<ApiStatus | null>;
    getAvailableMarkets(): Promise<Array<string>>;
    getBookingsByListing(listingId: bigint): Promise<Array<RentalBooking>>;
    getCachedNdvi(lat: number, lng: number): Promise<NdviTrend | null>;
    getCachedWeather(lat: number, lng: number): Promise<WeatherData | null>;
    getChatHistory(): Promise<Array<ChatMessage>>;
    getDetectionsByCrop(cropName: string, page: bigint, pageSize: bigint): Promise<Page>;
    getDetectionsByUser(userId: UserId, page: bigint, pageSize: bigint): Promise<Page>;
    getLatestNews(): Promise<Array<NewsArticle>>;
    getListing(id: bigint): Promise<RentalListing | null>;
    getMyBookings(): Promise<Array<RentalBooking>>;
    getMyCropRecommendations(page: bigint, pageSize: bigint): Promise<Page_1>;
    getMyDetections(page: bigint, pageSize: bigint): Promise<Page>;
    getMyListings(): Promise<Array<RentalListing>>;
    getMyPestDetections(): Promise<Array<PestEntry>>;
    getMyProfile(): Promise<UserProfilePublic | null>;
    getMyStats(): Promise<UserStats | null>;
    getNdviData(lat: number, lng: number): Promise<NdviResult>;
    getNewsByCategory(category: NewsCategory): Promise<Array<NewsArticle>>;
    getNewsBySource(source: string): Promise<Array<NewsArticle>>;
    getPrices(mandiId: string, commodity: string): Promise<Array<PriceRecord>>;
    getPricesByCommodity(commodity: string): Promise<Array<PriceRecord>>;
    getProfile(userId: UserId): Promise<UserProfilePublic | null>;
    getWeatherForecast(lat: number, lng: number): Promise<{
        __kind__: "ok";
        ok: WeatherData;
    } | {
        __kind__: "err";
        err: string;
    }>;
    identifyPest(imageBase64: string, mimeType: string): Promise<PestResult>;
    newsTransform(input: TransformationInput): Promise<TransformationOutput>;
    pestsTransform(input: TransformationInput): Promise<TransformationOutput>;
    pricesTransform(input: TransformationInput): Promise<TransformationOutput>;
    recoTransform(input: TransformationInput): Promise<TransformationOutput>;
    recommendCropsAi(input: RecommendationRequest): Promise<RecommendationRecord>;
    recordApiError(apiName: string): Promise<void>;
    recordApiSuccess(apiName: string, responseMs: bigint): Promise<void>;
    resetApiStats(): Promise<{
        __kind__: "ok";
        ok: null;
    } | {
        __kind__: "err";
        err: string;
    }>;
    satelliteTransform(input: TransformationInput): Promise<TransformationOutput>;
    sendChatMessage(message: string, history: Array<ChatMessageInput>, nonce: string, timestamp: bigint): Promise<ChatResponse>;
    setListingStatus(id: bigint, status: ListingStatus): Promise<boolean>;
    updateBookingStatus(bookingId: bigint, status: BookingStatus): Promise<boolean>;
    updateMyProfile(input: UpdateUserInput, nonce: string, timestamp: bigint): Promise<{
        __kind__: "ok";
        ok: UserProfilePublic;
    } | {
        __kind__: "err";
        err: string;
    }>;
    upsertArticle(input: CreateNewsInput): Promise<{
        __kind__: "ok";
        ok: NewsArticle;
    } | {
        __kind__: "err";
        err: string;
    }>;
    upsertNews(input: CreateNewsInput): Promise<{
        __kind__: "ok";
        ok: NewsArticle;
    } | {
        __kind__: "err";
        err: string;
    }>;
    upsertPrice(input: CreatePriceInput): Promise<{
        __kind__: "ok";
        ok: PriceRecord;
    } | {
        __kind__: "err";
        err: string;
    }>;
    weatherTransform(input: TransformationInput): Promise<TransformationOutput>;
}
