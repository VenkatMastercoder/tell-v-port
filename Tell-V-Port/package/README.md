# StreetMall E-commerce Mobile App

🎉 **StreetMall** is a mobile e-commerce platform built using React Native Expo. This application provides a seamless shopping experience for users with features like user authentication, product listings, cart management, and secure payments.

## 📱 Features

- User Authentication (Login/Register via OTP)
- Product Browsing and Search
- Wishlist Management
- Shopping Cart
- Payment Integration
- Order Tracking
- Profile Management
- Team Management
- Earning Tracking

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js (v14.x or higher)
- npm
- Expo CLI: Install globally using `npm install -g expo-cli`
- Android Studio (for Android development)
- Xcode (for iOS development)

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/yourusername/smcommerce-ecommerce.git
   cd smcommerce-ecommerce
   
2.	Install dependencies:

    ```bash
    npm install
    ```
    
### Running the App

  ## For Android
  Make sure you have an Android emulator running or a device connected
  
  ```bash
  npm run android
  ```

  ## For Android
  Make sure you have an Android emulator running or a device connected.

  ```bash
  npm run android
  ```

### 📂 Project Structure
```
├── android/                # Android native code
├── ios/                    # iOS native code
├── src/                    # Main source code
│   ├── components/         # Reusable components
│   ├── navigation/         # Navigation setup
│   ├── screens/            # Application screens
│   ├── store/              # Redux or Zustand store
│   ├── api/                # API services and queries
│   └── constants/          # Constants like colors and styles
├── assets/                 # Images, fonts, and other assets
├── app.json                # App configuration
└── README.md               # Project documentation
```

### 🔧 Tech Stack
- React Native - Framework for building cross-platform apps
- Redux / Zustand - State management
- TanStack Query - Data fetching and caching
- Razorpay - Payment gateway integration
- Firebase - push notifications
- Mixpanel - App Analytics [ Turn data into decisions ]
- Axios - HTTP client for API calls

