"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g;
    return g = { next: verb(0), "throw": verb(1), "return": verb(2) }, typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var client_1 = require("@prisma/client");
var prisma = new client_1.PrismaClient();
function main() {
    return __awaiter(this, void 0, void 0, function () {
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log('Seeding database...');
                    // Seed Platforms
                    return [4 /*yield*/, prisma.platform.createMany({
                            data: [
                                {
                                    platform_id: 'platform-001',
                                    type: 'Platform',
                                    platform_name: 'Platform 1',
                                    platform_lastest_train_name: 'Rajdhani Express',
                                    platform_lastest_train_number: '12345',
                                    platform_location_description: 'Near Gate A',
                                    platform_location_latitude: '28.6139',
                                    platform_location_longitude: '77.2090',
                                    train_from: 'Delhi',
                                    train_to: 'Mumbai',
                                    next_train: 'Rajdhani Express',
                                    arrival_time: '12:30 PM',
                                    departure_time: '1:00 PM'
                                },
                                {
                                    platform_id: 'platform-002',
                                    type: 'Platform',
                                    platform_name: 'Platform 2',
                                    platform_lastest_train_name: 'Shatabdi Express',
                                    platform_lastest_train_number: '67890',
                                    platform_location_description: 'Near Gate B',
                                    platform_location_latitude: '28.6145',
                                    platform_location_longitude: '77.2095',
                                    train_from: 'Chennai',
                                    train_to: 'Kolkata',
                                    next_train: 'Shatabdi Express',
                                    arrival_time: '3:00 PM',
                                    departure_time: '3:30 PM'
                                }
                            ]
                        })];
                case 1:
                    // Seed Platforms
                    _a.sent();
                    // Seed Emergency Categories
                    return [4 /*yield*/, prisma.emergencyCategory.createMany({
                            data: [
                                {
                                    id: 'emergency-cat-001',
                                    name: 'Medical Emergencies',
                                    type: 'Emergency',
                                    description: 'Health-related incidents requiring immediate attention.',
                                    icon: 'medical.png'
                                },
                                {
                                    id: 'emergency-cat-003',
                                    name: 'Fire Emergencies',
                                    type: 'Emergency',
                                    description: 'Fire-related incidents at platforms or station premises.',
                                    icon: 'fire.png'
                                }
                            ]
                        })];
                case 2:
                    // Seed Emergency Categories
                    _a.sent();
                    // Seed Emergency Details
                    return [4 /*yield*/, prisma.emergencyDetail.createMany({
                            data: [
                                {
                                    id: 'emergency-detail-001',
                                    name: 'First Aid Room',
                                    location_description: 'Platform 2, Near Gate A',
                                    location_corianates: '28.6139, 77.2090',
                                    contact: '+91-1234567890',
                                    availability: '24/7',
                                    categoryId: 'emergency-cat-001'
                                },
                                {
                                    id: 'emergency-detail-003',
                                    name: 'Fire Extinguishers',
                                    location_description: 'Every Platform',
                                    location_corianates: 'N/A',
                                    contact: null,
                                    availability: '24/7',
                                    categoryId: 'emergency-cat-003'
                                }
                            ]
                        })];
                case 3:
                    // Seed Emergency Details
                    _a.sent();
                    // Seed Amenity Categories
                    return [4 /*yield*/, prisma.amenityCategory.createMany({
                            data: [
                                {
                                    id: 'amenity-cat-001',
                                    name: 'Cloak Room',
                                    description: 'Secure luggage storage facilities.',
                                    icon: 'cloakroom.png',
                                    type: 'CLOAK_ROOM',
                                },
                                {
                                    id: 'amenity-cat-002',
                                    name: 'Counters',
                                    description: 'Ticket booking and information counters.',
                                    icon: 'counter.png',
                                    type: 'COUNTER',
                                },
                                {
                                    id: 'amenity-cat-003',
                                    name: 'Restrooms',
                                    description: 'Toilets and washroom facilities.',
                                    icon: 'restroom.png',
                                    type: 'RESTROOM',
                                },
                                {
                                    id: 'amenity-cat-004',
                                    name: 'Food Courts',
                                    description: 'Dining options available for passengers.',
                                    icon: 'foodcourt.png',
                                    type: 'FOOD_COURT',
                                },
                                {
                                    id: 'amenity-cat-005',
                                    name: 'Parking',
                                    description: 'Parking facilities for vehicles.',
                                    icon: 'parking.png',
                                    type: 'PARKING',
                                },
                            ],
                        })];
                case 4:
                    // Seed Amenity Categories
                    _a.sent();
                    // Seed Amenity Details
                    return [4 /*yield*/, prisma.amenityDetail.createMany({
                            data: [
                                {
                                    id: 'amenity-detail-001',
                                    name: 'Cloak Room A',
                                    location_description: 'Platform 1, Near Entrance',
                                    location_corianates: '28.6141, 77.2092',
                                    description: 'Luggage storage facility.',
                                    availability: '6:00 AM - 10:00 PM',
                                    contact: '+91-1234567890',
                                    categoryId: 'amenity-cat-001',
                                },
                                {
                                    id: 'amenity-detail-002',
                                    name: 'Cloak Room B',
                                    location_description: 'Platform 2, Near Waiting Area',
                                    location_corianates: '28.6142, 77.2093',
                                    description: 'Secure luggage storage.',
                                    availability: '6:00 AM - 10:00 PM',
                                    contact: '+91-1234567891',
                                    categoryId: 'amenity-cat-001',
                                },
                                {
                                    id: 'amenity-detail-003',
                                    name: 'Cloak Room C',
                                    location_description: 'Platform 3, Near Exit',
                                    location_corianates: '28.6143, 77.2094',
                                    description: 'Storage for travelers.',
                                    availability: '6:00 AM - 10:00 PM',
                                    contact: '+91-1234567892',
                                    categoryId: 'amenity-cat-001',
                                },
                                {
                                    id: 'amenity-detail-004',
                                    name: 'Pizza Corner',
                                    location_description: 'Food Court Area A',
                                    location_corianates: '28.6146, 77.2097',
                                    description: 'Delicious pizzas and snacks.',
                                    availability: '9:00 AM - 9:00 PM',
                                    contact: '+91-9876543210',
                                    categoryId: 'amenity-cat-004',
                                },
                                {
                                    id: 'amenity-detail-005',
                                    name: 'Burger Joint',
                                    location_description: 'Food Court Area B',
                                    location_corianates: '28.6147, 77.2098',
                                    description: 'Tasty burgers and drinks.',
                                    availability: '9:00 AM - 9:00 PM',
                                    contact: '+91-9876543211',
                                    categoryId: 'amenity-cat-004',
                                }
                            ]
                        })];
                case 5:
                    // Seed Amenity Details
                    _a.sent();
                    console.log('Database seeding completed.');
                    return [2 /*return*/];
            }
        });
    });
}
main()
    .catch(function (e) {
    console.error('Error during seeding:', e);
    process.exit(1);
})
    .finally(function () { return __awaiter(void 0, void 0, void 0, function () {
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0: return [4 /*yield*/, prisma.$disconnect()];
            case 1:
                _a.sent();
                return [2 /*return*/];
        }
    });
}); });
