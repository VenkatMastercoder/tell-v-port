import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Seed Platforms
  await prisma.platform.createMany({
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
  });

  // Seed Emergency Categories
  await prisma.emergencyCategory.createMany({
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
  });

  // Seed Emergency Details
  await prisma.emergencyDetail.createMany({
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
  });

  // Seed Amenity Categories
  await prisma.amenityCategory.createMany({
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
  });

  // Seed Amenity Details
  await prisma.amenityDetail.createMany({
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
  });

  console.log('Database seeding completed.');
}

main()
  .catch((e) => {
    console.error('Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
