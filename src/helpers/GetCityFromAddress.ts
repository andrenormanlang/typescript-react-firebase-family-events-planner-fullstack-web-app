// Addresses end with the city and the country: "Carlsgatan 12, Malmö, Sweden"
export const GetCityFromAddress = (address = '') => address.split(', ').slice(-2, -1)[0] ?? '';
