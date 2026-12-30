import { useState } from 'react';
import { Button, TextField } from '@mui/material';
import AddressMap from './AddressMap';
import { Coordinates, findAddress } from './findAddress';

interface Props {
    value: string;
    onChange: (value: string) => void;
    error?: string;
}

const AddressField = ({ value, onChange, error }: Props) => {
    const [center, setCenter] = useState<Coordinates | null>(null);
    const [message, setMessage] = useState('');
    const [isSearching, setIsSearching] = useState(false);

    const showOnMap = async () => {
        setIsSearching(true);
        setMessage('');
        try {
            const found = await findAddress(value);
            setCenter(found);
            if (!found) setMessage('Address not found. Try the street, number and city.');
        } catch (err) {
            setMessage((err as Error).message);
        } finally {
            setIsSearching(false);
        }
    };

    return (
        <div>
            <TextField
                label="Address"
                value={value}
                onChange={(e) => {
                    onChange(e.target.value);
                    setCenter(null);
                    setMessage('');
                }}
                error={!!(error || message)}
                helperText={error || message || 'In Copenhagen or Malmö, for example: Carlsgatan 12, Malmö, Sweden'}
                fullWidth
                margin="normal"
            />
            <Button variant="outlined" onClick={showOnMap} disabled={isSearching || !value.trim()} sx={{ mb: 2 }}>
                Show on map
            </Button>
            {center && <AddressMap center={center} />}
        </div>
    );
};

export default AddressField;
