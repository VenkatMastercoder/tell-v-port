import * as Network from 'expo-network';
import * as Burnt from 'burnt';
export const useCheckNetwork = () => {
  const checkNetworkConnection = async () => {
    const networkState = await Network.getNetworkStateAsync();
    if (!networkState.isConnected) {
      //navigate to the internet connection screen
      //burnt toast
      Burnt.toast({
        title: "No internet connection",
        message: "Please check your internet connection and try again.",
        preset: "error",
        haptic: "error",
      });
      return false;
    }
    return true;
  };

  return checkNetworkConnection;
};