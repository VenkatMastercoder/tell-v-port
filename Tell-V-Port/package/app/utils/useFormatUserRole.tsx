// Format user role

export const useFormatUserRole = (role: string) => {
  switch (role) {
    case "COMPANY":
      return "Company";
    case "ZONAL":
      return "District Distributor";
    case "FRANCHISE_PARTNER":
      return "Franchise Distributor";
    case "DISTRIBUTOR":
      return "Dealer";
    case "CUSTOMER":
      return "CUSTOMER";
    default:
      return "CUSTOMER";
  }
}