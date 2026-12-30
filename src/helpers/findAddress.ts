export interface Coordinates {
    lat: number;
    lng: number;
}

// OpenStreetMap's free address search. Its rules don't allow searching on every keystroke,
// so only call this when someone presses a button or saves.
export const findAddress = async (address: string): Promise<Coordinates | null> => {
    const params = new URLSearchParams({
        q: address,
        format: 'jsonv2',
        limit: '1',
        viewbox: '12.45,55.75,13.15,55.5', // Copenhagen and Malmö
        bounded: '1'
    });
    const response = await fetch(`https://nominatim.openstreetmap.org/search?${params}`);
    if (!response.ok) throw new Error('The address search is not available right now.');
    const [result] = await response.json();
    return result ? { lat: Number(result.lat), lng: Number(result.lon) } : null;
};
