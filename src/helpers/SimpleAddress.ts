// Leaves out the country
export const simpleAddress = (address = '') => address.split(', ').slice(0, -1).join(', ') || address;
