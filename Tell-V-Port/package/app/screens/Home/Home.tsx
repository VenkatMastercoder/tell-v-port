import React, { useEffect, useState, useRef } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, TouchableOpacity, Modal, TextInput, Alert, SafeAreaView } from 'react-native';
import WebView from 'react-native-webview';
import { useStationMapStore } from '../../store/useStationMapStore';

interface QRCodeData {
  type: string;
  coordinates: [number, number]; // [latitude, longitude]
}

const OpenStreetMapComponent: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [showManualEntry, setShowManualEntry] = useState(false);
  const [coordinates, setCoordinates] = useState<string>('');
  const [facilityType, setFacilityType] = useState<string>('');
  const webViewRef = useRef<WebView>(null);
  
  // Get map data and selected destination from store
  const mapData = useStationMapStore((state) => state.mapData);
  const selectedDestination = useStationMapStore((state) => state.selectedDestination);
  const setMapData = useStationMapStore((state) => state.setMapData);

  // Add a state for tracking map load failures
  const [mapLoadFailed, setMapLoadFailed] = useState(false);

  // Add a state to track if we've already injected map data
  const [mapDataInjected, setMapDataInjected] = useState(false);

  // Load map data when component mounts
  useEffect(() => {
    console.log('Fetching map data...');
    fetch('https://tell-v-port-production.up.railway.app/v1/app/map?map_type=MAP2D') 
      .then(response => {
        console.log('Map API response received:', response.status);
        return response.json();
      })
      .then(data => {
        console.log('Map data received:', data ? 'yes' : 'no', 
                    'data object:', data ? Object.keys(data) : 'none',
                    'data.data:', data && data.data ? 'exists' : 'missing',
                    'map_full_json:', data && data.data && data.data.map_full_json ? 'exists' : 'missing');
        
        if (data && data.data && data.data.map_full_json) {
          console.log('Map data structure:', JSON.stringify(data.data.map_full_json).substring(0, 100) + '...');
          setMapData(data.data.map_full_json);
          console.log('Map data stored in Zustand store');
        } else {
          console.error('Invalid map data structure:', data);
        }
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching GeoJSON:', error);
        setLoading(false);
      });
  }, []);

  // Effect that runs when selectedDestination changes
  useEffect(() => {
    if (selectedDestination && webViewRef.current) {
      console.log('Setting destination in WebView:', selectedDestination);
      // Inject JavaScript to set the destination in the WebView
      webViewRef.current.injectJavaScript(`
        if (typeof setDestination === 'function') {
          setDestination("${selectedDestination}");
        } else {
          console.error('setDestination function not found in WebView');
        }
        true;
      `);
    }
  }, [selectedDestination]);

  // Modify the useEffect that injects map data to use the flag
  useEffect(() => {
    if (mapData && webViewRef.current && !mapDataInjected) {
      console.log('Injecting map data into WebView...');
      // Safely stringify the map data for injection
      const safeMapDataString = JSON.stringify(mapData)
        .replace(/\\/g, "\\\\")
        .replace(/"/g, '\\"')
        .replace(/\n/g, "\\n");
        
      setTimeout(() => {
        webViewRef.current?.injectJavaScript(`
          console.log('Map data injection received');
          try {
            const parsedData = JSON.parse("${safeMapDataString}");
            window.mapDataReceived(parsedData);
            console.log('Map data successfully processed');
          } catch(e) {
            console.error('Error processing map data:', e);
            window.ReactNativeWebView.postMessage('MAP_ERROR: ' + e.message);
          }
          true;
        `);
        setMapDataInjected(true);
      }, 1000); // Wait for WebView to be fully initialized
    }
  }, [mapData, mapDataInjected]);

  // Add a timeout to detect if the map fails to load
  useEffect(() => {
    if (loading) {
      // Set a timeout to mark the map as failed if it takes too long to load
      const timeoutId = setTimeout(() => {
        if (loading) {
          console.error('Map loading timeout - marking as failed');
          setLoading(false);
          setMapLoadFailed(true);
        }
      }, 15000); // 15 seconds timeout
      
      return () => clearTimeout(timeoutId);
    }
  }, [loading]);

  // Function to handle manually entered coordinates
  const handleManualEntry = () => {
    if (!coordinates) {
      Alert.alert('Error', 'Please enter coordinates');
      return;
    }

    try {
      const parts = coordinates.split(',');
      if (parts.length !== 2) {
        Alert.alert('Error', 'Coordinates should be in format: latitude,longitude');
        return;
      }

      const lat = parseFloat(parts[0].trim());
      const lng = parseFloat(parts[1].trim());

      if (isNaN(lat) || isNaN(lng)) {
        Alert.alert('Error', 'Invalid coordinates format');
        return;
      }

      navigateToCoordinates([lat, lng], facilityType);
      setShowManualEntry(false);
      setCoordinates('');
      setFacilityType('');
    } catch (error) {
      Alert.alert('Error', 'Failed to process coordinates');
    }
  };

  // Function to navigate to coordinates
  const navigateToCoordinates = (coordinates: [number, number], facilityType: string = '') => {
    if (webViewRef.current) {
      webViewRef.current.injectJavaScript(`
        if (window.navigateToCoordinates) {
          window.navigateToCoordinates(${coordinates[0]}, ${coordinates[1]}, "${facilityType}");
        }
        true;
      `);
    }
  };

  // Example of calling with the provided QR code data
  const handleDemoQRScan = () => {
    navigateToCoordinates([16.654044, 74.262361], "restroom");
  };

  // Modify handleWebViewLoaded to use the flag
  const handleWebViewLoaded = () => {
    console.log('handleWebViewLoaded called, has map data:', !!mapData);
    
    // When WebView is fully loaded, inject map data if available
    if (mapData && webViewRef.current && !mapDataInjected) {
      console.log('Map data available, injecting into loaded WebView...');
      const safeMapDataString = JSON.stringify(mapData)
        .replace(/\\/g, "\\\\")
        .replace(/"/g, '\\"')
        .replace(/\n/g, "\\n");
        
      webViewRef.current.injectJavaScript(`
        console.log('Map data injection received on load');
        try {
          const parsedData = JSON.parse("${safeMapDataString}");
          window.mapDataReceived(parsedData);
          console.log('Map data successfully processed on load');
        } catch(e) {
          console.error('Error processing map data on load:', e);
          window.ReactNativeWebView.postMessage('MAP_ERROR: ' + e.message);
        }
        true;
      `);
      
      setMapDataInjected(true);
      
      // Now check if we have a selected destination
      if (selectedDestination) {
        setTimeout(() => {
          webViewRef.current?.injectJavaScript(`
            if (typeof setDestination === 'function') {
              setDestination("${selectedDestination}");
            }
            true;
          `);
        }, 1500); // Additional delay to ensure map is initialized
      }
    }
  };

  // Modify the WebView onError handler to set the mapLoadFailed state
  const handleWebViewError = (error: any) => {
    console.error('WebView error:', error.nativeEvent);
    setLoading(false);
    setMapLoadFailed(true);
    
    // Display an error message to the user
    Alert.alert(
      "Map Error",
      "There was a problem loading the map component. Please try again.",
      [{ text: "OK" }]
    );
  };

  // Add a reload function for when map fails
  const handleReloadMap = () => {
    setLoading(true);
    setMapLoadFailed(false);
    
    // Re-fetch the map data
    fetch('https://tell-v-port-production.up.railway.app/v1/app/map?map_type=MAP2D') 
      .then(response => {
        console.log('Map API response received:', response.status);
        return response.json();
      })
      .then(data => {
        if (data && data.data && data.data.map_full_json) {
          setMapData(data.data.map_full_json);
          console.log('Map data reloaded and stored in Zustand store');
        } else {
          console.error('Invalid map data structure on reload:', data);
          setMapLoadFailed(true);
        }
        setLoading(false);
      })
      .catch(error => {
        console.error('Error fetching GeoJSON on reload:', error);
        setLoading(false);
        setMapLoadFailed(true);
      });
  };

  const mapHtml = `
    <html>
      <head>
        <meta name='viewport' content='width=device-width, initial-scale=1.0'>
        <link rel='stylesheet' href='https://unpkg.com/leaflet/dist/leaflet.css'/>
        <script src='https://unpkg.com/leaflet/dist/leaflet.js'></script>
        <style>
          #map {
            width: 100%;
            height: 100vh;
          }
          .route-info {
            position: fixed;
            top: 10px;
            right: 10px;
            background: white;
            padding: 10px;
            border-radius: 5px;
            box-shadow: 0 2px 5px rgba(0,0,0,0.2);
            z-index: 1000;
          }
          .route-info-content {
            display: flex;
            align-items: center;
            justify-content: space-between;
          }
          .clear-button {
            padding: 5px 10px;
            background: #f0f0f0;
            border: none;
            border-radius: 3px;
            margin-left: 10px;
            cursor: pointer;
          }
          #errorOverlay {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            background: rgba(255,0,0,0.7);
            color: white;
            padding: 10px;
            text-align: center;
            font-weight: bold;
            z-index: 2000;
            display: none;
          }
        </style>
      </head>
      <body>
        <div id='map'></div>
        <div id='errorOverlay'></div>
        <div id='routeInfo' class='route-info' style='display: none;'>
          <div class='route-info-content'>
            <span id='destinationText'></span>
            <button class='clear-button' onclick='clearDestination()'>Clear</button>
          </div>
        </div>
        <script>
          // Set up error handling
          window.onerror = function(message, source, lineno, colno, error) {
            console.error('JS Error:', message, 'at', source, lineno, colno);
            
            const errorDiv = document.getElementById('errorOverlay');
            errorDiv.style.display = 'block';
            errorDiv.textContent = 'Map Error: ' + message;
            
            // Send error to React Native
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage('MAP_ERROR: ' + message);
            }
            
            return true; // Prevent default error handling
          };
          
          console.log = function(...args) {
            const message = args.map(arg => {
              if (typeof arg === 'object') {
                try {
                  return JSON.stringify(arg);
                } catch(e) {
                  return arg.toString();
                }
              }
              return arg;
            }).join(' ');
            
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage('CONSOLE_LOG: ' + message);
            }
          };
          
          console.error = function(...args) {
            const message = args.map(arg => {
              if (typeof arg === 'object') {
                try {
                  return JSON.stringify(arg);
                } catch(e) {
                  return arg.toString();
                }
              }
              return arg;
            }).join(' ');
            
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage('CONSOLE_ERROR: ' + message);
            }
          };
          
          try {
            // Initialize the map
            console.log('Initializing map...');
            var map = L.map('map').setView([16.654916, 74.261988], 18);
            var markers = {};
            var pathLayer = null;
            var mapData = null;
            var selectedDestination = null;
            var destinationMarker = null;
            var routeInfoElement = document.getElementById('routeInfo');
            var kiosk = L.latLng(16.6542012, 74.261985);

            // Add the OpenStreetMap tile layer
            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
              attribution: '© OpenStreetMap contributors'
            }).addTo(map);
            
            console.log('Map initialized successfully');
            
            // Signal to React Native that the map is ready
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage('MAP_INITIALIZED');
            }
            
            function getFacilityIcon(facilityType) {
              const icons = {
                platform: '🚉', entrance: '🚪', exit: '🚪', ticket_counter: '🎫', 
                restroom: '🚻', food_court: '🍽️', information_desk: 'ℹ️', parking: '🅿️',
                stairs: '🪜', elevator: '⬆️', cloakroom: '🧳', default: '📍'
              };
              return icons[facilityType] || icons.default;
            }

            function createCustomIcon(iconContent, highlighted = false) {
              const bgColor = highlighted ? '#FF4500' : '#2F2F8F';
              const size = highlighted ? 40 : 32;
              return L.divIcon({
                html: '<div style="background-color: ' + bgColor + '; color: white; width: ' + size + 'px; height: ' + size + 'px; display: flex; align-items: center; justify-content: center; border-radius: 50%; font-size: 16px;">' 
                + iconContent + '</div>',
                className: 'custom-facility-icon',
                iconSize: [size, size],
                iconAnchor: [size/2, size/2],
                popupAnchor: [0, -size/2]
              });
            }
            
            // Function to find a facility near given coordinates
            function findFacilityNearCoordinates(lat, lng, type) {
              if (!mapData) return null;
              
              const targetPoint = L.latLng(lat, lng);
              let closestFacility = null;
              let closestDistance = Infinity;
              
              mapData.features.forEach(feature => {
                if (feature.properties.type === 'facility') {
                  // If type is specified, check if facility type matches
                  if (type && feature.properties.facilityType.toLowerCase() !== type.toLowerCase()) {
                    return;
                  }
                  
                  const facilityCoords = feature.geometry.coordinates;
                  const facilityLatLng = L.latLng(facilityCoords[1], facilityCoords[0]);
                  const distance = targetPoint.distanceTo(facilityLatLng);
                  
                  if (distance < closestDistance) {
                    closestDistance = distance;
                    closestFacility = feature;
                  }
                }
              });
              
              return closestFacility;
            }
            
            // Function to handle QR code coordinates and navigate to them
            function navigateToCoordinates(lat, lng, facilityType = '') {
              console.log('Navigating to coordinates:', lat, lng, 'Type:', facilityType);
              
              // Clear previous destination if any
              clearDestination();
              
              // Create a marker for the scanned location
              const destLatLng = L.latLng(lat, lng);
              
              // First try to find a matching facility
              const facility = findFacilityNearCoordinates(lat, lng, facilityType);
              
              if (facility) {
                // If we found a facility near these coordinates, use its name as destination
                console.log('Found facility near coordinates:', facility.properties.name);
                setDestination(facility.properties.name);
              } else {
                // If no facility found, just show a route to these coordinates
                
                // Add a destination marker
                if (destinationMarker) map.removeLayer(destinationMarker);
                
                destinationMarker = L.marker(destLatLng, {
                  icon: createCustomIcon(getFacilityIcon(facilityType || 'default'), true)
                }).addTo(map);
                
                destinationMarker.bindPopup(
                  '<div><strong>QR Destination</strong><br>' +
                  (facilityType ? 'Type: ' + facilityType + '<br>' : '') +
                  'Coordinates: ' + lat + ', ' + lng + '</div>'
                ).openPopup();
                
                // Show route info
                document.getElementById('destinationText').textContent = 'Route to QR location';
                routeInfoElement.style.display = 'block';
                
                // Draw a direct line from kiosk to destination
                if (pathLayer) map.removeLayer(pathLayer);
                
                pathLayer = L.polyline([
                  [kiosk.lat, kiosk.lng],
                  [lat, lng]
                ], {
                  color: '#0066FF',
                  weight: 4,
                  opacity: 0.8,
                  dashArray: '8, 8'
                }).addTo(map);
                
                // Fit map to show both points
                map.fitBounds([
                  [kiosk.lat, kiosk.lng],
                  [lat, lng]
                ], {
                  padding: [50, 50]
                });
              }
            }

            function matchesDestination(pathEndPoint, destinationName) {
              // Case-insensitive matching with partial name support
              if (!pathEndPoint || !destinationName) return false;
              
              const endPoint = pathEndPoint.toLowerCase();
              const dest = destinationName.toLowerCase();
              
              return endPoint === dest || 
                    endPoint.includes(dest) || 
                    dest.includes(endPoint) ||
                    (endPoint === "restroom" && dest.includes("restroom")) ||
                    (dest === "restroom" && endPoint.includes("restroom"));
            }

            function getSelectedPath() {
              if (!selectedDestination || !mapData) return null;
              
              // Find all paths that could lead to the destination
              const matchingPaths = mapData.features.filter(feature => 
                feature.properties.type === "path" && 
                matchesDestination(feature.properties.endPoint, selectedDestination)
              );
              
              console.log('Found paths for', selectedDestination, ':', matchingPaths.length);
              
              if (matchingPaths.length === 0) {
                // If no exact match, try more relaxed matching
                return {
                  type: "FeatureCollection",
                  features: mapData.features.filter(feature => 
                    feature.properties.type === "path" && 
                    (feature.properties.endPoint.toLowerCase().includes(selectedDestination.toLowerCase().split(' ')[0]) ||
                     selectedDestination.toLowerCase().includes(feature.properties.endPoint.toLowerCase().split(' ')[0]))
                  )
                };
              }
              
              return {
                type: "FeatureCollection",
                features: matchingPaths
              };
            }

            function setDestination(destination) {
              console.log('Setting destination to:', destination);
              selectedDestination = destination;
              
              // Notify React Native
              window.ReactNativeWebView.postMessage('DESTINATION_SELECTED:' + destination);
              
              // Show route info
              document.getElementById('destinationText').textContent = 'Route to: ' + destination;
              routeInfoElement.style.display = 'block';
              
              // Remove existing path layer
              if (pathLayer) {
                map.removeLayer(pathLayer);
              }
              
              // Find the destination facility
              let destinationFacility = null;
              let destinationMarker = null;
              
              for (const feature of mapData.features) {
                if (feature.properties.type === 'facility') {
                  const facilityName = feature.properties.name.toLowerCase();
                  const facilityType = feature.properties.facilityType.toLowerCase();
                  const dest = destination.toLowerCase();
                  
                  if (facilityName === dest || 
                      facilityName.includes(dest) || 
                      dest.includes(facilityName) ||
                      facilityType === dest) {
                      
                    destinationFacility = feature;
                    destinationMarker = markers[feature.properties.name];
                    break;
                  }
                }
              }
              
              // Highlight the destination marker if found
              if (destinationMarker) {
                destinationMarker.setIcon(createCustomIcon(
                  getFacilityIcon(destinationFacility.properties.facilityType), 
                  true
                ));
                destinationMarker.openPopup();
                map.setView(destinationMarker.getLatLng(), 18);
              } else {
                console.log('No marker found for destination:', destination);
              }
              
              // Draw the path
              const pathData = getSelectedPath();
              if (pathData && pathData.features.length > 0) {
                console.log('Drawing paths:', pathData.features.length);
                
                pathLayer = L.geoJSON(pathData, {
                  style: {
                    color: "#666666",
                    weight: 4,
                    opacity: 1
                  }
                }).addTo(map);
                
                // Fit the map to show the complete path
                const bounds = pathLayer.getBounds();
                if (bounds.isValid()) {
                  map.fitBounds(bounds, { padding: [50, 50] });
                }
              } else {
                console.log('No paths found for destination:', destination);
              }
            }
            
            function clearDestination() {
              selectedDestination = null;
              routeInfoElement.style.display = 'none';
              
              // Notify React Native
              window.ReactNativeWebView.postMessage('DESTINATION_SELECTED:null');
              
              if (pathLayer) {
                map.removeLayer(pathLayer);
                pathLayer = null;
              }
              
              if (destinationMarker) {
                map.removeLayer(destinationMarker);
                destinationMarker = null;
              }
              
              // Reset all markers to non-highlighted state
              Object.keys(markers).forEach(name => {
                const marker = markers[name];
                const facility = mapData.features.find(f => 
                  f.properties.type === 'facility' && 
                  f.properties.name === name
                );
                
                if (facility) {
                  marker.setIcon(createCustomIcon(getFacilityIcon(facility.properties.facilityType), false));
                }
              });
            }
            
            // Make functions available to React Native
            window.setDestination = setDestination;
            window.clearDestination = clearDestination;
            window.navigateToCoordinates = navigateToCoordinates;

            // Add a mapInitialized flag in the WebView to prevent multiple initialization
            var mapInitialized = false;

            // Then modify the mapDataReceived function
            window.mapDataReceived = function(data) {
              // Only process map data once
              if (mapInitialized) {
                console.log('Map already initialized, ignoring duplicate data');
                return;
              }
              
              console.log('Map data received from React Native');
              mapData = data;
              
              // Add a marker for the current location (kiosk)
              L.marker([16.6542012, 74.261985])
                .bindPopup('<div><strong>Information Kiosk</strong><br>Current Location</div>')
                .addTo(map);
              
              // Add facility markers
              const facilities = mapData.features.filter(f => f.properties.type === 'facility');
              
              facilities.forEach(facility => {
                const coords = facility.geometry.coordinates;
                const latlng = [coords[1], coords[0]];
                
                const marker = L.marker(latlng, {
                  icon: createCustomIcon(getFacilityIcon(facility.properties.facilityType))
                }).addTo(map);
                
                marker.bindPopup(
                  '<div><strong>' + facility.properties.name + '</strong><br>' +
                  'Type: ' + facility.properties.facilityType + 
                  (facility.properties.description ? '<br>Description: ' + facility.properties.description : '') +
                  '</div>'
                );
                
                markers[facility.properties.name] = marker;
                
                // Add click handler to set destination
                marker.on('click', function() {
                  setDestination(facility.properties.name);
                });
              });
              
              // Set the flag to prevent reinitialization
              mapInitialized = true;
              
              // Send loaded message to React Native
              if (window.ReactNativeWebView) {
                window.ReactNativeWebView.postMessage('MAP_LOADED');
              }
            };

            // If no data is received in 5 seconds, try to fetch it directly
            setTimeout(function() {
              if (!mapData) {
                fetch('https://tell-v-port-production.up.railway.app/v1/app/map?map_type=MAP2D') 
                  .then(response => response.json())
                  .then(data => {
                    console.log('Map data loaded directly by WebView');
                    mapData = data.data.map_full_json;
                    
                    // Continue with the rest of the initialization
                    window.mapDataReceived(mapData);
                  })
                  .catch(error => {
                    console.error('Error loading GeoJSON:', error);
                    window.ReactNativeWebView.postMessage('MAP_ERROR: ' + error);
                  });
              }
            }, 5000);
          } catch(e) {
            console.error('Error initializing map:', e.message);
            
            const errorDiv = document.getElementById('errorOverlay');
            errorDiv.style.display = 'block';
            errorDiv.textContent = 'Map Initialization Error: ' + e.message;
            
            if (window.ReactNativeWebView) {
              window.ReactNativeWebView.postMessage('MAP_INIT_ERROR: ' + e.message);
            }
          }
        </script>
      </body>
    </html>
  `;

  if (loading) {
    return (
      <View style={styles.loaderContainer}>
        <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />
        <Text style={styles.loaderText}>Loading map data...</Text>
      </View>
    );
  }

  if (mapLoadFailed) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorTitle}>Map Failed to Load</Text>
        <Text style={styles.errorText}>
          There was a problem loading the map. This could be due to network issues or server problems.
        </Text>
        <TouchableOpacity style={styles.reloadButton} onPress={handleReloadMap}>
          <Text style={styles.buttonText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Manual Coordinate Entry Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={showManualEntry}
        onRequestClose={() => setShowManualEntry(false)}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Enter Coordinates</Text>
            
            <Text style={styles.inputLabel}>Coordinates (latitude,longitude)</Text>
            <TextInput
              style={styles.textInput}
              placeholder="16.654044,74.262361"
              value={coordinates}
              onChangeText={setCoordinates}
              keyboardType="numbers-and-punctuation"
            />
            
            <Text style={styles.inputLabel}>Facility Type (optional)</Text>
            <TextInput
              style={styles.textInput}
              placeholder="restroom"
              value={facilityType}
              onChangeText={setFacilityType}
            />
            
            <View style={styles.modalButtons}>
              <TouchableOpacity 
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowManualEntry(false)}
              >
                <Text style={styles.buttonText}>Cancel</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleManualEntry}
              >
                <Text style={styles.buttonText}>Navigate</Text>
              </TouchableOpacity>
            </View>
          </View>
        </SafeAreaView>
      </Modal>
      
      {/* Map controls */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity 
          style={styles.scanButton}
          onPress={() => setShowManualEntry(true)}
        >
          <Text style={styles.buttonText}>Enter Coordinates</Text>
        </TouchableOpacity>
        
        <TouchableOpacity 
          style={styles.demoButton}
          onPress={handleDemoQRScan}
        >
          <Text style={styles.buttonText}>Demo Coordinates</Text>
        </TouchableOpacity>
      </View>
      
      <WebView 
        ref={webViewRef}
        source={{ html: mapHtml }} 
        onMessage={(event) => {
          const message = event.nativeEvent.data;
          
          // Handle different message types
          if (message.startsWith('CONSOLE_LOG:')) {
            console.log('WebView Log:', message.substring(12));
          } 
          else if (message.startsWith('CONSOLE_ERROR:')) {
            console.error('WebView Error:', message.substring(14));
            // If the error is critical, mark the map as failed
            if (message.includes('MAP_INIT_ERROR') || message.includes('tile failed')) {
              setMapLoadFailed(true);
            }
          }
          else if (message === 'MAP_LOADED' || message === 'MAP_INITIALIZED') {
            console.log('Map reported as loaded in WebView');
            handleWebViewLoaded();
          }
          else if (message.startsWith('MAP_ERROR:') || message.startsWith('MAP_INIT_ERROR:')) {
            console.error('WebView map error:', message);
            setMapLoadFailed(true);
            // Display an error message to the user
            Alert.alert(
              "Map Error",
              "There was a problem loading the map. Please try again.",
              [{ text: "OK" }]
            );
          }
          else if (message.startsWith('DESTINATION_SELECTED:')) {
            const destination = message.split(':')[1];
            console.log('WebView selected destination:', destination);
          }
          else {
            console.log('Other message from WebView:', message);
          }
        }}
        onLoad={() => console.log('WebView onLoad triggered')}
        onLoadEnd={() => console.log('WebView loading completed')}
        onError={handleWebViewError}
        renderError={(errorDomain, errorCode, errorDesc) => {
          // Set the map failed state
          setMapLoadFailed(true);
          // Return a blank view component instead of null
          return <View style={{ flex: 1, backgroundColor: 'transparent' }} />;
        }}
        renderLoading={() => <ActivityIndicator size="large" color="#0000ff" style={styles.loader} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    position: 'relative'
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlsContainer: {
    position: 'absolute',
    bottom: 30,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'center',
    zIndex: 999,
  },
  scanButton: {
    backgroundColor: '#2F2F8F',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginHorizontal: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  demoButton: {
    backgroundColor: '#444',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    marginHorizontal: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalContent: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#2F2F8F',
  },
  inputLabel: {
    fontSize: 14,
    marginBottom: 5,
    color: '#666',
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginBottom: 15,
    fontSize: 16,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  modalButton: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
    width: '48%',
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#888',
  },
  confirmButton: {
    backgroundColor: '#2F2F8F',
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#2F2F8F',
  },
  errorText: {
    fontSize: 14,
    marginBottom: 20,
    textAlign: 'center',
    color: '#666',
  },
  reloadButton: {
    backgroundColor: '#2F2F8F',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  loaderText: {
    marginTop: 20,
    fontSize: 14,
    color: '#666',
  },
});

export default OpenStreetMapComponent;

